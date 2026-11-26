// The Cosmos Upgrade — Peri, o Cometa: impactos, projéteis, o caminho da órbita no palco e os eventos da mecânica.
// Linguagem: GELO que estala (estrela de lascas brancas com miolo azul) e o RASTRO de cometa (risco claro que afina para
// trás, poeira dourada que fica no ar). O caminho da órbita aparece no palco enquanto ele gira: a volta inteira bem fraca e
// o PRÓXIMO QUARTO em pontilhado mais forte, para os dois jogadores lerem por onde ele vem. Combos fluidos em
// fx/peri-combo.js; o supremo em fx/peri-cine.js.
'use strict';

const cmtK4 = () => typeof Kairos !== 'undefined';
const CMT_DUST_ARR = [241, 215, 154], CMT_ICE_ARR = [216, 241, 255], CMT_ION_ARR = [74, 168, 255];
// a lasca de gelo do Kairos: um cristal de seis faces, comprido (as que chovem no supremo e saem das crateras)
if (cmtK4()) Kairos.defineKind('cmtIce', T => { const g = new T.OctahedronGeometry(0.7, 0); g.scale(0.55, 1.5, 0.55); return g; });

Object.assign(PROJ_SFX, { cmtShard: 'cmtIce', cmtShardDive: 'cmtIce' });
Object.assign(MVFX_SFX, {
  cmtRunStart: ['cmtWhoosh', 0.35], cmtSkimFx: ['cmtPass', 0.5], cmtSkidFx: ['cmtDust', 0.4], cmtPluck: ['cmtIce', 0.3], cmtThrowFx: ['cmtWhoosh', 0.4],
  cmtOrbitCall: ['cmtOrbitIn', 0.5], cmtAphFx: ['cmtApex', 0.5], cmtIonCharge: ['cmtIon', 0.3], cmtIonFx: ['cmtIon', 0.6], cmtCometFx: ['cmtWhoosh', 0.7],
  cmtCraterFx: ['cmtImpact', 0.8], cmtTailUpFx: ['cmtDust', 0.4], cmtXCall: ['cmtXLeave', 0.5],
});
Object.assign(ELEMENT_SFX, { cmtIce: 'cmtIce', cmtIon: 'cmtIon', cmtXHit: 'cmtXCross' });

// ---------- peças ----------
// estrela de gelo: lascas brancas em volta de um miolo azul
FXD.cmtStar = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.spikes || 7;
    const R = e.size * (0.5 + 0.6 * Ease.o(Math.min(1, k * 3))) * (k > 0.55 ? 1 - (k - 0.55) * 1.8 : 1);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + rr() * 0.5, d = R * (0.7 + rr() * 0.5), w = 0.18 + rr() * 0.12;
      const tip = [x + Math.cos(a) * d, y + Math.sin(a) * d], l = [x + Math.cos(a - w) * R * 0.3, y + Math.sin(a - w) * R * 0.3], r = [x + Math.cos(a + w) * R * 0.3, y + Math.sin(a + w) * R * 0.3];
      poly(ctx, [l, tip, r]); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#ffffff' : CMT_ICE; ctx.fill();
      ctx.strokeStyle = CMT_INK; ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.fillStyle = CMT_ION; circle(ctx, x, y, R * 0.24); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; circle(ctx, x, y, R * 0.3); ctx.stroke();
  },
};
// rastro de cometa: risco claro de A até B que afina para trás e some
FXD.cmtStreak = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, a = e.a, b = e.b, w = (e.w || 10) * (1 - k * 0.6);
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, `rgba(${e.rgb || CMT_DUST_RGB},0)`); g.addColorStop(1, `rgba(${e.rgb || CMT_DUST_RGB},0.9)`);
    ctx.strokeStyle = g; ctx.lineWidth = w; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = w * 0.3; poly(ctx, [[lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)], b]); ctx.stroke();
  },
};
// texto no mundo (SEM FÔLEGO, LONGE, SEM ESPAÇO, ESTILINGUE +x%)
FXD.cmtTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    // o texto passa de lado, como um cometa: entra da esquerda e sai pela direita
    const dx = (k - 0.4) * 30 * (e.dir || 1);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = CMT_INK; ctx.strokeText(e.text, x + dx, y - k * 10);
    ctx.fillStyle = e.color || CMT_ICE; ctx.fillText(e.text, x + dx, y - k * 10);
  },
};
// anel achatado no chão (pouso, cratera, entrada da órbita)
FXD.cmtGroundRing = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 110) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, 3); ctx.scale(1, 0.15);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.5); ctx.strokeStyle = CMT_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = `rgb(${e.dust ? CMT_DUST_RGB : CMT_ICE_RGB})`; circle(ctx, 0, 0, r); ctx.stroke();
  },
};

// ---------- o caminho da órbita no palco ----------
// a volta inteira bem fraca e o próximo quarto em pontilhado; o afélio leva um círculo aberto (é onde ele é pego)
FXD.cmtPath = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M ? M.fighters[e.slot] : null;
    if (!F || F.char !== 'peri' || (M && M.cine)) return;
    e.on = (e.on || 0) + ((F.cmtOrb ? 1 : 0) - (e.on || 0)) * 0.2;
    if (e.on < 0.03 || !F.cmtRx) return;
    const O = M.fighters[1 - F.slot], cx = cmtCx(O), rx = F.cmtRx, ry = rx * CMT_RY_K, lift = 82;
    const at = th => { const p = cmtPathPt(cx, rx, ry, th); return [p[0], p[1] - lift]; };
    const full = [];
    for (let i = 0; i <= 48; i++) full.push(at(i / 48 * TAU));
    ctx.globalAlpha = 0.22 * e.on; ctx.lineWidth = 2; ctx.strokeStyle = `rgb(${CMT_ICE_RGB})`; ctx.setLineDash([3, 9]);
    poly(ctx, full); ctx.stroke();
    // o próximo quarto
    const th0 = F.cmtTh, dir = F.cmtDir || 1, next = [];
    for (let i = 0; i <= 14; i++) next.push(at(th0 + dir * i / 14 * Math.PI / 2));
    ctx.globalAlpha = 0.85 * e.on; ctx.lineCap = 'round';
    ctx.setLineDash([2, 10]); ctx.lineDashOffset = -age * 60;
    ctx.strokeStyle = CMT_INK; ctx.lineWidth = 5; poly(ctx, next); ctx.stroke();
    ctx.strokeStyle = `rgb(${CMT_ION_RGB})`; ctx.lineWidth = 2.6; poly(ctx, next); ctx.stroke();
    ctx.setLineDash([]);
    // a ponta: uma seta pequena
    const a = next[next.length - 2], b = next[next.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    poly(ctx, [[b[0] - Math.cos(ang - 0.5) * 10, b[1] - Math.sin(ang - 0.5) * 10], b, [b[0] - Math.cos(ang + 0.5) * 10, b[1] - Math.sin(ang + 0.5) * 10]]); ctx.stroke();
    // o afélio: o alto da volta, onde ele quase para
    const top = at(Math.PI / 2);
    ctx.globalAlpha = 0.6 * e.on; ctx.strokeStyle = `rgb(${CMT_DUST_RGB})`; ctx.lineWidth = 2; circle(ctx, top[0], top[1], 9 + Math.sin(age * 4) * 2); ctx.stroke();
  },
};

// ---------- ajudas ----------
function cmtShards(x, y, n, speed = 380, dir = -90, spread = 360) {
  Particles.burst(PT.SHARD, x, y, n, { dir, spread, speed, size: 6, life: 0.7, drag: 0.6, grav: 1300, spin: 22, rgb: CMT_ICE_ARR });
}
function cmtDustPuff(x, n = 6, speed = 240, y = -3) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 170, speed, size: 13, flat: 0.3, rise: 4, life: 0.6, alpha: 0.32, grow: 1.6, drag: 3.6, rgb: CMT_DUST_ARR });
}
function cmtSparkle(x, y, n = 6, rgb = CMT_ICE_ARR) {
  Particles.burst(PT.STREAK, x, y, n, { spread: 360, speed: 420, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb });
}
const cmtHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const cmtHeadOf = (F, view) => (view && view.S && view.S.head ? view.S.head.slice() : [F.x, F.y - 160]);
const cmtFootOf = view => (view && view.S && view.S.fF ? view.S.fF.slice() : [0, -40]);
const cmtTag = (x, y, text, color, size = 24, dir = 1) => Effects.spawn('cmtTag', { p: [x, y], text, color, size, dir, life: 0.9 });

// ---------- impactos ----------
function cmtHitCore(x, y, dir, dmg, s, spikes, big = 0) {
  Effects.spawn('cmtStar', { p: [x, y], size: 34 * s, spikes });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir);
  cmtShards(x, y, Math.round(2 + s * 3), 300 * s, dir > 0 ? -30 : -150, 120);
  // fim de combo fluido: dois quadros em gelo e azul-noite e o risco do cometa atravessando
  if (big >= 2) {
    if (cmtK4()) { Kairos.impactFrame(2, { ink: [8, 16, 40], paper: [216, 241, 255] }); Kairos.shot('slam', { dir }); }
    Effects.spawn('cmtStreak', { a: [x - dir * 220, y + 30], b: [x + dir * 60, y], w: 22, life: 0.3 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  cmtChip: (x, y, dir, big, dmg) => { cmtHitCore(x, y, dir, dmg, 0.8 + big * 0.2, 6, big); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 46, w: 2, color: CMT_ICE_RGB, life: 0.12 }); },
  cmtKick: (x, y, dir, big, dmg) => {
    cmtHitCore(x, y, dir, dmg, 1 + big * 0.25, 7, big);
    Effects.spawn('slash', { p: [x, y], r: 64, face: dir, a0: -50, a1: 40, color: CMT_DUST_RGB, life: 0.12 });
  },
  cmtDust: (x, y, dir, big, dmg) => {
    cmtHitCore(x, y, dir, dmg, 0.9 + big * 0.25, 6, big);
    Particles.burst(PT.DUST, x, y, 8, { dir: dir > 0 ? 0 : 180, spread: 80, speed: 320, size: 14, life: 0.5, alpha: 0.4, grow: 1.6, drag: 3.4, rgb: CMT_DUST_ARR });
  },
  cmtIce: (x, y, dir, big, dmg) => {
    cmtHitCore(x, y, dir, dmg, 1.2 + big * 0.3, 8, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 90 + big * 30, w: 4, color: CMT_ICE_RGB, life: 0.2 });
    if (cmtK4() && big) { Kairos.light(x, y, [160, 220, 255], 260, 0.25, 0.6); Kairos.debris('cmtIce', x, y, 2 + big, { speed: 520, size: 9, spread: 260, color: 0xd8f1ff, life: 1.1 }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  cmtIon: (x, y, dir, big, dmg) => {
    cmtHitCore(x, y, dir, dmg, 1.1 + big * 0.2, 6, big);
    Particles.burst(PT.STREAK, x, y, 12, { dir: dir > 0 ? 0 : 180, spread: 18, speed: 1000, size: 2.4, life: 0.24, drag: 1, alpha: 0.95, rgb: CMT_ION_ARR });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 70, w: 3, color: CMT_ION_RGB, life: 0.16 });
    if (cmtK4()) Kairos.chroma(0.25, 0.15);
  },
});

// ---------- projéteis ----------
// a lasca: cristal pequeno virado para onde anda, com o risco de cometa atrás
function cmtShardDraw(ctx, P, x, y) {
  const a = Math.atan2(P.vy || 0, P.vx || 1), live = !PROJ[P.type].active || PROJ[P.type].active(P);
  ctx.save();
  ctx.lineCap = 'round';
  const tx = x - Math.cos(a) * 46, ty = y - Math.sin(a) * 46;
  const g = ctx.createLinearGradient(tx, ty, x, y);
  g.addColorStop(0, `rgba(${CMT_ION_RGB},0)`); g.addColorStop(1, `rgba(${CMT_ICE_RGB},0.9)`);
  ctx.strokeStyle = g; ctx.lineWidth = 9; poly(ctx, [[tx, ty], [x, y]]); ctx.stroke();
  ctx.translate(x, y); ctx.rotate(a);
  const s = live ? 1.15 : 0.9;
  cmtFill(ctx, [[18 * s, 0], [2, -8 * s], [-12 * s, -4 * s], [-10 * s, 5 * s], [3, 8 * s]], '#ffffff', CMT_INK, 2);
  cmtFill(ctx, [[18 * s, 0], [3, 8 * s], [-10 * s, 5 * s], [0, 1]], CMT_ICE_SH, null);
  ctx.restore();
  if (live) cmtGlow(ctx, [x, y], 30, 0.7);
}
PROJ.cmtShard.draw = cmtShardDraw;
PROJ.cmtShardDive.draw = cmtShardDraw;

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o caminho da órbita no palco, o rastro do cometa quando ele corre ou gira, a entrada e a vitória
  'frame.peri'(F, view) {
    if (!view) return;
    if (!view.cmtPath || !Effects.list.includes(view.cmtPath)) view.cmtPath = Effects.spawn('cmtPath', { slot: F.slot, life: 1e9 });
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    if (!S) return;
    const sp = Math.hypot(F.vx || 0, F.vy || 0);
    // rastro: poeira dourada que fica no ar atrás da cabeça
    if ((F.cmtOrb || sp > 700) && t % 2 === 0) {
      Particles.burst(PT.DUST, S.head[0], S.head[1], 1, { dir: Math.atan2(-(F.vy || 0), -(F.vx || 1)) / DEG, spread: 30, speed: 60, size: 9, life: 0.5, alpha: 0.35, grow: 1.3, drag: 2, rgb: CMT_DUST_ARR });
    }
    if (F.cmtOrb && t % 3 === 0 && view.Sprev && view.Sprev.head) Effects.spawn('cmtStreak', { a: view.Sprev.head.slice(), b: S.head.slice(), w: 8 + cmtSpeedK(F.cmtW) * 10, rgb: CMT_ICE_RGB, life: 0.22 });
    if (F.anim === 'intro') {
      if (F.af === 1) { Sound.sfx('cmtXFar', 0.5); Effects.spawn('cmtStreak', { a: [F.x - 520, -620], b: [F.x - 240, -420], w: 16, life: 0.6 }); }
      if (F.af === 32) { cmtDustPuff(F.x, 12, 380); Effects.spawn('cmtGroundRing', { x: F.x, r1: 160, w: 8, dust: true }); cmtShards(F.x, -60, 8, 500); Camera.shake(7, 0.25); Sound.sfx('cmtImpact', 0.8); Decals.skid(F.x, 80, F.face); }
    }
    if (F.anim === 'victory' && F.af === 40) { Sound.sfx('cmtXRain', 0.5); cmtSparkle(S.hF[0], S.hF[1], 8); }
  },
  'land.peri'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) { cmtDustPuff(F.x, 5, 220); Effects.spawn('cmtGroundRing', { x: F.x, r1: 70, w: 4, dust: true, life: 0.3 }); }
  },
  'jump.peri'(F) { Effects.spawn('cmtGroundRing', { x: F.x, r1: 60, w: 3, life: 0.25 }); Sound.sfx('cmtWhoosh', 0.3, { pitch: 1.3 }); },
  'dash.peri'(F, view) {
    cmtDustPuff(F.x - F.face * 20, 4, 200);
    const h = cmtHeadOf(F, view);
    Effects.spawn('cmtStreak', { a: [h[0] - F.face * 120, h[1] + 10], b: h, w: 10, life: 0.22 });
  },

  cmtChipFx(F, view) { const p = cmtHandOf(view); Effects.spawn('ring', { p, r0: 30, r1: 4, w: 2, color: CMT_ICE_RGB, life: 0.1 }); cmtSparkle(p[0], p[1], 3); },
  cmtArcFx(F, view) { Effects.spawn('slash', { p: view.S.sh ? view.S.sh.slice() : cmtHandOf(view), r: 80, face: F.face, a0: 70, a1: -60, color: CMT_ICE_RGB, life: 0.14 }); },
  cmtGlowFx(F, view) { const h = cmtHeadOf(F, view); Effects.spawn('ring', { p: h, r0: 70, r1: 10, w: 3, color: CMT_GLOW_RGB, life: 0.2 }); if (view.extra) view.extra.pulse = 1; },
  cmtHeadFx(F, view) {
    const h = cmtHeadOf(F, view);
    Effects.spawn('ring', { p: h, r0: 10, r1: 80, w: 4, color: CMT_ICE_RGB, life: 0.18 });
    cmtShards(h[0], h[1], 4, 320);
    if (cmtK4()) Kairos.light(h[0], h[1], [160, 220, 255], 220, 0.2, 0.6);
  },
  cmtRunStart(F) { cmtDustPuff(F.x - F.face * 24, 5, 260); Decals.skid(F.x - F.face * 10, 40, -F.face); },
  cmtFloorTouch(F, view) { const x = view.S.hF[0]; cmtDustPuff(x, 3, 140); Effects.spawn('cmtGroundRing', { x, r1: 50, w: 3, dust: true, life: 0.25 }); },
  cmtFootArc(F, view) { Effects.spawn('slash', { p: view.S.hip.slice(), r: 96, face: F.face, a0: 60, a1: -70, color: CMT_DUST_RGB, life: 0.14 }); },
  cmtSweepFx(F) { const x = F.x + F.face * 70; cmtDustPuff(x, 7, 260); Effects.spawn('cmtGroundRing', { x, r1: 90, w: 5, dust: true, life: 0.3 }); },
  cmtTailUpFx(F, view) {
    const p = view.S.hip.slice();
    Effects.spawn('slash', { p, r: 120, face: F.face, a0: 100, a1: -100, color: CMT_DUST_RGB, life: 0.18 });
    Particles.burst(PT.DUST, p[0], p[1], 6, { dir: -90, spread: 40, speed: 380, size: 12, life: 0.5, alpha: 0.35, grow: 1.5, drag: 3, rgb: CMT_DUST_ARR });
  },
  // o especial: tira uma lasca da cabeça
  cmtPluck(F, view) { const h = cmtHeadOf(F, view); cmtSparkle(h[0], h[1], 4); if (view.extra) { view.extra.pulse = 1; view.extra.chips.kick(h[0], h[1], 120); } },
  cmtThrowFx(F, view) { const p = cmtHandOf(view); Effects.spawn('ring', { p, r0: 6, r1: 60, w: 3, color: CMT_ICE_RGB, life: 0.16 }); },
  cmtSkimFx(F, view) {
    const h = cmtHeadOf(F, view);
    Effects.spawn('cmtStreak', { a: [h[0] - F.face * 160, h[1] + 30], b: h, w: 14, life: 0.26 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.3 });
  },
  cmtSkidFx(F) { cmtDustPuff(F.x, 6, 260); Decals.skid(F.x, 70, F.face); },
  cmtOrbitCall(F, view) { const h = cmtHeadOf(F, view); Effects.spawn('ring', { p: h, r0: 12, r1: 110, w: 3, squash: 0.5, color: CMT_ION_RGB, life: 0.25 }); if (view.extra) view.extra.pulse = 1; },
  cmtAphFx(F, view) { const h = cmtHeadOf(F, view); Effects.spawn('ring', { p: h, r0: 10, r1: 90, w: 3, color: CMT_DUST_RGB, life: 0.22 }); cmtSparkle(h[0], h[1], 6, CMT_DUST_ARR); },
  cmtIonCharge(F, view) { const h = cmtHeadOf(F, view); Effects.spawn('ring', { p: h, r0: 80, r1: 8, w: 2, color: CMT_ION_RGB, life: 0.2 }); },
  cmtIonFx(F, view) {
    const h = cmtHeadOf(F, view), x1 = h[0] + F.face * 340;
    Effects.spawn('cmtStreak', { a: [h[0], h[1] + 40], b: [x1, h[1] + 30], w: 12, rgb: CMT_ION_RGB, life: 0.26 });
    if (cmtK4()) Kairos.light(x1, h[1], [74, 168, 255], 300, 0.25, 0.7);
    Camera.shake(4, 0.14);
  },
  cmtCometFx(F, view) {
    const h = cmtHeadOf(F, view);
    Effects.spawn('cmtStreak', { a: [h[0] - F.face * 90, h[1] - 140], b: h, w: 18, life: 0.3 });
    if (view.extra) view.extra.pulse = 1;
  },
  cmtCraterFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 100, x = F.x + (F.mv === 'HD' || F.mv === 'KCD' ? F.face * 40 : 0);
    cmtDustPuff(x, 12, 420); cmtShards(x, -20, 10, 520); Decals.crack(x, r * 0.6, 6, 3);
    Effects.spawn('cmtGroundRing', { x, r1: r * 1.6, w: 8 });
    if (cmtK4()) { Kairos.wave(x, -10, { amp: 16, r: r * 2.4, life: 0.32 }); Kairos.debris('cmtIce', x, -20, 4, { speed: 600, size: 10, spread: 160, dir: -90, color: 0xd8f1ff, life: 1.2 }); }
    Camera.shake(10, 0.26);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  cmtOrbitIn(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('cmtGroundRing', { x: F.x, r1: 90, w: 5, life: 0.3 });
    cmtDustPuff(F.x, 6, 300);
    Effects.spawn('ring', { p: [e.cx, -110], r0: e.rx * 1.2, r1: e.rx, w: 3, squash: 0.8, color: CMT_ION_RGB, life: 0.3, alpha: 0.6 });
    Sound.sfx('cmtOrbitIn', 0.8);
  },
  // cada quarto: o assobio sobe ou desce com a velocidade (o tom segue ω: efeito Doppler)
  cmtQuarter(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], h = cmtHeadOf(F, v);
    const pitch = e.part === 'aph' ? 0.6 : e.part === 'peri' ? 1.5 : 1.2;
    Sound.sfx('cmtOrbitLoop', 0.55, { pitch });
    if (e.part === 'aph') cmtSparkle(h[0], h[1], 4, CMT_DUST_ARR);
    else if (e.part === 'low') { cmtDustPuff(F.x, 5, 300); Decals.skid(F.x, 50, F.face); }
    else Effects.spawn('cmtStreak', { a: [h[0], h[1] + 60 * (F.vy > 0 ? -1 : 1)], b: h, w: 12, life: 0.2 });
  },
  cmtSling(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], h = cmtHeadOf(F, v), sp = Math.hypot(e.vx, e.vy) || 1;
    Effects.spawn('cmtStreak', { a: [h[0] - e.vx / sp * 160, h[1] - e.vy / sp * 160], b: h, w: 12 + e.sk * 14, life: 0.3 });
    Effects.spawn('ring', { p: h, r0: 8, r1: 60 + e.sk * 60, w: 3, color: e.sk > 0.6 ? CMT_ION_RGB : CMT_DUST_RGB, life: 0.2 });
    if (e.skim) { cmtDustPuff(F.x, 8, 380); Decals.skid(F.x, 90, Math.sign(e.vx) || F.face); }
    Sound.sfx('cmtSling', 0.6 + e.sk * 0.5, { pitch: 0.8 + e.sk * 0.6 });
    if (e.k >= 0.2) cmtTag(F.x, F.y - 250, `ESTILINGUE +${Math.round(e.k * 100)}%`, '#ffffff', 24, Math.sign(e.vx) || 1);
  },
  cmtSlingHit(e) {
    cmtSparkle(e.px, e.py, 10, CMT_ION_ARR);
    if (cmtK4() && e.k >= 0.2) Kairos.shot('tap', { dir: e.face });
  },
  cmtTired(e, G) {
    const F = G.M.fighters[e.slot];
    cmtTag(F.x, F.y - 240, 'SEM FÔLEGO', '#ffb36a', 24);
    Sound.sfx('cmtDry', 0.6);
  },
  cmtBreak(e, G) {
    const F = G.M.fighters[e.slot], h = cmtHeadOf(F, G.views[e.slot]);
    cmtShards(h[0], h[1], 10, 520);
    Sound.sfx('cmtBreak', 0.9);
  },
  cmtDry(e, G) { const F = G.M.fighters[e.slot]; cmtTag(F.x, F.y - 230, 'SEM FÔLEGO', '#ffb36a', 24); Sound.sfx('cmtDry', 0.6); },
  cmtFar(e, G) { const F = G.M.fighters[e.slot]; cmtTag(F.x, F.y - 230, 'LONGE DEMAIS', '#9cc8e6', 22); Sound.sfx('cmtDry', 0.4); },
  cmtNoRoom(e, G) {
    const F = G.M.fighters[e.slot];
    cmtTag(F.x, F.y - 230, e.during ? 'BATEU NA PAREDE' : 'SEM ESPAÇO', '#ffb36a', 22);
    Sound.sfx('cmtDry', 0.5);
  },
  cmtShardLand(e) { cmtShards(e.px, -10, 5, 300); Effects.spawn('cmtGroundRing', { x: e.px, r1: 50, w: 3, life: 0.25 }); },
  cmtApex(e) { Effects.spawn('ring', { p: [e.px, e.py - 110], r0: 10, r1: 70, w: 3, color: CMT_DUST_RGB, life: 0.3 }); Sound.sfx('cmtApex', 0.6); },
  cmtApexDive(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('cmtStreak', { a: [F.x, F.y - 400], b: [F.x, F.y - 120], w: 16, life: 0.3 });
    Sound.sfx('cmtWhoosh', 0.8, { pitch: 0.8 });
  },
});
