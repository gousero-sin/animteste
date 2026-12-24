// Ikra: impactos, efeitos dos golpes, o Eixo do Espelho com o Reflexo, os Cacos e a Lâmina de Meia-Lua. Linguagem:
// LUZ DE LUA (arcos em crescente de prata com o fio branco por fora e a safira por dentro), VIDRO QUE CANTA (lascas de
// espelho triangulares com o brilho de uma aresta e o contorno de tinta), MERCÚRIO (poças e riscos líquidos e lisos, sem
// grão) e ESTRELAS de quatro pontas que cintilam. Nada de sangue: ela trinca em luz. Os combos em fx/ikra-combo.js; o
// supremo (com a gêmea Flux) em fx/ikra-cine.js.
'use strict';

const ikrK4 = () => typeof Kairos !== 'undefined';
const IKR_SILVER_ARR = [216, 240, 255], IKR_MOON_ARR = [143, 208, 255], IKR_DEEP_RGB = '46,92,160';
const ikrFxView = (G, slot) => (G && G.views ? G.views[slot] : null);
const ikrFxHand = (view, back) => (view && view.S ? (back ? view.S.hB : view.S.hF).slice() : null);
// a lasca de espelho do Kairos: um triângulo fino e comprido
if (ikrK4()) Kairos.defineKind('ikrShard', T => { const sh = new T.Shape(); sh.moveTo(-1, -0.25); sh.lineTo(1, 0); sh.lineTo(-0.6, 0.35); sh.closePath(); return new T.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }); });

Object.assign(MVFX_SFX, {
  ikrPalmFx: ['ikrChime', 0.18], ikrBackFx: ['ikrChime', 0.15], ikrGatherFx: ['ikrGlass', 0.3], ikrArcFx: ['ikrWhoosh', 0.45], ikrSlideFx: ['ikrSweep', 0.3],
  ikrRiseFx: ['ikrWhoosh', 0.4], ikrKickFx: ['ikrWhoosh', 0.3], ikrSweepFx: ['ikrSweep', 0.35], ikrSpinFx: ['ikrWhoosh', 0.4], ikrSkimFx: ['ikrSweep', 0.25],
  ikrCastFx: ['ikrBlade', 0.4], ikrTraceFx: ['ikrAxis', 0.5], ikrAscFx: ['ikrBlade', 0.6], ikrGlassFx: ['ikrGlass', 0.5], ikrFistFx: ['ikrCrack', 0.6],
  ikrMirrorFx: ['ikrGlass', 0.8], ikrDiveFx: ['ikrWhoosh', 0.6], ikrChopFx: ['ikrBlade', 0.4], ikrFlipFx: ['ikrWhoosh', 0.5], ikrFanFx: ['ikrShard', 0.6],
  ikrBurstFx: ['ikrShatter', 0.5], ikrCometFx: ['ikrWhoosh', 0.7], ikrAxeFx: ['ikrWhoosh', 0.6], ikrVaultFx: ['ikrSwap', 0.5],
  ikrXCall: ['ikrGlass', 1], ikrXRipple: ['ikrLake', 0.6],
});
Object.assign(ELEMENT_SFX, { ikrLunar: 'ikrBlade', ikrShatter: 'ikrShatter', ikrPinca: 'ikrPinca', ikrDrop: 'ikrShatter', ikrXFinal: 'ikrXFinal' });

// ---------- peças de efeito ----------
// o arco em crescente: a lâmina de luz que corta (fio branco por fora, safira por dentro, tinta fina na borda interna)
FXD.ikrArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 70, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.8));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.66 - k * 0.3));
    const W = (e.w || 16) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16, a = lerp(start, end, v), w = W * Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.08)), 0.8);
      inner.push([x + Math.cos(a) * (R - w * 0.7) * f, y + Math.sin(a) * (R - w * 0.7)]);
      outer.push([x + Math.cos(a) * (R + w * 0.3) * f, y + Math.sin(a) * (R + w * 0.3)]);
    }
    ctx.globalAlpha *= 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    const rgb = e.gold ? '255,206,110' : IKR_MOON_RGB;
    ctx.fillStyle = `rgba(${rgb},0.55)`; ctx.fill();
    ctx.strokeStyle = 'rgba(16,20,38,0.55)'; ctx.lineWidth = 1.3; poly(ctx, inner); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = e.gold ? 'rgba(255,244,200,0.95)' : 'rgba(240,250,255,0.95)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; poly(ctx, outer.slice(3)); ctx.stroke();
    const tip = outer[outer.length - 1], rr = rng(e.seed);
    for (let i = 0; i < 3; i++) ikrDStar(ctx, tip[0] + (rr() - 0.5) * 20, tip[1] + (rr() - 0.5) * 20, 5 + rr() * 5, (1 - k) * 0.9);
  },
};
// as estrelas de quatro pontas que se espalham e cintilam
FXD.ikrStars = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x0, y0] = fxPos(e, env), rr = rng(e.seed), n = e.n || 8;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 200)) * DEG, sp = (e.speed || 200) * (0.3 + rr() * 0.7);
      const tt = 1 - Math.exp(-age * 5), x = x0 + Math.cos(a) * sp * tt * 0.3, y = y0 + Math.sin(a) * sp * tt * 0.3 + 40 * age * age;
      const tw = 0.5 + 0.5 * Math.sin(age * 40 + i * 2.1);
      ikrDStar(ctx, x, y, (e.size || 6) * (0.6 + rr() * 0.7) * (1 - k * 0.5), (1 - k) * (0.5 + 0.5 * tw), e.gold ? '255,236,170' : '238,246,255');
    }
  },
};
// lascas de espelho: triângulos finos que voam, giram, caem e piscam quando pegam a luz
FXD.ikrGlass = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x0, y0] = fxPos(e, env), rr = rng(e.seed), n = e.n || 8;
    ctx.globalAlpha *= 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 420) * (0.4 + rr() * 0.6);
      const x = x0 + Math.cos(a) * sp * age, y = Math.min(-3, y0 + Math.sin(a) * sp * age + 1300 * age * age);
      const sz = (e.size || 7) * (0.6 + rr() * 0.8), rot = rr() * TAU + age * (rr() - 0.5) * 24, glint = Math.max(0, Math.sin(rot * 2 + i));
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ikrDFill(ctx, [[-sz, -sz * 0.28], [sz * 1.2, 0], [-sz * 0.5, sz * 0.4]], `rgba(${glint > 0.8 ? '240,250,255' : '176,214,240'},0.95)`, IKR_INK, 1.1);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; poly(ctx, [[-sz * 0.8, -sz * 0.2], [sz, 0]]); ctx.stroke();
      ctx.restore();
    }
  },
};
// a poça de mercúrio: anéis lisos que se abrem rente ao chão
FXD.ikrRipple = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, y = e.y !== undefined ? e.y : -2;
    for (let i = 0; i < 3; i++) {
      const kk = clamp(k * 1.3 - i * 0.18, 0, 1);
      if (kk <= 0 || kk >= 1) continue;
      const r = (e.r || 90) * Ease.o(kk);
      ctx.globalAlpha = (1 - kk) * 0.8;
      ctx.strokeStyle = i ? `rgba(${IKR_MOON_RGB},0.8)` : 'rgba(236,246,255,0.95)'; ctx.lineWidth = 3 - i * 0.8;
      ctx.beginPath(); ctx.ellipse(e.x, y, r, r * 0.14, 0, 0, TAU); ctx.stroke();
    }
  },
};
// o rastro de mercúrio da Travessia: uma fita líquida entre os dois lugares, que escorre em gotas
FXD.ikrTrail = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, x0 = e.x0, x1 = e.x1, y = e.y, d = Math.sign(x1 - x0) || 1, rr = rng(e.seed);
    const head = lerp(x0, x1, Ease.o(Math.min(1, k * 4))), tail = lerp(x0, x1, Math.max(0, k * 1.6 - 0.3));
    const pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([lerp(tail, head, u), y + Math.sin(u * Math.PI * 2 + age * 30) * 3]); }
    const rb = ikrDRibbon(pts, 3, 16 * (1 - k * 0.5), 6);
    ctx.globalAlpha *= 1 - k;
    ikrDFill(ctx, rb.outline, 'rgba(186,212,236,0.9)', IKR_INK, 1.6);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6; poly(ctx, rb.L.slice(4)); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 5; i++) {
      const x = lerp(tail, head, rr()), dy = age * (200 + rr() * 300);
      ikrDFill(ctx, [[x - 3, y + 4 + dy], [x + 3, y + 4 + dy], [x, y + 12 + dy]], 'rgba(186,212,236,0.9)', IKR_INK, 1);
    }
    void d;
  },
};
// a Pinça: duas meias-luas que fecham sobre o rival e estouram num clarão de prata
FXD.ikrPinch = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = Ease.io(Math.min(1, k * 3.2)), R = 54;
    ctx.globalAlpha *= k < 0.6 ? 1 : (1 - k) / 0.4;
    for (const s of [-1, 1]) {
      const cx = x + s * lerp(150, 6, u);
      ctx.save();
      ikrDCrescentPath(ctx, cx, y, R, s > 0 ? Math.PI : 0, 0.8, 0.36);
      ctx.fillStyle = 'rgba(200,228,250,0.85)'; ctx.fill('evenodd');
      ctx.strokeStyle = IKR_INK; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }
    if (k > 0.25) {
      const q = (k - 0.25) / 0.75;
      ikrDGlow(ctx, [x, y], 120 * Ease.o(q) + 20, 1 - q, IKR_LIGHT_RGB);
      ctx.globalCompositeOperation = 'lighter';
      ikrDStar(ctx, x, y, 70 * (1 - q) + 10, 1 - q);
    }
  },
};
// o texto que sobe (as jogadas da mecânica)
FXD.ikrTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha *= k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = IKR_INK; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#dff1ff'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function ikrTag(x, y, text, color, size = 22) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'ikrTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('ikrTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}
const ikrArcAt = (x, y, dir, r, a0, a1, w, life = 0.22, gold = false) => Effects.spawn('ikrArc', { p: [x, y], r, face: dir, a0, a1, w, life, gold });
const ikrStarsAt = (x, y, n, dir = -90, speed = 220, size = 6, spread = 220) => Effects.spawn('ikrStars', { p: [x, y], n, dir, speed, size, spread, life: 0.6 });
const ikrGlassAt = (x, y, n, dir = -90, speed = 420, size = 7, spread = 170) => Effects.spawn('ikrGlass', { p: [x, y], n, dir, speed, size, spread, life: 0.8 });

// ---------- o Eixo do Espelho e o Reflexo ----------
// o plano: uma lâmina vertical de vidro com o fio de prata, brilhos que sobem, as trincas dos impactos; atrás dele o
// Reflexo — a própria Ikra desenhada espelhada no plano, translúcida e fria
const IKR_PLANE_H = 290;
function ikrPlaneDraw(ctx, x, a, open, cracks, t, seed, s) {
  const H = IKR_PLANE_H * s * Ease.o(open), y0 = 0, y1 = -H;
  if (H < 2) return;
  ctx.save();
  ctx.globalAlpha *= a;
  // o corpo de vidro (fino) e o halo
  const g = ctx.createLinearGradient(0, y1, 0, y0);
  g.addColorStop(0, 'rgba(143,208,255,0)'); g.addColorStop(0.25, 'rgba(176,220,255,0.16)'); g.addColorStop(1, 'rgba(176,220,255,0.24)');
  ctx.fillStyle = g; ctx.fillRect(x - 9, y1, 18, H);
  ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
  hg.addColorStop(0, 'rgba(143,208,255,0)'); hg.addColorStop(0.5, 'rgba(143,208,255,0.16)'); hg.addColorStop(1, 'rgba(143,208,255,0)');
  ctx.fillStyle = hg; ctx.fillRect(x - 40, y1 + H * 0.1, 80, H * 0.9);
  // o fio de prata (a borda do espelho vista de lado) e os brilhos que sobem por ele
  ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 2; poly(ctx, [[x, y0], [x, y1]]); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const v = ((t * 0.012 + i / 3) % 1), yy = lerp(y0, y1, v);
    ikrDStar(ctx, x, yy, 7 + 4 * Math.sin(t * 0.2 + i), 0.9 * Math.sin(v * Math.PI));
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = 'rgba(16,20,38,0.7)'; ctx.lineWidth = 1.2; poly(ctx, [[x - 6, y0], [x - 6, y1 + 10]]); ctx.stroke(); poly(ctx, [[x + 6, y0], [x + 6, y1 + 10]]); ctx.stroke();
  // as trincas (um impacto: a teia no meio; dois: o espelho estala inteiro antes de partir)
  if (cracks > 0) {
    const rr = rng(seed), cy = -H * 0.45;
    ctx.strokeStyle = 'rgba(240,250,255,0.95)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 5 + cracks * 3; i++) {
      const ang = rr() * TAU, L = 20 + rr() * 70 * cracks;
      poly(ctx, [[x, cy], [x + Math.cos(ang) * L * 0.18, cy + Math.sin(ang) * L * 0.5], [x + Math.cos(ang + 0.3) * L * 0.25, cy + Math.sin(ang + 0.3) * L]]); ctx.stroke();
    }
  }
  ctx.restore();
}
// o Reflexo: a vista dela espelhada (centro c, reflexo em rx), translúcida, com a camada de luz por cima
function ikrReflexDraw(ctx, view, env, c, rx, a) {
  const S = view && view.S, look = view && view.C && view.C.look;
  if (!S || !look || a < 0.02) return;
  for (const pass of [0, 1]) {
    ctx.save();
    ctx.translate(c + rx, 0); ctx.scale(-1, 1);
    ctx.globalAlpha *= pass ? a * 0.22 : a * 0.42;
    if (pass) ctx.globalCompositeOperation = 'lighter';
    if (look.drawBack) look.drawBack(ctx, S, view, env);
    if (look.drawBody) look.drawBody(ctx, S, view, env);
    if (look.drawFront) look.drawFront(ctx, S, view, env);
    ctx.restore();
  }
}
FXD.ikrPlane = {
  layer: 'back', life: 30,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot];
    const alive = F && F.ikrAxT > 0 && F.ikrAxes === e.key && M.phase !== 'roundEnd';
    if (!alive && e.endAt === undefined) e.endAt = age;
    const fade = e.endAt === undefined ? 1 : 1 - (age - e.endAt) / 0.25;
    if (fade <= 0) { e.life = age; return; }
    const open = Math.min(1, age / 0.18), left = F ? F.ikrAxT : 0;
    const blink = left > 0 && left < 40 ? 0.6 + 0.4 * Math.sin(age * 40) : 1, a = fade * blink * (left > 0 && left < 70 ? 0.55 + 0.45 * left / 70 : 1);
    const s = F ? charOf(F).R.s : 1;
    ikrPlaneDraw(ctx, e.ax, a, open, F && F.ikrAxes === e.key ? F.ikrAxHits : 2, env.frame, e.seed, s);
    // o Reflexo só com o lado de lá do plano (preso na arena, como na simulação)
    if (F && alive && e.G) ikrReflexDraw(ctx, ikrFxView(e.G, e.slot), env, F.x, ikrRefX(F), open * a);
  },
};

// ---------- impactos ----------
function ikrHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (24 + dmg * 0.16) * s, color: IKR_MOON_RGB, spikeColor: '240,250,255', spikes: 8, dir: dir > 0 ? 0 : 180, spread: 140 });
  ikrStarsAt(x, y, Math.round(4 + dmg / 14), dir > 0 ? -20 : -160, 260 + dmg * 2, 5 + s * 2, 160);
  Particles.burst(PT.SPARK, x, y, 4 + big * 3, { dir: dir > 0 ? 0 : 180, spread: 110, speed: 420, size: 2.2, life: 0.32, drag: 4, grav: 300, rgb: IKR_SILVER_ARR });
  if (big >= 2) {
    if (ikrK4()) { Kairos.impactFrame(2, { ink: [16, 20, 38], paper: [226, 240, 255] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 300, life: 0.3 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 5, color: IKR_LIGHT_RGB, life: 0.26 });
    Camera.shake(10, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  ikrSilver: (x, y, dir, big, dmg) => { ikrHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big); ikrArcAt(x - dir * 44, y + 6, dir, 48, 40, -26, 10 + dmg * 0.08, 0.17); },
  ikrLunar: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big);
    ikrArcAt(x - dir * 40, y + 20, dir, 80, -120, 30, 20 + dmg * 0.06, 0.26);
    Camera.shake(3 + big * 2, 0.14);
    if (ikrK4() && big) Kairos.light(x, y, IKR_MOON_ARR, 220, 0.22, 0.5);
  },
  ikrMercury: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1.15 + big * 0.2, big);
    ikrArcAt(x - dir * 50, y - 20, dir, 70, -60, 50, 18 + dmg * 0.06, 0.24);
    Effects.spawn('ikrTrail', { x0: x - dir * 120, x1: x + dir * 20, y: y + 10, life: 0.3 });
    Camera.shake(3 + big * 2, 0.14);
  },
  ikrRise: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    ikrArcAt(x - dir * 26, y + 40, dir, 68, 110, -70, 16 + dmg * 0.06, 0.24);
    ikrStarsAt(x, y, 10, -90, 380, 6, 70);
    if (ikrK4()) Kairos.light(x, y, IKR_MOON_ARR, 200, 0.2, 0.5);
  },
  ikrShin: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    ikrArcAt(x - dir * 56, y - 6, dir, 60, 80, -30, 13 + dmg * 0.08);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  ikrSweep: (x, y, dir, big, dmg) => { ikrHitCore(x, y, dir, dmg, 1, big); ikrArcAt(x - dir * 30, -14, dir, 70, 170, 10, 10, 0.22); Effects.spawn('ikrRipple', { x, r: 80, life: 0.5 }); },
  ikrShard: (x, y, dir, big, dmg) => { Effects.spawn('impact', { p: [x, y], size: 22, color: IKR_MOON_RGB, spikes: 6 }); ikrGlassAt(x, y, 3, dir > 0 ? -20 : -160, 300, 5); },
  ikrReflex: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 0.9, 0);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 90, w: 3, color: IKR_MOON_RGB, life: 0.22 });
    ikrArcAt(x - dir * 40, y + 10, dir, 56, -100, 30, 12, 0.2);
  },
  ikrPinca: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1.5, 2);
    Effects.spawn('ikrPinch', { p: [x, y], life: 0.42 });
    ikrGlassAt(x, y, 10, -90, 520, 7, 300);
    if (ikrK4()) { Kairos.bloom(0.5, 0.35); Kairos.light(x, y, IKR_SILVER_ARR, 320, 0.3, 0.6); }
  },
  ikrTrail: (x, y, dir, big, dmg) => { ikrHitCore(x, y, dir, dmg, 1.1, big); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 110, w: 4, squash: 0.6, color: IKR_LIGHT_RGB, life: 0.24 }); },
  ikrCaco: (x, y, dir, big, dmg) => { ikrHitCore(x, y, dir, dmg, 0.9, 0); ikrGlassAt(x, y, 4, dir > 0 ? -30 : -150, 320, 5); },
  ikrShatter: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big);
    ikrGlassAt(x, y, 12 + big * 4, dir > 0 ? -30 : -150, 560, 8, 220);
    if (ikrK4()) Kairos.debris('ikrShard', x, y, 4 + big * 2, { speed: 620, size: 8, spread: 220, color: 0xcfe6ff, life: 1.1 });
    Camera.shake(5 + big * 2, 0.18);
  },
  ikrDrop: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big);
    ikrArcAt(x, y - 40, dir, 70, -100, 80, 20, 0.24);
    Effects.spawn('ikrRipple', { x, r: 130, life: 0.6 });
    ikrGlassAt(x, -10, 8, -90, 460, 7, 140);
    Camera.shake(6 + big * 2, 0.2);
  },
  ikrBurst: (x, y, dir, big, dmg) => {
    ikrHitCore(x, y, dir, dmg, 1.5, big);
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 190, w: 7, color: IKR_LIGHT_RGB, life: 0.3 });
    ikrGlassAt(x, y, 16, dir > 0 ? 0 : 180, 620, 8, 120);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  ikrAxis(e, G) {
    Effects.spawn('ikrPlane', { slot: e.slot, key: G.M.fighters[e.slot].ikrAxes, ax: e.ax, G, life: 30 });
    Effects.spawn('ikrRipple', { x: e.ax, r: 120, life: 0.7 });
    ikrStarsAt(e.ax, -150, 10, -90, 200, 7, 360);
    Sound.sfx('ikrAxis', e.why === 2 ? 0.6 : 0.9);
    if (ikrK4()) Kairos.light(e.ax, -140, IKR_MOON_ARR, 260, 0.25, 0.6);
  },
  ikrAxisEnd(e) {
    if (e.why === 'time') { ikrStarsAt(e.ax, -150, 8, -90, 120, 5, 360); Sound.sfx('ikrGlass', 0.3, { pitch: 1.3 }); }
  },
  ikrAxisCrack(e, G) {
    const F = G.M.fighters[e.slot];
    ikrGlassAt(F.ikrAxX, -130, 5, -90, 260, 5);
    Sound.sfx('ikrCrack', 0.8);
    if (F.ikrAxT > 0) ikrTag(F.ikrAxX, -310, 'ESPELHO TRINCADO', '#cfe6ff', 18);
  },
  ikrShatter(e) {
    const hd = e.mode === 'hd';
    ikrGlassAt(e.ax, -140, hd ? 20 : 12, -90, hd ? 640 : 360, 8, 300);
    Effects.spawn('ring', { p: [e.ax, -140], r0: 20, r1: hd ? 240 : 140, w: 6, squash: 0.5, color: IKR_LIGHT_RGB, life: 0.3 });
    Sound.sfx('ikrShatter', hd ? 1 : 0.7);
    if (hd) { Camera.shake(8, 0.25); ikrTag(e.ax, -330, 'ESTILHAÇAR', '#dff1ff', 24); if (ikrK4()) Kairos.debris('ikrShard', e.ax, -140, 8, { speed: 700, size: 8, spread: 300, color: 0xdff1ff, life: 1.2 }); }
    else if (e.mode === 'break') ikrTag(e.ax, -330, 'ESPELHO PARTIDO', '#9fb8d8', 20);
  },
  ikrRefHit(e, G) {
    if (e.r !== 'hit') return;
    const v = ikrFxView(G, e.slot);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 70, w: 3, color: IKR_MOON_RGB, life: 0.2 });
    void v;
  },
  ikrRefBlocked(e) { ikrStarsAt(e.px, e.py, 6, -90, 200, 5); },
  ikrPinca(e, G) {
    const F = G.M.fighters[e.slot];
    ikrTag(e.px, e.py - 90, 'PINÇA DE PRATA', '#e6f4ff', 26);
    if (e.ax !== undefined && F.ikrAxT > 0) Effects.spawn('ikrRipple', { x: e.ax, r: 160, life: 0.6 });
    ScreenFX.doFlash(0.12, '226,240,255');
  },
  ikrSwap(e, G) {
    const F = G.M.fighters[e.slot], y = F.y - 110 * charOf(F).R.s;
    Effects.spawn('ikrTrail', { x0: e.x0, x1: e.x1, y, life: 0.45 });
    Effects.spawn('ikrRipple', { x: e.x0, r: 80, life: 0.5 }); Effects.spawn('ikrRipple', { x: e.x1, r: 80, life: 0.5 });
    ikrStarsAt(e.x1, y, 10, -90, 260, 6, 360);
    Sound.sfx('ikrSwap', 0.9);
    if (!e.combo) ikrTag((e.x0 + e.x1) / 2, y - 140, 'TRAVESSIA', '#dff1ff', 22);
  },
  ikrTrailHit(e) { if (e.r === 'hit') ikrTag(e.px, e.py - 70, 'PELO VIDRO', '#cfe6ff', 20); },
  ikrRetreat(e, G) { const F = G.M.fighters[e.slot]; Effects.spawn('ikrRipple', { x: e.x, r: 70, life: 0.45 }); Sound.sfx('ikrSweep', 0.5); void F; },
  ikrAbsorb(e, G) {
    const v = ikrFxView(G, e.slot);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 70, r1: 10, w: 5, color: IKR_MOON_RGB, life: 0.22 });
    Effects.spawn('ikrRipple', { x: e.x0, r: 90, life: 0.5 });
    Sound.sfx('ikrAbsorb', 1);
    ikrTag(e.px, e.py - 80, 'ESPELHO LÍQUIDO', '#cfe6ff', 20);
    void v;
  },
  ikrCacoOut(e) { if (e.edge) ikrStarsAt(e.px, e.py, 3, -90, 160, 5); },
  ikrCacoCut(e) { ikrGlassAt(e.px, e.py, 3, -90, 260, 5); },
  ikrCacoRest(e) { Sound.sfx('ikrCacoTink', 0.4, { pitch: 0.9 + ((e.i || 0) % 4) * 0.08 }); ikrStarsAt(e.px, e.py - 6, 2, -90, 80, 4); },
  ikrCacoPlant(e) { Sound.sfx('ikrCacoTink', 0.5); Effects.spawn('ikrRipple', { x: e.px, r: 46, life: 0.4 }); },
  ikrCacoFade(e) { ikrStarsAt(e.px, e.py, 4, -90, 90, 5); },
  ikrCacoHome(e, G) { const v = ikrFxView(G, e.slot); if (v && v.extra && v.extra.cres) v.extra.cres.kick = 1; ikrStarsAt(e.px, e.py, 2, -90, 100, 4); },
  ikrCall(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('ikrCall', 0.9);
    if (e.n >= 2) ikrTag(F.x, F.y - 250, 'OS CACOS VOLTAM', '#dff1ff', 20);
  },
  ikrDropLand(e) { Effects.spawn('ikrRipple', { x: e.x, r: 140, life: 0.6 }); ikrGlassAt(e.x, -12, 8, -90, 420, 7, 160); Camera.shake(6, 0.2); },
});

// ---------- efeitos dos golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o brilho dos passos de mercúrio e a intro
  'frame.ikra'(F, view) {
    if (!view || !view.S) return;
    const t = view.extra ? view.extra.t : 0;
    if ((F.st === 'run' || F.st === 'dash') && t % 7 === 0) Effects.spawn('ikrRipple', { x: F.x - F.face * 14, r: 30, life: 0.35 });
    if (F.anim === 'intro' && (F.af === 20 || F.af === 52)) { Effects.spawn('ikrRipple', { x: F.x, r: 120, life: 0.7 }); ikrStarsAt(F.x, F.y - 150, 12, -90, 200, 7, 360); Sound.sfx(F.af === 20 ? 'ikrAxis' : 'ikrGlass', 0.6); }
    if (F.anim === 'victory' && F.af === 18) { ikrStarsAt(F.x, F.y - 200, 14, -90, 260, 7, 360); Sound.sfx('ikrAxis', 0.5); }
  },
  'land.ikra'(F, view, e) { if ((e && e.v) > 500) { Effects.spawn('ikrRipple', { x: F.x, r: 70, life: 0.45 }); Sound.sfx('ikrLand', clamp(e.v / 2600, 0.2, 0.5)); } },
  'jump.ikra'(F) { Effects.spawn('ikrRipple', { x: F.x, r: 54, life: 0.4 }); },
  'dash.ikra'(F) { Effects.spawn('ikrRipple', { x: F.x - F.face * 20, r: 60, life: 0.4 }); Effects.spawn('speedlines', { dir: F.face, life: 0.12, n: 4, alpha: 0.18 }); },
  'wallGrab.ikra'(F, view) { if (view && view.S) ikrStarsAt(view.S.hF[0], view.S.hF[1], 3, -90, 80, 4); },
  'wallJump.ikra'(F, view) { if (view && view.S) ikrStarsAt(view.S.fF[0], view.S.fF[1], 5, -90, 160, 5); },
  ikrPalmFx(F, view) { const h = ikrFxHand(view, false); if (h) ikrStarsAt(h[0], h[1], 3, F.face > 0 ? 0 : 180, 200, 5, 60); },
  ikrBackFx(F, view) { const h = ikrFxHand(view, true); if (h) ikrStarsAt(h[0], h[1], 3, F.face > 0 ? 0 : 180, 200, 5, 60); },
  ikrGatherFx(F, view) { const h = ikrFxHand(view, false); if (h) Effects.spawn('ring', { p: h, r0: 46, r1: 6, w: 2.4, color: IKR_MOON_RGB, life: 0.22 }); },
  ikrArcFx(F, view) { const s = view.S; ikrArcAt(s.sh[0] + F.face * 30, s.sh[1] + 20, F.face, 96, -110, 40, 24, 0.24); },
  ikrSlideFx(F) { Effects.spawn('ikrRipple', { x: F.x - F.face * 10, r: 56, life: 0.4 }); },
  ikrRiseFx(F, view) { const h = ikrFxHand(view, false); if (h) ikrStarsAt(h[0], h[1], 6, -90, 320, 5, 50); },
  ikrKickFx(F, view) { const s = view.S; ikrStarsAt(s.fF[0], s.fF[1], 3, F.face > 0 ? 0 : 180, 200, 5, 80); },
  ikrSweepFx(F) { ikrArcAt(F.x + F.face * 40, -18, F.face, 76, 170, 10, 10, 0.22); Effects.spawn('ikrRipple', { x: F.x + F.face * 50, r: 80, life: 0.45 }); },
  ikrSkimFx(F, view) { const h = ikrFxHand(view, false); if (h) ikrArcAt(h[0] - F.face * 30, h[1] - 10, F.face, 50, 150, 30, 10, 0.18); },
  ikrSpinFx(F) { Effects.spawn('ikrRipple', { x: F.x, r: 70, life: 0.4 }); },
  ikrCastFx(F, view) { const h = ikrFxHand(view, false); if (h) { Effects.spawn('ring', { p: h, r0: 8, r1: 60, w: 3, color: IKR_LIGHT_RGB, life: 0.18 }); ikrStarsAt(h[0], h[1], 4, F.face > 0 ? 0 : 180, 220, 5, 60); } },
  ikrTraceFx(F, view) { const h = ikrFxHand(view, false); if (h) ikrStarsAt(h[0], h[1], 8, 90, 260, 6, 30); },
  ikrAscFx(F, view) { ikrArcAt(F.x + F.face * 10, F.y - 130, F.face, 90, 120, -200, 22, 0.3); if (view && view.extra && view.extra.cres) view.extra.cres.kick = 1; },
  ikrGlassFx(F, view) { const s = view.S; Effects.spawn('ring', { p: [s.chest ? s.chest[0] : F.x, F.y - 110], r0: 10, r1: 90, w: 3, squash: 1.8, color: IKR_MOON_RGB, life: 0.22 }); },
  ikrFistFx(F, view) { const h = ikrFxHand(view, false); if (h) { ikrGlassAt(h[0], h[1], 6, F.face > 0 ? -10 : -170, 360, 6, 80); Effects.spawn('impact', { p: h, size: 40, color: IKR_MOON_RGB, spikes: 8 }); } },
  ikrMirrorFx(F, view) { const h = ikrFxHand(view, false); if (h) Effects.spawn('ring', { p: h, r0: 10, r1: 70, w: 3, squash: 1.7, color: IKR_LIGHT_RGB, life: 0.26 }); },
  ikrDiveFx(F) { Effects.spawn('speedlines', { dir: 1, life: 0.2, n: 5, alpha: 0.2 }); },
  ikrChopFx(F, view) { const h = ikrFxHand(view, false); if (h) ikrArcAt(h[0] - F.face * 20, h[1] - 40, F.face, 70, -100, 70, 18, 0.22); },
});

// ---------- os projéteis e os Cacos ----------
// a meia-lua de prata girando (a gêmea do Reflexo sai mais fria e mais translúcida)
PROJ.ikrLamina.draw = (ctx, P, x, y, G) => {
  const twin = P.o && P.o.twin, rot = (G.frame + P.id * 7) * 0.5 * (P.vx >= 0 ? 1 : -1), R = 30;
  ctx.save();
  // o rastro: três meias-luas de luz, cada vez mais fracas
  for (let i = 3; i >= 1; i--) {
    ctx.save(); ctx.globalAlpha *= 0.16 * (4 - i); ctx.globalCompositeOperation = 'lighter';
    ikrDCrescentPath(ctx, x - P.vx * DT * i * 1.6, y - P.vy * DT * i * 1.6, R, rot - i * 0.5, 0.8, 0.36);
    ctx.fillStyle = `rgba(${IKR_MOON_RGB},1)`; ctx.fill('evenodd');
    ctx.restore();
  }
  ikrDGlow(ctx, [x, y], 60, twin ? 0.6 : 0.9);
  ctx.globalAlpha *= twin ? 0.75 : 1;
  ikrDCrescentPath(ctx, x, y, R, rot, 0.8, 0.36);
  ctx.fillStyle = twin ? 'rgba(176,214,244,0.92)' : 'rgba(226,240,255,0.98)'; ctx.fill('evenodd');
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ikrDStar(ctx, x, y, 9, 0.8);
  ctx.restore();
};
PROJ.ikrCaco.draw = () => {};
PROJ.ikrEco.draw = () => {};
// os Cacos de todas as Ikras em jogo: lascas de espelho onde a física diz que estão
function ikrDrawCaco(ctx, W, F, i, t) {
  const st = F.ikrCS[i];
  if (st === IKR_C_OFF) return;
  const a = W.endPoint(i, -1, [0, 0]), b = W.endPoint(i, 1, [0, 0]), r = W.bget(i, MG_B_RAD), live = ikrCacoLive(F, W, i);
  const fade = st === IKR_C_REST ? clamp((IKR_C_REST_T - F.ikrCRest[i]) / 60, 0, 1) : 1;
  if (fade <= 0) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * r * 1.3, ny = dx / L * r * 1.3;
  ctx.save(); ctx.globalAlpha *= fade;
  // o risco de luz de quem corta
  if (live) {
    const vx = W.bget(i, MG_B_VX), vy = W.bget(i, MG_B_VY), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = st === IKR_C_CALL ? 'rgba(143,208,255,0.55)' : 'rgba(226,240,255,0.5)'; ctx.lineWidth = 8;
    poly(ctx, [[cx, cy], [cx - vx * 0.05, cy - vy * 0.05]]); ctx.stroke();
    ctx.restore();
    ikrDGlow(ctx, [cx, cy], 34, 0.7);
  }
  // a lasca: um losango fino e comprido (a ponta do lado b)
  const glint = 0.5 + 0.5 * Math.sin(t * 0.21 + i * 1.7 + (a[0] + a[1]) * 0.01);
  ikrDFill(ctx, [[a[0], a[1]], [a[0] + dx * 0.4 + nx, a[1] + dy * 0.4 + ny], [b[0], b[1]], [a[0] + dx * 0.55 - nx * 0.7, a[1] + dy * 0.55 - ny * 0.7]],
    glint > 0.85 ? 'rgba(244,250,255,0.98)' : 'rgba(176,214,240,0.96)', IKR_INK, 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; poly(ctx, [[a[0] + nx * 0.3, a[1] + ny * 0.3], [b[0], b[1]]]); ctx.stroke();
  if (glint > 0.9) { ctx.globalCompositeOperation = 'lighter'; ikrDStar(ctx, a[0] + dx * 0.4 + nx, a[1] + dy * 0.4 + ny, 6, (glint - 0.9) * 10); }
  ctx.restore();
}
PROJ.ikrMestre.draw = (ctx, P, x, y, G) => {
  const M = G.M;
  for (const F of M.fighters) {
    if (!F.ikrCS || !F.ikrW) continue;
    const W = ikrWorld(F);
    for (let i = 0; i < IKR_NC; i++) ikrDrawCaco(ctx, W, F, i, G.frame);
  }
};
