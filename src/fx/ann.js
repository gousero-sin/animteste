// Ann: impactos, efeitos dos golpes e da mecânica (cristal safira de facetas ciano, GARRA, ESPINHOS, NÉVOA FRIA, sem
// sangue). Projéteis em fx/ann-extra.js, combos em fx/ann-combo.js, supremo em fx/ann-cine.js.
'use strict';

const anvK4 = () => typeof Kairos !== 'undefined';
const ANV_ICE_ARR = [127, 227, 255], ANV_MIST_ARR = [206, 236, 250], ANV_DEEP_ARR = [22, 58, 95];
const ANV_FACET = ANV_C.facet, ANV_DEEP = ANV_C.deep, ANV_EDGE = ANV_C.edge;
// a lasca de Gelo Verdadeiro do Kairos: um losango comprido de cristal
if (anvK4()) Kairos.defineKind('anvShard', T => { const sh = new T.Shape(); sh.moveTo(0, -1); sh.lineTo(0.34, 0.1); sh.lineTo(0, 0.8); sh.lineTo(-0.3, 0); sh.closePath(); return new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }); });

Object.assign(MVFX_SFX, {
  anvFrostFx: ['anvFrost', 0.35], anvGlideFx: ['anvGlide', 0.3], anvClawFx: ['anvClawSwish', 0.4], anvSlashFx: ['anvClawSwish', 0.45],
  anvKickFx: ['anvGlide', 0.35], anvBladeFx: ['anvRise', 0.7], anvPalmFx: ['anvRise', 0.5], anvCrownFx: ['anvRise', 0.6], anvStompFx: ['anvRise', 0.5],
  anvFanFx: ['anvClawSwish', 0.6], anvIcicleFx: ['anvRise', 0.45], anvSkateFx: ['anvGlide', 0.5], anvMoonFx: ['anvClawSwish', 0.5],
  anvStakeFx: ['anvGlide', 0.5], anvBlockFx: ['anvRise', 0.7], anvNeedleFx: ['anvNeedleCast', 0.7], anvGarraFx: ['anvGarraRip', 0.9],
  anvShardOutFx: ['anvShardOut', 0.8], anvEmergeFx: ['anvEmerge', 0.8], anvShackleFx: ['anvRoot', 0.6], anvThroneFx: ['anvRise', 1],
  anvVigilFx: ['anvVigil', 0.8], anvTombFx: ['anvTombSeal', 0.9], anvTombBurstFx: ['anvTomb', 1], anvChainFx: ['anvChain', 0.8], anvMonoFx: ['anvTomb', 0.8],
});
Object.assign(ELEMENT_SFX, { anvIce: 'anvCut', anvHeavy: 'anvHeavy', anvSpike: 'anvSpike', anvKick: 'anvKick', anvShatter: 'anvShatter', anvTomb: 'anvTomb', anvClaw: 'anvClaw', anvNeedle: 'anvNeedle', anvRoot: 'anvRoot', anvChain: 'anvChain' });

// ---------- peças de desenho ----------
// um caco de Gelo Verdadeiro: losango comprido, miolo safira, faceta acesa de um lado, contorno de tinta e a quina branca
function anvShardAt(ctx, x, y, sz, rot, lit = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const pts = [[0, -sz], [sz * 0.36, sz * 0.08], [0, sz * 0.72], [-sz * 0.3, 0]];
  anvDFill(ctx, pts, ANV_DEEP, ANV_INK, Math.max(1, sz * 0.14));
  anvDFill(ctx, lit ? [pts[0], pts[1], [0, sz * 0.1]] : [pts[0], pts[3], [0, sz * 0.1]], ANV_FACET, null);
  ctx.strokeStyle = ANV_EDGE; ctx.lineWidth = Math.max(0.8, sz * 0.08); poly(ctx, [[0, -sz * 0.9], [0, sz * 0.5]]); ctx.stroke();
  ctx.restore();
}
// um espinho de cristal que brota do chão (base em y = 0): w de base, h de altura, lean inclina a ponta
function anvSpikeAt(ctx, x, w, h, lean, lit = true) {
  if (h < 1) return;
  const tip = [x + lean * h, -h], b0 = [x - w / 2, 1], b1 = [x + w / 2, 1];
  anvDCrystal(ctx, b0, b1, tip, lit, 1);
}

// a estrela de cristal do impacto: pontas safira com faceta acesa e o clarão branco no miolo
FXD.anvStar = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 7, R = (e.r || 36) * (0.55 + 0.6 * Ease.o(Math.min(1, k * 3)));
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rr() * 0.5, L = R * (0.7 + rr() * 0.6), w = R * 0.16;
      const tip = [x + Math.cos(a) * L, y + Math.sin(a) * L], b0 = [x + Math.cos(a + 1.4) * w, y + Math.sin(a + 1.4) * w], b1 = [x + Math.cos(a - 1.4) * w, y + Math.sin(a - 1.4) * w];
      anvDCrystal(ctx, b0, b1, tip, i % 2 === 0, 1);
    }
    anvDGlow(ctx, [x, y], R * 1.2, 1 - k);
    ctx.fillStyle = `rgba(240,252,255,${0.95 * (1 - k)})`; circle(ctx, x, y, R * 0.22 * (1 - k * 0.5)); ctx.fill();
  },
};
// cacos que voam e caem (o gelo racha)
FXD.anvShards = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 420) * (0.35 + rr() * 0.65);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1400 * age * age);
      anvShardAt(ctx, x, y, (e.size || 6) * (0.6 + rr() * 0.8), rr() * TAU + age * (rr() - 0.5) * 18, i % 2 === 0);
    }
  },
};
// névoa fria: elipses claras que rolam rente ao chão
FXD.anvMist = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8, dir = e.dir || 0;
    for (let i = 0; i < n; i++) {
      const side = dir || (i % 2 ? 1 : -1), x = e.x + side * (rr() * 26 + age * (90 + rr() * (e.speed || 220))), y = (e.y !== undefined ? e.y : -8) - rr() * 22 - age * 18 * rr();
      const r = (e.size || 13) * (0.6 + rr() * 0.6) * (1 + k * 1.3);
      ctx.globalAlpha = (1 - k) * 0.4; ctx.fillStyle = `rgba(${ANV_MIST_ARR.join(',')},1)`;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.7, 0, 0, TAU); ctx.fill();
    }
  },
};
// os três riscos da garra: crescentes finos e paralelos que seguem o arco da mão (miolo safira, quina branca, luz ciano)
FXD.anvClaw = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, R = e.r || 64, gap = e.gap || 11;
    const a0 = (e.a0 !== undefined ? e.a0 : -60) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG, u = Ease.o(Math.min(1, k * 2.8));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.7 - k * 0.3));
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    for (let c = -1; c <= 1; c++) {
      const r = R + c * gap, W = (e.w || 7) * (1 - k * 0.5) * (c === 0 ? 1.15 : 0.85), inner = [], outer = [];
      for (let i = 0; i <= 12; i++) {
        const v = i / 12, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
        inner.push([x + Math.cos(a) * (r - w / 2) * f, y + Math.sin(a) * (r - w / 2)]);
        outer.push([x + Math.cos(a) * (r + w / 2) * f, y + Math.sin(a) * (r + w / 2)]);
      }
      anvDFill(ctx, inner.concat(outer.slice().reverse()), `rgba(${ANV_DEEP_ARR.join(',')},0.9)`, 'rgba(8,13,22,0.9)', 1.4);
      ctx.strokeStyle = 'rgba(240,252,255,0.95)'; ctx.lineWidth = 1.6; poly(ctx, outer.slice(4)); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},${0.5 * (1 - k)})`; ctx.lineWidth = W * 1.4; poly(ctx, inner.slice(3)); ctx.stroke();
      ctx.restore();
    }
  },
};
// fila de espinhos que brota do chão (de x0 para x1, um depois do outro), fica e afunda estilhaçando
FXD.anvSpikes = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 6, sweep = e.sweep || 0.12, hold = e.life - sweep - 0.18;
    for (let i = 0; i < n; i++) {
      const v = n > 1 ? i / (n - 1) : 0.5, t = age - sweep * v;
      if (t < 0) continue;
      const x = lerp(e.x0, e.x1, v) + (rr() - 0.5) * 10, H = (e.h || 60) * (0.55 + rr() * 0.5) * (e.taper ? 1 - Math.abs(v - 0.5) * 0.9 : 1);
      const grow = Ease.back ? Ease.back(Math.min(1, t / 0.07)) : Ease.o(Math.min(1, t / 0.07)), sink = t > hold ? Math.min(1, (t - hold) / 0.18) : 0;
      ctx.globalAlpha = 1 - sink;
      anvSpikeAt(ctx, x, (e.w || 16) * (0.7 + rr() * 0.6), H * grow * (1 - sink * 0.6), (rr() - 0.5) * 0.5 + (e.lean || 0), i % 2 === 0);
      if (t < 0.1) anvDGlow(ctx, [x, -6], 40, 1 - t / 0.1);
    }
  },
};
// o círculo de geada no chão (o Grilhão, a nevasca): elipse de geada e a borda de espinhos pequenos
FXD.anvFrostRing = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, R = (e.r || 135) * Ease.o(Math.min(1, age / 0.12)), rr = rng(e.seed);
    ctx.globalAlpha = (k > 0.6 ? (1 - k) / 0.4 : 1) * (e.alpha || 1);
    const g = ctx.createRadialGradient(e.x, 0, R * 0.2, e.x, 0, R);
    g.addColorStop(0, 'rgba(22,58,95,0.0)'); g.addColorStop(0.75, 'rgba(59,180,232,0.22)'); g.addColorStop(1, 'rgba(223,248,255,0.55)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(e.x, -1, R, R * 0.16, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.8)`; ctx.lineWidth = 2; ctx.stroke();
    const n = e.n || 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rr() * 0.2, sx = e.x + Math.cos(a) * R, sy = Math.sin(a) * R * 0.16;
      if (sy < -1) continue;
      ctx.save(); ctx.translate(0, sy); anvSpikeAt(ctx, sx, 7, (8 + rr() * 10) * Math.min(1, age / 0.15), (rr() - 0.5) * 0.6, i % 2 === 0); ctx.restore();
    }
  },
};
// texto no mundo (GRILHÃO, EMERGIU, ESTILHAÇOU)
FXD.anvTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = ANV_INK; ctx.strokeText(e.text, x, y - k * 20);
    ctx.fillStyle = e.color || '#dff8ff'; ctx.fillText(e.text, x, y - k * 20);
  },
};
function anvTag(x, y, text, color, size = 22) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'anvTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('anvTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}
const anvShardsAt = (x, y, n, dir = -90, speed = 420, size = 6, spread = 160) => Effects.spawn('anvShards', { x, y, n, dir, spread, speed, size, life: 0.8 });
const anvMistAt = (x, n = 8, dir = 0, y) => Effects.spawn('anvMist', { x, y, n, dir, life: 0.9 });
const anvSpikeRow = (x0, x1, n, h, o = {}) => Effects.spawn('anvSpikes', Object.assign({ x0, x1, n, h, life: 0.7 }, o));
const anvClawAt = (x, y, dir, r, a0, a1, w, life = 0.24) => Effects.spawn('anvClaw', { p: [x, y], r, face: dir, a0, a1, w, life });
// o estalo de um golpe de gelo: o clarão frio, a estrela de cristal, os cacos e a névoa
function anvHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color: ANV_CYAN_RGB, spikeColor: ANV_EDGE_RGB, spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  Effects.spawn('anvStar', { p: [x, y], r: (26 + dmg * 0.26) * s, n: 6 + big * 2, life: 0.18 + big * 0.04 });
  anvShardsAt(x, y, Math.round(4 + dmg / 12), dir > 0 ? -30 : -150, 380 + dmg * 3, 5 + s);
  Particles.burst(PT.DUST, x, y, 4 + big * 2, { dir: dir > 0 ? 0 : 180, spread: 110, speed: 200, size: 14, life: 0.55, alpha: 0.35, grow: 1.7, drag: 3.5, rgb: ANV_MIST_ARR });
  if (big >= 2) {
    if (anvK4()) { Kairos.impactFrame(2, { ink: [8, 13, 22], paper: [223, 248, 255] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 20, r: 320, life: 0.32 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 6, color: ANV_CYAN_RGB, life: 0.26 });
    Camera.shake(12, 0.3);
  }
}

Object.assign(FXP.hitTypes, {
  // a garra: os três riscos curtos e o estalo
  anvIce: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    anvClawAt(x - dir * 40, y + 4, dir, 46, -50, 40, 6 + dmg * 0.05, 0.2);
  },
  // o golpe pesado: o arco grande da lâmina, luz fria e o tranco
  anvHeavy: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.3 + big * 0.25, big);
    anvClawAt(x - dir * 44, y + 26, dir, 76, 110, -50, 10 + dmg * 0.05, 0.28);
    Camera.shake(4 + big * 2, 0.16);
    if (anvK4()) { Kairos.light(x, y, ANV_ICE_ARR, 240, 0.25, 0.6); if (big) Kairos.debris('anvShard', x, y, 3 + big, { speed: 560, size: 8, spread: 180, color: 0x163a5f, life: 1.1 }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // o espinho que brota sob o alvo
  anvSpike: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    anvSpikeRow(x - 30, x + 30, 3, 70 + dmg * 0.6, { w: 22, sweep: 0.03, life: 0.55 });
    if (anvK4()) Kairos.light(x, -40, ANV_ICE_ARR, 200, 0.2, 0.5);
  },
  // o chute: o crescente de geada da perna e a névoa
  anvKick: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    anvClawAt(x - dir * 54, y - 4, dir, 58, 80, -30, 9 + dmg * 0.05, 0.22);
    anvMistAt(x, 5, dir, -6);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  // o gelo que explode (Fragmento, Vigia, cone): muitos cacos, anel e névoa
  anvShatter: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big);
    anvShardsAt(x, y, 14, -90, 560, 7, 300);
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 150, w: 5, color: ANV_EDGE_RGB, life: 0.24 });
    anvMistAt(x, 8, 0);
    if (anvK4()) { Kairos.debris('anvShard', x, y, 4, { speed: 520, size: 7, spread: 220, color: 0x163a5f, life: 1 }); Kairos.light(x, y, ANV_ICE_ARR, 260, 0.25, 0.7); }
  },
  // o Mausoléu e a lápide: o selo que estoura (cacos grandes, espinhos em volta, tranco)
  anvTomb: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.5, Math.max(big, 1));
    anvSpikeRow(x - 120, x + 120, 9, 90, { w: 20, sweep: 0.1, taper: true, life: 0.8 });
    anvShardsAt(x, y, 18, -90, 700, 8, 260);
    Camera.shake(10, 0.3);
    if (anvK4()) { Kairos.wave(x, y, { amp: 24, r: 380, life: 0.36 }); Kairos.debris('anvShard', x, y, 6, { speed: 700, size: 9, spread: 240, color: 0x163a5f, life: 1.3 }); }
  },
  // a Garra: três riscos verticais enormes saindo do chão
  anvClaw: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.25, big);
    for (let i = -1; i <= 1; i++) Effects.spawn('anvClaw', { p: [x + i * 18, -10], r: 120, face: dir, a0: -100 - i * 6, a1: -70 - i * 6, w: 9, gap: 0.01, life: 0.26 });
    anvSpikeRow(x - 50, x + 50, 4, 60, { w: 18, sweep: 0.05, life: 0.5 });
  },
  // a agulha: o risco longo que atravessa e os cacos que saem atrás
  anvNeedle: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.1, big);
    Effects.spawn('anvPierce', { p: [x, y], dir, life: 0.22 });
    anvShardsAt(x + dir * 30, y, 10, dir > 0 ? 0 : 180, 620, 6, 50);
  },
  // o Grilhão: o círculo de geada nos pés e o estalo
  anvRoot: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1, big);
    Effects.spawn('anvFrostRing', { x, r: 90, n: 10, life: 0.7 });
  },
  // a corrente de geada: os elos estalam
  anvChain: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.05, big);
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 6, w: 4, color: ANV_EDGE_RGB, life: 0.2 });
  },
});
// a agulha atravessando: três riscos finos que passam pelo alvo
FXD.anvPierce = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), d = e.dir || 1;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const L = 170 * (1 - k * 0.3), oy = (i - 1) * 7;
      ctx.strokeStyle = i === 1 ? 'rgba(240,252,255,0.95)' : `rgba(${ANV_FACET_RGB},0.9)`; ctx.lineWidth = i === 1 ? 2.4 : 1.4;
      poly(ctx, [[x - d * L * (0.3 + k), y + oy], [x + d * L * (0.7 - k * 0.3), y + oy * 0.4]]); ctx.stroke();
    }
  },
};

// ---------- as cenas que acompanham o estado (vivem enquanto o estado vale) ----------
const anvFOf = (env, slot) => env.M && env.M.fighters[slot];
// o Mausoléu: o monólito de cristal que fecha a Ann do pé à coroa (sobe em 5 q, trinca perto do estouro)
FXD.anvTombShell = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const F = anvFOf(env, e.slot), v = e.view;
    const on = F && (e.intro ? F.anim === 'intro' && F.af < 80 : F.st === 'attack' && F.mv === 'HD' && F.mf < ANV_TOMB_BURST);
    if (!on || !v || !v.S) { e.life = age; return; }
    const S = v.S, f = e.intro ? F.af : F.mf, x = (S.fF[0] + S.fB[0]) / 2, top = S.head[1] - 46, W = 62;
    const up = e.intro ? 1 : Ease.o(clamp((f - 2) / 6, 0, 1)), crack = e.intro ? clamp((f - 36) / 40, 0, 1) : clamp((f - 24) / 11, 0, 1);
    const h = (0 - top) * up, y0 = -h, rr = rng(e.seed);
    const pts = [[x - W * 0.62, 2], [x - W * 0.8, y0 * 0.55], [x - W * 0.5, y0 * 0.96], [x - W * 0.08, y0 - 20 * up], [x + W * 0.42, y0 * 0.94], [x + W * 0.78, y0 * 0.6], [x + W * 0.6, 2]];
    ctx.globalAlpha = 0.55;
    anvDFill(ctx, pts, 'rgba(22,58,95,0.55)', null);
    ctx.globalAlpha = 1;
    // as facetas (planos claros e escuros) e a quina branca
    anvDFill(ctx, [pts[1], pts[2], pts[3], [x - W * 0.2, y0 * 0.4]], 'rgba(59,180,232,0.28)', null);
    anvDFill(ctx, [pts[4], pts[5], [x + W * 0.3, y0 * 0.3]], 'rgba(8,13,22,0.3)', null);
    anvDFill(ctx, pts, null, ANV_INK, 3);
    ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.9)`; ctx.lineWidth = 1.6; poly(ctx, [pts[2], pts[3], pts[4]]); ctx.stroke();
    anvDGlow(ctx, [x, y0 * 0.5], 120, 0.5 + 0.2 * Math.sin(age * 12));
    // trincas que crescem até o estouro
    if (crack > 0) {
      ctx.strokeStyle = `rgba(240,252,255,${0.4 + crack * 0.6})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        let px = x + (rr() - 0.5) * W, py = y0 * (0.2 + rr() * 0.7);
        const seg = [[px, py]];
        for (let j = 0; j < 4 * crack; j++) { px += (rr() - 0.5) * 26; py += (rr() - 0.4) * 22; seg.push([px, py]); }
        poly(ctx, seg); ctx.stroke();
      }
    }
  },
};
// a nevasca do Mausoléu: flocos e riscos de gelo girando em volta da Ann, no raio que desacelera
FXD.anvBlizzard = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const F = anvFOf(env, e.slot);
    if (!F || F.st !== 'attack' || F.mv !== 'HD' || F.mf > ANV_TOMB_INV[1]) { e.life = age; return; }
    const rr = rng(e.seed), n = 46, R = ANV_TOMB_R, cx = F.x, k = Math.min(1, (F.mf - ANV_TOMB_INV[0]) / 6);
    if (k <= 0) return;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const r = R * (0.25 + rr() * 0.75), w = (1.2 + rr() * 1.6) * (rr() < 0.5 ? 1 : -1), a = rr() * TAU + age * w;
      const x = cx + Math.cos(a) * r, y = -20 - rr() * 200 + Math.sin(age * 2 + i) * 10, dx = -Math.sin(a) * w * 14, dy = 4;
      ctx.globalAlpha = k * (0.35 + rr() * 0.5);
      ctx.strokeStyle = i % 3 ? 'rgba(223,248,255,1)' : `rgba(${ANV_CYAN_RGB},1)`; ctx.lineWidth = 1.2 + rr() * 1.6;
      poly(ctx, [[x, y], [x - dx, y - dy]]); ctx.stroke();
    }
    ctx.globalAlpha = 0.18 * k; ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},1)`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, -2, R, R * 0.14, 0, 0, TAU); ctx.stroke();
  },
};
// os grilhões: argolas de cristal nos tornozelos do rival enquanto o pé está preso (estilhaçam quando soltam)
FXD.anvShackle = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const O = anvFOf(env, e.slot), v = e.view;
    if (!O || !(O.anvRootT > 0) || O.hp <= 0 || !v || !v.S) {
      if (v && v.S && !e.done) { e.done = true; for (const p of [v.S.fF, v.S.fB]) anvShardsAt(p[0], p[1] - 8, 6, -90, 320, 5); Sound.sfx('anvShatter', 0.4, { pitch: 1.3 }); }
      e.life = age; return;
    }
    const k = Math.min(1, age / 0.1), fade = clamp(O.anvRootT / 12, 0, 1), rr = rng(e.seed);
    ctx.globalAlpha = fade;
    for (const p of [v.S.fF, v.S.fB]) {
      const x = p[0], y = Math.min(0, p[1]);
      ctx.beginPath(); ctx.ellipse(x, y - 6, 15 * k, 6 * k, 0, 0, TAU);
      ctx.fillStyle = 'rgba(22,58,95,0.75)'; ctx.fill(); ctx.strokeStyle = ANV_INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.9)`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y - 7, 11 * k, 4 * k, 0, Math.PI, TAU); ctx.stroke();
      for (let i = 0; i < 4; i++) anvSpikeAt(ctx, x + (i - 1.5) * 9, 6, (10 + rr() * 10) * k, (i - 1.5) * 0.25, i % 2 === 0);
    }
    ctx.globalAlpha = 0.5 * fade;
    ctx.beginPath(); ctx.ellipse(O.x, -1, 50, 7, 0, 0, TAU); ctx.fillStyle = 'rgba(59,180,232,0.35)'; ctx.fill();
  },
};
// a corrente de geada do Quebra-Gelo: elos de cristal da mão até o rival, esticada e com o tranco do puxão
FXD.anvChainLink = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const a = e.av && e.av.S ? e.av.S.hF : null, b = e.bv && e.bv.S ? anvDMix(e.bv.S.hip, e.bv.S.neck, 0.6) : null;
    if (!a || !b) return;
    const k = age / e.life, out = Math.min(1, age / 0.06), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(4, Math.round(L * out / 16));
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * out, sag = Math.sin(Math.PI * u) * 14 * (1 - k), x = a[0] + dx * u, y = a[1] + dy * u + sag, ang = Math.atan2(dy, dx);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang + (i % 2 ? Math.PI / 2 : 0));
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 4, 0, 0, TAU);
      ctx.strokeStyle = ANV_INK; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.strokeStyle = i % 2 ? ANV_FACET : ANV_EDGE; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
    anvDGlow(ctx, [a[0] + dx * out, a[1] + dy * out], 30, 1 - k);
  },
};
// o pó de estilhaços do corpo (some na Garra, volta nela): cacos nas juntas que voam para fora (out) ou chegam (in)
FXD.anvBodyShards = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), u = e.in ? 1 - Ease.o(k) : Ease.o(k);
    ctx.globalAlpha = e.in ? Math.min(1, k * 3) : 1 - k;
    for (const p of e.pts) {
      for (let i = 0; i < 3; i++) {
        const a = rr() * TAU, d = (30 + rr() * 60) * u;
        anvShardAt(ctx, p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, 4 + rr() * 4, a + u * 4, i % 2 === 0);
      }
    }
    anvDGlow(ctx, e.pts[0], 90, (1 - k) * 0.8);
  },
};
function anvBodyPts(S) { return [anvDMix(S.hip, S.neck, 0.5), S.head, S.hF, S.hB, S.fF, S.fB, S.kF, S.kB, S.eF, S.eB, S.neck, S.hip].map(p => p.slice()); }
// a coluna de gelo negro (Trono de Espinhos): prisma facetado com espinhos dos lados; sobe, fica e estilhaça
FXD.anvColumn = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const H = e.h || 230, W = e.w || 54, up = Ease.o(Math.min(1, age / 0.08)), fall = age > e.life - 0.2 ? (age - (e.life - 0.2)) / 0.2 : 0;
    const h = H * up * (1 - fall * 0.4), x = e.x, rr = rng(e.seed);
    ctx.globalAlpha = 1 - fall;
    const body = [[x - W / 2, 2], [x - W * 0.42, -h * 0.85], [x - W * 0.1, -h], [x + W * 0.18, -h * 0.94], [x + W / 2, -h * 0.7], [x + W * 0.46, 2]];
    anvDFill(ctx, body, ANV_DEEP, ANV_INK, 3);
    anvDFill(ctx, [body[1], body[2], [x - W * 0.04, -h * 0.2], [x - W * 0.36, 0]], ANV_FACET, null);
    ctx.strokeStyle = ANV_EDGE; ctx.lineWidth = 1.6; poly(ctx, [body[1], body[2], body[3]]); ctx.stroke();
    // os espinhos do trono, dos dois lados
    for (let i = 0; i < 5; i++) {
      const y = -h * (0.25 + i * 0.15), s = i % 2 ? 1 : -1, b = [x + s * W * 0.4, y], L = (26 + rr() * 22) * up;
      anvDCrystal(ctx, [b[0], b[1] - 7], [b[0], b[1] + 7], [b[0] + s * L, b[1] - L * 0.5], s > 0, 1);
    }
    anvDGlow(ctx, [x, -h * 0.6], 110, (1 - fall) * 0.7);
  },
};
// a coroa de pontas (Coroa de Pontas, vitória): um leque de espinhos acima da mão
FXD.anvCrown = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, up = Ease.back ? Ease.back(Math.min(1, age / 0.09)) : Ease.o(Math.min(1, age / 0.09)), n = 7;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.32, L = (e.r || 70) * (i === 3 ? 1.25 : 0.7 + (i % 2) * 0.25) * up, w = 8;
      const tip = [x + Math.cos(a) * L, y + Math.sin(a) * L], b0 = [x + Math.cos(a + 1.5) * w, y + Math.sin(a + 1.5) * w], b1 = [x + Math.cos(a - 1.5) * w, y + Math.sin(a - 1.5) * w];
      anvDCrystal(ctx, b0, b1, tip, i < 3, 1);
    }
    anvDGlow(ctx, [x, y - 30], 80, 1 - k);
  },
};
// a lâmina do abismo: um crescente alto de cristal que sobe do chão à frente
FXD.anvBlade = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, d = e.dir || 1, x = e.x, u = Ease.o(Math.min(1, age / 0.08)), H = 190 * u;
    ctx.globalAlpha = 1 - k * k;
    const outer = [], inner = [];
    for (let i = 0; i <= 10; i++) {
      const v = i / 10, w = 22 * Math.sin(Math.PI * v) * (1 - k * 0.5);
      const px = x + d * (Math.sin(v * 1.3) * 60), py = -H * v;
      outer.push([px + d * w, py]); inner.push([px - d * w * 0.3, py]);
    }
    anvDFill(ctx, outer.concat(inner.slice().reverse()), ANV_DEEP, ANV_INK, 2.4);
    anvDFill(ctx, outer.slice(2, 9).concat(inner.slice(2, 9).reverse().map(p => [lerp(p[0], outer[5][0], 0.4), p[1]])), ANV_FACET, null);
    ctx.strokeStyle = ANV_EDGE; ctx.lineWidth = 1.6; poly(ctx, outer); ctx.stroke();
    anvDGlow(ctx, [x + d * 40, -H * 0.6], 100, 1 - k);
  },
};
// o rastro de geada no chão (deslizar): riscos finos com cristais pequenos
FXD.anvGlide = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed);
    ctx.globalAlpha = (1 - k) * 0.85; ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const y = -1 - i * 3, x0 = e.x0, x1 = e.x1;
      ctx.strokeStyle = i ? `rgba(${ANV_FACET_RGB},0.8)` : `rgba(${ANV_EDGE_RGB},0.9)`; ctx.lineWidth = 2.2 - i;
      poly(ctx, [[x0, y], [x1, y + (rr() - 0.5) * 2]]); ctx.stroke();
    }
    for (let i = 0; i < 4; i++) anvSpikeAt(ctx, lerp(e.x0, e.x1, rr()), 5, 6 + rr() * 6, (rr() - 0.5) * 0.6, i % 2 === 0);
  },
};

// ---------- efeitos dos golpes ----------
const anvHand = (view, back) => (back ? view.S.hB : view.S.hF).slice();
// o arco de um golpe de garra: centro no ombro, sai do ângulo da mão e varre `sweep` graus no sentido do giro dela (pose
// de três quadros atrás); sem giro legível, para a frente e para baixo.
const ANV_ARC_MIN_R = 36;
// o esqueleto da pose do golpe no quadro f (o das hitboxes): o corpo 5.0 chega atrasado, o arco sai da pose
const ANV_ARC_P = new Float32Array(NP);
function anvPoseSkel(F, f) {
  const C = CHARS[F.char], A = C && C.anims && C.anims[F.anim];
  if (!A) return null;
  sampleAnim(A, Math.max(0, f), ANV_ARC_P);
  return solvePose(ANV_ARC_P, C.R, F.x, F.y, F.face || 1);
}
function anvSwingArc(F, view, back, sweep, w, life) {
  const cur = anvPoseSkel(F, F.af) || view.S, old = anvPoseSkel(F, F.af - 3);
  const h = back ? cur.hB : cur.hF, sh = cur.sh;
  const rx = h[0] - sh[0], ry = h[1] - sh[1], R = Math.max(ANV_ARC_MIN_R, Math.hypot(rx, ry));
  let sgn = F.face || 1;
  if (old) {
    const q = back ? old.hB : old.hF, ox = q[0] - old.sh[0], oy = q[1] - old.sh[1];
    const turn = Math.atan2(ox * ry - oy * rx, ox * rx + oy * ry);
    if (Math.abs(turn) > 0.05) sgn = Math.sign(turn);
  }
  const a0 = Math.atan2(ry, rx) / DEG;
  Effects.spawn('anvClaw', { p: [sh[0], sh[1]], r: R + 12, gap: 10, face: 1, a0, a1: a0 + sgn * sweep, w, life });
}
const anvFoeView = F => (typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null);
Object.assign(FXP.moves, {
  'frame.ann'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    // o sopro frio aos pés, parada; na corrida o rastro de geada
    if (F.st === 'idle' && t % 50 === 0) anvMistAt(F.x, 3, 0, -6);
    if ((F.st === 'run' || F.st === 'dash') && t % 6 === 0) Effects.spawn('anvGlide', { x0: F.x - F.face * 40, x1: F.x + F.face * 6, life: 0.6 });
    // a entrada: o monólito que racha e cai em cacos
    if (F.anim === 'intro') {
      if (view.anvIntro !== F.aseq) { view.anvIntro = F.aseq; Effects.spawn('anvTombShell', { slot: F.slot, view, intro: 1, life: 3 }); }
      if (F.af === 62) { anvShardsAt(F.x, -120, 10, -90, 300, 6); Sound.sfx('anvCrack', 0.7); }
      if (F.af === 80) { anvShardsAt(F.x, -110, 24, -90, 620, 8, 300); anvMistAt(F.x, 12, 0); Sound.sfx('anvTomb', 0.8); Camera.shake(6, 0.2); if (anvK4()) Kairos.debris('anvShard', F.x, -110, 6, { speed: 600, size: 9, spread: 260, color: 0x163a5f, life: 1.4 }); }
    }
    if (F.anim === 'victory' && F.af === 18) { Effects.spawn('anvCrown', { p: [view.S.hF[0], view.S.hF[1] - 10], r: 80, life: 1.2 }); Sound.sfx('anvRise', 0.7); }
  },
  'land.ann'(F, view, e) { if ((e && e.v) > 500) { anvMistAt(F.x, 7, 0); if (view.extra) view.extra.land(e.v); Sound.sfx('anvRise', clamp(e.v / 3000, 0.15, 0.45)); } },
  'jump.ann'(F) { anvMistAt(F.x, 5, 0); anvSpikeRow(F.x - 20, F.x + 20, 3, 22, { w: 9, sweep: 0.03, life: 0.45 }); },
  'dash.ann'(F) { anvMistAt(F.x - F.face * 20, 6, -F.face); Effects.spawn('anvGlide', { x0: F.x - F.face * 70, x1: F.x, life: 0.6 }); },
  // o frio que se junta na mão antes do golpe
  anvFrostFx(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.22, r: 60, n: 12, color: ANV_CYAN_RGB }); },
  anvGlideFx(F) { Effects.spawn('anvGlide', { x0: F.x - F.face * 50, x1: F.x + F.face * 10, life: 0.55 }); anvMistAt(F.x - F.face * 20, 4, -F.face); },
  // os riscos da garra nascem na mão que golpeia e seguem o caminho dela em volta do ombro (nada atrás das costas)
  anvClawFx(F, view) { anvSwingArc(F, view, false, 62, 5, 0.16); },
  anvSlashFx(F, view) { anvSwingArc(F, view, true, 84, 6, 0.2); },
  anvKickFx(F, view) { const p = view.S.fF.slice(); anvMistAt(p[0], 3, F.face, p[1]); },
  anvBladeFx(F) { Effects.spawn('anvBlade', { x: F.x + F.face * 40, dir: F.face, life: 0.32 }); anvSpikeRow(F.x + F.face * 20, F.x + F.face * 110, 4, 50, { w: 16, sweep: 0.05, life: 0.5 }); if (anvK4()) Kairos.light(F.x + F.face * 70, -100, ANV_ICE_ARR, 260, 0.25, 0.7); },
  anvPalmFx(F) { anvSpikeRow(F.x + F.face * 50, F.x + F.face * 170, 5, 70, { w: 18, sweep: 0.08, life: 0.55, lean: F.face * 0.35 }); Camera.shake(3, 0.12); },
  anvCrownFx(F, view) { Effects.spawn('anvCrown', { p: [view.S.hF[0], view.S.hF[1] - 10], r: 74, life: 0.45 }); },
  anvStompFx(F) { anvSpikeRow(F.x + F.face * 50, F.x + F.face * 130, 4, 46, { w: 15, sweep: 0.06, life: 0.5 }); anvMistAt(F.x + F.face * 60, 6, F.face); },
  anvFanFx(F, view) { const h = view.S.hF; for (let i = 0; i < 5; i++) Effects.spawn('anvShards', { x: h[0], y: h[1], n: 2, dir: (F.face > 0 ? 30 : 150) + (i - 2) * 14 * F.face, spread: 10, speed: 640, size: 7, life: 0.4 }); },
  anvIcicleFx(F, view) { Effects.spawn('anvCrown', { p: [view.S.hF[0] + F.face * 10, view.S.hF[1] - 10], r: 56, life: 0.32 }); },
  anvSkateFx(F) { Effects.spawn('anvGlide', { x0: F.x - F.face * 90, x1: F.x + F.face * 20, life: 0.7 }); Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 5, alpha: 0.22 }); },
  anvMoonFx(F) { anvClawAt(F.x + F.face * 10, -90, F.face, 70, 90, -80, 10, 0.26); },
  anvStakeFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 6, alpha: 0.25 }); },
  anvBlockFx(F, view) { Effects.spawn('ring', { p: anvHand(view), r0: 40, r1: 8, w: 4, color: ANV_CYAN_RGB, life: 0.18 }); },
  anvNeedleFx(F, view) { const h = anvHand(view); Effects.spawn('ring', { p: h, r0: 6, r1: 60, w: 3, squash: 0.5, color: ANV_EDGE_RGB, life: 0.18 }); anvShardsAt(h[0], h[1], 4, F.face > 0 ? 0 : 180, 300, 4, 40); },
  anvGarraFx(F) { anvSpikeRow(F.x + F.face * 30, F.x + F.face * 90, 3, 40, { w: 14, sweep: 0.04, life: 0.45 }); Camera.shake(4, 0.14); },
  anvShardOutFx(F, view) { Effects.spawn('anvBodyShards', { pts: anvBodyPts(view.S), life: 0.32 }); anvMistAt(F.x, 8, 0); },
  anvEmergeFx(F, view) { Effects.spawn('anvBodyShards', { pts: anvBodyPts(view.S), in: 1, life: 0.2 }); anvSpikeRow(F.x - 60, F.x + 60, 6, 64, { w: 16, sweep: 0.04, taper: true, life: 0.55 }); if (anvK4()) Kairos.light(F.x, -80, ANV_ICE_ARR, 240, 0.25, 0.7); },
  anvShackleFx(F) { Effects.spawn('anvFrostRing', { x: F.x + F.face * 10, r: 135, n: 16, life: 0.8 }); anvSpikeRow(F.x - 120, F.x + 130, 10, 30, { w: 10, sweep: 0.12, life: 0.55 }); },
  anvThroneFx(F) { Effects.spawn('anvColumn', { x: F.x + F.face * 54, h: 250, w: 58, life: 0.55 }); anvMistAt(F.x + F.face * 54, 10, 0); Camera.shake(6, 0.2); if (anvK4()) Kairos.wave(F.x + F.face * 54, -60, { amp: 16, r: 260, life: 0.3 }); },
  anvVigilFx(F) { anvMistAt(F.x + F.face * 46, 8, F.face); },
  anvTombFx(F, view) {
    if (F.mv === 'HD') { Effects.spawn('anvTombShell', { slot: F.slot, view, life: 3 }); Effects.spawn('anvBlizzard', { slot: F.slot, life: 3 }); Effects.spawn('anvFrostRing', { x: F.x, r: ANV_TOMB_R, n: 22, life: 0.9, alpha: 0.7 }); }
    else Effects.spawn('anvTombstone', { slot: 1 - F.slot, view: anvFoeView(F), life: 0.9 });
  },
  anvTombBurstFx(F) {
    anvShardsAt(F.x, -110, 30, -90, 760, 9, 320); anvSpikeRow(F.x - 200, F.x + 200, 14, 80, { w: 18, sweep: 0.12, taper: true, life: 0.8 });
    Effects.spawn('ring', { p: [F.x, -100], r0: 30, r1: 280, w: 8, color: ANV_EDGE_RGB, life: 0.35 }); anvMistAt(F.x, 16, 0); Camera.shake(10, 0.3);
    if (anvK4()) { Kairos.wave(F.x, -100, { amp: 26, r: 420, life: 0.4 }); Kairos.debris('anvShard', F.x, -110, 8, { speed: 720, size: 9, spread: 300, color: 0x163a5f, life: 1.4 }); Kairos.light(F.x, -100, ANV_ICE_ARR, 360, 0.35, 0.9); }
  },
  anvChainFx(F, view) { Effects.spawn('anvChainLink', { av: view, bv: anvFoeView(F), life: 0.42 }); },
  anvMonoFx(F) { anvSpikeRow(F.x - 150, F.x + 150, 12, 58, { w: 16, sweep: 0.1, taper: true, life: 0.6 }); anvMistAt(F.x, 14, 0); Camera.shake(9, 0.26); if (anvK4()) Kairos.wave(F.x, -20, { amp: 18, r: 300, life: 0.32 }); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // um Fragmento nasce: o cristal sobe do chão com espinhos
  anvFrag(e) { anvSpikeRow(e.px - 26, e.px + 26, 3, 34, { w: 12, sweep: 0.03, life: 0.45 }); Sound.sfx('anvRise', 0.45, { pitch: 1.2 }); },
  // some (esfarelou com o tempo ou foi substituído): poeira de gelo e o estalo pequeno
  anvFragGone(e) {
    if (e.why === 'crumble' || e.why === 'replace') { anvShardsAt(e.px, e.py, 7, -90, 220, 5); anvMistAt(e.px, 5, 0); Sound.sfx('anvCrack', 0.4); }
  },
  // o estouro: espinhos radiais em volta do Fragmento
  anvBurst(e) {
    anvShardsAt(e.px, e.py, 16, -90, 620, 7, 340);
    Effects.spawn('anvStar', { p: [e.px, e.py], r: 70, n: 10, life: 0.24 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 16, r1: ANV_BURST_R, w: 6, color: ANV_EDGE_RGB, life: 0.26 });
    Sound.sfx('anvShatter', 0.8);
    if (e.why === 'mine') anvTag(e.px, e.py - 80, 'ESTILHAÇOU', '#dff8ff', 22);
    if (anvK4()) { Kairos.debris('anvShard', e.px, e.py, 5, { speed: 620, size: 8, spread: 300, color: 0x163a5f, life: 1.1 }); Kairos.light(e.px, e.py, ANV_ICE_ARR, 260, 0.25, 0.8); }
  },
  // o chute que arma o aríete: o estalo e o risco de velocidade
  anvRam(e) { Effects.spawn('anvStar', { p: [e.px, e.py], r: 30, n: 6, life: 0.14 }); Sound.sfx('anvKick', 0.6, { pitch: 0.8 }); },
  anvRamHit(e) { if (e.r === 'hit') anvTag(e.px, e.py - 80, 'ARÍETE', '#7fe3ff', 20); },
  // o Grilhão prendeu: as argolas nos tornozelos (seguem o rival enquanto o pé está preso)
  anvRoot(e, G) {
    const v = G.views[e.slot], O = G.M.fighters[e.slot];
    if (!Effects.list.some(x => x.type === 'anvShackle' && x.slot === e.slot && !x.done)) Effects.spawn('anvShackle', { slot: e.slot, view: v, life: 3 });
    anvTag(O.x, O.y - 230, 'GRILHÃO', '#7fe3ff', 22);
  },
  // emergiu na Garra: os cacos voltam, o chão espeta em volta
  anvEmerge(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('anvMist', { x: e.x0, n: 10, life: 0.8 });
    anvTag(F.x, F.y - 240, 'EMERGIU', '#dff8ff', 22);
    if (anvK4()) Kairos.shot('bump', { dir: F.face });
  },
  anvBlink(e) { anvMistAt(e.x0, 8, 0); anvMistAt(e.x1, 8, 0); Sound.sfx('anvShardOut', 0.6, { pitch: 1.2 }); },
  // a Lança cravou no chão
  anvLancaChao(e) { anvSpikeRow(e.px - 30, e.px + 30, 3, 40, { w: 12, sweep: 0.03, life: 0.5 }); anvShardsAt(e.px, -10, 6, -90, 300, 5); Sound.sfx('anvSpike', 0.5); },
});
