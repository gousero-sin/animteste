// Feiticeira do Caos (versão final) — impactos, projéteis e os eventos da mesa.
// Linguagem: PAPEL E SORTE. O corte é um arco carmesim com fio rosado e cartas que voam girando; o pesado é o maço que
// estoura em leque; o salto agulha deixa um estalo em estrela; os naipes (♠ ♥ ♦ ♣) saltam do impacto; o ouro velho é a
// roleta (aros, fichas, rodo de luz). A mesa fala sempre por cima da cabeça dela: a face nova, DUPLA, SETE, AZAR.
// Combos fluidos em fx/hex-combo.js; o supremo em fx/hex-cine.js.
'use strict';

const fcxK4 = () => typeof Kairos !== 'undefined';
const FCX_SUITS = ['♠', '♥', '♦', '♣'];
const FCX_CRIMSON_ARR = [200, 20, 63], FCX_GOLD_ARR = [232, 181, 90], FCX_ROSE_ARR = [255, 198, 207], FCX_BONE_ARR = [239, 227, 207];
// a carta 3D do Kairos: uma lâmina fina
if (fcxK4()) Kairos.defineKind('fcxCard', T => new T.BoxGeometry(0.7, 1, 0.04));

Object.assign(PROJ_SFX, { fcxChip: 'fcxChip', fcxDie: 'fcxThrow', fcxCard: 'fcxFlick', fcxChipRoll: 'fcxChip', fcxSpark: 'fcxSeven', fcxDeuce: 'fcxBounce', fcxCage: 'fcxPair', fcxBlock: 'fcxPair', fcxNeedles: 'fcxPair', fcxBigDie: 'fcxPair', fcxSnake: 'fcxJinx' });
Object.assign(MVFX_SFX, {
  fcxCardArc: ['fcxFlick', 0.3], fcxGloveFx: ['fcxDeck', 0.25], fcxRiffleFx: ['fcxRiffle', 0.6], fcxDeckSlam: ['fcxDeck', 0.5], fcxHeelFx: ['fcxHeel', 0.5],
  fcxAceFx: ['fcxFlick', 0.6], fcxFlipArc: ['fcxFlick', 0.4], fcxHeelArc: ['fcxHeel', 0.35], fcxSkirtSweep: ['fcxWheel', 0.4], fcxChipLoad: ['fcxChip', 0.3],
  fcxChipFlick: ['fcxFlick', 0.4], fcxRiver: ['fcxRiffle', 0.5], fcxShake: ['fcxThrow', 0.7], fcxWheelFx: ['fcxWheel', 0.7], fcxWheelSpin: ['fcxChip', 0.3],
  fcxFlipFx: ['fcxFlip', 0.8], fcxHeelStamp: ['fcxHeel', 0.9], fcxRingRise: ['fcxWheel', 0.6], fcxRakeFx: ['fcxRake', 0.8], fcxCardThrow: ['fcxFlick', 0.6],
  fcxDiveFx: ['fcxHeel', 0.4], fcxChipDrop: ['fcxChip', 0.6], fcxXCall: ['fcxXSpin', 0.4], fcxSnapFx: ['fcxXClick', 0.8], fcxAnkleChip: ['fcxChip', 0.4],
  fcxHeartsFx: ['fcxDeck', 0.7], fcxDealFx: ['fcxFlick', 0.3],
});
Object.assign(ELEMENT_SFX, { fcxCut: 'fcxFlick', fcxHeel: 'fcxHeel', fcxDeckHit: 'fcxDeck', fcxChip: 'fcxChip', fcxDieHit: 'fcxBounce', fcxGold: 'fcxWheel', fcxXBlast: 'fcxXBlast' });

// ---------- peças ----------
// uma carta (frente osso com o naipe, ou verso carmesim com fio de ouro), contorno de tinta
function fcxCardShape(ctx, x, y, w, h, rot, faceUp, suit, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, 1);
  fcxPoly(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], faceUp ? FCX_BONE : FCX_CRIMSON, FCX_INK, 1.6);
  if (faceUp) {
    ctx.fillStyle = suit === 1 || suit === 2 ? FCX_CRIMSON : FCX_INK;
    ctx.font = `700 ${Math.round(h * 0.55)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(FCX_SUITS[suit || 0], 0, 1);
  } else {
    ctx.strokeStyle = FCX_GOLD_HI; ctx.lineWidth = 1; ctx.strokeRect(-w / 2 + 2.5, -h / 2 + 2.5, w - 5, h - 5);
    ctx.beginPath(); ctx.moveTo(0, -h / 2 + 5); ctx.lineTo(w / 2 - 5, 0); ctx.lineTo(0, h / 2 - 5); ctx.lineTo(-w / 2 + 5, 0); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}
// a ficha de cassino carmesim e ouro (de chapa: achatada pelo giro)
function fcxChipShape(ctx, x, y, r, spin, rot = 0) {
  const k = Math.max(0.18, Math.abs(Math.cos(spin)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, 1);
  ctx.fillStyle = FCX_CRIMSON; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = FCX_GOLD_HI; ctx.lineWidth = r * 0.28; ctx.setLineDash([r * 0.5, r * 0.36]); circle(ctx, 0, 0, r * 0.82); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = FCX_GOLD; circle(ctx, 0, 0, r * 0.42); ctx.fill();
  ctx.strokeStyle = FCX_INK; ctx.lineWidth = 1.6 / k; circle(ctx, 0, 0, r); ctx.stroke();
  ctx.restore();
}
// cartas que voam girando a partir de um ponto
FXD.fcxCardBurst = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 6;
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * (e.spread || 160) * DEG, sp = (e.speed || 420) * (0.4 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age, y = e.y + Math.sin(a) * sp * age + 900 * age * age, k = age / e.life;
      ctx.globalAlpha = 1 - k * k;
      fcxCardShape(ctx, x, y, 12 * (e.size || 1), 17 * (e.size || 1), rr() * TAU + age * (6 + rr() * 8), rr() < 0.5, (rr() * 4) | 0, Math.abs(Math.cos(age * 9 + i)) * 0.8 + 0.2);
    }
  },
};
// o arco do corte da carta: carmesim por dentro, fio rosado por fora
FXD.fcxArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 80, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.4));
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG, end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.7 - k * 0.2));
    const W = (e.w || 12) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]); outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || FCX_CRIMSON_RGB},0.85)`; ctx.fill();
    ctx.strokeStyle = FCX_INK; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.95)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, outer.slice(4)); ctx.stroke();
  },
};
// o estalo do salto: estrela fina de quatro pontas
FXD.fcxStar = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 40) * (0.5 + Ease.o(k) * 0.7);
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + (e.rot || 0.4), c = Math.cos(a), s = Math.sin(a);
      fcxPoly(ctx, [[x - s * 4, y + c * 4], [x + c * R, y + s * R], [x + s * 4, y - c * 4]], `rgba(${e.rgb || FCX_ROSE_RGB},0.95)`, null);
    }
    ctx.fillStyle = '#fff'; circle(ctx, x, y, 4 * (1 - k)); ctx.fill();
  },
};
// naipes que saltam do impacto
FXD.fcxSuits = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 4, k = age / e.life;
    ctx.globalAlpha = 1 - k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * 140 * DEG, sp = 260 + rr() * 220, su = (rr() * 4) | 0;
      const x = e.x + Math.cos(a) * sp * age, y = e.y + Math.sin(a) * sp * age + 500 * age * age, sz = (e.size || 22) * (1 - k * 0.3);
      ctx.font = `700 ${Math.round(sz)}px serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = FCX_INK; ctx.strokeText(FCX_SUITS[su], x, y);
      ctx.fillStyle = su === 1 || su === 2 ? FCX_CRIMSON : FCX_BONE; ctx.fillText(FCX_SUITS[su], x, y);
    }
  },
};
// texto no mundo (a face nova, DUPLA, SETE, AZAR, o nome do lance); FCX_TAG_TOP é a fração da tela que a HUD ocupa
const FCX_TAG_TOP = 0.15;
FXD.fcxTag = {
  life: 1.1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    const pop = 1 + 0.25 * Math.max(0, 1 - k * 6), size = Math.round((e.size || 24) * pop);
    ctx.font = `700 ${size}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    // nunca sobe para cima da HUD do topo (barra de vida e nome): com a câmera perto, o rótulo desce para baixo dela
    let ty = y - k * 24;
    const m = ctx.getTransform(), top = ctx.canvas.height * FCX_TAG_TOP + size * m.d;
    if (m.d > 0 && m.b * x + m.d * ty + m.f < top) ty = (top - m.b * x - m.f) / m.d;
    ctx.lineWidth = 6; ctx.strokeStyle = FCX_INK; ctx.strokeText(e.text, x, ty);
    ctx.fillStyle = e.color || FCX_BONE; ctx.fillText(e.text, x, ty);
  },
};
// o alvo do Par de Quadras: uma mira de quatro pintas no chão sob o rival, que aperta até os blocos caírem
FXD.fcxMark = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const k = age / e.life, M = env.M, O = M && M.fighters ? M.fighters[e.target] : null;
    if (!O) return;
    const x = O.x, r = lerp(110, 56, Ease.o(Math.min(1, k * 1.6))), a = (k < 0.1 ? k / 0.1 : 1) * (1 - Math.max(0, (k - 0.8) / 0.2));
    ctx.save(); ctx.globalAlpha = a * (0.75 + 0.25 * Math.sin(age * 30));
    ctx.translate(x, -3); ctx.scale(1, 0.2);
    ctx.strokeStyle = FCX_INK; ctx.lineWidth = 9; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.strokeStyle = FCX_CRIMSON; ctx.lineWidth = 5; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.fillStyle = FCX_BONE;
    for (const [px, py] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { circle(ctx, px * r * 0.42, py * r * 0.42, 9); ctx.fill(); }
    ctx.restore();
  },
};
// o aro de ouro da roleta que sobe do chão (A Casa Sempre Ganha) ou se abre (a roda)
FXD.fcxRing = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 90) * (e.rise ? 1 : 0.4 + Ease.o(k) * 0.8), lift = e.rise ? Ease.o(Math.min(1, k * 2)) * e.rise : 0;
    ctx.globalAlpha = 1 - k * k;
    ctx.save(); ctx.translate(x, y - lift); ctx.scale(1, e.flat || 0.3);
    ctx.strokeStyle = FCX_INK; ctx.lineWidth = 12; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = FCX_GOLD; ctx.lineWidth = 8; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = FCX_GOLD_HI; ctx.lineWidth = 2; circle(ctx, 0, 0, R - 2); ctx.stroke();
    ctx.fillStyle = FCX_CRIMSON;
    for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + age * 4; ctx.fillRect(Math.cos(a) * R - 2, Math.sin(a) * R - 2, 4, 4); }
    ctx.restore();
  },
};
// o rodo de luz dourada (Rapa da Mesa): uma lâmina de luz que varre rente e volta
FXD.fcxRake = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, f = e.face || 1, M = env.M, F = M && M.fighters ? M.fighters[e.slot] : null, x0 = F ? F.x : e.x;
    const reach = 280 * (k < 0.35 ? Ease.o(k / 0.35) : 1 - Ease.io((k - 0.35) / 0.65) * 0.75), x = x0 + f * reach;
    ctx.globalAlpha = 1 - k * k;
    const g = ctx.createLinearGradient(x0, 0, x, 0);
    g.addColorStop(0, `rgba(${FCX_GOLD_RGB},0)`); g.addColorStop(1, `rgba(${FCX_GOLD_RGB},0.6)`);
    ctx.fillStyle = g; ctx.fillRect(Math.min(x0, x), -24, Math.abs(x - x0), 18);
    fcxPoly(ctx, [[x, -90], [x + f * 10, -90], [x + f * 10, -4], [x - f * 26, -4], [x - f * 26, -14], [x, -14]], `rgba(${FCX_GOLD_RGB},0.95)`, FCX_INK, 1.6);
    fcxGlowAt(ctx, [x, -40], 60, 0.6, FCX_GOLD_RGB);
  },
};

// ---------- ajudas ----------
const fcxTag = (x, y, text, color, size = 24) => Effects.spawn('fcxTag', { p: [x, y], text, color, size, life: 1.1 });
const fcxHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const fcxHeadOf = (F, view) => (view && view.S && view.S.head ? view.S.head.slice() : [F.x, F.y - 170]);
function fcxSparkle(x, y, n = 6, rgb = FCX_GOLD_ARR) { Particles.burst(PT.STREAK, x, y, n, { spread: 360, speed: 380, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb }); }
function fcxFelt(x, y, n = 5) { Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 160, speed: 220, size: 12, flat: 0.4, rise: 3, life: 0.45, alpha: 0.25, grow: 1.5, drag: 3.4, rgb: [90, 20, 40] }); }

// ---------- impactos ----------
function fcxHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 30 * s, color: FCX_CRIMSON_RGB, spikeColor: FCX_ROSE_RGB, spikes: 8 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  if (big >= 2) {
    if (fcxK4()) { Kairos.impactFrame(2, { ink: [18, 10, 14], paper: [255, 214, 222] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 }); }
    Effects.spawn('fcxCardBurst', { x, y, n: 10, dir: dir > 0 ? -50 : -130, spread: 200, speed: 620, life: 0.9 });
    Effects.spawn('fcxSuits', { x, y, n: 6, dir: dir > 0 ? -60 : -120 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  fcxCut: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big); Effects.spawn('fcxArc', { p: [x - dir * 34, y], r: 46, face: dir, a0: -70, a1: 60, w: 9, life: 0.16 }); Effects.spawn('fcxCardBurst', { x, y, n: 2, dir: dir > 0 ? -40 : -140, speed: 300, size: 0.8, life: 0.5 }); },
  fcxSlap: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.8, big); Effects.spawn('fcxStar', { p: [x, y], r: 34, rot: 0.2 }); },
  fcxDeckHit: (x, y, dir, big, dmg) => {
    fcxHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big);
    Effects.spawn('fcxCardBurst', { x, y, n: 9, dir: dir > 0 ? -40 : -140, spread: 180, speed: 560, life: 0.8 });
    if (fcxK4() && big) Kairos.debris('fcxCard', x, y, 5, { speed: 520, size: 9, spread: 220, color: 0xc8143f, life: 1.1 });
    if (big) Camera.shake(6 + big * 3, 0.2);
  },
  fcxAce: (x, y, dir, big, dmg) => {
    fcxHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big);
    Effects.spawn('fcxArc', { p: [x - dir * 60, y], r: 90, face: dir, a0: -20, a1: 20, w: 16, life: 0.2 });
    Effects.spawn('fcxSuits', { x, y, n: 3, dir: dir > 0 ? -30 : -150, size: 28 });
  },
  fcxHeel: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.9 + big * 0.25, big); Effects.spawn('fcxStar', { p: [x, y], r: 44 + big * 14 }); },
  fcxChip: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.8, big); fcxSparkle(x, y, 7); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60, w: 3, color: FCX_GOLD_RGB, life: 0.16 }); },
  fcxCards: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.9, big); Effects.spawn('fcxCardBurst', { x, y, n: 5, dir: dir > 0 ? -20 : -160, spread: 90, speed: 520, life: 0.6 }); },
  fcxDieHit: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.9, big); Effects.spawn('fcxStar', { p: [x, y], r: 30, rgb: FCX_GOLD_RGB }); fcxSparkle(x, y, 5, FCX_BONE_ARR); },
  fcxWheelHit: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.85, big); Effects.spawn('fcxArc', { p: [x, y], r: 60, face: dir, a0: -160, a1: 160, w: 8, rgb: FCX_GOLD_RGB, life: 0.18 }); },
  fcxGold: (x, y, dir, big, dmg) => {
    fcxHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Effects.spawn('fcxRing', { p: [x, y], r: 70 + big * 20, flat: 0.32, life: 0.3 });
    if (fcxK4() && big) Kairos.light(x, y, [232, 181, 90], 260, 0.25, 0.6);
  },
  fcxFlipHit: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.7, big); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 80, w: 4, squash: 0.4, color: FCX_ROSE_RGB, life: 0.2 }); },
  fcxSnapHit: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1, 0); Effects.spawn('fcxStar', { p: [x, y], r: 90, rgb: FCX_GOLD_RGB }); },
  fcxDealt: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.7, big); Effects.spawn('fcxCardBurst', { x, y, n: 1, dir: -90, spread: 30, speed: 200, size: 1.2, life: 0.5 }); },
  fcxBurst: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1.4, Math.max(2, big)); Effects.spawn('fcxSuits', { x, y, n: 8, size: 30 }); },
  fcxSpark: (x, y, dir, big, dmg) => { fcxSparkle(x, y, 8, [255, 120, 150]); Effects.spawn('fcxStar', { p: [x, y], r: 30, rgb: '255,120,150' }); Sound.sfx('fcxSeven', 0.25); },
  fcxSnake: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.9, big); Effects.spawn('ring', { p: [x, -6], r0: 20, r1: 110, w: 6, squash: 0.2, color: '30,10,20', life: 0.3 }); },
  fcxCage: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 0.8, big); fcxSparkle(x, y, 6, FCX_ROSE_ARR); },
  fcxCageSnap: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1.2, 1); Effects.spawn('fcxStar', { p: [x, y], r: 110, rgb: FCX_ROSE_RGB }); },
  fcxBlock: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1.3, big); Camera.shake(9, 0.25); Particles.burst(PT.DEBRIS, x, y, 8, { spread: 360, speed: 420, size: 6, life: 0.8, drag: 0.6, grav: 1500, rgb: [232, 220, 200] }); },
  fcxNeedle: (x, y, dir, big, dmg) => { fcxSparkle(x, y, 3, FCX_BONE_ARR); Effects.spawn('impact', { p: [x, y], size: 16, color: FCX_ROSE_RGB, spikes: 5 }); },
  fcxNeedleLast: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1.3, 1); Effects.spawn('fcxStar', { p: [x, y], r: 100, rgb: '239,227,207' }); },
  fcxBigDie: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1.4, big); Camera.shake(10, 0.3); if (fcxK4()) Kairos.wave(x, y, { amp: 16, r: 260, life: 0.3 }); },
  fcxChipBig: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1.3, Math.max(2, big)); fcxSparkle(x, y, 14); },
});

// ---------- projéteis ----------
PROJ.fcxChip.draw = (ctx, P, x, y) => {
  ctx.save();
  for (let i = 1; i <= 4; i++) { ctx.globalAlpha = 0.25 - i * 0.05; fcxChipShape(ctx, x - P.face * i * 12, y, 12, P.t * 0.9 - i * 0.3); }
  ctx.globalAlpha = 1; fcxChipShape(ctx, x, y, 13, P.t * 0.9);
  fcxGlowAt(ctx, [x, y], 26, 0.5);
  ctx.restore();
};
if (PROJ.fcxDie) PROJ.fcxDie.draw = (ctx, P, x, y) => { fcxDrawDie(ctx, x, y, 1.05, P.pip, P.i === 1, P.spin || 0, 1, P.pip, 1); };
PROJ.fcxCard.draw = (ctx, P, x, y) => {
  if (P.stuck) {
    // cravada: a lâmina de pé no chão, tremendo
    const k = P.stuck / 30, wob = Math.sin(P.t * 2.4) * 0.06 * k;
    ctx.save(); ctx.globalAlpha = Math.min(1, P.stuck / 8);
    fcxCardShape(ctx, x, y - 6, 34, 52, P.face * 0.35 + wob, true, 0, 1);
    ctx.restore(); return;
  }
  fcxCardShape(ctx, x, y, 34, 52, P.face * 0.8, P.t % 8 < 4, 0, Math.abs(Math.cos(P.t * 0.4)) * 0.7 + 0.3);
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.6)`; ctx.lineWidth = 3; poly(ctx, [[x - P.face * 50, y - 54], [x, y]]); ctx.stroke();
};
PROJ.fcxChipRoll.draw = (ctx, P, x, y) => { fcxChipShape(ctx, x, y, 14, 1.4, P.t * 0.6 * P.face); };
PROJ.fcxSpark.draw = (ctx, P, x, y) => {
  if (P.t <= P.delay) { ctx.save(); ctx.globalAlpha = P.t / P.delay; fcxGlowAt(ctx, [x, y], 16, 0.8); ctx.restore(); return; }
  ctx.save(); fcxGlowAt(ctx, [x, y], 22, 0.9);
  ctx.fillStyle = '#fff'; circle(ctx, x, y, 4); ctx.fill();
  ctx.strokeStyle = `rgba(255,120,150,0.8)`; ctx.lineWidth = 3; poly(ctx, [[x, y], [x - P.vx * 0.03, y - P.vy * 0.03]]); ctx.stroke();
  ctx.restore();
};
PROJ.fcxSnake.draw = (ctx, P, x) => {
  // o olho negro abre no chão: pálpebra carmesim, íris de obsidiana, pupila de cobra
  const open = clamp(P.t / 10, 0, 1) * (1 - clamp((P.t - 36) / 8, 0, 1));
  ctx.save(); ctx.translate(x, -4); ctx.scale(1, 0.3);
  fcxPoly(ctx, [[-90, 0], [0, -60 * open - 4], [90, 0], [0, 60 * open + 4]], FCX_CRIMSON_DEEP, FCX_INK, 4);
  ctx.fillStyle = '#100a12'; circle(ctx, 0, 0, 42 * open); ctx.fill();
  ctx.fillStyle = FCX_GOLD_HI; ctx.beginPath(); ctx.ellipse(0, 0, 7 * open, 36 * open, 0, 0, TAU); ctx.fill();
  ctx.restore();
  if (open > 0.5) fcxGlowAt(ctx, [x, -10], 70, open * 0.4);
};
PROJ.fcxDeuce.draw = (ctx, P, x, y) => { fcxDrawDie(ctx, x, y, 0.6, 2, P.k % 2 === 1, P.spin, 1, 2, 1); };
PROJ.fcxCage.draw = (ctx, P, x, y) => {
  // a gaiola de fios: seis fios de ouro que fecham num domo, presos às três pintas do terno
  const close = Ease.o(clamp(P.t / 8, 0, 1)), fade = 1 - clamp((P.t - 42) / 8, 0, 1);
  ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const u = i / 6 - 0.5, bx = x + u * 150, top = [x + u * 30 * (1 - close), y - 130 - (1 - close) * 60];
    ctx.strokeStyle = FCX_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, y + 100); ctx.quadraticCurveTo(x + u * 160, y - 60, top[0], top[1]); ctx.stroke();
    ctx.strokeStyle = i % 2 ? FCX_GOLD_HI : `rgba(${FCX_ROSE_RGB},0.95)`; ctx.lineWidth = 2.4; ctx.stroke();
  }
  for (let k = 0; k < 3; k++) { const p = [x + (k - 1) * 46, y + 100 - k * 4]; ctx.fillStyle = FCX_BONE; circle(ctx, p[0], p[1], 7); ctx.fill(); ctx.strokeStyle = FCX_INK; ctx.lineWidth = 2; circle(ctx, p[0], p[1], 7); ctx.stroke(); }
  ctx.restore();
};
PROJ.fcxBlock.draw = (ctx, P, x, y) => {
  // o bloco de mármore com quatro pintas; a sombra no chão marca onde cai e cresce enquanto ele desce
  if (!P.landed) {
    const u = clamp(1 + (y + 48) / 340, 0.2, 1), a = P.t <= P.delay ? 0.5 * P.t / Math.max(1, P.delay) : 0.5;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, -2, 54 * u, 10 * u, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = a * 1.4; ctx.strokeStyle = `rgba(${FCX_CRIMSON_RGB},0.9)`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, -2, 60, 11, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  fcxDrawDie(ctx, x, y, 2.8, 4, P.k === 1, 0, 1, 4, 1);
};
PROJ.fcxNeedles.draw = (ctx, P, x, y) => {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + P.t * 0.3, r = 30 + (i % 3) * 8, px = x + Math.cos(a) * r * 0.5, py = y + Math.sin(a) * r;
    ctx.strokeStyle = FCX_INK; ctx.lineWidth = 4; poly(ctx, [[px - P.face * 26, py], [px + P.face * 8, py]]); ctx.stroke();
    ctx.strokeStyle = FCX_BONE; ctx.lineWidth = 2; poly(ctx, [[px - P.face * 26, py], [px + P.face * 8, py]]); ctx.stroke();
    ctx.fillStyle = '#ff3a66'; circle(ctx, px - P.face * 26, py, 2.6); ctx.fill();
  }
  ctx.restore();
};
PROJ.fcxBigDie.draw = (ctx, P, x, y) => { fcxDrawDie(ctx, x, y + 6, 4.4, 6, false, (P.roll || 0) % (Math.PI / 2) - Math.PI / 4, 1, 6, 1); };

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o salto que estala no andar e na corrida, a entrada e a vitória
  'frame.hex'(F, view) {
    if (!view || !view.S) return;
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    if ((F.st === 'walk' || F.st === 'run') && t % (F.st === 'run' ? 9 : 16) === 0) { Effects.spawn('fcxStar', { p: [S.fF[0], -2], r: 14, life: 0.12 }); Sound.sfx('fcxHeel', F.st === 'run' ? 0.25 : 0.15); }
    if (F.anim === 'intro') {
      if (F.af === 18) Effects.spawn('fcxCardBurst', { x: S.hF[0], y: S.hF[1], n: 14, dir: -90, spread: 200, speed: 520, life: 1 });
      if (F.af === 52) { fcxSparkle(S.neck[0], S.neck[1] - 40, 10); Sound.sfx('fcxBounce', 0.6); }
    }
    if (F.anim === 'victory' && F.af === 64) { const h = S.hF; Effects.spawn('fcxTag', { p: [h[0], h[1] - 40], text: '6', color: FCX_BONE, size: 36, life: 1.4 }); Sound.sfx('fcxPair', 0.7); }
  },
  'land.hex'(F, view, e) { const v = e && e.v ? e.v : 600; if (view && view.extra && view.extra.land) view.extra.land(v); Sound.sfx('fcxHeel', 0.4); },
  'jump.hex'(F) { Effects.spawn('fcxStar', { p: [F.x, -2], r: 20, life: 0.14 }); },
  'dash.hex'(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxCardBurst', { x: h[0], y: h[1], n: 2, dir: F.face > 0 ? 160 : 20, spread: 40, speed: 260, size: 0.8, life: 0.4 }); },

  fcxCardArc(F, view) { const sh = view.S.sh, h = fcxHandOf(view); Effects.spawn('fcxArc', { p: sh.slice(), r: Math.hypot(h[0] - sh[0], h[1] - sh[1]) + 30, face: F.face, a0: -100, a1: 30, w: 10, life: 0.16 }); },
  fcxFlipArc(F, view) { const sh = view.S.sh; Effects.spawn('fcxArc', { p: sh.slice(), r: 90, face: F.face, a0: 80, a1: -90, w: 13, life: 0.2 }); },
  fcxGloveFx(F, view) { const h = view.S.hB; Effects.spawn('fcxStar', { p: h.slice(), r: 26 }); },
  fcxRiffleFx(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxCardBurst', { x: h[0], y: h[1], n: 3, dir: -90, spread: 60, speed: 180, size: 0.7, life: 0.4 }); },
  fcxDeckSlam(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxCardBurst', { x: h[0], y: h[1], n: 7, dir: F.face > 0 ? -30 : -150, spread: 160, speed: 480, life: 0.7 }); Camera.shake(4, 0.15); },
  fcxHeelFx(F) { Effects.spawn('fcxStar', { p: [F.x, -2], r: 22, life: 0.16 }); },
  fcxHeelArc(F, view) { Effects.spawn('fcxArc', { p: view.S.hip.slice(), r: 92, face: F.face, a0: 70, a1: -60, w: 10, rgb: '40,20,30', life: 0.16 }); },
  fcxAceFx(F, view) { const h = fcxHandOf(view); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 8, alpha: 0.3 }); Effects.spawn('fcxStar', { p: [h[0] + F.face * 40, h[1]], r: 50 }); },
  fcxSkirtSweep(F) { Effects.spawn('fcxArc', { p: [F.x, -40], r: 100, face: F.face, a0: 170, a1: 10, w: 12, life: 0.2 }); fcxFelt(F.x + F.face * 60, -6, 4); },
  fcxAnkleChip(F, view) { const h = fcxHandOf(view); fcxSparkle(h[0], h[1], 4); },
  fcxChipLoad(F, view) { const h = fcxHandOf(view); Effects.spawn('ring', { p: h, r0: 26, r1: 4, w: 2, color: FCX_GOLD_RGB, life: 0.12 }); },
  fcxChipFlick(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxStar', { p: h, r: 30, rgb: FCX_GOLD_RGB }); },
  fcxRiver(F, view) {
    const h = fcxHandOf(view);
    Effects.spawn('fcxCardBurst', { x: h[0], y: h[1], n: 8, dir: F.face > 0 ? 0 : 180, spread: 26, speed: 900, size: 0.9, life: 0.35 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 6, alpha: 0.25 });
  },
  fcxShake(F, view) { const h = fcxHandOf(view); Effects.spawn('ring', { p: h, r0: 30, r1: 6, w: 3, color: FCX_ROSE_RGB, life: 0.2 }); },
  fcxThrowFx(F) { fcxFelt(F.x + F.face * 40, -6, 6); },
  fcxWheelFx(F, view) { Effects.spawn('fcxRing', { p: view.S.hip.slice(), r: 80, flat: 0.28, life: 0.3 }); if (fcxK4()) Kairos.gust(F.x, 600, 260); },
  fcxWheelSpin(F, view) { const p = view.S.hip; Effects.spawn('fcxArc', { p: p.slice(), r: 76, face: F.face, a0: -170, a1: 170, w: 7, rgb: FCX_GOLD_RGB, life: 0.18 }); fcxSparkle(p[0], p[1], 4); },
  fcxFlipFx(F, view) {
    const h = fcxHandOf(view);
    Effects.spawn('ring', { p: [h[0], h[1]], r0: 10, r1: 120, w: 5, squash: 0.35, color: FCX_ROSE_RGB, life: 0.25 });
    Effects.spawn('fcxSuits', { x: h[0], y: h[1], n: 4, dir: -90 });
    if (fcxK4()) Kairos.shot('tap', { dir: F.face });
  },
  fcxHeelStamp(F) { Effects.spawn('fcxStar', { p: [F.x + F.face * 20, -2], r: 50 }); Camera.shake(5, 0.15); Decals.crack(F.x + F.face * 20, 30, 3, 1); },
  fcxRingRise(F) { Effects.spawn('fcxRing', { p: [F.x + F.face * 125, 0], r: 70, flat: 0.3, rise: 160, life: 0.5 }); },
  fcxRakeFx(F) { Effects.spawn('fcxRake', { x: F.x, slot: F.slot, face: F.face, life: 0.42 }); fcxFelt(F.x + F.face * 160, -6, 6); },
  fcxCardThrow(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxStar', { p: h, r: 36 }); },
  fcxDiveFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 8, alpha: 0.3 }); void view; },
  fcxChipDrop(F) { Effects.spawn('fcxStar', { p: [F.x, -2], r: 40 }); Camera.shake(4, 0.14); },
  fcxHeartsFx(F) { Effects.spawn('fcxSuits', { x: F.x, y: -20, n: 6, dir: -90, size: 26 }); Effects.spawn('fcxCardBurst', { x: F.x, y: -20, n: 8, spread: 160, speed: 420 }); Camera.shake(7, 0.2); },
  fcxXCall(F, view) { const h = fcxHeadOf(F, view); Effects.spawn('ring', { p: h, r0: 160, r1: 10, w: 5, color: FCX_CRIMSON_RGB, life: 0.3 }); if (view.extra) view.extra.dice.kick(h[0], h[1], 400); },
  fcxSnapFx(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxStar', { p: h, r: 70, rgb: FCX_GOLD_RGB }); if (fcxK4()) Kairos.chroma(0.25, 0.15); },
});

// ---------- eventos da mesa ----------
const fcxViewOf = (G, slot) => (G.views ? G.views[slot] : null);
// os rótulos da mesa no mundo só aparecem quando o estado MUDA (uma troca de face que só confirma DUPLA NA MESA não
// repete) e nunca durante um combo fluido: ali o rótulo da HUD (look.hudLabel) já diz o mesmo e o texto taparia a luta
const fcxTagSeen = new WeakMap();
function fcxTagOk(G, F, key) {
  let seen = fcxTagSeen.get(G.M);
  if (!seen) { seen = ['', '']; fcxTagSeen.set(G.M, seen); }
  const same = seen[F.slot] === key;
  seen[F.slot] = key;
  return !same && !(F.st === 'attack' && /^(LC|KC)/.test(F.mv || ''));
}
// durante um golpe dela o rótulo sai menor
const fcxTagSize = (F, size) => (F.st === 'attack' ? Math.round(size * 0.72) : size);
Object.assign(FXP.events, {
  // a face muda: dois cliques (o tombo e o número são da vista)
  fcxTick(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('fcxTick', 0.55, { pitch: e.die ? 0.85 : 1.1 });
    const key = e.hot ? 'hot' : e.faces && e.faces[0] === e.faces[1] ? 'cold' : e.seven ? 'seven' : '', show = fcxTagOk(G, F, key);
    if (e.hot) {
      if (show) { fcxTag(F.x, F.y - 260, 'DUPLA NA MESA', FCX_GOLD_HI, fcxTagSize(F, 26)); Sound.sfx('fcxPair', 0.9); if (fcxK4()) Kairos.light(F.x, F.y - 160, [232, 181, 90], 300, 0.5, 0.7); }
    } else if (key === 'cold') { if (show) fcxTag(F.x, F.y - 250, 'DUPLA FRIA', '#b9b0b4', fcxTagSize(F, 20)); Sound.sfx('fcxCold', 0.7); }
    else if (e.seven) { if (show) Effects.spawn('fcxTag', { p: [F.x, F.y - 235], text: 'SETE', color: '#ff7a9a', size: fcxTagSize(F, 18), life: 0.7 }); Sound.sfx('fcxSeven', 0.5); }
  },
  fcxFlip(e, G) {
    const F = G.M.fighters[e.slot];
    fcxTagOk(G, F, 'flip');
    fcxTag(F.x, F.y - 250, `AVESSO ${e.faces[0]}·${e.faces[1]}`, FCX_ROSE, 22);
  },
  fcxBack(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('fcxBounce', 0.5, { pitch: 1.3 }); fcxSparkle(F.x, F.y - 170, 6, FCX_BONE_ARR); },
  fcxLance(e, G) {
    const F = G.M.fighters[e.slot];
    fcxTagOk(G, F, 'lance');
    fcxTag(F.x, F.y - 250, e.name.toUpperCase(), e.kind === 'simple' ? FCX_BONE : e.kind === 'seven' ? '#ff7a9a' : FCX_GOLD_HI, e.kind === 'simple' ? 22 : 28);
    // Par de Quadras: o alvo no chão sob o rival desde o arremesso (onde os blocos vão cair)
    if (e.kind === 'block') Effects.spawn('fcxMark', { target: 1 - e.slot, life: 1.1 });
    Sound.sfx('fcxThrow', 0.8);
    if (e.kind !== 'simple' && fcxK4()) Kairos.grade({ sat: 1.1, tint: [1.08, 0.94, 0.98], contrast: 1.06 }, 0.6, 0.4);
  },
  fcxTable(e, G) {
    Effects.spawn('ring', { p: [e.px, -6], r0: 10, r1: 140, w: 5, squash: 0.25, color: FCX_GOLD_RGB, life: 0.35 });
    if (e.kind !== 'simple') Sound.sfx(e.kind === 'seven' ? 'fcxSeven' : 'fcxPair', 0.9);
    if (fcxK4()) Kairos.wave(e.px, -20, { amp: 10, r: 220, life: 0.25 });
    void G;
  },
  fcxDieBounce(e) { Sound.sfx('fcxBounce', e.small ? 0.25 : 0.5, { pitch: e.small ? 1.4 : 1 }); fcxFelt(e.px, -4, 2); },
  fcxSlip(e, G) {
    const F = G.M.fighters[e.slot];
    fcxTag(F.x, F.y - 250, 'AZAR!', '#ff3a66', 28);
    Effects.spawn('fcxSuits', { x: e.px, y: e.py, n: 5 });
    Sound.sfx('fcxJinx', 1);
    if (fcxK4()) { Kairos.shot('tap', { dir: -F.face }); Kairos.chroma(0.3, 0.2); }
  },
  fcxJinxEnd() {},
  fcxCaged(e) { Sound.sfx('fcxPair', 0.7, { pitch: 1.3 }); fcxSparkle(e.px, e.py - 100, 10, FCX_ROSE_ARR); },
  fcxCageOpen() {},
  fcxCardStick(e) { Effects.spawn('fcxStar', { p: [e.px, -2], r: 40 }); fcxFelt(e.px, -4, 4); Sound.sfx('fcxFlick', 0.5); },
  fcxBlockLand(e) { Camera.shake(8, 0.2); Effects.spawn('ring', { p: [e.px, -4], r0: 30, r1: 160, w: 6, squash: 0.2, color: '232,220,200', life: 0.3 }); Sound.sfx('fcxBounce', 1, { pitch: 0.5 }); Decals.crack(e.px, 60, 5, 2); },
  fcxBigTurn(e) { fcxFelt(e.px, -4, 6); Sound.sfx('fcxBounce', 0.8, { pitch: 0.6 }); },
});
