// Sigma: impactos, efeitos de golpe, eventos da mecânica e desenho dos projéteis (Lança de Fótons e onda gravitacional).
// Linguagem visual: LENTE GRAVITACIONAL (arcos finos de refração ciano-branco com contorno escuro), ESTILHAÇOS DE PRISMA
// (cristais escuros de obsidiana-platina girando no ar), RELÓGIOS TEMPORAIS (anéis de horas ciano-ouro) e CLARÕES DE
// BURACO BRANCO (estrela pura branca-ouro que irrompe para fora). Combos em fx/sigma-combo.js; supremo em fx/sigma-cine.js.
'use strict';

const sgmK4 = () => typeof Kairos !== 'undefined';
const SGM_FX_CYAN = [92, 225, 255], SGM_FX_VIOLET = [155, 109, 255], SGM_FX_GOLD = [255, 244, 196];
const SGM_FX_CYAN_S = '92,225,255', SGM_FX_VIOLET_S = '155,109,255', SGM_FX_GOLD_S = '255,244,196', SGM_FX_WHITE_S = '255,255,255';

// fragmento prismático 3D do Kairos
if (sgmK4()) {
  Kairos.defineKind('sgmShard', T => {
    const sh = new T.Shape();
    sh.moveTo(0, -1); sh.lineTo(0.55, -0.15); sh.lineTo(0, 1); sh.lineTo(-0.55, 0.15); sh.closePath();
    return new T.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false });
  });
}

Object.assign(MVFX_SFX, {
  sgmStepFx: ['sgmSweep', 0.15], sgmPalmFx: ['sgmPulse', 0.3], sgmPinchFx: ['sgmPinch', 0.35],
  sgmChargeFx: ['sgmLensHold', 0.3], sgmCrushFx: ['sgmCrush', 0.55], sgmRushFx: ['sgmWarp', 0.45],
  sgmGlideFx: ['sgmWarp', 0.55], sgmUpFx: ['sgmLift', 0.45], sgmKickFx: ['sgmKick', 0.35],
  sgmSweepFx: ['sgmSweep', 0.4], sgmOrbCastFx: ['sgmOrbCast', 0.75], sgmLanceCastFx: ['sgmLanceCast', 0.75],
  sgmWellFx: ['sgmOrbStable', 0.7], sgmRiftFx: ['sgmWhiteHole', 0.7], sgmWbPrepFx: ['sgmWbPrep', 0.85],
  sgmWbBurstFx: ['sgmWhiteHole', 0.9], sgmDomeFx: ['sgmDome', 0.85], sgmInvertFx: ['sgmInvert', 0.9],
  sgmMeteorFx: ['sgmWarp', 0.6], sgmQuakeFx: ['sgmCrush', 0.85], sgmZeroFx: ['sgmMerge', 0.8],
  sgmXCallFx: ['sgmXCall', 1], sgmXOpenFx: ['sgmWhiteHole', 1],
  sgmLcfLensFx: ['sgmOrbCast', 0.6], sgmLcfBurstFx: ['sgmMerge', 0.85], sgmLcdWellFx: ['sgmPinch', 0.65],
  sgmLcdEruptFx: ['sgmWhiteHole', 0.9], sgmLcuFreezeFx: ['sgmLensHold', 0.8], sgmLcuDropFx: ['sgmLensBoost', 0.85],
  sgmOrbitRingFx: ['sgmPulse', 0.4], sgmKcFinFx: ['sgmWarp', 0.75], sgmKcfGateFx: ['sgmLensBoost', 0.7],
  sgmKcdCrackFx: ['sgmCrush', 0.9], sgmKcuStepFx: ['sgmOrbStable', 0.55], sgmKcbAxisFx: ['sgmWhiteHole', 0.7],
  sgmVaultFx: ['sgmWbPrep', 0.5],
});
Object.assign(ELEMENT_SFX, {
  sgmCrush: 'sgmCrush', sgmWarpHit: 'sgmWarp', sgmOrbHit: 'sgmOrbHit',
  sgmMergeHit: 'sgmMerge', sgmWhiteHit: 'sgmWhiteHole', sgmXFinal: 'sgmXFinal',
});
Object.assign(PROJ_SFX, { sgmFoton: 'sgmLanceCast', sgmQuake: 'sgmCrush' });

// ---------- peças de efeito reutilizáveis ----------
// estrela de refração prismática (impacto seco de singularidade)
FXD.sgmPrismStar = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 42) * (0.55 + 0.65 * Ease.o(Math.min(1, k * 3)));
    const col = e.col || SGM_FX_CYAN_S, n = e.n || 4;
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    // cruz de estrela fina com contorno escuro (lê na neve e na lava)
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU + (e.rot || 0);
      const r = i % 2 ? R * 0.24 : R * (i % 4 === 0 ? 1.15 : 0.82);
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    poly(ctx, pts); ctx.closePath();
    ctx.fillStyle = `rgba(240,252,255,0.95)`; ctx.fill();
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 2.0; ctx.stroke();
    // anel fino de lente em volta
    ctx.strokeStyle = `rgba(${col},${0.9 * (1 - k)})`; ctx.lineWidth = 2.4;
    circle(ctx, x, y, R * (0.45 + 0.55 * k)); ctx.stroke();
    ctx.restore();
  },
};

// estilhaços de refração (prismas ciano-platina com contorno de tinta)
FXD.sgmShards = {
  layer: 'front', life: 0.65,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8;
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 180)) * DEG;
      const sp = (e.speed || 420) * (0.4 + rr() * 0.65);
      const x = e.x + Math.cos(a) * sp * age;
      const y = Math.min(-2, e.y + Math.sin(a) * sp * age + 680 * age * age);
      const sz = (e.size || 6) * (0.6 + rr() * 0.7), rot = rr() * TAU + age * (rr() - 0.5) * 18;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      poly(ctx, [[0, -sz], [sz * 0.55, 0], [0, sz], [-sz * 0.55, 0]]); ctx.closePath();
      ctx.fillStyle = i % 3 === 0 ? '#eef8ff' : i % 3 === 1 ? '#5ce1ff' : '#9b6dff'; ctx.fill();
      ctx.strokeStyle = '#090614'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// arco crescente de lente gravitacional (palmas e chutes de Sigma)
FXD.sgmArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 72, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG;
    const u = Ease.o(Math.min(1, k * 2.7));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.65 - k * 0.25));
    const W = (e.w || 16) * (1 - k * 0.45), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = e.fill || 'rgba(92,225,255,0.78)'; ctx.fill();
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(245,252,255,0.95)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    poly(ctx, outer.slice(4)); ctx.stroke();
    ctx.restore();
  },
};

// erupção de Buraco Branco: estrela ofuscante branca-ouro + anéis de Einstein atrás do lutador (para destacar a silhueta)
FXD.sgmWhiteBurst = {
  layer: 'back', life: 0.36,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 130) * Ease.o(Math.min(1, k * 1.6));
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    // clarão aditivo branco-ciano
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 2, x, y, R);
    g.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - k)})`);
    g.addColorStop(0.4, `rgba(${SGM_FX_GOLD_S},${0.65 * (1 - k)})`);
    g.addColorStop(0.75, `rgba(${SGM_FX_CYAN_S},${0.35 * (1 - k)})`);
    g.addColorStop(1, 'rgba(92,225,255,0)');
    ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
    ctx.restore();
    // dois anéis de Einstein com borda fina de tinta
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 5 * (1 - k * 0.5); circle(ctx, x, y, R * 0.85); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * (1 - k * 0.5); circle(ctx, x, y, R * 0.85); ctx.stroke();
    ctx.strokeStyle = `rgba(${SGM_FX_CYAN_S},${0.85 * (1 - k)})`; ctx.lineWidth = 2; circle(ctx, x, y, R * 1.15); ctx.stroke();
    // 4 raios finos em cruz branca
    const sp = R * 1.25 * (1 - k * 0.3);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6 * (1 - k);
    poly(ctx, [[x - sp, y], [x + sp, y]]); ctx.stroke();
    poly(ctx, [[x, y - sp * 0.85], [x, y + sp * 0.85]]); ctx.stroke();
    ctx.restore();
  },
};

// anel de relógio relativístico (Dilatação Temporal / Inversão Causal)
FXD.sgmClockRing = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const R = lerp(e.r0 || 24, e.r1 || 110, Ease.o(k)), col = e.col || SGM_FX_GOLD_S;
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 4.2; circle(ctx, x, y, R); ctx.stroke();
    ctx.strokeStyle = `rgba(${col},0.95)`; ctx.lineWidth = 2.2; circle(ctx, x, y, R); ctx.stroke();
    const spin = (e.rev ? -1 : 1) * k * 2.4;
    for (let i = 0; i < 8; i++) {
      const a = spin + i * TAU / 8;
      poly(ctx, [[x + Math.cos(a) * (R - 8), y + Math.sin(a) * (R - 8)], [x + Math.cos(a) * R, y + Math.sin(a) * R]]); ctx.stroke();
    }
    ctx.restore();
  },
};

// rastro de linha luminosa do teleporte entre saída e chegada do Buraco Branco
FXD.sgmWarpLine = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 6 * (1 - k * 0.5);
    poly(ctx, [[e.x0, e.y0], [e.x1, e.y1]]); ctx.stroke();
    ctx.strokeStyle = `rgba(${SGM_FX_CYAN_S},0.9)`; ctx.lineWidth = 3.5 * (1 - k * 0.5); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  },
};

// fenda gravitacional no chão
FXD.sgmGroundRift = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age) {
    const k = age / e.life, W = (e.w || 140) * Ease.o(Math.min(1, age * 8));
    ctx.save(); ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    ctx.fillStyle = '#090614';
    ctx.beginPath(); ctx.ellipse(e.x, -2, W * 0.5, 7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(${SGM_FX_CYAN_S},0.9)`; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(e.x, -2, W * 0.54, 9, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  },
};

// rótulo no mundo (COLAPSO BINÁRIO, BURACO BRANCO, TEMPO INVERTIDO, LENTE!)
FXD.sgmTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#090614'; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#d8f4ff'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function sgmTag(x, y, text, color, size = 22) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'sgmTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 220);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('sgmTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}

// ---------- impactos (FXP.hitTypes) ----------
function sgmHitCore(x, y, dir, dmg, s, big, col = SGM_FX_CYAN_S) {
  Effects.spawn('impact', { p: [x, y], size: (24 + dmg * 0.16) * s, color: col, spikeColor: '240,252,255', spikes: 6 + big * 2, dir: dir > 0 ? 0 : 180, spread: 145 });
  Effects.spawn('sgmPrismStar', { p: [x, y], r: (32 + dmg * 0.25) * s, col, n: 4 + big * 2, life: 0.18 + big * 0.04 });
  Effects.spawn('sgmShards', { x, y, n: Math.round(5 + dmg / 12), dir: dir > 0 ? -25 : -155, spread: 165, speed: 380 + dmg * 3, size: 5 + s, life: 0.6 });
  if (big >= 2) {
    if (sgmK4()) {
      Kairos.impactFrame(2, { ink: [9, 6, 20], paper: [216, 244, 255] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 22, r: 340, life: 0.34 });
      Kairos.light(x, y, SGM_FX_CYAN, 260, 0.28, 0.7);
    }
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 175, w: 6, color: col, life: 0.26 });
    Camera.shake(12, 0.3);
  }
}

Object.assign(FXP.hitTypes, {
  sgmPulse: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    Effects.spawn('sgmArc', { p: [x - dir * 46, y + 4], r: 52, face: dir, a0: 42, a1: -32, w: 13, life: 0.18 });
  },
  sgmPinch: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.0 + big * 0.2, big, SGM_FX_VIOLET_S);
    Effects.spawn('ring', { p: [x, y], r0: 54, r1: 6, w: 4, color: SGM_FX_VIOLET_S, life: 0.2 });
  },
  sgmCrush: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big, SGM_FX_VIOLET_S);
    Effects.spawn('ring', { p: [x, y], r0: 95, r1: 10, w: 6, color: SGM_FX_CYAN_S, life: 0.24 });
    Camera.shake(5 + big * 2, 0.18);
    if (sgmK4()) { Kairos.wave(x, y, { amp: 16, r: 260, life: 0.28 }); Kairos.debris('sgmShard', x, y, 4, { speed: 560, size: 8, spread: 190, color: 0x5ce1ff, life: 1 }); }
  },
  sgmWarpHit: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.3 + big * 0.22, big, SGM_FX_GOLD_S);
    Effects.spawn('sgmClockRing', { p: [x, y], r0: 18, r1: 120, col: SGM_FX_GOLD_S, life: 0.28 });
    Effects.spawn('speedlines', { dir, life: 0.16, n: 6, alpha: 0.25 });
    Camera.shake(5 + big * 2, 0.18);
  },
  sgmUp: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Effects.spawn('sgmArc', { p: [x - dir * 30, y + 36], r: 70, face: dir, a0: 110, a1: -75, w: 18, life: 0.22 });
    if (sgmK4()) Kairos.light(x, y, SGM_FX_CYAN, 220, 0.22, 0.55);
  },
  sgmKick: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    Effects.spawn('sgmArc', { p: [x - dir * 56, y - 6], r: 62, face: dir, a0: 78, a1: -36, w: 15, fill: 'rgba(155,109,255,0.75)', life: 0.2 });
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  sgmOrbHit: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big, SGM_FX_VIOLET_S);
    Effects.spawn('ring', { p: [x, y], r0: 66, r1: 8, w: 5, color: SGM_FX_CYAN_S, life: 0.22 });
    if (sgmK4()) Kairos.wave(x, y, { amp: 14, r: 220, life: 0.24 });
  },
  sgmMergeHit: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.55, 2, SGM_FX_GOLD_S);
    Effects.spawn('sgmWhiteBurst', { p: [x, y], r: 175, life: 0.42 });
    if (sgmK4()) { Kairos.wave(x, y, { amp: 28, r: 400, life: 0.4 }); Kairos.bloom(0.55, 0.35); }
  },
  sgmLanceHit: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big, SGM_FX_CYAN_S);
    Effects.spawn('speedlines', { dir, life: 0.12, n: 4, alpha: 0.2 });
  },
  sgmWhiteHit: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.15 + big * 0.18, big, SGM_FX_WHITE_S);
    Effects.spawn('ring', { p: [x, y], r0: 22, r1: 120, w: 4, color: SGM_FX_GOLD_S, life: 0.24 });
    Camera.shake(6 + big * 2, 0.2);
  },
  sgmTimeHit: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.2 + big * 0.15, big, SGM_FX_GOLD_S);
    Effects.spawn('sgmClockRing', { p: [x, y], r0: 22, r1: 130, rev: true, col: SGM_FX_GOLD_S, life: 0.35 });
  },
  sgmZeroBurst: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.5, 2, SGM_FX_CYAN_S);
    Effects.spawn('sgmWhiteBurst', { p: [x, y], r: 160, life: 0.36 });
  },
  sgmQuake: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 1.3, big, SGM_FX_VIOLET_S);
    Effects.spawn('sgmGroundRift', { x, w: 190, life: 1.1 });
    Camera.shake(8, 0.24);
  },
});

// ---------- desenho dos projéteis ----------
PROJ.sgmFoton.draw = (ctx, P, env) => {
  const t = env.time || 0, ang = Math.atan2(P.vy, P.vx || P.face);
  const warped = P.sgmWarp === 2, held = P.sgmWarp === 1 || P.sgmDil > 0;
  const len = warped ? 56 : 40, wid = warped ? 11 : 8;
  ctx.save(); ctx.translate(P.x, P.y);
  if (held) {
    // relógio temporal congelado em torno da lança
    const r = 26 + 3 * Math.sin(t * 16);
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 4; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.strokeStyle = '#fff4c4'; ctx.lineWidth = 2; circle(ctx, 0, 0, r); ctx.stroke();
  }
  ctx.rotate(ang);
  // halo aditivo
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.9);
  g.addColorStop(0, warped ? 'rgba(255,244,196,0.75)' : 'rgba(92,225,255,0.65)');
  g.addColorStop(1, 'rgba(92,225,255,0)');
  ctx.fillStyle = g; circle(ctx, 0, 0, len * 0.9); ctx.fill();
  ctx.restore();
  // corpo cristalino da Lança de Fótons com contorno de tinta
  poly(ctx, [[-len, 0], [-len * 0.25, -wid], [len, 0], [-len * 0.25, wid]]); ctx.closePath();
  ctx.fillStyle = warped ? '#fff4c4' : '#5ce1ff'; ctx.fill();
  ctx.strokeStyle = '#090614'; ctx.lineWidth = 2.2; ctx.stroke();
  poly(ctx, [[-len * 0.6, 0], [-len * 0.15, -wid * 0.45], [len * 0.8, 0], [-len * 0.15, wid * 0.45]]); ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();
};

PROJ.sgmQuake.draw = (ctx, P) => {
  const k = clamp(P.t / P.life, 0, 1), w = 150 * (0.5 + 0.5 * k);
  ctx.save(); ctx.globalAlpha = 1 - k * 0.7;
  ctx.strokeStyle = '#090614'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(P.x, -8, w, 16, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#5ce1ff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(P.x, -8, w, 16, 0, 0, TAU); ctx.stroke();
  ctx.restore();
};

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  sgmOrbSpawn(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 44, r1: 8, w: 4, color: SGM_FX_CYAN_S, life: 0.22 });
    Sound.sfx('sgmOrbCast', 0.75);
  },
  sgmOrbStable(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 12, r1: 68, w: 3, color: SGM_FX_VIOLET_S, life: 0.25 });
    Sound.sfx('sgmOrbStable', 0.55);
  },
  sgmOrbEnd(e) {
    if (e.why === 'clear') return;
    Effects.spawn('ring', { p: [e.px, e.py], r0: 36, r1: 4, w: 3, color: SGM_FX_CYAN_S, life: 0.2 });
  },
  sgmOrbPulse(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 14, r1: 110, w: 4, color: SGM_FX_CYAN_S, life: 0.26 });
  },
  sgmOrbReflected(e) {
    Effects.spawn('sgmPrismStar', { p: [e.px, e.py], r: 44, col: SGM_FX_GOLD_S, life: 0.22 });
    sgmTag(e.px, e.py - 56, 'REBATIDA', '#d8f4ff', 18);
  },
  sgmBinaryMerge(e) {
    Effects.spawn('sgmWhiteBurst', { p: [e.px, e.py], r: 190, life: 0.45 });
    Effects.spawn('sgmShards', { x: e.px, y: e.py, n: 14, spread: 360, speed: 520, size: 7, life: 0.75 });
    Sound.sfx('sgmMerge', 1);
    sgmTag(e.px, e.py - 72, 'COLAPSO BINÁRIO', '#fff4c4', 24);
    if (sgmK4()) { Kairos.wave(e.px, e.py, { amp: 28, r: 420, life: 0.4 }); Kairos.light(e.px, e.py, SGM_FX_GOLD, 320, 0.35, 0.8); }
  },
  sgmDomeOpen(e) {
    Effects.spawn('sgmClockRing', { p: [e.px, e.py], r0: 30, r1: e.r || 250, col: SGM_FX_CYAN_S, life: 0.45 });
    Sound.sfx('sgmDome', 0.9);
    sgmTag(e.px, e.py - 95, 'HORIZONTE TEMPORAL', '#5ce1ff', 21);
    if (sgmK4()) Kairos.wave(e.px, e.py, { amp: 14, r: 300, life: 0.3 });
  },
  sgmDomeEnd(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 230, r1: 20, w: 3, color: SGM_FX_CYAN_S, life: 0.25 });
  },
  sgmLensHold(e) {
    Effects.spawn('sgmClockRing', { p: [e.px, e.py], r0: 44, r1: 20, col: SGM_FX_GOLD_S, life: 0.22 });
    Sound.sfx('sgmLensHold', 0.65);
  },
  sgmLensBoost(e) {
    Effects.spawn('sgmWhiteBurst', { p: [e.px, e.py], r: 78, life: 0.24 });
    Sound.sfx('sgmLensBoost', 0.85);
    sgmTag(e.px, e.py - 56, 'LENTE RELATIVÍSTICA', '#fff4c4', 19);
  },
  sgmProjDilate(e) {
    Effects.spawn('sgmClockRing', { p: [e.px, e.py], r0: 40, r1: 22, col: SGM_FX_CYAN_S, life: 0.26 });
    Sound.sfx('sgmDilate', 0.55);
  },
  sgmTimeInvert(e) {
    Effects.spawn('sgmClockRing', { p: [e.px, e.py], r0: 18, r1: 95, rev: true, col: SGM_FX_GOLD_S, life: 0.34 });
    Effects.spawn('sgmWhiteBurst', { p: [e.px, e.py], r: 85, life: 0.26 });
    Sound.sfx('sgmInvert', 0.95);
    sgmTag(e.px, e.py - 60, 'TEMPO INVERTIDO', '#fff4c4', 22);
    if (sgmK4()) Kairos.wave(e.px, e.py, { amp: 18, r: 240, life: 0.28 });
  },
  sgmWbStart(e) {
    Effects.spawn('ring', { p: [e.x0, e.y0], r0: 70, r1: 4, w: 5, color: SGM_FX_VIOLET_S, life: 0.2 });
    Effects.spawn('ring', { p: [e.tx, e.ty || -95], r0: 6, r1: 58, w: 3, color: SGM_FX_WHITE_S, life: 0.22 });
  },
  sgmWhiteHole(e) {
    Effects.spawn('sgmWarpLine', { x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, life: 0.26 });
    Effects.spawn('sgmWhiteBurst', { p: [e.x1, e.y1], r: e.orb ? 170 : 125, life: 0.36 });
    Effects.spawn('sgmShards', { x: e.x1, y: e.y1, n: e.orb ? 12 : 7, spread: 360, speed: 460, size: 6, life: 0.55 });
    Sound.sfx('sgmWhiteHole', e.orb ? 1 : 0.8);
    if (e.orb) sgmTag(e.x1, e.y1 - 95, 'BURACO BRANCO', '#ffffff', 22);
    if (sgmK4()) { Kairos.wave(e.x1, e.y1, { amp: e.orb ? 24 : 16, r: 320, life: 0.32 }); Kairos.light(e.x1, e.y1, SGM_FX_GOLD, 280, 0.28, 0.75); }
  },
});

// ---------- efeitos por quadro e golpes (FXP.moves) ----------
Object.assign(FXP.moves, {
  'frame.sigma'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    // entrada: emerge de um estalo de Buraco Branco
    if (F.anim === 'intro' && (F.af === 26 || F.af === 46)) {
      Effects.spawn('sgmWhiteBurst', { p: [F.x, -100], r: F.af === 46 ? 135 : 70, life: 0.34 });
      Sound.sfx(F.af === 46 ? 'sgmWhiteHole' : 'sgmWbPrep', 0.7);
    }
    if (F.st === 'run' && t % 8 === 0) {
      Effects.spawn('ring', { p: [F.x - F.face * 18, -14], r0: 6, r1: 28, w: 2, squash: 0.4, color: SGM_FX_CYAN_S, life: 0.2 });
    }
  },
  'land.sigma'(F, view, e) {
    if ((e && e.v) > 580) {
      if (view.extra) view.extra.land(e.v);
      Effects.spawn('ring', { p: [F.x, -4], r0: 10, r1: 68, w: 3, squash: 0.35, color: SGM_FX_CYAN_S, life: 0.22 });
    }
  },
  'jump.sigma'(F) { Effects.spawn('ring', { p: [F.x, -4], r0: 8, r1: 52, w: 3, squash: 0.35, color: SGM_FX_CYAN_S, life: 0.2 }); },
  'dash.sigma'(F) { Effects.spawn('ring', { p: [F.x - F.face * 20, -90], r0: 12, r1: 56, w: 3, squash: 0.5, color: SGM_FX_CYAN_S, life: 0.2 }); },
  sgmStepFx(F) { Effects.spawn('ring', { p: [F.x - F.face * 14, -6], r0: 6, r1: 34, w: 2, squash: 0.35, color: SGM_FX_CYAN_S, life: 0.18 }); },
  sgmPalmFx(F, view) { const h = view && view.S ? view.S.hF.slice() : [F.x + F.face * 50, F.y - 110]; Effects.spawn('sgmPrismStar', { p: h, r: 26, life: 0.14 }); },
  sgmPinchFx(F, view) { const h = view && view.S ? view.S.hB.slice() : [F.x + F.face * 50, F.y - 105]; Effects.spawn('ring', { p: h, r0: 36, r1: 6, w: 3, color: SGM_FX_VIOLET_S, life: 0.16 }); },
  sgmChargeFx(F, view) { const p = view && view.S ? view.S.sh.slice() : [F.x, F.y - 115]; Effects.spawn('ring', { p, r0: 46, r1: 8, w: 3, color: SGM_FX_CYAN_S, life: 0.2 }); },
  sgmCrushFx(F) { Effects.spawn('ring', { p: [F.x + F.face * 74, F.y - 105], r0: 84, r1: 8, w: 5, color: SGM_FX_VIOLET_S, life: 0.22 }); },
  sgmRushFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.24 }); },
  sgmGlideFx(F) { Effects.spawn('sgmArc', { p: [F.x + F.face * 34, F.y - 105], r: 78, face: F.face, a0: -60, a1: 50, w: 18, life: 0.22 }); },
  sgmUpFx(F) { Effects.spawn('sgmArc', { p: [F.x + F.face * 30, F.y - 90], r: 74, face: F.face, a0: 100, a1: -80, w: 16, life: 0.22 }); },
  sgmKickFx(F, view) { const p = view && view.S ? view.S.fF.slice() : [F.x + F.face * 50, F.y - 80]; Effects.spawn('ring', { p, r0: 8, r1: 38, w: 2.5, color: SGM_FX_VIOLET_S, life: 0.16 }); },
  sgmSweepFx(F) { Effects.spawn('sgmGroundRift', { x: F.x + F.face * 68, w: 96, life: 0.55 }); },
  sgmOrbCastFx(F, view) { const h = view && view.S ? view.S.hF.slice() : [F.x + F.face * 58, F.y - 115]; Effects.spawn('ring', { p: h, r0: 42, r1: 8, w: 4, color: SGM_FX_CYAN_S, life: 0.2 }); },
  sgmLanceCastFx(F, view) { const h = view && view.S ? view.S.hF.slice() : [F.x + F.face * 58, F.y - 112]; Effects.spawn('sgmPrismStar', { p: h, r: 38, life: 0.18 }); },
  sgmWellFx(F) { Effects.spawn('sgmGroundRift', { x: F.x + F.face * 140, w: 120, life: 0.8 }); },
  sgmRiftFx(F) { Effects.spawn('sgmWhiteBurst', { p: [F.x, -16], r: 95, life: 0.28 }); },
  sgmWbPrepFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 100], r0: 76, r1: 4, w: 5, color: SGM_FX_CYAN_S, life: 0.18 }); },
  sgmWbBurstFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 100], r0: 14, r1: 115, w: 3.5, color: SGM_FX_CYAN_S, life: 0.24 }); },
  sgmDomeFx(F) { Effects.spawn('sgmClockRing', { p: [F.x + F.face * 150, F.y - 105], r0: 24, r1: 245, col: SGM_FX_CYAN_S, life: 0.36 }); },
  sgmInvertFx(F) { Effects.spawn('sgmClockRing', { p: [F.x + F.face * 65, F.y - 105], r0: 140, r1: 18, rev: true, col: SGM_FX_GOLD_S, life: 0.3 }); },
  sgmMeteorFx(F) { Effects.spawn('speedlines', { dir: 1, life: 0.2, n: 5, alpha: 0.22 }); },
  sgmQuakeFx(F) { Effects.spawn('sgmGroundRift', { x: F.x, w: 200, life: 1.1 }); Camera.shake(9, 0.26); if (sgmK4()) Kairos.wave(F.x, -20, { amp: 16, r: 260, life: 0.3 }); },
  sgmZeroFx(F) { Effects.spawn('sgmWhiteBurst', { p: [F.x + F.face * 86, F.y - 105], r: 145, life: 0.32 }); },
});
