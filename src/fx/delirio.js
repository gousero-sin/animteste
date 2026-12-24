// Delírio, o Sonho Febril: impactos, efeitos dos golpes e da mecânica. A linguagem: CARNE-FUMAÇA (bolhas de carne vinho
// e coral que viram fumaça magenta), PÓ DE MARIPOSA (brilho âmbar e lilás), VIDRO (cacos claros) e FEBRE (calor que
// treme). Sem sangue. Combos em fx/delirio-combo.js, supremo em fx/delirio-cine.js, projéteis em fx/delirio-extra.js.
'use strict';

const dlrK4 = () => typeof Kairos !== 'undefined';
const DLR_WINE_RGB = '122,35,80', DLR_CREAM_RGB = '243,230,200', DLR_CORAL_RGB = '192,70,90', DLR_SCALE_RGB = '93,42,82';
const DLR_A = s => s.split(',').map(Number);
const DLR_FEVER_A = DLR_A(DLR_FEVER_RGB), DLR_SMOKE_A = DLR_A(DLR_SMOKE_RGB), DLR_VIOLET_A = DLR_A(DLR_VIOLET_RGB);
const DLR_WINE_A = DLR_A(DLR_WINE_RGB), DLR_CORAL_A = DLR_A(DLR_CORAL_RGB);
const DLR_PUFF_COL = [DLR_FEVER_RGB, DLR_WINE_RGB, DLR_SMOKE_RGB, DLR_CORAL_RGB];
const dlrMir = (a, dir) => (dir < 0 ? Math.PI - a : a);

// ---------- peças de desenho (também usadas pelo supremo e pelos projéteis) ----------
// uma mariposa de papel: dois pares de asas que batem (flap 0 a 1), olho ciano na asa da frente
function dlrFMoth(ctx, x, y, s, flap, rot, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a;
  const h = 0.25 + 0.75 * flap;
  for (const sd of [-1, 1]) {
    dlrDFill(ctx, [[0, 0], [sd * s * 1.1, -s * 0.9 * h], [sd * s * 1.3, -s * 0.1 * h], [sd * s * 0.2, s * 0.2]], DLR_C.moth, DLR_INK, Math.max(1, s * 0.12));
    dlrDFill(ctx, [[0, s * 0.1], [sd * s * 0.9, s * 0.5 * h + s * 0.2], [sd * s * 0.3, s * 0.7]], DLR_C.mothDeep, DLR_INK, Math.max(1, s * 0.1));
    ctx.fillStyle = DLR_C.mothEye; circle(ctx, sd * s * 0.75, -s * 0.45 * h, s * 0.16); ctx.fill();
  }
  ctx.fillStyle = DLR_INK; ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.14, s * 0.55, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// um caco de vidro: triângulo claro e translúcido, contorno fino, a quina branca
function dlrFShard(ctx, x, y, sz, rot, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a;
  dlrDFill(ctx, [[0, -sz], [sz * 0.55, sz * 0.5], [-sz * 0.4, sz * 0.35]], 'rgba(232,246,255,0.62)', DLR_INK, Math.max(1, sz * 0.1));
  ctx.strokeStyle = `rgba(${DLR_CYAN_RGB},0.9)`; ctx.lineWidth = Math.max(0.8, sz * 0.08); poly(ctx, [[0, -sz * 0.8], [-sz * 0.25, sz * 0.25]]); ctx.stroke();
  ctx.restore();
}
// partículas: a fumaça de carne e as fagulhas de febre
function dlrSmoke(x, y, n, o = {}) {
  Particles.burst(PT.DUST, x, y, n, Object.assign({ dir: -90, spread: 300, speed: 190, size: 15, life: 0.7, alpha: 0.4, grow: 1.9, drag: 3.2, rise: 30, rgb: DLR_SMOKE_A }, o));
}
function dlrChunks(x, y, n, dir = -90) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir, spread: 160, speed: 420, size: 5, life: 0.9, drag: 0.6, grav: 1500, spin: 10, rgb: DLR_WINE_A });
}

// ---------- efeitos com forma ----------
// a estrela de impacto que DERRETE: pontas curvas cor de creme que pingam para baixo, miolo de febre
FXD.dlrStar = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 7, R = (e.r || 34) * (0.5 + 0.7 * Ease.o(Math.min(1, k * 3)));
    dlrDGlow(ctx, [x, y], R * 1.6, 1 - k, e.rgb || DLR_FEVER_RGB);
    ctx.globalAlpha = 1 - k * k; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rr() * 0.5, L = R * (0.8 + rr() * 0.6), c = Math.cos, s = Math.sin, sag = k * R * 0.6;
      ctx.moveTo(x + c(a - 0.34) * R * 0.3, y + s(a - 0.34) * R * 0.3);
      ctx.quadraticCurveTo(x + c(a + 0.3) * L * 0.75, y + s(a + 0.3) * L * 0.75, x + c(a) * L, y + s(a) * L + sag);
      ctx.quadraticCurveTo(x + c(a + 0.5) * L * 0.5, y + s(a + 0.5) * L * 0.5, x + c(a + 0.34) * R * 0.3, y + s(a + 0.34) * R * 0.3);
      ctx.closePath();
    }
    ctx.fillStyle = e.fill || DLR_C.cream; ctx.fill(); ctx.strokeStyle = DLR_INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = `rgba(255,248,240,${1 - k})`; circle(ctx, x, y, R * 0.3); ctx.fill();
  },
};
// carne-fumaça: bolotas de carne (vinho, coral, febre) que incham, sobem e viram fumaça; bolhinhas estouram por cima
FXD.dlrPuff = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 9, sz = e.size || 16;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 300)) * DEG, d = (e.speed || 120) * (0.4 + rr() * 0.6) * Ease.o(Math.min(1, k * 1.6)) * 0.5;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d - (e.rise || 50) * age, r = sz * (0.55 + rr() * 0.6) * (0.6 + k);
      ctx.globalAlpha = (1 - k) * (0.85 - k * 0.3);
      ctx.fillStyle = `rgb(${DLR_PUFF_COL[i % 4]})`; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.6 * (1 - k);
      circle(ctx, px, py, r); ctx.fill(); if (k < 0.6) ctx.stroke();
      if (i % 3 === 0 && k < 0.7) { ctx.fillStyle = 'rgba(255,236,236,0.8)'; circle(ctx, px - r * 0.3, py - r * 0.35, r * 0.22); ctx.fill(); }
      if (i % 3 === 1 && k > 0.45) { ctx.strokeStyle = `rgba(${DLR_LILAC_RGB},${1 - k})`; ctx.lineWidth = 1.4; circle(ctx, px, py - r, r * (0.3 + k)); ctx.stroke(); }
    }
  },
};
// o arco de um golpe: faixa curva que varre e afina (o tentáculo leva ventosas, a cauda leva escamas)
FXD.dlrArc = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 60, dir = e.dir || 1, w = e.w || 10, n = 14;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG, sw = Ease.o(Math.min(1, k * 2.4)), tail = Math.max(0, k * 1.6 - 0.5);
    const pts = [];
    for (let i = 0; i <= n; i++) { const u = lerp(tail, sw, i / n), a = dlrMir(lerp(a0, a1, u), dir); pts.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); }
    const rib = dlrDRibbon(pts, u => w * Math.sin(Math.PI * clamp(u, 0.04, 0.96)) * (1 - k * 0.5));
    ctx.globalAlpha = 1 - k * k;
    dlrDFill(ctx, rib.outline, `rgba(${e.rgb || DLR_LILAC_RGB},0.85)`, DLR_INK, 1.6);
    ctx.strokeStyle = 'rgba(255,248,240,0.8)'; ctx.lineWidth = Math.max(1, w * 0.18); poly(ctx, rib.L.slice(2, -2)); ctx.stroke();
    if (e.deco) for (let i = 2; i < n - 1; i += 2) {
      const p = rib.R[i];
      ctx.fillStyle = e.deco === 'suck' ? DLR_C.under : DLR_C.scaleHi; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1;
      circle(ctx, p[0], p[1], w * 0.18); ctx.fill(); ctx.stroke();
    }
  },
};
// três unhas tortas: riscos ondulados de febre com o miolo creme
FXD.dlrClaws = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), L = e.len || 50, a = dlrMir((e.ang || 30) * DEG, e.dir || 1), ux = Math.cos(a), uy = Math.sin(a), g = Ease.o(Math.min(1, k * 3));
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const pts = [];
      for (let j = 0; j <= 8; j++) { const t = (j / 8 - 0.5) * L * g, wv = Math.sin(j * 1.4 + i) * 3.5 + i * 10; pts.push([x + ux * t - uy * wv, y + uy * t + ux * wv]); }
      ctx.strokeStyle = `rgb(${DLR_FEVER_RGB})`; ctx.lineWidth = 6 * (1 - k * 0.6); poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = DLR_C.cream; ctx.lineWidth = 2.2 * (1 - k * 0.6); poly(ctx, pts); ctx.stroke();
    }
  },
};
// a pinça fecha: duas garras de casca coral presas numa dobradiça, que giram até as pontas se encontrarem; o estalo em cruz
FXD.dlrClack = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 40, dir = e.dir || 1, open = (e.open || 0.75) * (1 - Ease.o(Math.min(1, k * 4))), hx = x - dir * R * 1.1;
    ctx.globalAlpha = 1 - Math.max(0, k * 1.4 - 0.4);
    for (const sd of [-1, 1]) {
      const c = Math.cos(-sd * open), s = Math.sin(-sd * open), pts = [];
      for (let i = 0; i <= 10; i++) { const u = i / 10, lx = u * R * 1.5, ly = -sd * R * 0.42 * Math.sin(Math.PI * u * 0.9); pts.push([hx + dir * (lx * c - ly * s), y + lx * s + ly * c]); }
      const rib = dlrDRibbon(pts, u => R * 0.4 * (1 - u * 0.92));
      dlrDFill(ctx, rib.outline, DLR_C.coral, DLR_INK, 2);
      ctx.strokeStyle = DLR_C.coralHi; ctx.lineWidth = 2; poly(ctx, (sd < 0 ? rib.L : rib.R).slice(1, -2)); ctx.stroke();
    }
    if (k > 0.2) { const r = R * 0.8 * (k - 0.2), cx = x + dir * R * 0.4; ctx.strokeStyle = `rgba(255,250,236,${1 - k})`; ctx.lineWidth = 3; poly(ctx, [[cx - r, y - r], [cx + r, y + r]]); ctx.stroke(); poly(ctx, [[cx - r, y + r], [cx + r, y - r]]); ctx.stroke(); }
  },
};
// pó de mariposa: brilhos de quatro pontas (âmbar, lilás, creme) que piscam e descem devagar
FXD.dlrGlitter = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 16, R = e.r || 60, cols = [DLR_AMBER_RGB, DLR_LILAC_RGB, DLR_CREAM_RGB];
    for (let i = 0; i < n; i++) {
      const ph = rr() * TAU, px = x + (rr() - 0.5) * 2 * R * (0.5 + k * 0.6) + Math.sin(age * 3 + ph) * 8, py = y + (rr() - 0.5) * R + age * (30 + rr() * 50);
      const a = (1 - k) * (0.5 + 0.5 * Math.sin(age * 22 + ph)), s = 2 + rr() * 4;
      if (a < 0.04) continue;
      ctx.strokeStyle = `rgba(${cols[i % 3]},${a})`; ctx.lineWidth = 1.4;
      poly(ctx, [[px - s, py], [px + s, py]]); ctx.stroke(); poly(ctx, [[px, py - s], [px, py + s]]); ctx.stroke();
    }
  },
};
// mariposas de papel que fogem batendo as asas
FXD.dlrMoths = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 5;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 200)) * DEG, sp = (e.speed || 260) * (0.5 + rr() * 0.5), ph = rr() * TAU;
      const px = x + Math.cos(a) * sp * age + Math.sin(age * 9 + ph) * 10, py = y + Math.sin(a) * sp * age - 60 * age * age;
      dlrFMoth(ctx, px, py, (e.size || 9) * (0.7 + rr() * 0.5), Math.abs(Math.sin(age * 26 + ph)), Math.sin(age * 5 + ph) * 0.5, 1 - k * k);
    }
  },
};
// cacos de vidro que voam e caem
FXD.dlrShards = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 8;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 200)) * DEG, sp = (e.speed || 480) * (0.35 + rr() * 0.65);
      const px = x + Math.cos(a) * sp * age, py = Math.min(-3, y + Math.sin(a) * sp * age + 1300 * age * age);
      dlrFShard(ctx, px, py, (e.size || 7) * (0.6 + rr() * 0.8), rr() * TAU + age * (rr() - 0.5) * 16, 1 - k * k);
    }
  },
};
// anéis tortos (a gargalhada, o tic do termômetro, a onda de calor): ondulam enquanto abrem
FXD.dlrWobble = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), n = e.n || 3;
    for (let i = 0; i < n; i++) {
      const t = age - i * 0.07, k = t / (e.life - (n - 1) * 0.07);
      if (t < 0 || k >= 1) continue;
      const R = lerp(e.r0 || 10, e.r1 || 90, Ease.o(k)), pts = [];
      for (let j = 0; j <= 28; j++) { const a = (j / 28) * TAU, rw = R * (1 + (e.wob || 0.1) * Math.sin(a * 5 + age * 14 + i * 2)); pts.push([x + Math.cos(a) * rw, y + Math.sin(a) * rw * (e.squash || 1)]); }
      ctx.strokeStyle = `rgba(${e.rgb || DLR_VIOLET_RGB},${(e.alpha || 0.85) * (1 - k)})`; ctx.lineWidth = (e.w || 4) * (1 - k * 0.7);
      poly(ctx, pts); ctx.stroke();
    }
  },
};
// a coluna de calor: linhas que tremem subindo do chão, do vermelho de febre ao âmbar
FXD.dlrHeat = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), W = e.w || 120, H = (e.h || 200) * Ease.o(Math.min(1, k * 2.5)), n = e.n || 6;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x0 = x + (i / (n - 1) - 0.5) * W, pts = [];
      for (let j = 0; j <= 10; j++) pts.push([x0 + Math.sin(j * 0.9 + age * 18 + i * 1.7) * 7, y - (j / 10) * H * (0.7 + 0.3 * ((i * 7) % 3) / 2)]);
      ctx.strokeStyle = i % 2 ? `rgba(${DLR_AMBER_RGB},0.5)` : `rgba(${DLR_FEVER_RGB},0.6)`; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke();
    }
    dlrDGlow(ctx, [x, y], W * 0.7, (1 - k) * 0.8, DLR_FEVER_RGB);
  },
};
// o eco do Delírio: a cópia violeta do corpo no instante do golpe, que escorrega e some
FXD.dlrGhost = {
  layer: 'back', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, S = e.S, dx = (e.dx || 0) * Ease.o(k), seg = [['neck', 'hip'], ['sh', 'eF'], ['eF', 'hF'], ['sh', 'eB'], ['eB', 'hB'], ['hip', 'kF'], ['kF', 'fF'], ['hip', 'kB'], ['kB', 'fB']];
    ctx.lineCap = 'round';
    for (const [w, a, c] of [[15, 0.22, DLR_VIOLET_RGB], [6, 0.6, DLR_LILAC_RGB]]) {
      ctx.strokeStyle = `rgba(${c},${a * (1 - k)})`; ctx.lineWidth = w;
      for (const [p, q] of seg) if (S[p] && S[q]) { poly(ctx, [[S[p][0] + dx, S[p][1]], [S[q][0] + dx, S[q][1]]]); ctx.stroke(); }
      if (S.head) { circle(ctx, S.head[0] + dx, S.head[1], 14); ctx.stroke(); }
    }
  },
};
// a poça de carne-fumaça no chão (derreter, afundar, a queda mole): borda de bolhas, cresce (grow 1) ou seca (-1)
FXD.dlrPool = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), W = (e.w || 80) * (e.grow < 0 ? 1 - Ease.i(k) : Ease.o(Math.min(1, k * 3)) * (1 - Math.max(0, k - 0.7) / 0.3));
    if (W < 2) return;
    const pts = [];
    for (let j = 0; j <= 18; j++) { const a = Math.PI + (j / 18) * Math.PI, b = 1 + 0.2 * Math.sin(j * 2.3 + age * 9); pts.push([e.x + Math.cos(a) * W * b, -Math.sin(a) * W * 0.18 * b - 1]); }
    dlrDFill(ctx, pts, DLR_C.wine, DLR_INK, 1.6);
    ctx.fillStyle = `rgba(${DLR_SMOKE_RGB},0.55)`; ctx.beginPath(); ctx.ellipse(e.x, -2, W * 0.6, W * 0.06, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 5; i++) { const bx = e.x + (rr() - 0.5) * W * 1.4, br = 3 + rr() * 5 * (1 - k); ctx.fillStyle = DLR_C.coral; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1; circle(ctx, bx, -3 - br, br); ctx.fill(); ctx.stroke(); }
  },
};
// o quadro que falta (Passo Errado, Espelho): faixas horizontais violeta e ciano deslocadas entre a saída e a chegada
FXD.dlrGlitch = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed + ((age * 30) | 0));
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const y = e.y - 10 - i * 22, x = lerp(e.x0, e.x1, rr()), w = 40 + rr() * 90, h = 5 + rr() * 9;
      ctx.fillStyle = `rgba(${i % 2 ? DLR_CYAN_RGB : DLR_VIOLET_RGB},${0.55 * (1 - k)})`; ctx.fillRect(x - w / 2 + (rr() - 0.5) * 30, y, w, h);
    }
  },
};


// ---------- o miolo de cada impacto ----------
function dlrHitCore(x, y, dir, dmg, s, big, rgb) {
  Effects.spawn('dlrStar', { p: [x, y], r: (24 + dmg * 0.24) * s, n: 6 + big, rgb, life: 0.18 + big * 0.04 });
  sparks(x, y, Math.round(3 + dmg / 14), rgb ? DLR_A(rgb) : DLR_FEVER_A, dir, 520 + dmg * 3);
  dlrSmoke(x, y, 2 + big * 2, { dir: dir > 0 ? -30 : -150, spread: 120, size: 12 });
  if (big < 2) return;
  dlrWob(x, y, 20, 200, 2, 6, DLR_VIOLET_RGB, 0.36);
  Camera.shake(12, 0.3);
  if (dlrK4()) { Kairos.impactFrame(2, { ink: [20, 10, 20], paper: [243, 230, 200] }); Kairos.wave(x, y, { amp: 20, r: 320, life: 0.32 }); }
}
const dlrArcAt = (x, y, dir, r, a0, a1, w, rgb, deco, life) => Effects.spawn('dlrArc', { p: [x, y], dir, r, a0, a1, w, rgb, deco, life: life || 0.18 });
const dlrPuffAt = (x, y, n, size, o) => Effects.spawn('dlrPuff', Object.assign({ p: [x, y], n, size }, o));
const dlrWob = (x, y, r0, r1, n, w, rgb, life, o) => Effects.spawn('dlrWobble', Object.assign({ p: [x, y], r0, r1, n, w, rgb, life }, o));
const dlrFx = (t, x, y, o) => Effects.spawn(t, Object.assign({ p: [x, y] }, o));

(() => {
  const Fv = DLR_FEVER_RGB, Li = DLR_LILAC_RGB, Co = DLR_CORAL_RGB, Am = DLR_AMBER_RGB, Cr = DLR_CREAM_RGB, Sc = DLR_SCALE_RGB, Vi = DLR_VIOLET_RGB, Cy = DLR_CYAN_RGB, Sm = DLR_SMOKE_RGB;
  const H = dlrHitCore, A = dlrArcAt, P = dlrPuffAt, W = dlrWob, X = dlrFx;
  const dust = (x, d, n, sp) => Particles.burst(PT.DUST, x, -4, n, { dir: d, spread: sp, speed: 260, size: 13, flat: 0.3, life: 0.55, alpha: 0.32, grow: 1.6, drag: 3.5, rgb: DUST_RGB });
  Object.assign(FXP.hitTypes, {
    dlrSlap: (x, y, d, b, m) => { H(x, y, d, m, 0.9, b); A(x - d * 36, y, d, 40, -60, 40, 7, Cr); },
    dlrPalm: (x, y, d, b, m) => { H(x, y, d, m, 1, b); W(x, y, 8, 60, 2, 4, Fv, 0.3); },
    dlrScratch: (x, y, d, b, m) => { H(x, y, d, m, 0.9, b); X('dlrClaws', x, y, { dir: d, len: 44 + m * 0.4, ang: 35 }); },
    dlrKick: (x, y, d, b, m) => { H(x, y, d, m, 1.05, b); A(x - d * 50, y + 6, d, 54, -40, 60, 9 + m * 0.05, Cr); },
    dlrThud: (x, y, d, b, m) => { H(x, y, d, m, 1.1, b); dlrSmoke(x, y, 5, { dir: d > 0 ? 0 : 180, spread: 80 }); Camera.shake(3 + b * 2, 0.14); },
    dlrHeavy: (x, y, d, b, m) => { H(x, y, d, m, 1.3 + b * 0.2, b); P(x, y, 6, 12, { dir: d > 0 ? -20 : -160, spread: 120 }); Camera.shake(4 + b * 3, 0.18); },
    dlrTic: (x, y, d, b, m) => { H(x, y, d, m, 0.8, b); W(x, y, 6, 44, 1, 3, Fv, 0.22); },
    // o tentáculo: o arco lilás de ventosas; a pinça: as meias-luas de casca; a cauda: a meia-lua de escamas
    dlrWhip: (x, y, d, b, m) => { H(x, y, d, m, 0.95, b, Li); A(x - d * 60, y + 10, d, 66, -80, 30, 12, Li, 'suck'); },
    dlrSnap: (x, y, d, b, m) => { H(x, y, d, m, 1, b, Li); W(x, y, 4, 50, 2, 3, Cr, 0.2); },
    dlrSnapFx: (x, y, d, b, m) => FXP.hitTypes.dlrSnap(x, y, d, b, m),
    dlrFlesh: (x, y, d, b, m) => { H(x, y, d, m, 1, b); P(x, y, 7, 13, {}); },
    dlrSquish: (x, y, d, b, m) => { H(x, y, d, m, 0.9, b, Li); P(x, y, 5, 10, { speed: 80 }); },
    dlrSqueeze: (x, y, d, b, m) => { H(x, y, d, m, 1.1, b, Li); W(x, y, 70, 20, 2, 5, Li, 0.26); },
    dlrHug: (x, y, d, b, m) => { H(x, y, d, m, 1.1, b); P(x, y, 8, 14, { speed: 60 }); },
    dlrHugEnd: (x, y, d, b, m) => { H(x, y, d, m, 1.4, Math.max(1, b)); P(x, y, 10, 16, { dir: d > 0 ? -30 : -150, spread: 140, speed: 220 }); dlrChunks(x, y, 5); },
    dlrClack: (x, y, d, b, m) => { H(x, y, d, m, 1.1, b, Co); X('dlrClack', x, y, { dir: d, r: 34 + m * 0.2 }); },
    dlrCrush: (x, y, d, b, m) => {
      H(x, y, d, m, 1.35, Math.max(1, b), Co); X('dlrClack', x, y, { dir: d, r: 48 + m * 0.2, life: 0.3 });
      Particles.burst(PT.DEBRIS, x, y, 6, { spread: 300, speed: 420, size: 5, life: 0.9, drag: 0.6, grav: 1500, spin: 12, rgb: DLR_CORAL_A }); Camera.shake(6 + b * 2, 0.2);
    },
    dlrTail: (x, y, d, b, m) => { H(x, y, d, m, 1.05, b, Co); A(x - d * 60, y + 20, d, 70, -20, 80, 12, Sc, 'scale'); },
    dlrTailHit: (x, y, d, b, m) => { H(x, y, d, m, 1.25, b, Co); A(x - d * 70, y, d, 80, -70, 50, 14, Sc, 'scale', 0.22); },
    dlrTailSlam: (x, y, d, b, m) => { H(x, y, d, m, 1.3, Math.max(1, b), Co); W(x, -4, 20, 160, 2, 6, Cr, 0.36, { squash: 0.2 }); dust(x, -90, 8, 170); Camera.shake(8, 0.24); },
    dlrSweep: (x, y, d, b, m) => { H(x, y, d, m, 1, b); A(x - d * 40, y - 20, d, 50, 10, 110, 10, Cr); dust(x, d > 0 ? 0 : 180, 5, 50); },
    // as asas: o pó de mariposa e o tapa de papel
    dlrWing: (x, y, d, b, m) => { H(x, y, d, m, 1, b, Am); X('dlrGlitter', x, y, { n: 14, r: 50 }); },
    dlrFlap: (x, y, d, b, m) => { H(x, y, d, m, 0.9, b, Am); X('dlrGlitter', x, y, { n: 10, r: 40, life: 0.6 }); },
    dlrDust: (x, y) => { X('dlrStar', x, y, { r: 22, n: 5, rgb: Am, life: 0.14 }); X('dlrGlitter', x, y, { n: 10, r: 46, life: 0.7 }); },
    dlrMoth: (x, y, d, b, m) => { H(x, y, d, m, 0.9, b, Am); X('dlrMoths', x, y, { n: 3, size: 6, speed: 200 }); },
    dlrDive: (x, y, d, b, m) => { H(x, y, d, m, 1.25, Math.max(1, b), Am); W(x, y, 30, 120, 3, 4, Am, 0.4, { squash: 0.4 }); X('dlrGlitter', x, y, { n: 18, r: 70 }); },
    // bolhas, vidro, calor, gargalhada, carne-fumaça
    dlrBubble: (x, y) => { W(x, y, 22, 70, 2, 3, Li, 0.3); X('dlrShards', x, y, { n: 5, size: 5, speed: 300 }); dlrSmoke(x, y, 3, { size: 10 }); },
    dlrPop: (x, y) => FXP.hitTypes.dlrBubble(x, y),
    dlrBoil: (x, y, d, b, m) => { H(x, y, d, m, 1, b); P(x, y, 8, 11, { speed: 60, rise: 90 }); },
    dlrGlass: (x, y, d) => { X('dlrStar', x, y, { r: 26, n: 5, rgb: Cy, fill: DLR_C.glass, life: 0.16 }); X('dlrShards', x, y, { n: 7, size: 6, dir: d > 0 ? -20 : -160, spread: 140 }); },
    dlrSnapX: (x, y, d, b, m) => { H(x, y, d, m, 1.5, 2, Vi); X('dlrShards', x, y, { n: 10, size: 7 }); ScreenFX.doInvert(3); },
    dlrHeat: (x, y, d, b, m) => { H(x, y, d, m, 1, b); X('dlrHeat', x, 0, { w: 100, h: 160, n: 5, life: 0.5 }); },
    dlrThermo: (x, y, d, b, m) => { H(x, y, d, m, 1.1, b); X('dlrShards', x, y, { n: 6, size: 6 }); Particles.burst(PT.EMBER, x, y, 6, { dir: -90, spread: 140, speed: 300, size: 3, life: 0.7, drag: 2, grav: -100, rgb: DLR_FEVER_A }); },
    dlrFeverHit: (x, y, d, b, m) => { H(x, y, d, m, 1.4, 2); X('dlrHeat', x, y + 60, { w: 140, h: 220, life: 0.6 }); },
    dlrEcho: (x, y) => { X('dlrStar', x, y, { r: 26, n: 6, rgb: Vi, fill: DLR_C.lilac, life: 0.18 }); W(x, y, 8, 54, 1, 3, Vi, 0.22); },
    dlrLaugh: (x, y, d, b, m) => { H(x, y, d, m, 1, b, Vi); W(x, y, 16, 90, 3, 4, Vi, 0.42, { wob: 0.16 }); },
    dlrLaughHi: (x, y, d, b, m) => { H(x, y, d, m, 1.2, Math.max(1, b), Vi); W(x, y, 20, 130, 3, 5, Vi, 0.5, { wob: 0.2 }); },
    dlrMelt: (x, y, d, b, m) => { H(x, y, d, m, 1, b, Sm); P(x, y, 7, 12, { dir: 90, spread: 120, speed: 90 }); },
    dlrSplat: (x, y, d, b, m) => { H(x, y, d, m, 1.3, Math.max(1, b)); P(x, y, 12, 18, { speed: 260 }); dlrChunks(x, y, 7); },
    dlrFlop: (x, y, d, b, m) => { H(x, y, d, m, 1, b); P(x, y, 6, 12, { speed: 120 }); },
    dlrUpFx: (x, y, d, b, m) => { H(x, y, d, m, 1.1, b); A(x - d * 10, y + 40, d, 60, 40, -80, 10, Fv); },
  });

  // ---------- efeitos dos golpes (ev): o ar que o golpe corta na junta que bate ----------
  const sw = (F, v, j, r, a0, a1, w, rgb, deco) => { const p = v.S[j] || v.S.hF; A(p[0] - F.face * r * 0.6, p[1], F.face, r, a0, a1, w, rgb, deco, 0.16); };
  const arm = F => F.dlrArm || (F.dlrCmb && dlrIsArm(F.dlrCmb) ? F.dlrCmb : 0);
  const at = (v, j) => v.S[j].slice(), fol = (v, j) => () => v.S[j];
  Object.assign(MVFX_SFX, {
    dlrHandFx: ['whoosh', 0.3], dlrPushFx: ['whoosh', 0.35], dlrClawFx: ['dlrScratch', 0.35], dlrKickFx: ['whoosh', 0.4], dlrHeavyFx: ['whoosh', 0.55],
    dlrFeverFx: ['dlrHeat', 0.3], dlrStumbleFx: ['dlrFlop', 0.35], dlrSnapHandFx: ['dlrSnap', 0.45], dlrMoonFx: ['whoosh', 0.45], dlrSweepFx: ['dlrSweep', 0.4],
    dlrUpperFx: ['whoosh', 0.55], dlrRushFx: ['dash', 0.5], dlrDropFx: ['whoosh', 0.5], dlrGlitchFx: ['dlrGlitch', 0.7],
    dlrPalmFx: ['dlrPalm', 0.35], dlrBoilFx: ['dlrBoil', 0.8], dlrGiggleFx: ['dlrGiggle', 0.5], dlrLaughFx: ['dlrLaugh', 0.8], dlrFlapFx: ['dlrFlap', 0.6],
    dlrMeltFx: ['dlrMelt', 0.7], dlrEmergeFx: ['dlrBoil', 0.6], dlrHeatFx: ['dlrHeat', 0.8], dlrThermoUpFx: ['dlrTic', 0.8], dlrHugWFx: ['dlrHug', 0.5],
    dlrSqueezeFx: ['dlrSqueeze', 0.6], dlrMothCallFx: ['dlrMoth', 0.5], dlrRevoadaFx: ['dlrFlap', 0.8], dlrDiveFx: ['dlrDive', 0.8], dlrRagFx: ['dlrFlop', 0.6],
    dlrSplatFx: ['dlrSplat', 0.9], dlrXCall: ['dlrLaughHi', 0.7], dlrXSnapFx: ['dlrSnap', 1],
  });
  Object.assign(FXP.moves, {
    dlrHandFx(F, v) { if (arm(F) === DLR_TENT) sw(F, v, 'eF', 70, -60, 30, 10, Li, 'suck'); else sw(F, v, 'hF', 34, -50, 30, 6, Cr); },
    dlrPushFx(F, v) { sw(F, v, 'hF', 40, -40, 40, 7, Cr); },
    dlrClawFx(F, v) { X('dlrClaws', ...at(v, 'hF'), { dir: F.face, len: 36, ang: 40, life: 0.14 }); },
    dlrKickFx(F, v) { sw(F, v, 'fF', 54, -40, 60, 9, Cr); },
    dlrHeavyFx(F, v) { if (arm(F) === DLR_PINCA) sw(F, v, 'hF', 60, -70, 40, 14, Co); else sw(F, v, 'hF', 52, -60, 40, 11, Fv); },
    dlrFeverFx(F, v) { Effects.spawn('dlrHeat', { follow: fol(v, 'hF'), w: 30, h: 40, n: 3, life: 0.3 }); },
    dlrStumbleFx(F) { dust(F.x, F.face > 0 ? 180 : 0, 4, 50); },
    dlrSnapHandFx(F, v) { W(...at(v, 'hF'), 4, 30, 1, 2, Cr, 0.16); },
    dlrMoonFx(F, v) { sw(F, v, 'fF', 70, 80, -120, 10, Li); },
    dlrSweepFx(F) { const t = F.dlrBack === DLR_CAUDA; A(F.x + F.face * 40, -26, F.face, t ? 110 : 70, 170, 10, t ? 14 : 9, t ? Sc : Cr, t ? 'scale' : 0, 0.2); },
    dlrUpperFx(F, v) { sw(F, v, 'hF', 56, 60, -80, 11, Fv); },
    dlrRushFx(F) { FXP.dashDust(F.x, F.face); dlrSmoke(F.x - F.face * 30, F.y - 60, 3, { dir: F.face > 0 ? 180 : 0, spread: 40 }); },
    dlrDropFx(F, v) { sw(F, v, 'hF', 50, -100, 40, 10, Fv); },
    dlrBlowFx(F, v) { W(...at(v, 'head'), 4, 26, 2, 2, Li, 0.3); },
    dlrGlitchFx(F) { Effects.spawn('dlrGlitch', { x0: F.x - F.face * 60, x1: F.x + F.face * 60, y: F.y }); },
    dlrPalmFx(F, v) { W(...at(v, 'hF'), 6, 40, 1, 3, Fv, 0.2); },
    // a Febre Alta: a carne ferve no corpo todo e o calor sobe
    dlrBoilFx(F, v) { P(v.S.neck[0], v.S.neck[1] + 30, 10, 12, { speed: 100, rise: 80, life: 0.7 }); X('dlrHeat', F.x, F.y, { w: 80, h: 220, n: 5, life: 0.7 }); Camera.shake(3, 0.2); },
    dlrGiggleFx(F, v) { Effects.spawn('dlrWobble', { follow: fol(v, 'head'), r0: 14, r1: 44, n: 2, w: 2, wob: 0.2, life: 0.3 }); },
    dlrLaughFx(F, v) { Effects.spawn('dlrWobble', { follow: fol(v, 'head'), r0: 16, r1: 110, n: 3, w: 4, wob: 0.22, life: 0.5 }); },
    dlrFlapFx(F) { X('dlrGlitter', F.x - F.face * 20, F.y - 120, { n: 14, r: 70, life: 0.7 }); FXP.landDust(F.x, 260); },
    dlrMeltFx(F) { Effects.spawn('dlrPool', { x: F.x, w: 70, grow: 1, life: 0.5 }); P(F.x, F.y - 40, 8, 13, { dir: 90, spread: 160, speed: 80, rise: -20 }); },
    dlrEmergeFx(F) { Effects.spawn('dlrPool', { x: F.x, w: 70, grow: -1, life: 0.4 }); P(F.x, F.y - 30, 8, 13, { speed: 140, rise: 90 }); },
    dlrHeatFx(F) { const x = F.x + F.face * 50; X('dlrHeat', x, 0, { w: 260, h: 260, n: 9, life: 0.8 }); X('dlrShards', x, -10, { n: 9, size: 7, speed: 420 }); W(x, -6, 20, 220, 2, 4, Fv, 0.5, { squash: 0.18 }); Camera.shake(7, 0.25); },
    dlrThermoUpFx(F, v) { Effects.spawn('dlrWobble', { follow: fol(v, 'neck'), r0: 6, r1: 40, n: 2, w: 3, rgb: Fv, life: 0.3 }); },
    dlrHugWFx(F, v) { P(...at(v, 'hF'), 4, 9, { speed: 60 }); },
    dlrSqueezeFx(F, v) { const S = v.S; P((S.hF[0] + S.hB[0]) / 2, (S.hF[1] + S.hB[1]) / 2, 8, 12, { speed: 90 }); },
    dlrMothCallFx(F, v) { Effects.spawn('dlrGlitter', { follow: fol(v, 'hF'), n: 10, r: 30, life: 0.4 }); },
    dlrRevoadaFx(F, v) { X('dlrMoths', ...at(v, 'hF'), { n: 6, dir: F.face > 0 ? 30 : 150, spread: 70, speed: 380, size: 8 }); },
    dlrDiveFx(F, v) { Effects.spawn('dlrWobble', { follow: fol(v, 'hip'), r0: 30, r1: 80, n: 3, squash: 0.5, rgb: Am, life: 0.45 }); Effects.spawn('dlrGlitter', { follow: fol(v, 'hip'), n: 18, r: 60 }); },
    dlrRagFx(F) { dlrSmoke(F.x, F.y - 80, 4, { size: 10 }); },
    dlrSplatFx(F) { Effects.spawn('dlrPool', { x: F.x, w: 120, grow: 1, life: 1.1 }); P(F.x, -30, 14, 18, { speed: 300, spread: 200 }); dlrChunks(F.x, -20, 8); Camera.shake(9, 0.3); },
    // o supremo: o violeta junta nas duas mãos; o estalo inverte a tela por dois quadros
    dlrXCall(F, v) {
      for (const j of ['hF', 'hB']) Effects.spawn('charge', { follow: fol(v, j), life: 0.35, r: 90, n: 16, color: Vi });
      if (dlrK4()) Kairos.grade({ sat: 0.8, tint: [1.06, 0.9, 1.14], contrast: 1.08 }, 1, 0.4);
    },
    dlrXSnapFx(F, v) { const p = at(v, 'hF'); X('dlrStar', ...p, { r: 40, n: 8, rgb: Vi, life: 0.2 }); W(...p, 10, 260, 3, 6, Vi, 0.5); ScreenFX.doInvert(2); Camera.shake(8, 0.2); },
    // assinatura por quadro: fumaça violeta no Delírio, brasas de febre acima de 75
    'frame.delirio'(F, v) {
      if (!v || !v.S || (F.st === 'cine' && !F.dlrDel)) return;
      const f = (v.dlrFxN = (v.dlrFxN || 0) + 1);
      // o tom violeta dura o Delírio inteiro, contando congelamentos e clarões
      if (F.dlrDel > 0 && v.dlrTone) v.dlrTone.life = v.dlrTone.age + 0.5;
      if (F.dlrDel > 0 && f % 5 === 0) dlrSmoke(v.S.head[0] - F.face * 20, v.S.head[1] - 10, 1, { size: 9, rgb: DLR_VIOLET_A, speed: 60, life: 0.6 });
      else if (F.dlrFv >= 750 && f % 9 === 0) Particles.burst(PT.EMBER, v.S.neck[0], v.S.neck[1] + 20, 1, { dir: -90, spread: 60, speed: 80, size: 2.4, life: 0.6, drag: 1, grav: -120, rgb: DLR_FEVER_A });
    },
    'land.delirio'(F) { if (F.dlrBack === DLR_ASAS) X('dlrGlitter', F.x, -30, { n: 8, r: 50, life: 0.5 }); },
    'jump.delirio'(F) { if (F.dlrBack === DLR_ASAS) Sound.sfx('dlrFlap', 0.35); },
    'dash.delirio'(F) { dlrSmoke(F.x - F.face * 20, -20, 2, { dir: F.face > 0 ? 180 : 0, spread: 40, size: 10 }); },
  });

  // ---------- a mecânica (eventos da simulação) ----------
  const FORM = [Fv, Li, Co, Am, Sc];
  // onde a forma nasce: o cotovelo (braço) ou entre as escápulas (costas)
  const formAt = (v, e) => (e.arm ? at(v, 'eF') : [lerp(v.S.neck[0], v.S.hip[0], 0.3) - e.face * 8, lerp(v.S.neck[1], v.S.hip[1], 0.3)]);
  const vw = (e, G) => G && G.views && G.views[e.slot];
  Object.assign(FXP.events, {
    // a forma nova borbulha para fora da pele; a velha cai em pedaços de carne-fumaça
    dlrMutate(e, G) {
      const v = vw(e, G); if (!v) return;
      const p = formAt(v, e);
      P(...p, 9, 11, { speed: 90, rise: 40, life: 0.55 }); W(...p, 10, 50, 2, 3, FORM[e.form] || Fv, 0.3);
      if (e.old && e.old !== e.form) { dlrChunks(p[0], p[1], 6, e.face > 0 ? -120 : -60); dlrSmoke(p[0], p[1], 4, { size: 11 }); }
      Sound.sfx('dlrBoil', e.why === 'delirio' ? 0.6 : 0.9, { pitch: 0.9 + (e.form || 1) * 0.06 });
    },
    dlrGrow(e, G) { const v = vw(e, G); if (!v) return; P(...formAt(v, e), 6, 9, { speed: 70, life: 0.4 }); Sound.sfx('dlrBoil', 0.55, { pitch: 1.2 }); },
    dlrShed(e, G) { const v = vw(e, G); if (!v) return; const p = formAt(v, e); dlrChunks(p[0], p[1], 7); dlrSmoke(p[0], p[1], 6, { size: 13 }); Sound.sfx('dlrMelt', 0.5); },
    dlrTic(e, G) { const v = vw(e, G); if (v) Effects.spawn('dlrWobble', { follow: fol(v, 'neck'), r0: 4, r1: 34, n: 1, w: 2.5, rgb: Fv, life: 0.3 }); Sound.sfx('dlrTic', 0.6 + e.q * 0.1, { pitch: 1 + e.q * 0.12 }); },
    // Febre 100: o mundo puxa para o violeta e a gargalhada sobe
    dlrDelirio(e, G) {
      const v = vw(e, G); if (!v) return;
      Effects.spawn('dlrWobble', { follow: fol(v, 'hip'), r0: 30, r1: 260, n: 3, w: 7, wob: 0.18, life: 0.7 });
      P(e.x, e.y - 100, 12, 14, { speed: 200, life: 0.7 }); ScreenFX.doFlash(0.22, Vi); Camera.shake(6, 0.3);
      Sound.sfx('dlrLaughHi', 1);
      if (dlrK4()) { Kairos.grade({ sat: 0.85, tint: [1.04, 0.92, 1.16], contrast: 1.06 }, 1, 0.6); v.dlrTone = Kairos.grades[Kairos.grades.length - 1]; }
    },
    dlrWake(e) { Effects.spawn('dlrGlitch', { x0: e.x - 50, x1: e.x + 50, y: e.y, life: 0.3 }); Sound.sfx('dlrGlass', 0.5, { pitch: 1.3 }); },
    dlrDizzy(e, G) { const v = vw(e, G); if (v) Effects.spawn('dlrWobble', { follow: () => [v.S.head[0], v.S.head[1] - 26], r0: 12, r1: 22, n: 3, squash: 0.35, w: 2, rgb: Li, life: 0.5 }); Sound.sfx('dlrGiggle', 0.4, { pitch: 0.8 }); },
    // o eco: a cópia violeta do corpo no instante do golpe
    dlrEcho(e, G) {
      const v = vw(e, G); if (!v) return;
      const S = {}; for (const j of ['neck', 'hip', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'head']) if (v.S[j]) S[j] = v.S[j].slice();
      Effects.spawn('dlrGhost', { S, dx: -e.face * 26 }); Sound.sfx('dlrEcho', 0.6);
    },
    dlrLash(e) { if (e.r !== 'hit') W(e.px, e.py, 4, 30, 1, 2, Li, 0.16); },
    dlrRebound(e, G) { const v = vw(e, G), T = v && v.extra && v.extra.tentPts; if (T) W(...T[T.length - 1], 6, 50, 2, 3, Li, 0.26); Sound.sfx('dlrSquish', 0.7); },
    dlrBlink(e) { Effects.spawn('dlrGlitch', { x0: e.x0, x1: e.x1, y: e.y }); Effects.spawn('dlrGhost', { S: dlrGhostAt(e.x0, e.y), life: 0.2 }); Sound.sfx('dlrGlitch', 0.8); },
    dlrMeltMove(e) { Effects.spawn('dlrPool', { x: e.x0, w: 60, grow: -1, life: 0.35 }); Effects.spawn('dlrPool', { x: e.x1, w: 60, grow: 1, life: 0.5 }); Sound.sfx('dlrMelt', 0.6, { pitch: 1.2 }); },
    dlrThermoBreak(e, G) { const v = vw(e, G); if (v) X('dlrShards', ...at(v, 'neck'), { n: 6, size: 5, speed: 260 }); Sound.sfx('dlrGlass', 0.6); },
    dlrBurst(e) { X('dlrShards', e.px, e.py, { n: 9, size: 7, speed: 360, spread: 360 }); W(e.px, e.py, 20, 70, 2, 3, Li, 0.3); Sound.sfx('dlrPop', 0.9); },
    dlrGlide(e, G) { const v = vw(e, G); if (v) Effects.spawn('dlrGlitter', { follow: fol(v, 'neck'), n: 12, r: 70, life: 0.8 }); Sound.sfx('dlrFlap', 0.4, { pitch: 0.8 }); },
  });
})();
// o boneco do instante (Passo Errado): só as juntas principais, em pé
function dlrGhostAt(x, y) {
  const P = (dx, dy) => [x + dx, y + dy];
  return { neck: P(0, -150), hip: P(0, -90), sh: P(0, -146), eF: P(16, -116), hF: P(26, -92), eB: P(-14, -118), hB: P(-22, -94), kF: P(10, -46), fF: P(14, 0), kB: P(-10, -46), fB: P(-14, 0), head: P(0, -172) };
}
