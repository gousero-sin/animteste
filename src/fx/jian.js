// Efeitos da Cultivadora das Espadas Voadoras. A linguagem é a do qi celeste com traço nítido: formas opacas em azul-céu e
// branco, sempre com contorno de tinta (não clarão aditivo, que some em palco claro). A peça principal são as espadas fora da
// órbita, lidas direto da simulação: voando (o projétil, com o rastro e a borla), cravadas no chão ou na parede (vibram ao
// cravar, a borla balança, e brilham quando vão voltar) e voltando (riscam o caminho até ela). O Círculo é uma roda de qi no chão.
// Impactos de corte em crescente, estrela de lâminas, lascas de aço do Kairos. Combos em jian-combo.js; supremo em jian-cine.js.
'use strict';

const FEI_QI = '#a8e2ff', FEI_QI_DEEP = '#3d86c6', FEI_QI_INK = '#163556', FEI_WHITE = '#ffffff';
const FEI_QI_RGB = [168, 226, 255], FEI_STEEL_RGB = [228, 238, 246], FEI_TASSEL_RGB = [208, 34, 46];
const FEI_INK_RGB = [14, 32, 52], FEI_PAPER_RGB = [226, 244, 255];
const feiB = () => CHAR_DEFS.jian.look.blade;

Kairos.defineKind('feiShard', T => {
  const s = new T.Shape();
  s.moveTo(-1.4, -0.2); s.lineTo(1.3, -0.12); s.lineTo(1.6, 0); s.lineTo(1.3, 0.12); s.lineTo(-1.4, 0.2); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
});
Kairos.defineKind('feiPetal', T => {
  const s = new T.Shape();
  s.moveTo(0, -1.2); s.quadraticCurveTo(0.8, -0.3, 0, 1.2); s.quadraticCurveTo(-0.8, -0.3, 0, -1.2); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { feiSword: 'feiWhistle', feiLine: 'feiWhistle', feiQiWave: 'feiQiRush' });
Object.assign(MVFX_SFX, {
  feiFingerFx: ['feiQi', 0.5], feiSleeveFx: ['feiSleeve', 0.5], feiSummon: ['feiDraw', 0.8], feiArcH: ['feiSwish', 0.8], feiArcDown: ['feiSwish', 0.9], feiArcUp: ['feiSwish', 0.8],
  feiArcSpin: ['feiSwish', 0.9], feiLungeFx: ['feiSwish', 0.8], feiFootArc: ['whoosh', 0.5], feiSweepFx: ['feiSleeve', 0.6], feiGatherFx: ['feiGather', 0.7], feiCastFx: ['feiQi', 0.6],
  feiFanFx: ['feiFanOpen', 0.9], feiLineFx: ['feiQiRush', 0.7], feiRideFx: ['feiRise', 0.6], feiHardLand: ['feiStakeBig', 0.9], feiDiveFx: ['feiSwish', 0.7], feiDiveLand: ['feiStake', 0.9],
  feiXCallFx: ['feiChord', 1], feiXPointFx: ['feiSwish', 1], feiBreezeFx: ['feiSleeve', 0.4], feiMoonKickFx: ['whoosh', 0.6], feiCallFx: ['feiGather', 0.9], feiCallSlam: ['feiQiRush', 0.8],
  feiConvergeFx: ['feiChord', 0.7],
});
Object.assign(ELEMENT_SFX, { feiConvergeHit: 'feiRingHit', feiHeavenHit: 'feiStakeBig', feiSwordHitBig: 'feiRingHit' });

// ---------- peças de desenho ----------
function feiInkFill(ctx, pts, fill, w = 3, ink = FEI_QI_INK) {
  poly(ctx, pts); ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill();
}
// crescente de corte: largo no meio, fino nas pontas; contorno de tinta, corpo celeste e o fio branco do gume
function feiCrescent(ctx, cx, cy, r, a0, a1, w, face, k = 1) {
  const n = 14, outer = [], inner = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = lerp(a0, a1, u * k), th = Math.sin(u * Math.PI) * w;
    outer.push([cx + Math.cos(a) * (r + th * 0.5) * face, cy + Math.sin(a) * (r + th * 0.5)]);
    inner.push([cx + Math.cos(a) * (r - th * 0.5) * face, cy + Math.sin(a) * (r - th * 0.5)]);
  }
  const pts = outer.concat(inner.reverse());
  feiInkFill(ctx, pts, FEI_QI, 3);
  ctx.strokeStyle = FEI_WHITE; ctx.lineWidth = Math.max(1.4, w * 0.22); ctx.lineCap = 'round';
  poly(ctx, outer.slice(2, -2)); ctx.stroke();
}
// estrela de lâminas: espinhos finos e longos, como reflexo de aço
function feiBladeStar(ctx, x, y, R, n, rot, rr, inner = 0.18) {
  const shape = (rad, inn) => {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.6 + rr() * 0.55);
      q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    return q;
  };
  feiInkFill(ctx, shape(R, inner), FEI_QI, 3.2);
  poly(ctx, shape(R * 0.66, inner + 0.06)); ctx.closePath(); ctx.fillStyle = FEI_WHITE; ctx.fill();
}
FXD.feiStar = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.55 + 0.6 * Ease.o(Math.min(1, k * 3))) * (k > 0.55 ? 1 - (k - 0.55) * 1.9 : 1);
    if (R > 1) feiBladeStar(ctx, x, y, R, e.spikes || 6, (e.rot !== undefined ? e.rot : rr() * TAU), rr);
  },
};
FXD.feiArc = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = Ease.o(Math.min(1, k * 1.8));
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    feiCrescent(ctx, x, y, e.r, e.a0 * DEG, e.a1 * DEG, (e.w || 18) * (1 - k * 0.3), e.face, u);
  },
};
// anel de qi achatado no chão
FXD.feiRipple = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 90) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, e.y || 3); ctx.scale(1, e.squash || 0.16);
    ctx.lineWidth = (e.w || 6) * (1 - k * 0.5);
    ctx.strokeStyle = FEI_QI_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = FEI_QI; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// texto no mundo (SEM ESPADAS, LEQUE COMPLETO, dano a mais)
FXD.feiTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = FEI_QI_INK; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 34);
    ctx.fillStyle = e.color || '#dff4ff';
    ctx.fillText(e.text, x, y - k * 34);
  },
};
// brilho de quatro pontas (reflexo na lâmina)
FXD.feiGlint = {
  life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.size || 16) * Math.sin(Math.min(1, k * 1.4) * Math.PI);
    if (R < 0.5) return;
    feiInkFill(ctx, [[x, y - R], [x + R * 0.16, y - R * 0.16], [x + R, y], [x + R * 0.16, y + R * 0.16], [x, y + R], [x - R * 0.16, y + R * 0.16], [x - R, y], [x - R * 0.16, y - R * 0.16]], FEI_WHITE, 2.2);
  },
};
// fio do chamado: do ponto onde a espada estava até ela, tracejado de qi que corre
FXD.feiCallLine = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, F = env.M.fighters[e.slot], tx = F.x, ty = F.y - 112;
    ctx.globalAlpha = 1 - k;
    ctx.setLineDash([10, 9]); ctx.lineDashOffset = -age * 160;
    ctx.lineCap = 'round';
    ctx.strokeStyle = FEI_QI_INK; ctx.lineWidth = 4.4; poly(ctx, [[e.x, e.y], [tx, ty]]); ctx.stroke();
    ctx.strokeStyle = FEI_QI; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.setLineDash([]);
  },
};
function feiSparks(x, y, n, dir, speed = 600, spread = 80, rgb = FEI_STEEL_RGB) {
  Particles.burst(PT.SPARK, x, y, n, { dir: dir > 0 ? 0 : 180, spread, speed, size: 2.8, life: 0.32, drag: 3, rgb });
}
function feiShards(x, y, n, dir, speed = 640) {
  if (typeof Kairos === 'undefined' || !Kairos.gl) { feiSparks(x, y, n, dir, speed, 120); return; }
  Kairos.debris('feiShard', x, y, n, { dir: dir > 0 ? -20 : 200, spread: 120, speed, size: 6, life: 1.1, colors: [0xeef4f8, 0xa8e2ff, 0xc4d3de], z: 30, vz: 140 });
}

// ---------- as espadas fora da órbita ----------
// rastro de voo atrás da espada: fita de qi que afina
function feiFlightTrail(ctx, x, y, a, len, w) {
  const bx = x - Math.cos(a) * len, by = y - Math.sin(a) * len;
  feiRibbon(ctx, [[x - Math.cos(a) * 30, y - Math.sin(a) * 30], [lerp(x, bx, 0.5), lerp(y, by, 0.5)], [bx, by]], w, 0.6, FEI_QI, FEI_QI_INK, FEI_WHITE);
}
// borla que voa atrás, ondulando
function feiFlyTassel(ctx, px, py, a, t, s = 1) {
  const pts = [[px, py]];
  for (let i = 1; i <= 3; i++) pts.push([px - Math.cos(a) * i * 9 + Math.sin(t * 22 + i) * 3, py - Math.sin(a) * i * 9 + Math.cos(t * 22 + i) * 3 + i * 1.5]);
  feiTassel(ctx, pts, feiB(), s);
}
function feiDrawFlying(ctx, P, x, y, G, trail = 120) {
  const a = Math.atan2(P.vy, P.vx), L = FEI_SW_L * 0.95, t = G.frame / 60;
  const tip = [x + Math.cos(a) * 16, y + Math.sin(a) * 16], pom = [tip[0] - Math.cos(a) * L, tip[1] - Math.sin(a) * L];
  // o rastro cresce com o caminho já feito: a espada recém-saída não cobre quem a lançou
  const done = P.o.trav !== undefined ? P.o.trav : P.t * 25;
  if (done > 20) feiFlightTrail(ctx, pom[0], pom[1], a, Math.min(trail, done * 0.8), 7);
  feiFlyTassel(ctx, pom[0], pom[1], a, t);
  feiSword(ctx, pom[0], pom[1], a, L, feiB(), { glow: 0.7 });
}
PROJ.feiSword.draw = (ctx, P, x, y, G) => {
  feiDrawFlying(ctx, P, x, y, G, 130);
  if (G.frame % 3 === 0) Particles.burst(PT.SPARK, x, y, 1, { dir: P.vx > 0 ? 180 : 0, spread: 30, speed: 120, size: 2.4, life: 0.25, drag: 2, rgb: FEI_QI_RGB });
};
PROJ.feiLine.draw = (ctx, P, x, y, G) => {
  feiDrawFlying(ctx, P, x, y, G, 170);
  // risca o chão embaixo
  ctx.strokeStyle = FEI_QI_INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
  poly(ctx, [[x - sgn(P.vx) * 120, 3], [x, 3]]); ctx.stroke();
  ctx.strokeStyle = FEI_QI; ctx.lineWidth = 1.6; ctx.stroke();
};
PROJ.feiReturn.draw = (ctx, P, x, y, G) => {
  if (P.t < 6) {
    // arrancando: treme e sobe
    const a = -Math.PI / 2 + Math.sin(G.frame * 1.7) * 0.12, L = FEI_SW_L * 0.95;
    feiSword(ctx, x, y + L * 0.3, a, L, feiB(), { glow: 1 });
    return;
  }
  feiDrawFlying(ctx, P, x, y, G, 150);
};
PROJ.feiQiWave.draw = (ctx, P, x) => {
  const r = 50 + P.t * 15, k = P.t / 16, f = P.face;
  ctx.globalAlpha = 1 - k * 0.6;
  const x0 = x + f * r * 0.3, x1 = x + f * r;
  feiInkFill(ctx, [[x0, 2], [lerp(x0, x1, 0.4), -34 * (1 - k)], [x1, -8], [x1 + f * 10, 2]], FEI_QI, 2.6);
};

// espadas cravadas (e o Círculo no chão): lidas da simulação a cada quadro
const feiQuiverT = [[-9, -9, -9, -9, -9], [-9, -9, -9, -9, -9]];
function feiDrawStuck(ctx, F, env) {
  const t = Effects.time, B = feiB(), qv = feiQuiverT[F.slot] || feiQuiverT[0];
  for (let i = 0; i < F.feiSw.length; i++) {
    const s = F.feiSw[i];
    if (s.st !== 'stuck') continue;
    const L = FEI_SW_L * 0.95, age = t - qv[i];
    // vibra ao cravar e treme quando está para voltar
    const shake = (age < 0.6 ? Math.sin(age * 70) * 0.09 * (1 - age / 0.6) : 0) + (s.t < 50 ? Math.sin(t * 50) * 0.03 * (1 - s.t / 50) : 0);
    const a = s.a + shake, depth = 0.2, pom = [s.x - Math.cos(a) * L * (1 - depth), s.y - Math.sin(a) * L * (1 - depth)];
    ctx.save();
    ctx.beginPath();
    if (s.wall) ctx.rect(s.wall > 0 ? -1e4 : s.x, -1e4, s.wall > 0 ? s.x + 1e4 : 2e4, 2e4);
    else ctx.rect(-1e4, -1e4, 2e4, 1e4 + 2);
    ctx.clip();
    const glow = s.t < 60 ? 0.5 + 0.5 * Math.sin(t * 16) : 0;
    feiTassel(ctx, [pom, [pom[0] + Math.sin(t * 2 + i) * 3, pom[1] + 10], [pom[0] + Math.sin(t * 2.3 + i) * 6, pom[1] + 20]], B, 1);
    feiSword(ctx, pom[0], pom[1], a, L, B, { glow });
    ctx.restore();
    // a fenda no chão (ou na parede) em volta da lâmina
    ctx.strokeStyle = FEI_QI_INK; ctx.lineWidth = 2; ctx.lineCap = 'round';
    if (!s.wall) { poly(ctx, [[s.x - 9, 3], [s.x + 9, 3]]); ctx.stroke(); }
  }
}
function feiDrawRingFloor(ctx, F, env) {
  if (!F.feiRing) return;
  const t = env.time, k = clamp(F.feiRing.t / 20, 0, 1);
  ctx.save();
  ctx.translate(F.x, 3); ctx.scale(1, 0.2);
  ctx.globalAlpha = k;
  ctx.lineWidth = 7; ctx.strokeStyle = FEI_QI_INK; circle(ctx, 0, 0, 132); ctx.stroke();
  ctx.lineWidth = 3.4; ctx.strokeStyle = FEI_QI; circle(ctx, 0, 0, 132); ctx.stroke();
  ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 260;
  ctx.lineWidth = 2.4; ctx.strokeStyle = FEI_WHITE; circle(ctx, 0, 0, 112); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
FXD.feiField = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F || !F.feiSw || F.char !== 'jian') return;
    feiDrawRingFloor(ctx, F, env);
    feiDrawStuck(ctx, F, env);
  },
};
function feiEnsureField(F, view) {
  if (view.feiField && Effects.list.includes(view.feiField)) return;
  view.feiField = Effects.spawn('feiField', { slot: F.slot, layer: 'back' });
}

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  feiQiHit: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 26 + big * 10, spikes: 6 });
    Effects.spawn('feiRipple', { x, y, r0: 4, r1: 46 + big * 14, squash: 1, w: 5, life: 0.22 });
    feiSparks(x, y, 4 + Math.round(dmg / 14), dir, 460, 70, FEI_QI_RGB);
  },
  feiQiHitBig: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 50 + big * 12, spikes: 8 });
    Effects.spawn('feiRipple', { x, y, r0: 6, r1: 110, squash: 1, w: 7, life: 0.3 });
    feiSparks(x, y, 10 + Math.round(dmg / 10), dir, 620, 110, FEI_QI_RGB);
    Kairos.wave(x, y, { amp: 10, r: 200, life: 0.26 });
  },
  feiSleeveHit: (x, y, dir, big, dmg) => {
    Effects.spawn('feiArc', { p: [x - dir * 30, y], r: 40, face: dir, a0: -80, a1: 60, w: 14, life: 0.14 });
    Effects.spawn('feiStar', { p: [x, y], size: 24 + big * 8, spikes: 5 });
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 60, speed: 200, size: 12, life: 0.35, alpha: 0.3, grow: 1.4, drag: 4, rgb: [214, 236, 250] });
    void dmg;
  },
  // corte: crescente fino atravessando o ponto e o reflexo da lâmina
  feiCut: (x, y, dir, big, dmg) => {
    Effects.spawn('feiArc', { p: [x - dir * 40, y + 10], r: 58, face: dir, a0: -70, a1: 40, w: 16, life: 0.16 });
    Effects.spawn('feiStar', { p: [x, y], size: 34 + big * 10, spikes: 6 });
    Effects.spawn('feiGlint', { p: [x + dir * 10, y - 18], size: 18 });
    feiSparks(x, y, 7 + Math.round(dmg / 12), dir, 640);
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir, 300, 60);
  },
  feiCutBig: (x, y, dir, big, dmg) => {
    Effects.spawn('feiArc', { p: [x - dir * 50, y], r: 84, face: dir, a0: -100, a1: 60, w: 24, life: 0.2 });
    Effects.spawn('feiStar', { p: [x, y], size: 64 + big * 12, spikes: 8 });
    Effects.spawn('feiGlint', { p: [x, y - 24], size: 26 });
    feiSparks(x, y, 14 + Math.round(dmg / 8), dir, 760, 120);
    feiShards(x, y, 4, dir, 560);
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 16)), dir, 380, 80);
    Kairos.wave(x, y, { amp: 12, r: 240, life: 0.3 });
    Camera.shake(7 + big * 2, 0.24);
  },
  feiCutUp: (x, y, dir, big, dmg) => {
    Effects.spawn('feiArc', { p: [x - dir * 20, y + 40], r: 70, face: dir, a0: 80, a1: -100, w: 20, life: 0.18 });
    Effects.spawn('feiStar', { p: [x, y], size: 46 + big * 10, spikes: 7 });
    feiSparks(x, y, 10, dir, 700, 60);
    Particles.burst(PT.SPARK, x, y, 8, { dir: -90, spread: 50, speed: 700, size: 2.6, life: 0.4, drag: 2, rgb: FEI_QI_RGB });
    void dmg;
  },
  // estocada: a linha do golpe atravessa e sai do outro lado
  feiPierce: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 44 + big * 12, spikes: 4, rot: 0 });
    Effects.spawn('feiPierceLine', { x, y, dir, life: 0.2 });
    feiSparks(x, y, 12 + Math.round(dmg / 10), dir, 900, 30);
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 18)), dir, 520, 30);
    Kairos.wave(x, y, { amp: 10, r: 200, life: 0.24 });
    Camera.shake(6, 0.2);
  },
  feiKickHit: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 34 + big * 12, spikes: 6 });
    Effects.spawn('feiRipple', { x, y, r0: 4, r1: 60, squash: 1, w: 5, life: 0.22 });
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 220, size: 12, life: 0.4, alpha: 0.28, grow: 1.5, drag: 4, rgb: [214, 236, 250] });
    void dmg;
  },
  // a espada voadora acerta: a lâmina entra, solta lascas e a estrela fina
  feiSwordHit: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 36 + big * 10, spikes: 5 });
    Effects.spawn('feiGlint', { p: [x, y - 10], size: 16 });
    feiSparks(x, y, 8 + Math.round(dmg / 10), dir, 700, 50);
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir, 360, 50);
  },
  feiSwordHitBig: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 56 + big * 12, spikes: 7 });
    Effects.spawn('feiGlint', { p: [x, y - 14], size: 22 });
    feiSparks(x, y, 12 + Math.round(dmg / 8), dir, 780, 70);
    feiShards(x, y, 3, dir, 520);
    Kairos.wave(x, y, { amp: 12, r: 220, life: 0.28 });
    Camera.shake(6, 0.2);
  },
  // a volta atravessa: o corte vem de trás, puxando
  feiReturnHit: (x, y, dir, big, dmg) => {
    Effects.spawn('feiArc', { p: [x + dir * 30, y], r: 46, face: -dir, a0: -50, a1: 50, w: 14, life: 0.14 });
    Effects.spawn('feiStar', { p: [x, y], size: 30, spikes: 5 });
    feiSparks(x, y, 8, dir, 640, 40);
    Effects.spawn('feiTag', { p: [x, y - 140], text: 'A VOLTA!', size: 22, life: 0.6 });
    void dmg; void big;
  },
  feiDanceHit: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 30 + big * 8, spikes: 5 });
    feiSparks(x, y, 6 + Math.round(dmg / 12), dir, 560, 160);
    void dmg;
  },
  // o fim de combo: as lâminas convergem; quadro de impacto em tinta e papel celeste
  feiConvergeHit: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: FEI_INK_RGB, paper: FEI_PAPER_RGB });
    Kairos.grade({ sat: 0.9, tint: [0.9, 1.0, 1.12], contrast: 1.1 }, 0.5, 0.7);
    Effects.spawn('feiStar', { p: [x, y], size: 120, spikes: 10 });
    for (let i = 0; i < 5; i++) Effects.spawn('feiArc', { p: [x, y], r: 70 + i * 10, face: i % 2 ? 1 : -1, a0: -160 + i * 64, a1: -60 + i * 64, w: 14, life: 0.22 });
    feiSparks(x, y, 22 + Math.round(dmg / 6), dir, 900, 160);
    feiShards(x, y, 6, dir, 700);
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 12)), dir, 520, 120);
    Kairos.wave(x, y, { amp: 22, r: 360, life: 0.4 });
    Camera.shake(12, 0.34);
  },
  feiLotusCut: (x, y, dir, big, dmg) => {
    Effects.spawn('feiStar', { p: [x, y], size: 70, spikes: 8 });
    feiSparks(x, y, 16, dir, 800, 360);
    feiShards(x, y, 4, dir, 600);
    Kairos.wave(x, y, { amp: 20, r: 420, life: 0.34 });
    void dmg; void big;
  },
  feiHeavenHit: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(4, { ink: FEI_INK_RGB, paper: FEI_PAPER_RGB });
    Effects.spawn('feiStar', { p: [x, y], size: 170, spikes: 12 });
    feiSparks(x, y, 40, dir, 1100, 360);
    feiShards(x, y, 12, dir, 900);
    bloodSpray(x, y, 8, dir, 600, 200);
    Kairos.wave(x, y, { amp: 45, r: 900, life: 0.6 });
    Camera.shake(22, 0.6);
    void dmg; void big;
  },
});
// linha da estocada: risco reto que atravessa o alvo e sai pelo outro lado
FXD.feiPierceLine = {
  life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life, L = 160 * Ease.o(Math.min(1, k * 3)), x0 = e.x - e.dir * 60, x1 = e.x + e.dir * L;
    ctx.globalAlpha = 1 - k;
    feiInkFill(ctx, [[x0, e.y - 2], [x1, e.y - 5], [x1 + e.dir * 18, e.y], [x1, e.y + 5], [x0, e.y + 2]], FEI_WHITE, 2.6);
  },
};

// ---------- golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o campo das espadas cravadas existe; entrada e vitória
  'frame.jian'(F, view) {
    if (!view.S) return;
    if (F.feiSw) feiEnsureField(F, view);
    if (F.anim === 'intro') {
      if (F.af === 2) { Sound.sfx('feiWhistle', 0.8); Effects.spawn('feiGlint', { follow: () => [view.S.fF[0], view.S.fF[1]], size: 30 }); }
      if (F.af === 66) { Effects.spawn('feiRipple', { x: F.x, r1: 120, w: 6 }); Sound.sfx('feiStake', 0.5); }
      if (F.af === 72) { Sound.sfx('feiHome', 0.8); }
      if (F.af === 92) { Sound.sfx('feiChord', 0.7); }
    }
    if (F.anim === 'victory' && F.af === 18) { Sound.sfx('feiChord', 1); Effects.spawn('feiRipple', { x: F.x, r1: 160, w: 6, life: 0.8 }); }
  },
  'land.jian'(F) { Effects.spawn('feiRipple', { x: F.x, r1: 70, w: 5, life: 0.4 }); },
  'jump.jian'(F, view, e) { if (e.n > 1) { Effects.spawn('feiRipple', { x: F.x, y: F.y, r1: 80, squash: 0.3, w: 5, life: 0.35 }); Sound.sfx('feiSleeve', 0.4); } },
  'dash.jian'(F) { Effects.spawn('feiRipple', { x: F.x, r1: 60, w: 4, life: 0.3 }); Particles.burst(PT.DUST, F.x - F.face * 20, -4, 5, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 260, size: 12, life: 0.4, alpha: 0.25, grow: 1.5, drag: 4, rgb: [220, 238, 250] }); },

  feiFingerFx(F, view) { const S = view.S, p = [S.hF[0] + F.face * 20, S.hF[1]]; Effects.spawn('feiGlint', { p, size: 18 }); Particles.burst(PT.SPARK, p[0], p[1], 4, { dir: F.face > 0 ? 0 : 180, spread: 30, speed: 420, size: 2.4, life: 0.25, drag: 3, rgb: FEI_QI_RGB }); },
  feiSleeveFx(F, view) { Effects.spawn('feiArc', { follow: () => view.S.sh, r: 70, face: F.face, a0: 150, a1: 20, w: 12, life: 0.14 }); },
  // uma espada da órbita entra na mão: brilho no punho
  feiSummon(F, view) {
    const S = view.S;
    Effects.spawn('feiGlint', { follow: () => view.S.hF, size: 22 });
    if (view.extra) view.extra.pulse = 1;
    void S;
  },
  feiArcH(F, view) { Effects.spawn('feiArc', { follow: () => view.S.sh, r: 100, face: F.face, a0: -120, a1: 40, w: 20, life: 0.16 }); },
  feiArcDown(F, view) { Effects.spawn('feiArc', { follow: () => view.S.sh, r: 112, face: F.face, a0: -110, a1: 60, w: 24, life: 0.2 }); Kairos.gust(F.x, F.face * 300, 220); },
  feiArcUp(F, view) { Effects.spawn('feiArc', { follow: () => view.S.sh, r: 100, face: F.face, a0: 70, a1: -110, w: 22, life: 0.2 }); },
  feiArcSpin(F, view) { Effects.spawn('feiArc', { follow: () => view.S.hip, r: 110, face: F.face, a0: 170, a1: -20, w: 22, life: 0.22 }); },
  feiLungeFx(F, view) { Kairos.gust(F.x, F.face * 400, 200); Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 10, alpha: 0.35 }); Effects.spawn('feiGlint', { follow: () => view.S.sigil || view.S.hF, size: 26 }); },
  feiFootArc(F, view) { Effects.spawn('feiArc', { follow: () => view.S.hip, r: 92, face: F.face, a0: 50, a1: -60, w: 12, life: 0.14 }); },
  feiSweepFx(F) { Effects.spawn('feiRipple', { x: F.x + F.face * 70, r1: 80, w: 5, life: 0.35 }); Particles.burst(PT.DUST, F.x + F.face * 76, -4, 6, { dir: -90, spread: 120, speed: 200, size: 12, life: 0.4, alpha: 0.28, grow: 1.4, drag: 4, rgb: [220, 238, 250] }); },
  feiBreezeFx(F) { Effects.spawn('feiRipple', { x: F.x, r1: 56, w: 4, life: 0.3 }); },
  feiMoonKickFx(F, view) { Effects.spawn('feiArc', { follow: () => view.S.hip, r: 96, face: F.face, a0: 80, a1: -100, w: 14, life: 0.18 }); },
  // junta o qi: as espadas apertam a órbita e brilham
  feiGatherFx(F, view) {
    if (view.extra) { view.extra.pulse = 1; for (const q of view.extra.swarm.items) q.va += 4; }
    Effects.spawn('feiRipple', { x: F.x, r1: 64, w: 4, life: 0.35 });
  },
  feiCastFx(F, view) { const S = view.S; Effects.spawn('feiGlint', { p: [S.hF[0] + F.face * 22, S.hF[1]], size: 24 }); Kairos.gust(F.x, F.face * 260, 200); },
  feiFanFx(F, view) {
    const S = view.S;
    for (let i = -2; i <= 2; i++) Effects.spawn('feiArc', { p: S.sh.slice(), r: 60 + Math.abs(i) * 6, face: F.face, a0: -30 + i * 14, a1: -10 + i * 14, w: 10, life: 0.16 });
    Kairos.gust(F.x, F.face * 360, 260);
  },
  feiLineFx(F) {
    Effects.spawn('feiRipple', { x: F.x + F.face * 60, r1: 90, w: 5, life: 0.3 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 8, alpha: 0.3 });
  },
  feiRideFx(F) { Effects.spawn('feiRipple', { x: F.x, r1: 110, w: 6, life: 0.4 }); Kairos.gust(F.x, 0, 300); Particles.burst(PT.SPARK, F.x, -8, 10, { dir: -90, spread: 70, speed: 500, size: 2.6, life: 0.4, drag: 2, rgb: FEI_QI_RGB }); },
  feiHardLand(F) {
    Effects.spawn('feiRipple', { x: F.x, r1: 190, w: 8, life: 0.5 });
    Decals.crack(F.x + F.face * 40, 50, 5, 2);
    Kairos.wave(F.x, -8, { amp: 12, r: 240, life: 0.3 });
    Camera.shake(8, 0.24);
  },
  feiDiveFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 10, alpha: 0.35 }); },
  feiDiveLand(F) { Effects.spawn('feiRipple', { x: F.x, r1: 150, w: 7, life: 0.45 }); Decals.crack(F.x + F.face * 30, 40, 4, 2); Camera.shake(7, 0.2); },
  feiCallFx(F, view) { if (view.extra) view.extra.pulse = 1; Effects.spawn('feiRipple', { x: F.x, r0: 160, r1: 20, w: 6, life: 0.4 }); },
  feiCallSlam(F, view) { const x = view.S.hF[0]; Effects.spawn('feiRipple', { x, r1: 140, w: 7, life: 0.4 }); Particles.burst(PT.SPARK, x, -6, 10, { dir: -90, spread: 120, speed: 420, size: 2.6, life: 0.35, drag: 3, rgb: FEI_QI_RGB }); },
  feiXCallFx(F, view) { if (view.extra) view.extra.pulse = 1; Effects.spawn('feiRipple', { x: F.x, r1: 200, w: 8, life: 0.7 }); },
  feiXPointFx(F, view) { Effects.spawn('feiGlint', { follow: () => view.S.hF, size: 40 }); Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 14, alpha: 0.4 }); },
});

// ---------- eventos da Formação ----------
function feiViewOf(G, slot) { return G && G.views ? G.views[slot] : null; }
Object.assign(FXP.events, {
  feiLaunch(e, G) {
    Effects.spawn('feiGlint', { p: [e.px, e.py], size: 20 });
    const v = feiViewOf(G, e.slot);
    if (v && v.extra) v.extra.pulse = 1;
  },
  feiStick(e, G) {
    if (feiQuiverT[e.slot]) feiQuiverT[e.slot][e.idx] = Effects.time;
    if (e.why === 'knock') { Sound.sfx('feiStake', 0.6); return; }
    Sound.sfx('feiStake', 0.8);
    if (e.wall) {
      Particles.burst(PT.DEBRIS, e.px - e.wall * 6, e.py, 5, { dir: e.wall > 0 ? 180 : 0, spread: 70, speed: 300, size: 4, life: 0.8, drag: 0.5, grav: 1500, spin: 12, rgb: [96, 100, 110] });
    } else {
      Particles.burst(PT.DUST, e.px, -3, 5, { dir: -90, spread: 120, speed: 160, size: 12, life: 0.45, alpha: 0.3, grow: 1.5, drag: 4, rgb: [220, 232, 242] });
      Decals.crack(e.px, 24, 3, 1);
    }
    feiSparks(e.px, e.wall ? e.py : -6, 6, e.wall ? -e.wall : 1, 380, 140);
  },
  feiRecall(e, G) {
    Effects.spawn('feiGlint', { p: [e.px, e.py - 20], size: 22 });
    Effects.spawn('feiCallLine', { x: e.px, y: Math.min(-10, e.py - 20), slot: e.slot, life: 0.4 });
    Sound.sfx('feiRecall', e.why === 'auto' ? 0.5 : 0.8);
    void G;
  },
  feiHome(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('feiGlint', { p: [F.x, F.y - 112], size: 14 });
    Sound.sfx('feiHome', 0.6);
  },
  feiRingOn(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('feiRipple', { x: F.x, r0: 30, r1: 150, w: 7, life: 0.4 });
    Sound.sfx('feiRingOn', 1);
  },
  feiRingEnd(e, G) { if (e.why === 'empty' || e.why === 'life') Sound.sfx('feiHome', 0.4); void G; },
  feiRingHit(e, G) {
    Effects.spawn('feiStar', { p: [e.px, e.py], size: 46, spikes: 8 });
    feiSparks(e.px, e.py, 14, e.dir, 700, 120);
    Sound.sfx('feiRingHit', 1);
    Camera.shake(6, 0.2);
    void G;
  },
  feiEmpty(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('feiTag', { p: [F.x, F.y - 230], text: 'SEM ESPADAS', color: '#ffb36a', size: 30, life: 0.9 });
    Sound.sfx('feiEmpty', 0.8);
  },
  feiFan(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.five) Effects.spawn('feiTag', { p: [F.x + F.face * 60, F.y - 240], text: 'LEQUE COMPLETO', size: 28, life: 0.9 });
  },
});
