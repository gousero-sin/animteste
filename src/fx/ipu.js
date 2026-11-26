// The Ocean Dawn — Ipupiara, o Afogador da Costa: impactos, projéteis, a BOLHA na cabeça do rival e os eventos do
// Afogamento. Linguagem: ÁGUA DO MAR que espirra em coroa (gotas grossas, um anel achatado que some) e o baque surdo do
// corpo grande. Nada fica no chão: a água espirra e some. A bolha é uma esfera d'água presa à cabeça do rival enquanto
// dura: reflexo, a linha d'água balançando dentro, bolhinhas de ar subindo (mais rápidas quando o Ar está baixo), e
// estoura em gotas. Combos e agarrões em fx/ipu-combo.js; o supremo em fx/ipu-cine.js.
'use strict';

const ipuK4 = () => typeof Kairos !== 'undefined';
const IPU_WATER_ARR = [127, 196, 214], IPU_FOAM_ARR = [238, 249, 251], IPU_DEEP_ARR = [47, 111, 134];
// a gota grossa do Kairos (as que voam no golpe forte e no supremo)
if (ipuK4()) Kairos.defineKind('ipuDrop', T => { const g = new T.SphereGeometry(0.62, 8, 6); g.scale(0.85, 1.25, 0.85); return g; });

Object.assign(PROJ_SFX, { ipuGlob: 'ipuGlob', ipuSeatWave: 'ipuDunk' });
Object.assign(MVFX_SFX, {
  ipuSlapFx: ['ipuSlap', 0.3], ipuArmBack: ['ipuSqueeze', 0.15], ipuSplashHand: ['ipuDunk', 0.35], ipuWaddle: ['ipuHeavy', 0.25], ipuBellyFx: ['ipuBelly', 0.4],
  ipuHandFloor: ['ipuSlap', 0.25], ipuLiftFx: ['ipuHeavy', 0.35], ipuDripFx: ['ipuSlap', 0.15], ipuSlideFx: ['ipuDunk', 0.35], ipuGulpFx: ['ipuGlob', 0.3],
  ipuSpitFx: ['ipuGlob', 0.5], ipuArmsOpen: ['ipuSqueeze', 0.3], ipuInhaleFx: ['ipuInhale', 0.6], ipuDiveFx: ['ipuBelly', 0.4], ipuSeatFx: ['ipuBelly', 0.6],
  ipuScoopFx: ['ipuSlap', 0.3], ipuDunkFx: ['ipuDunk', 0.6], ipuSplashFoot: ['ipuSlap', 0.3],
});
Object.assign(ELEMENT_SFX, { ipuWater: 'ipuGlob', ipuXHit: 'ipuXSurface' });

// ---------- peças ----------
// coroa de água: gotas grossas em leque e o lençol fino que sobe e cai
FXD.ipuSplash = {
  life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), S = e.size || 40, dir = e.dir || 0;
    ctx.globalAlpha = 1 - k * k;
    // o lençol: arco fino de água
    const h = S * 1.4 * Math.sin(Math.PI * Math.min(1, k * 1.4));
    ctx.strokeStyle = `rgba(${IPU_FOAM_RGB},0.85)`; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - S * (0.5 + k), y); ctx.quadraticCurveTo(x + dir * S * 0.3, y - h * 1.6, x + S * (0.5 + k), y); ctx.stroke();
    const n = e.n || 9;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (rr() - 0.5) * 2.4 + dir * 0.4, v = S * (2.2 + rr() * 2.4);
      const px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 900 * k * k * (S / 50);
      const r = (2 + rr() * 3.2) * (1 - k * 0.5) * (S / 40);
      ctx.fillStyle = i % 3 ? `rgba(${IPU_WATER_RGB},0.95)` : `rgba(${IPU_FOAM_RGB},0.95)`;
      circle(ctx, px, py, r); ctx.fill();
      ctx.strokeStyle = 'rgba(5,8,10,0.45)'; ctx.lineWidth = 0.8; ctx.stroke();
    }
  },
};
// anel d'água achatado no chão (pisão, queda, onda) — some sem deixar poça
FXD.ipuRing = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 12) + ((e.r1 || 120) - (e.r0 || 12)) * Ease.o(k);
    ctx.globalAlpha = (1 - k) * (e.a || 1);
    ctx.translate(e.x, 2); ctx.scale(1, 0.16);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.6); ctx.strokeStyle = 'rgba(5,8,10,0.55)'; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.6; ctx.strokeStyle = `rgb(${IPU_WATER_RGB})`; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.4; ctx.strokeStyle = `rgb(${IPU_FOAM_RGB})`; circle(ctx, 0, 0, r * 0.92); ctx.stroke();
  },
};
// texto no mundo, que ondula como água (BOLHA, FALTA DE AR, AFOGADO...)
FXD.ipuTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 6);
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const text = e.text, w = ctx.measureText(text).width, n = text.length;
    let cx = x - w / 2;
    for (let i = 0; i < n; i++) {
      const ch = text[i], cw = ctx.measureText(ch).width, yy = y - k * 14 + Math.sin(age * 9 + i * 0.7) * 2.5;
      ctx.lineWidth = 5; ctx.strokeStyle = IPU_INK; ctx.strokeText(ch, cx + cw / 2, yy);
      ctx.fillStyle = e.color || IPU_WATER_HI; ctx.fillText(ch, cx + cw / 2, yy);
      cx += cw;
    }
  },
};
// arco de água de A até B (cuspe, jorro do aperto)
FXD.ipuJet = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, a = e.a, b = e.b, lift = e.lift || 30;
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - lift];
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const [w, c] of [[(e.w || 8) + 3, 'rgba(5,8,10,0.5)'], [e.w || 8, `rgba(${IPU_WATER_RGB},0.9)`], [(e.w || 8) * 0.3, 'rgba(255,255,255,0.9)']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w * (1 - k * 0.5);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], lerp(a[0], b[0], 0.3 + k * 0.7), lerp(a[1], b[1], 0.3 + k * 0.7)); ctx.stroke();
    }
  },
};

// ---------- a bolha na cabeça do rival ----------
// esfera d'água presa à cabeça enquanto F.ipuBubT > 0: liga e desliga devagar, balança, solta bolhinhas de ar
function ipuFoeView(F) { return typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null; }
FXD.ipuBubble = {
  life: 1e9,
  draw(ctx, e, age, env) {
    const M = env && env.M, F0 = M ? M.fighters[e.slot] : null;
    if (!F0 || F0.char !== 'ipu') return;
    const F = ipuSeen(M, F0);
    const on = F.ipuBubT > 0 && !(M.cine && M.cine.id === 'ipuDeep') ? 1 : 0;
    e.on = (e.on || 0) + (on - (e.on || 0)) * 0.25;
    if (e.on < 0.03) return;
    const v = ipuFoeView(F0), S = v && v.S;
    if (!S || !S.head) return;
    const hr = S.R.hr, low = F.ipuAir <= IPU_LOW, deep = F.ipuBubDeep;
    const wob = Math.sin(age * 7.3) * 0.05 + Math.sin(age * 11.1) * 0.03, R = hr * 1.85 * (0.6 + 0.4 * e.on);
    const c = [S.head[0], S.head[1] - hr * 0.1];
    ctx.globalAlpha = e.on;
    // o corpo d'água (por trás e por cima da cabeça)
    const g = ctx.createRadialGradient(c[0] - R * 0.3, c[1] - R * 0.35, R * 0.1, c[0], c[1], R);
    g.addColorStop(0, deep ? 'rgba(90,170,205,0.18)' : 'rgba(190,235,245,0.14)');
    g.addColorStop(0.75, deep ? 'rgba(47,111,134,0.42)' : 'rgba(127,196,214,0.34)');
    g.addColorStop(1, deep ? 'rgba(30,80,110,0.7)' : 'rgba(127,196,214,0.62)');
    ctx.beginPath(); ctx.ellipse(c[0], c[1], R * (1 + wob), R * (1 - wob), 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    // a linha d'água balançando dentro (a cabeça está afogada até a testa)
    ctx.save(); ctx.beginPath(); ctx.ellipse(c[0], c[1], R * (1 + wob), R * (1 - wob), 0, 0, TAU); ctx.clip();
    const wl = c[1] - R * (0.62 - (1 - F.ipuAir / IPU_AIR_MAX) * 0.5);
    ctx.beginPath(); ctx.moveTo(c[0] - R, wl);
    for (let i = 0; i <= 10; i++) ctx.lineTo(c[0] - R + i * R * 0.2, wl + Math.sin(age * 6 + i * 1.1) * 2.6);
    ctx.strokeStyle = 'rgba(238,249,251,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    // contorno, reflexo e o brilho em arco
    ctx.strokeStyle = 'rgba(5,8,10,0.55)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(c[0], c[1], R * (1 + wob), R * (1 - wob), 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = deep ? 'rgba(160,220,240,0.95)' : 'rgba(212,241,247,0.95)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(c[0], c[1], R * 0.78, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, c[0] - R * 0.42, c[1] - R * 0.5, R * 0.09); ctx.fill();
    // bolhinhas de ar escapando para cima (mais e mais rápidas com o Ar baixo)
    const n = low ? 7 : 4, sp = low ? 1.4 : 0.8;
    for (let i = 0; i < n; i++) {
      const u = ((age * sp + i * 0.37) % 1), bx = c[0] + Math.sin(i * 2.3 + age * 3) * R * 0.3 + (i - n / 2) * 3;
      const by = c[1] - R * 0.2 - u * R * 1.8, br = (1.6 + (i % 3)) * (1 - u * 0.4);
      ctx.globalAlpha = e.on * (1 - u);
      ctx.strokeStyle = 'rgba(238,249,251,0.95)'; ctx.lineWidth = 1.2; circle(ctx, bx, by, br); ctx.stroke();
    }
  },
};

// ---------- ajudas ----------
function ipuDrops(x, y, n, speed = 420, dir = -90, spread = 140, rgb = IPU_WATER_ARR) {
  Particles.burst(PT.GLOW, x, y, n, { dir, spread, speed, size: 4.2, life: 0.7, drag: 0.4, grav: 1700, alpha: 0.95, rgb });
}
function ipuSpray(x, y, n, dir = 0, speed = 700) {
  Particles.burst(PT.STREAK, x, y, n, { dir, spread: 50, speed, size: 2.2, life: 0.28, drag: 1.4, alpha: 0.9, rgb: IPU_FOAM_ARR });
}
function ipuAirBubbles(x, y, n = 6) {
  Particles.burst(PT.GLOW, x, y, n, { dir: -90, spread: 40, speed: 160, size: 3.2, life: 0.9, drag: 1.2, grav: -260, alpha: 0.8, rgb: IPU_FOAM_ARR });
}
const ipuHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const ipuHeadOf = (F, view) => (view && view.S && view.S.head ? view.S.head.slice() : [F.x, F.y - 170]);
const ipuChestOf = (F, view) => (view && view.S && view.S.neck ? [lerp(view.S.hip[0], view.S.neck[0], 0.55), lerp(view.S.hip[1], view.S.neck[1], 0.55)] : [F.x, F.y - 110]);
const ipuTag = (x, y, text, color, size = 24, life = 1) => Effects.spawn('ipuTag', { p: [x, y], text, color, size, life });

// ---------- impactos ----------
function ipuHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('ipuSplash', { p: [x, y], size: 30 * s, dir, n: Math.round(6 + s * 4) });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  ipuDrops(x, y, Math.round(3 + s * 4), 360 * s, dir > 0 ? -40 : -140, 120);
  // fim de combo fluido: dois quadros em tinta e espuma, e a água que estoura
  if (big >= 2) {
    if (ipuK4()) { Kairos.impactFrame(2, { ink: [6, 14, 20], paper: [214, 241, 247] }); Kairos.shot('slam', { dir }); Kairos.debris('ipuDrop', x, y, 6, { speed: 620, size: 9, spread: 200, dir: -90, color: 0x7fc4d6, life: 1.1 }); }
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 150, w: 6, color: IPU_WATER_RGB, life: 0.26 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // o tapa molhado: espirro chato, para os lados
  ipuSlap: (x, y, dir, big, dmg) => { ipuHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big); ipuSpray(x, y, 6, dir > 0 ? 0 : 180, 600); },
  // o corpo: anel grosso, poeira molhada
  ipuHeavy: (x, y, dir, big, dmg) => {
    ipuHitCore(x, y, dir, dmg, 1 + big * 0.25, big);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 70 + big * 30, w: 5, color: IPU_WATER_RGB, life: 0.18 });
    if (big) Camera.shake(6 + big * 3, 0.22);
  },
  // a água: coroa grande, luz fria e gotas do Kairos
  ipuWater: (x, y, dir, big, dmg) => {
    ipuHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 90 + big * 30, w: 4, color: IPU_FOAM_RGB, life: 0.2 });
    if (ipuK4() && big) { Kairos.light(x, y, [127, 196, 214], 260, 0.25, 0.5); Kairos.wave(x, y, { amp: 10 + big * 6, r: 220, life: 0.28 }); }
  },
  // o agarrão: a água espremida para fora, anel que fecha
  ipuGrab: (x, y, dir, big, dmg) => {
    ipuHitCore(x, y, dir, dmg, 0.8, big);
    Effects.spawn('ring', { p: [x, y], r0: 70, r1: 12, w: 4, color: IPU_WATER_RGB, life: 0.18 });
    ipuDrops(x, y, 8, 420, -90, 220);
  },
  // a barriga: o baque grande de chapa
  ipuBelly: (x, y, dir, big, dmg) => {
    ipuHitCore(x, y, dir, dmg, 1.1 + big * 0.3, big);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 120, w: 7, squash: 0.6, color: IPU_WATER_RGB, life: 0.22 });
    Camera.shake(5 + big * 3, 0.2);
  },
});

// ---------- projéteis ----------
// o globo da Golfada: esfera d'água que balança, com reflexo e um rastro de gotas
PROJ.ipuGlob.draw = (ctx, P, x, y) => {
  const t = P.t || 0, r = 26 + Math.sin(t * 0.4) * 1.5, sq = 1 + Math.sin(t * 0.32) * 0.08;
  ctx.save();
  for (let i = 1; i <= 3; i++) { ctx.fillStyle = `rgba(${IPU_WATER_RGB},${0.35 - i * 0.08})`; circle(ctx, x - P.face * i * 16, y + Math.sin(t * 0.3 + i) * 4, r * (0.4 - i * 0.08)); ctx.fill(); }
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(238,249,251,0.75)'); g.addColorStop(0.6, 'rgba(127,196,214,0.7)'); g.addColorStop(1, 'rgba(47,111,134,0.9)');
  ctx.beginPath(); ctx.ellipse(x, y, r * sq, r / sq, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(5,8,10,0.7)'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r * 0.72, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
  ipuGlow(ctx, [x, y], r * 1.8, 0.4, IPU_WATER_RGB);
};
// a onda do Peso Morto: uma crista curta que corre para o lado e quebra
PROJ.ipuSeatWave.draw = (ctx, P, x) => {
  const k = (P.t || 0) / 12, w = 60 + (P.t || 0) * 10, dir = P.side || 1, h = 60 * Math.sin(Math.PI * Math.min(1, k * 1.1));
  ctx.save(); ctx.globalAlpha = 1 - k * 0.6;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + dir * w * 0.5, -h * 1.6, x + dir * w, -h * 0.4); ctx.quadraticCurveTo(x + dir * w * 1.08, 0, x + dir * w * 0.9, 0); ctx.closePath();
  ctx.fillStyle = `rgba(${IPU_WATER_RGB},0.7)`; ctx.fill(); ctx.strokeStyle = 'rgba(238,249,251,0.95)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: a bolha do rival (efeito que vive a luta toda), a água da entrada e da vitória
  'frame.ipu'(F, view) {
    if (!view) return;
    if (!view.ipuBub || !Effects.list.includes(view.ipuBub)) view.ipuBub = Effects.spawn('ipuBubble', { slot: F.slot, life: 1e9, layer: 'mid' + (1 - F.slot) });
    ipuHugFrame(F, view);
    const S = view.S, ex = view.extra;
    if (!S) return;
    if (F.anim === 'intro') {
      if (F.af === 1) { Effects.spawn('ipuSplash', { p: [F.x - 210, -4], size: 60, n: 12 }); Sound.sfx('ipuDunk', 0.6); }
      if (F.af === 72) { ipuDrops(S.head[0], S.head[1], 10, 300); Sound.sfx('ipuHeavy', 0.5); }
      if (F.af >= 96 && F.af <= 110 && F.af % 3 === 0) { ipuSpray(S.neck[0], S.neck[1], 5, F.af % 6 ? 20 : 160, 520); ipuDrops(S.neck[0], S.neck[1], 4, 380, -90, 200); }
      if (F.af === 98) Sound.sfx('ipuSlap', 0.5);
    }
    if (F.anim === 'victory' && (F.af === 20 || F.af === 32)) { const c = ipuChestOf(F, view); Effects.spawn('ipuSplash', { p: c, size: 30, n: 7 }); Sound.sfx('ipuBelly', 0.6); }
    // andando: cada passo pesado solta um anel d'água pequeno debaixo do pé
    if ((F.st === 'walk' || F.st === 'run') && ex && ex.t % (F.st === 'run' ? 14 : 22) === 0) Effects.spawn('ipuRing', { x: F.x + F.face * 10, r1: 46, w: 3, life: 0.3, a: 0.7 });
  },
  'land.ipu'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    Effects.spawn('ipuRing', { x: F.x, r1: 70 + v * 0.05, w: 5 });
    if (v > 900) { ipuDrops(F.x, -10, 8, 360); Camera.shake(5, 0.18); Sound.sfx('ipuHeavy', 0.5); }
  },
  'jump.ipu'(F) { Effects.spawn('ipuRing', { x: F.x, r1: 64, w: 4, life: 0.3 }); ipuDrops(F.x, -6, 4, 260); },
  'dash.ipu'(F, view) { const c = ipuChestOf(F, view); ipuSpray(c[0], c[1], 5, F.face > 0 ? 180 : 0, 420); Effects.spawn('ipuRing', { x: F.x, r1: 60, w: 3, life: 0.3 }); },

  ipuSlapFx(F, view) { const p = ipuHandOf(view); Effects.spawn('ipuSplash', { p, size: 22, dir: F.face, n: 6 }); },
  ipuArmBack(F, view) { const p = ipuHandOf(view); ipuDrops(p[0], p[1], 4, 220, -90, 160); },
  ipuSplashHand(F, view) {
    const p = ipuHandOf(view);
    Effects.spawn('ipuSplash', { p, size: 40, dir: F.face, n: 10 });
    Effects.spawn('slash', { p: view.S.sh.slice(), r: 110, face: F.face, a0: -100, a1: 40, color: IPU_WATER_RGB, life: 0.16 });
  },
  ipuWaddle(F) { Effects.spawn('ipuRing', { x: F.x, r1: 56, w: 3, life: 0.28 }); },
  ipuBellyFx(F, view) {
    const c = ipuChestOf(F, view);
    Effects.spawn('ipuSplash', { p: [c[0] + F.face * 30, c[1]], size: 36, dir: F.face, n: 9 });
    Effects.spawn('ring', { p: [c[0] + F.face * 30, c[1]], r0: 10, r1: 90, w: 5, squash: 0.7, color: IPU_WATER_RGB, life: 0.2 });
  },
  ipuHandFloor(F, view) { const x = ipuHandOf(view)[0]; Effects.spawn('ipuRing', { x, r1: 52, w: 3, life: 0.26 }); ipuDrops(x, -6, 3, 220); },
  ipuLiftFx(F, view) {
    const p = ipuChestOf(F, view);
    Effects.spawn('slash', { p, r: 120, face: F.face, a0: 100, a1: -100, color: IPU_WATER_RGB, life: 0.18 });
    ipuDrops(p[0], p[1], 7, 520, -90, 60);
  },
  ipuDripFx(F, view) { const ex = view && view.extra; if (ex && ex.drip) for (let i = 0; i < 3; i++) ex.drip(ex.anchors[i * 2][0], ex.anchors[i * 2][1], F.face * 200, -260, 3); },
  ipuSlideFx(F) { const x = F.x + F.face * 50; Effects.spawn('ipuRing', { x, r1: 100, w: 5 }); ipuSpray(x, -6, 8, F.face > 0 ? -10 : 190, 640); Decals.skid(x, 60, F.face); },
  // a golfada: o papo enche e cospe
  ipuGulpFx(F, view) { const h = ipuHeadOf(F, view); ipuAirBubbles(h[0], h[1], 4); if (view.extra) view.extra.belly.vy -= 260; },
  ipuSpitFx(F, view) { const h = ipuHeadOf(F, view); Effects.spawn('ipuJet', { a: h, b: [h[0] + F.face * 110, h[1] + 10], w: 9, lift: 10, life: 0.2 }); ipuSpray(h[0], h[1], 6, F.face > 0 ? 0 : 180, 520); },
  // os braços abrem: o aviso do agarrão
  ipuArmsOpen(F, view) {
    const S = view.S;
    for (const h of [S.hF, S.hB]) { ipuDrops(h[0], h[1], 4, 260, -90, 200); Effects.spawn('ring', { p: h.slice(), r0: 8, r1: 46, w: 3, color: IPU_WATER_RGB, life: 0.2 }); }
    Effects.spawn('ring', { p: ipuChestOf(F, view), r0: 140, r1: 50, w: 3, squash: 0.8, color: IPU_GLOW_RGB, life: 0.3 });
  },
  ipuInhaleFx(F, view) {
    const h = ipuHeadOf(F, view);
    Effects.spawn('ring', { p: h, r0: 150, r1: 20, w: 3, color: IPU_GLOW_RGB, life: 0.6 });
    Particles.burst(PT.STREAK, h[0], h[1], 10, { spread: 360, speed: -260, size: 2, life: 0.5, drag: 0.5, alpha: 0.7, rgb: IPU_FOAM_ARR });
    if (view.extra) view.extra.belly.vy -= 200;
  },
  ipuDiveFx(F, view) { const h = ipuHeadOf(F, view); ipuSpray(h[0], h[1], 8, F.face > 0 ? 200 : -20, 520); },
  ipuSeatFx(F) {
    Effects.spawn('ipuRing', { x: F.x, r1: 190, w: 9 });
    Effects.spawn('ipuSplash', { p: [F.x, -6], size: 56, n: 14 });
    if (ipuK4()) { Kairos.wave(F.x, -10, { amp: 18, r: 300, life: 0.34 }); Kairos.debris('ipuDrop', F.x, -20, 5, { speed: 560, size: 9, spread: 160, dir: -90, color: 0x7fc4d6, life: 1 }); }
    Camera.shake(10, 0.26);
  },
  ipuScoopFx(F, view) { const p = ipuHandOf(view); Effects.spawn('ipuJet', { a: [p[0], p[1] + 60], b: p, w: 8, lift: -20, life: 0.22 }); ipuDrops(p[0], p[1], 6, 460, -90, 40); },
  ipuDunkFx(F, view) {
    const p = view.S.sigil ? view.S.sigil.slice() : ipuHandOf(view);
    Effects.spawn('ipuSplash', { p, size: 52, dir: 0, n: 14 });
    Effects.spawn('ipuRing', { x: p[0], r1: 130, w: 6 });
    if (ipuK4()) Kairos.wave(p[0], p[1], { amp: 14, r: 240, life: 0.3 });
  },
  ipuSplashFoot(F, view) { const p = view.S.fF ? view.S.fF.slice() : [F.x, -20]; Effects.spawn('ipuSplash', { p, size: 26, dir: F.face, n: 7 }); },
});

// ---------- eventos do Afogamento ----------
// o slot do evento é o do rival (a bolha está na cabeça dele); e.by é o Ipupiara
Object.assign(FXP.events, {
  ipuBubbleOn(e, G) {
    const O = G.M.fighters[e.slot], h = ipuHeadOf(O, G.views[e.slot]);
    Effects.spawn('ring', { p: h, r0: 90, r1: 30, w: 4, color: e.deep ? IPU_DEEP_RGB : IPU_WATER_RGB, life: 0.3 });
    ipuAirBubbles(h[0], h[1], 6);
    if (!e.renew) ipuTag(h[0], h[1] - 70, e.deep ? 'BOLHA ×2' : 'BOLHA', e.deep ? '#9fd8ec' : '#d4f1f7', 26);
    Sound.sfx('ipuBubbleOn', e.renew ? 0.5 : 0.9);
  },
  ipuBubblePop(e, G) {
    const O = G.M.fighters[e.slot], h = ipuHeadOf(O, G.views[e.slot]);
    Effects.spawn('ipuSplash', { p: h, size: 44, n: 14 });
    Effects.spawn('ring', { p: h, r0: 30, r1: 110, w: 3, color: IPU_FOAM_RGB, life: 0.22 });
    ipuDrops(h[0], h[1], 10, 420, -90, 300);
    if (e.why === 'hit' || e.why === 'super') ipuTag(h[0], h[1] - 70, 'ESTOUROU', '#ffffff', 22, 0.8);
    Sound.sfx('ipuBubblePop', 0.8);
  },
  ipuNoBubble(e, G) { const O = G.M.fighters[e.slot]; ipuTag(O.x, O.y - 250, 'RESPIRANDO', '#9fd8ec', 20, 0.8); },
  ipuAirOut(e, G) { const O = G.M.fighters[e.slot], h = ipuHeadOf(O, G.views[e.slot]); ipuAirBubbles(h[0], h[1], 14); },
  ipuAirLow(e, G) {
    const O = G.M.fighters[e.slot], h = ipuHeadOf(O, G.views[e.slot]);
    ipuTag(h[0], h[1] - 80, 'FALTA DE AR', '#ffb36a', 26);
    ipuAirBubbles(h[0], h[1], 5);
    Sound.sfx('ipuAirLow', 0.8);
  },
  ipuDrown(e, G) {
    const O = G.M.fighters[e.slot], h = ipuHeadOf(O, G.views[e.slot]);
    ipuTag(h[0], h[1] - 90, 'AFOGADO', '#ff8a8a', 34, 1.4);
    ipuAirBubbles(h[0], h[1], 18);
    Effects.spawn('ring', { p: h, r0: 20, r1: 160, w: 5, color: IPU_WATER_RGB, life: 0.4 });
    if (ipuK4()) { Kairos.grade({ sat: 0.6, tint: [0.8, 0.95, 1.12], contrast: 1.1 }, 1.4, 0.7); Kairos.blur(h[0], h[1], 0.3, 0.5); }
    Sound.sfx('ipuDrown', 1);
    Camera.shake(6, 0.3);
  },
  ipuDeepFull(e, G) { const F = G.M.fighters[e.slot]; ipuTag(F.x, F.y - 260, 'PULMÃO CHEIO', '#9fd8ec', 22, 0.8); Sound.sfx('ipuBubblePop', 0.3); },
  ipuDeepReady(e, G) {
    const F = G.M.fighters[e.slot], c = ipuChestOf(F, G.views[e.slot]);
    ipuTag(F.x, F.y - 270, 'FÔLEGO FUNDO', '#7fc4d6', 26);
    Effects.spawn('ring', { p: c, r0: 20, r1: 120, w: 4, color: IPU_GLOW_RGB, life: 0.35 });
    if (ipuK4()) Kairos.light(c[0], c[1], [170, 220, 230], 220, 0.4, 0.5);
  },
});
