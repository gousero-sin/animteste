// Rōnin da Lâmina Guiada — impactos, a lâmina voando e os eventos do Ímpeto.
// Linguagem: AÇO FRIO. O corte é um fio branco-aço com borda escura (nada de pincel nem papel); o iai é uma linha que
// fica parada no ar um instante e só então abre; o metal solta faísca; o latão é a cor do Ímpeto (a seta que aponta o
// rumo, a borda do Fluxo, a agulha). Chute e bainha são o corpo: poeira, estalo de laca, sem fio. Nada fica no palco.
// Combos fluidos em fx/ronin-combo.js; o supremo em fx/ronin-cine.js.
'use strict';

const rlnK4 = () => typeof Kairos !== 'undefined';
const RLN_STEEL_ARR = [228, 238, 248], RLN_BRASS_ARR = [184, 146, 90], RLN_SPARK_ARR = [255, 222, 160], RLN_LACQ_ARR = [40, 30, 22];
// a lasca de aço do Kairos (as faíscas grandes e os cacos do supremo)
if (rlnK4()) Kairos.defineKind('rlnSliver', T => { const g = new T.BoxGeometry(1.6, 0.18, 0.08); return g; });

Object.assign(PROJ_SFX, { rlnVoo: 'rlnSaque' });
Object.assign(MVFX_SFX, {
  rlnSaqueFx: ['rlnSaque', 0.7], rlnMindFx: ['rlnMudra', 0.18], rlnHeavyFx: ['rlnFio', 0.4], rlnLineFx: ['rlnFio', 0.5], rlnRiseFx: ['rlnFio', 0.4],
  rlnKickFx: ['rlnPasso', 0.35], rlnSweepFx: ['rlnPasso', 0.4], rlnPassoFx: ['rlnPasso', 0.5], rlnClickFx: ['rlnFecha', 0.9], rlnFloorFx: ['rlnFio', 0.3],
  rlnMudraFx: ['rlnMudra', 0.8], rlnDiveFx: ['rlnFio', 0.5], rlnLandShutFx: ['rlnFecha', 0.8], rlnXCall: ['rlnXAbre', 0.6], rlnFloorLineFx: ['rlnFio', 0.25],
  rlnStakeFx: ['rlnFio', 0.4], rlnNapeFx: ['rlnVolta', 0.5], rlnRamFx: ['rlnBainha', 0.5], rlnPlantFx: ['rlnBainha', 0.6],
});
Object.assign(ELEMENT_SFX, { rlnHeavy: 'rlnFio', rlnFinish: 'rlnIai', rlnStake: 'rlnBainha', rlnBlunt: 'rlnBainha', rlnPommel: 'rlnFecha', rlnVooHit: 'rlnCorta' });

// ---------- peças ----------
// o fio do corte: uma linha que nasce num instante, fica um quadro e afina; borda escura, miolo branco, curva de leve
FXD.rlnSlash = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = (e.a || 0) * DEG, L = (e.len || 140) * (0.75 + 0.25 * Ease.o(Math.min(1, k * 4)));
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, bow = (e.bow || 10), W = (e.w || 6) * (1 - k * 0.8);
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10 - 0.5, b = Math.cos(u * Math.PI) * bow; pts.push([x + ux * u * L + nx * b, y + uy * u * L + ny * b]); }
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(10,11,13,0.85)'; ctx.lineWidth = W + 3; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = e.brass ? `rgba(${RLN_BRASS_RGB},1)` : `rgba(${RLN_STEEL_RGB},1)`; ctx.lineWidth = W; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = Math.max(1, W * 0.35); poly(ctx, pts.slice(2, 9)); ctx.stroke();
  },
};
// a linha parada no ar: aparece inteira, fica, e se abre em duas metades que se afastam (iai, Linha Reta, supremo)
FXD.rlnStill = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age, env) {
    const k = age / e.life, a = e.a0 || [0, 0], b = e.a1 || [100, 0], hold = e.hold || 0.45;
    const open = k < hold ? 0 : Ease.o((k - hold) / (1 - hold));
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, gap = open * (e.gap || 8);
    ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const ox = nx * gap * sd, oy = ny * gap * sd;
      ctx.globalAlpha = (1 - open) * (k < 0.05 ? k / 0.05 : 1);
      ctx.strokeStyle = 'rgba(10,11,13,0.8)'; ctx.lineWidth = (e.w || 3) + 2; poly(ctx, [[a[0] + ox, a[1] + oy], [b[0] + ox, b[1] + oy]]); ctx.stroke();
      ctx.strokeStyle = e.brass ? `rgba(${RLN_BRASS_RGB},1)` : '#f2f6fa'; ctx.lineWidth = e.w || 3; poly(ctx, [[a[0] + ox, a[1] + oy], [b[0] + ox, b[1] + oy]]); ctx.stroke();
    }
  },
};
// a seta de latão do Ímpeto: um chevron curto no peito, apontando o rumo (aparece quando o rumo muda de faixa)
FXD.rlnArrow = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = e.a || 0, r = (e.r || 46) + k * 26;
    ctx.globalAlpha = (1 - k) * (e.alpha || 1);
    ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.rotate(a);
    const s = e.size || 1;
    rlnDFill(ctx, [[10 * s, 0], [-6 * s, -9 * s], [-2 * s, 0], [-6 * s, 9 * s]], `rgba(${RLN_BRASS_RGB},0.95)`, RLN_INK, 1.4);
  },
};
// texto no mundo: IAI, FLUXO, FREIO, SILÊNCIO, CORTOU
FXD.rlnTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 10);
    // não sobe flutuando: fica e corta para o lado (a palavra é dita, não solta)
    const dx = k > 0.7 ? (k - 0.7) * 60 * (e.dir || 1) : 0;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = RLN_INK; ctx.strokeText(e.text, x + dx, y);
    ctx.fillStyle = e.color || '#dfe7ee'; ctx.fillText(e.text, x + dx, y);
  },
};
// a linha de luz que corre no piso (a lâmina por baixo do chão, o fio pelo chão)
FXD.rlnFloorRun = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, x0 = e.x0, x1 = e.x1, head = lerp(x0, x1, Ease.o(Math.min(1, k * 1.6))), tail = lerp(x0, x1, Math.max(0, k * 1.6 - 0.5));
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,11,13,0.7)'; ctx.lineWidth = 5; poly(ctx, [[tail, -2], [head, -2]]); ctx.stroke();
    ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},1)`; ctx.lineWidth = 2.6; poly(ctx, [[tail, -2], [head, -2]]); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(head, -4, 2, head, -4, 30); g.addColorStop(0, `rgba(${RLN_STEEL_RGB},0.8)`); g.addColorStop(1, `rgba(${RLN_STEEL_RGB},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(head, -4, 30, 10, 0, 0, TAU); ctx.fill();
  },
};
// o clique da bainha: dois arcos de latão que fecham sobre a boca
FXD.rlnClick = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = (e.r || 26) * (1.4 - Ease.o(Math.min(1, k * 3)) * 0.9);
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const sd of [0, Math.PI]) {
      ctx.strokeStyle = RLN_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, sd + 0.3, sd + 1.9); ctx.stroke();
      ctx.strokeStyle = `rgba(${RLN_BRASS_RGB},1)`; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x, y, r, sd + 0.3, sd + 1.9); ctx.stroke();
    }
  },
};

// ---------- ajudas ----------
const rlnSparks = (x, y, n, dir, speed = 640) => sparks(x, y, n, RLN_SPARK_ARR, dir, speed, 120);
const rlnTag = (x, y, text, color, size = 22, dir = 1, life = 0.9) => Effects.spawn('rlnTag', { p: [x, y], text, color, size, dir, life });
function rlnChest(F, view) {
  const S = view && view.S;
  return S ? [lerp(S.hip[0], S.neck[0], 0.6), lerp(S.hip[1], S.neck[1], 0.6)] : [F.x, F.y - 110];
}
function rlnTipOf(F, view) {
  const ex = view && view.extra;
  if (ex && ex.blade && ex.bladeOn) return ex.blade.t.slice();
  const S = view && view.S;
  return S ? [S.hF[0] + F.face * 120, S.hF[1]] : [F.x + F.face * 160, F.y - 120];
}
function rlnBladeMid(F, view) {
  const ex = view && view.extra;
  if (ex && ex.blade && ex.bladeOn) return rlnDMix(ex.blade.b, ex.blade.t, 0.6);
  return rlnTipOf(F, view);
}
// o ângulo de tela de um arco do corte (graus) para quem olha para `dir`
const rlnScreenA = (arc, dir) => (dir > 0 ? arc : 180 - arc);

// ---------- impactos ----------
function rlnHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 30 * s, color: RLN_STEEL_RGB, spikeColor: '255,255,255', spikes: 6, life: 0.16 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 16)), dir, 520);
  rlnSparks(x, y, Math.round(3 + s * 4), dir);
  if (big >= 2) {
    if (rlnK4()) { Kairos.impactFrame(2, { ink: [10, 11, 13], paper: [228, 238, 248] }); Kairos.shot('slam', { dir }); }
    Camera.shake(10, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  rlnCut: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    Effects.spawn('rlnSlash', { p: [x, y], a: dir > 0 ? -28 : 208, len: 150 + big * 40, w: 5, bow: 10, life: 0.18 });
  },
  rlnHeavy: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 1.25 + big * 0.2, big);
    Effects.spawn('rlnSlash', { p: [x, y], a: dir > 0 ? 62 : 118, len: 230, w: 9, bow: 16, life: 0.24 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 110, w: 4, color: RLN_STEEL_RGB, life: 0.2 });
    if (rlnK4()) Kairos.light(x, y, RLN_STEEL_ARR, 260, 0.2, 0.5);
    Camera.shake(6 + big * 2, 0.2);
  },
  rlnThrust: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 1, big);
    Effects.spawn('rlnStill', { a0: [x - dir * 120, y], a1: [x + dir * 90, y], w: 3, hold: 0.25, gap: 5, life: 0.3 });
  },
  rlnRise: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('rlnSlash', { p: [x, y - 20], a: -86 * (dir > 0 ? 1 : 1), len: 200, w: 7, bow: dir * 12, life: 0.22 });
    Particles.burst(PT.DUST, x, -4, 4, { dir: -90, spread: 90, speed: 200, size: 12, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
  },
  rlnLow: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 0.9, big);
    Effects.spawn('rlnSlash', { p: [x, y], a: dir > 0 ? 8 : 172, len: 170, w: 5, bow: 6, life: 0.18 });
    Particles.burst(PT.DUST, x, -2, 5, { dir: dir > 0 ? -20 : -160, spread: 40, speed: 260, size: 12, flat: 0.3, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
  },
  // o corpo: sandália e joelho (poeira e estalo, sem fio)
  rlnKick: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 36 + big * 10, color: '230,226,214', spikes: 8, life: 0.18 });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60 + big * 20, w: 3, color: '230,226,214', life: 0.16 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 24)), dir);
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 240, size: 12, life: 0.4, alpha: 0.28, grow: 1.5, drag: 3.4, rgb: DUST_RGB });
  },
  rlnFinishKick: (x, y, dir, big, dmg) => {
    FXP.hitTypes.rlnKick(x, y, dir, 1, dmg);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 180, w: 6, color: '255,255,255', life: 0.28 });
    Effects.spawn('speedlines', { dir, life: 0.25, n: 12, alpha: 0.35 });
    if (rlnK4()) { Kairos.impactFrame(2, { ink: [10, 11, 13], paper: [236, 232, 220] }); Kairos.shot('slam', { dir }); }
    Camera.shake(12, 0.3);
  },
  // a bainha: laca e latão batendo (estalo seco e lascas escuras)
  rlnBlunt: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 40 + big * 10, color: RLN_BRASS_RGB, spikeColor: '230,196,140', spikes: 5, life: 0.18 });
    Particles.burst(PT.DEBRIS, x, y, 4, { dir: dir > 0 ? -30 : -150, spread: 90, speed: 360, size: 4, life: 0.6, drag: 0.6, grav: 1400, spin: 14, rgb: RLN_LACQ_ARR });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 24)), dir);
  },
  rlnPommel: (x, y, dir, big, dmg) => {
    FXP.hitTypes.rlnBlunt(x, y, dir, big, dmg);
    Effects.spawn('rlnClick', { p: [x, y], r: 30, life: 0.26 });
  },
  rlnStake: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big);
    Effects.spawn('rlnSlash', { p: [x, y], a: 92, len: 230, w: 8, bow: 4, life: 0.22 });
    Decals.crack(x, 40, 4, 2);
    Particles.burst(PT.DEBRIS, x, -4, 6, { dir: -90, spread: 120, speed: 360, size: 5, life: 0.8, drag: 0.5, grav: 1500, spin: 14, rgb: [100, 98, 94] });
    Camera.shake(7, 0.2);
  },
  // fim de combo fluido: o último fio fica parado no ar e só então abre
  rlnFinish: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    Effects.spawn('rlnStill', { a0: [x - dir * 170, y + 60], a1: [x + dir * 170, y - 60], w: 4, hold: 0.4, gap: 10, life: 0.5 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 200, w: 5, color: RLN_STEEL_RGB, life: 0.28 });
    rlnSparks(x, y, 12, dir, 900);
    if (rlnK4()) Kairos.debris('rlnSliver', x, y, 5, { speed: 700, size: 6, spread: 220, color: 0xe3eaf0, life: 1 });
  },
  rlnVooHit: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 1.1, big);
    Effects.spawn('rlnSlash', { p: [x, y], a: dir > 0 ? 0 : 180, len: 200, w: 6, bow: 4, life: 0.2 });
  },
});

// ---------- a lâmina voando (Saque à Distância e Saque Celeste) ----------
// a ōdachi inteira, ponta à frente no rumo do voo, com as riscas de velocidade e o fio que volta para os dedos
PROJ.rlnVoo.draw = (ctx, P, x, y) => {
  const a = (P.ang || 0) * DEG, f = P.face || 1, ux = Math.cos(a) * f, uy = Math.sin(a);
  const b = [x - ux * RLN_LEN * 0.55, y - uy * RLN_LEN * 0.55], t = [x + ux * RLN_LEN * 0.45, y + uy * RLN_LEN * 0.45];
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 6, L = 70 + (i % 2) * 40, s0 = [b[0] - uy * o * f, b[1] + ux * o * f];
    ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},${0.5 - Math.abs(i - 2) * 0.12})`; ctx.lineWidth = 2;
    poly(ctx, [s0, [s0[0] - ux * L, s0[1] - uy * L]]); ctx.stroke();
  }
  rlnDGlow(ctx, [x, y], 80, 0.5);
  rlnBladeShape(ctx, b, t, 1, 1, { heat: 0.6, flow: 0 });
  ctx.restore();
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o zumbido do aço (altura pelo Ímpeto; some no Silêncio), a poeira da corrida, entrada e vitória
  'frame.ronin'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0, I = F.rlnI || { x: 0, y: 0 }, m = Math.hypot(I.x, I.y);
    if (m >= 0.2 && t % 12 === 0 && F.st !== 'cine' && typeof Sound !== 'undefined') Sound.sfx('rlnZumbido', 0.06 + 0.22 * m, { pitch: 0.8 + 0.9 * m });
    if (F.st === 'run' && t % 7 === 0) Particles.burst(PT.DUST, F.x - F.face * 20, -4, 2, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 160, size: 10, flat: 0.3, life: 0.4, alpha: 0.24, grow: 1.4, drag: 3, rgb: DUST_RGB });
    if (F.anim === 'intro') {
      if (F.af === 46) Effects.spawn('rlnSlash', { p: [F.x + F.face * 14, F.y - 62], a: 0, len: 210, w: 3, bow: 2, life: 0.4 });
      if (F.af === 100) { const p = ex && ex.sayaMouth ? ex.sayaMouth : rlnChest(F, view); Effects.spawn('rlnClick', { p, r: 22 }); Sound.sfx('rlnFecha', 0.8); }
    }
    if (F.anim === 'victory') {
      if (F.af === 22) { const p = rlnTipOf(F, view); bloodSpray(p[0], p[1], 6, F.face, 380); Sound.sfx('rlnFio', 0.5); }
      if (F.af === 62) { const p = ex && ex.sayaMouth ? ex.sayaMouth : rlnChest(F, view); Effects.spawn('rlnClick', { p, r: 26 }); Sound.sfx('rlnFecha', 1); }
    }
  },
  'land.ronin'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Particles.burst(PT.DUST, F.x, -2, 5, { dir: -90, spread: 160, speed: 200, size: 12, flat: 0.3, life: 0.45, alpha: 0.28, grow: 1.5, drag: 3, rgb: DUST_RGB });
  },
  'jump.ronin'(F, view) { if (view && view.extra) view.extra.flick(0.4, false); },
  'dash.ronin'(F, view) { if (view && view.extra) view.extra.flick(0.7, false); Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 6, alpha: 0.22 }); },

  // os dois dedos saem da manga: um ponto de luz na ponta
  rlnMindFx(F, view) { const S = view.S; Effects.spawn('ring', { p: S.hF.slice(), r0: 18, r1: 4, w: 2, color: RLN_STEEL_RGB, life: 0.14 }); },
  rlnSaqueFx(F, view) {
    const ex = view.extra, p = ex && ex.sayaMouth ? ex.sayaMouth : rlnChest(F, view);
    const d = ex && ex.sayaD ? ex.sayaD : [F.face, 0];
    Effects.spawn('rlnSlash', { p: [p[0] + d[0] * 30, p[1] + d[1] * 30], a: Math.atan2(d[1], d[0]) / DEG, len: 70, w: 3, bow: 2, life: 0.12 });
    rlnSparks(p[0], p[1], 4, F.face, 420);
    if (ex) ex.flick(0.8, false);
  },
  rlnHeavyFx(F, view) { const p = rlnBladeMid(F, view); Effects.spawn('ring', { p, r0: 60, r1: 10, w: 3, color: RLN_STEEL_RGB, life: 0.16 }); },
  rlnLineFx(F, view) { const S = view.S; Effects.spawn('rlnStill', { a0: [S.sh[0], S.sh[1] - 4], a1: [S.sh[0] + F.face * 250, S.sh[1] - 4], w: 2, hold: 0.5, life: 0.3 }); },
  rlnRiseFx(F) { Effects.spawn('rlnFloorRun', { x0: F.x + F.face * 30, x1: F.x + F.face * 120, life: 0.18 }); },
  rlnFloorFx(F) { Particles.burst(PT.DUST, F.x + F.face * 110, -2, 5, { dir: -90, spread: 70, speed: 200, size: 12, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3, rgb: DUST_RGB }); Decals.crack(F.x + F.face * 110, 26, 3, 1); },
  rlnFloorLineFx(F) { Effects.spawn('rlnFloorRun', { x0: F.x + F.face * 40, x1: F.x + F.face * 210, life: 0.22 }); },
  rlnKickFx(F, view) { const S = view.S; Effects.spawn('ring', { p: S.fF.slice(), r0: 8, r1: 46, w: 3, squash: 0.6, color: '230,226,214', life: 0.14 }); },
  rlnSweepFx(F) { Particles.burst(PT.DUST, F.x + F.face * 70, -2, 7, { dir: F.face > 0 ? -10 : -170, spread: 40, speed: 300, size: 12, flat: 0.3, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB }); },
  rlnPassoFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 8, alpha: 0.3 });
    Effects.spawn('rlnFloorRun', { x0: F.x - F.face * 40, x1: F.x + F.face * 220, life: 0.26 });
    if (view.extra) view.extra.flick(1, false);
  },
  // Bainha Fechada: o clique na boca da bainha; SILÊNCIO
  rlnClickFx(F, view) {
    const ex = view.extra, p = ex && ex.sayaMouth ? ex.sayaMouth : rlnChest(F, view);
    Effects.spawn('rlnClick', { p, r: 30 });
    Effects.spawn('ring', { p, r0: 10, r1: 90, w: 2, color: '201,211,220', life: 0.3 });
  },
  rlnLandShutFx(F, view) { FXP.moves.rlnClickFx(F, view); Particles.burst(PT.DUST, F.x, -2, 6, { dir: -90, spread: 160, speed: 220, size: 12, life: 0.45, alpha: 0.3, grow: 1.4, drag: 3, rgb: DUST_RGB }); },
  // Mudra: os dedos saem, a bainha gira (o anel fino de quem está escutando)
  rlnMudraFx(F, view) {
    const c = rlnChest(F, view);
    Effects.spawn('ring', { p: [c[0] + F.face * 80, c[1] - 10], r0: 110, r1: 30, w: 2, squash: 1.6, color: RLN_BRASS_RGB, life: 0.4 });
    if (rlnK4()) Kairos.light(c[0] + F.face * 80, c[1], RLN_BRASS_ARR, 200, 0.4, 0.4);
  },
  rlnDiveFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 8, alpha: 0.3 }); if (view.extra) view.extra.flick(0.8, false); },
  rlnStakeFx(F, view) { const p = rlnBladeMid(F, view); Effects.spawn('rlnSlash', { p, a: 90, len: 160, w: 3, bow: 0, life: 0.14 }); },
  rlnNapeFx(F) {
    const G0 = typeof G !== 'undefined' ? G : null, O = G0 && G0.M ? G0.M.fighters[1 - F.slot] : null;
    if (O) Effects.spawn('rlnSlash', { p: [O.x + F.face * 40, O.y - 210], a: F.face > 0 ? 200 : -20, len: 180, w: 3, bow: -24, life: 0.2 });
  },
  rlnRamFx(F, view) { const ex = view.extra, p = ex && ex.sayaEnd ? ex.sayaEnd : rlnChest(F, view); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.3 }); Effects.spawn('ring', { p, r0: 8, r1: 50, w: 3, color: RLN_BRASS_RGB, life: 0.14 }); },
  rlnPlantFx(F) {
    Effects.spawn('rlnSlash', { p: [F.x + F.face * 50, -40], a: 90, len: 120, w: 6, bow: 0, life: 0.2 });
    rlnSparks(F.x + F.face * 50, -4, 10, F.face, 620);
    Particles.burst(PT.DUST, F.x + F.face * 50, -2, 6, { dir: -90, spread: 140, speed: 240, size: 12, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3, rgb: DUST_RGB });
  },
});

// ---------- eventos do Ímpeto ----------
// a faixa do Ímpeto (Silêncio, embalo, Fluxo, cheio): a seta de latão aparece quando a faixa muda
const rlnBand = m => (m < 0.2 ? 0 : m < 0.5 ? 1 : m < 0.85 ? 2 : 3);
Object.assign(FXP.events, {
  rlnCut(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], m = Math.hypot(e.ix, e.iy), pre = e.pre || 0;
    if (rlnBand(m) !== rlnBand(pre) && m >= 0.2) {
      const a = Math.atan2(e.iy, e.ix * (e.dir || F.face));
      Effects.spawn('rlnArrow', { follow: () => rlnChest(F, v), a, size: 0.8 + m * 0.6, life: 0.4 });
    }
    Sound.sfx('rlnZumbido', 0.12 + 0.3 * m, { pitch: 0.8 + 0.9 * m });
  },
  // iai: a linha fica parada no ar e só depois abre; IAI
  rlnIai(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('rlnStill', { a0: [e.px - F.face * 160, e.py + 14], a1: [e.px + F.face * 160, e.py - 14], w: 3, hold: 0.55, gap: 12, life: 0.6 });
    // a palavra é curta (é dita, não fica); quando o iai abre um combo fluido, ela sai menor e sem o quadro de impacto
    // (senão quase todo combo parece um iai)
    const mvd = F.st === 'attack' && typeof moveOf === 'function' ? moveOf(F) : null, combo = !!(mvd && mvd.multi);
    rlnTag(e.px, e.py - 120, 'IAI', '#f2f6fa', combo ? 20 : 30, F.face, combo ? 0.32 : 0.45);
    if (rlnK4()) { if (!combo) Kairos.impactFrame(1, { ink: [10, 11, 13], paper: [242, 246, 250] }); Kairos.light(e.px, e.py, RLN_STEEL_ARR, 300, 0.25, 0.7); }
    Sound.sfx('rlnIai', 1);
  },
  rlnFluxo(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = rlnChest(F, v);
    // os sopros encadeados sobem meio tom cada (a contagem é da vista, nunca do lutador)
    const k = v && v.rlnFlowT !== undefined && G.M.frame - v.rlnFlowT < 40 ? Math.min(6, (v.rlnFlowN || 0) + 1) : 0;
    if (v) { v.rlnFlowN = k; v.rlnFlowT = G.M.frame; }
    rlnTag(c[0], c[1] - 150, 'FLUXO', '#e6c48c', 18, F.face);
    Sound.sfx('rlnFluxo', 0.7, { pitch: Math.pow(2, k / 12) });
  },
  rlnFreio(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = rlnBladeMid(F, v);
    rlnSparks(p[0], p[1], 10, -F.face, 700);
    rlnTag(p[0], p[1] - 90, 'FREIO', '#e08a5c', 18, -F.face);
    if (v && v.extra) v.extra.flick(0.6, true);
    Sound.sfx('rlnFreio', 0.9);
  },
  rlnFecha(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = rlnChest(F, v);
    if (e.why !== 'pouso') rlnTag(c[0], c[1] - 140, 'SILÊNCIO', '#c9d3dc', 18, F.face);
    Sound.sfx('rlnFecha', 0.6, { pitch: 1.1 });
  },
  rlnVolta(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (e.why === 'choque') { const p = rlnChest(F, v); rlnSparks(p[0] + F.face * 120, p[1], 8, -F.face, 500); }
    Sound.sfx('rlnVolta', 0.5);
  },
  rlnBainha(e, G) {
    const v = G.views[e.slot], ex = v && v.extra;
    if (ex && ex.sayaMouth) Effects.spawn('rlnClick', { p: ex.sayaMouth.slice(), r: 18, life: 0.22 });
    Sound.sfx('rlnBainha', 0.4, { pitch: 1.3 });
  },
  // levou golpe forte: o Ímpeto cai pela metade (a agulha treme)
  rlnAbalo(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = rlnChest(F, v);
    Effects.spawn('ring', { p: c, r0: 40, r1: 10, w: 2, color: RLN_BRASS_RGB, life: 0.2 });
    Sound.sfx('rlnBainha', 0.3, { pitch: 0.7 });
  },
  // o Mudra cortou um projétil: ele se parte em dois e o Ímpeto vira o rumo dele
  rlnCorta(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('rlnStill', { a0: [e.px - 70, e.py + 60], a1: [e.px + 70, e.py - 60], w: 3, hold: 0.2, gap: 14, life: 0.35 });
    rlnSparks(e.px, e.py, 14, -F.face, 800);
    rlnTag(e.px, e.py - 80, 'CORTOU', '#e6c48c', 22, F.face);
    Effects.spawn('rlnArrow', { p: [e.px, e.py], a: Math.atan2(e.iy, e.ix * F.face), r: 10, size: 1.4, life: 0.5 });
    if (rlnK4()) Kairos.shot('tap', { dir: F.face });
    Sound.sfx('rlnCorta', 1);
  },
});
