// Efeitos da Iara das Marés. A peça principal é a água do chão: a superfície vem direto da simulação (F.tdeFloor), desenhada no
// plano da luta com lâmina no piso, corpo opaco azul-petróleo, contorno de tinta, brilho, espuma onde corre e respingos nas cristas.
// Um véu translúcido passa na frente dos pés de quem pisa. Tudo o que é água é opaco com contorno, porque os cenários são claros.
// Impactos em espirro com miolo de espuma, jato, gêiser, tromba, cortina, chuva. Combos em tide-combo.js; supremo em tide-mae.js.
'use strict';

const TDE_SHEET = 15;          // a lâmina no piso, para baixo do plano da luta (perspectiva)
const TDE_MIN_H = 0.035;       // abaixo disto não há água para desenhar
const TDE_COLORS = [0x13869a, 0x39bfd0, 0x0a5568, 0xe6fbff];
const TDE_DRY_RGB = [196, 120, 40];
const TDE_FOAM_RGB = [230, 251, 255];
const TDE_INK_RGB = [5, 30, 40], TDE_PAPER_RGB = [210, 244, 248];

Kairos.defineKind('tdeShellBit', T => {
  const s = new T.Shape();
  s.moveTo(0, -1); s.quadraticCurveTo(1.3, -0.4, 0.9, 0.6); s.quadraticCurveTo(0, 1.2, -0.9, 0.6); s.quadraticCurveTo(-1.3, -0.4, 0, -1); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { tdeJet: 'tdeJet', tdeRainDrop: 'tdeDrip', tdeSpray: 'tdeSlap', tdeLandWave: 'tdeSplash' });
Object.assign(MVFX_SFX, {
  tdeFlick: ['tdeDrip', 0.5], tdeFlickB: ['tdeDrip', 0.5], tdeWhipCrack: ['tdeCrack', 0.8], tdeGather: ['tdeGather', 0.8], tdeSwingArc: ['whoosh', 0.8], tdeLanceFx: ['tdeJet', 0.9],
  tdeFloorDip: ['tdeSip', 0.8], tdeRiseArc: ['tdeSpout', 0.6], tdeFootArc: ['whoosh', 0.5], tdeSweepFx: ['tdeStream', 0.5], tdeJetFx: ['tdeJet', 0.7], tdeSweepBack: ['tdeStream', 1],
  tdeRecallFlourish: ['tdeSplash', 0.7], tdeRainFx: ['tdeGather', 0.7], tdeHardLand: ['tdeSplashBig', 0.9], tdeSkimFx: ['tdeStream', 0.5], tdeFloorSlam: ['tdeSplashBig', 0.8],
  tdeWrap: ['tdeWhip', 0.8], tdeWhipSlam: ['tdeCrack', 1], tdeXCallFx: ['tdeSing', 1], tdeXPalmFx: ['tdeSplashBig', 0.8],
});
Object.assign(ELEMENT_SFX, { tdeHuge: 'tdeSplashBig', tdeWaveHuge: 'tdeSplashBig' });

// ---------- peças de desenho ----------
function tdeInkFill(ctx, pts, fill, w = 3) {
  poly(ctx, pts); ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = TDE_INK; ctx.lineWidth = w; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill();
}
// espirro em estrela: pétalas gordas de gota em tinta, corpo, claro e espuma. Nunca é só brilho
function tdeSplashStar(ctx, x, y, R, n, rot, rr, inner = 0.42) {
  const shape = (rad, inn) => {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.72 + rr() * 0.5);
      q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    return catmullPts(q.concat([q[0]]), 2);
  };
  const a = shape(R, inner), b = shape(R * 0.76, inner + 0.08), c = shape(R * 0.4, 0.62);
  poly(ctx, a); ctx.closePath(); ctx.fillStyle = TDE_INK; ctx.fill();
  poly(ctx, b); ctx.closePath(); ctx.fillStyle = TDE_BASE; ctx.fill();
  poly(ctx, c); ctx.closePath(); ctx.fillStyle = TDE_FOAM; ctx.fill();
}
FXD.tdeStar = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.6 + 0.55 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1);
    tdeSplashStar(ctx, x, y, R, e.spikes || 8, rr() * TAU, rr);
  },
};
// respingo que sobe do chão: um monte baixo e jatos soltos de alturas diferentes, que abrem para os lados, afinam e soltam gotas
FXD.tdeCrown = {
  life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, up = k < 0.3 ? Ease.o(k / 0.3) : 1 - Ease.i2((k - 0.3) / 0.7), n = e.n || 7, W = e.w || 60, H = (e.h || 70) * up;
    if (H < 2) return;
    const rr = rng(e.seed);
    // os jatos: cada um sai do monte, abre e cai um pouco no fim da vida
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) - 0.5 : 0, x0 = e.x + u * W * 0.9, hh = H * (1.05 - Math.abs(u) * 0.9) * (0.5 + rr() * 0.6), lean = u * W * (0.7 + k * 0.9) + (rr() - 0.5) * W * 0.2;
      const pts = catmullPts([[x0, 2], [x0 + lean * 0.25, -hh * 0.55], [x0 + lean * 0.7, -hh * 0.92], [x0 + lean, -hh + k * hh * 0.28]], 3);
      tdeRibbon(ctx, pts, Math.max(3, W * 0.12) * (1 - k * 0.3), 1, i % 2 === 0);
      if (k < 0.8 && rr() < 0.7) { const q = pts[pts.length - 1]; tdeBlobs(ctx, [[q[0] + lean * 0.12 * k, q[1] - 5 - k * 12, 2.2 + rr() * 3]], 1.5); }
    }
    // o monte
    const mound = catmullPts([[e.x - W, 3], [e.x - W * 0.5, -H * 0.12 - 3], [e.x, -H * 0.2 - 4], [e.x + W * 0.5, -H * 0.12 - 3], [e.x + W, 3]], 3);
    tdeInkFill(ctx, mound, TDE_BASE, 3);
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    poly(ctx, mound.slice(2, -2)); ctx.stroke();
  },
};
// anel de marola no chão: ink e claro, achatado no piso
FXD.tdeRipple = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 90) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, 5); ctx.scale(1, 0.14);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.6);
    ctx.strokeStyle = TDE_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = TDE_FOAM; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// texto no mundo (SEM ÁGUA, volumes)
FXD.tdeTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = TDE_INK; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 34);
    ctx.fillStyle = e.color || '#d8f7fb';
    ctx.fillText(e.text, x, y - k * 34);
  },
};
function tdeDropsBurst(x, y, n, dir, speed = 480, spread = 110, rgb = [24, 134, 158]) {
  Particles.burst(PT.BLOOD, x, y, n, { dir: dir > 0 ? -35 : 215, spread, speed, size: 5.2, life: 0.7, drag: 0.5, grav: 1500, rgb });
  if (typeof Kairos === 'undefined' || !Kairos.gl) return;
  Kairos.debris('drop', x, y, Math.max(1, Math.round(n * 0.6)), { dir: dir > 0 ? -35 : 215, spread: spread + 30, speed: speed * 1.1, size: 7, life: 1.4, colors: TDE_COLORS, z: 30, vz: 100 });
}
function tdeFloorSpray(x, n, speed = 300) {
  Particles.burst(PT.BLOOD, x, -6, n, { dir: -90, spread: 110, speed, size: 4.6, life: 0.65, drag: 0.4, grav: 1600, rgb: [28, 140, 164] });
  Particles.burst(PT.SPARK, x, -6, Math.round(n * 0.5), { dir: -90, spread: 130, speed: speed * 1.1, size: 2.6, life: 0.4, drag: 2, grav: 1200, rgb: TDE_FOAM_RGB });
}

// ---------- a água do chão ----------
// trechos contínuos de água: cada um vira um corpo fechado
function tdeRuns(h) {
  const out = [];
  let a = -1;
  for (let i = 0; i < TDE_CELLS; i++) {
    if (h[i] > TDE_MIN_H) { if (a < 0) a = i; } else if (a >= 0) { out.push([a, i - 1]); a = -1; }
  }
  if (a >= 0) out.push([a, TDE_CELLS - 1]);
  return out;
}
// contorno de cima: suave, com marola que não muda a simulação
function tdeContour(h, a, b, t) {
  const pts = [];
  const edge = i => -TDE_HALF + i * TDE_CW;
  pts.push([edge(a), a === 0 ? -h[0] * TDE_PX : 1]);
  for (let i = a; i <= b; i++) {
    const x = tdeCellX(i), d = h[i], wob = Math.sin(t * 3.1 + x * 0.021) * Math.min(1.6, d * 1.1) + Math.sin(t * 5.3 - x * 0.05) * Math.min(0.9, d * 0.5);
    pts.push([x, -d * TDE_PX - wob]);
  }
  pts.push([edge(b + 1), b === TDE_CELLS - 1 ? -h[TDE_CELLS - 1] * TDE_PX : 1]);
  return catmullPts(pts, 2);
}
const TDE_WALL_X = TDE_HALF + 2;
function tdeSurfaceBack(ctx, F, env) {
  const h = F.tdeFloor, q = F.tdeFlux, t = env.time;
  for (const [a, b] of tdeRuns(h)) {
    const top = tdeContour(h, a, b, t), x0 = top[0][0], x1 = top[top.length - 1][0];
    // a lâmina no piso, com a borda de baixo ondulando
    const rim = [[x0, 0]];
    for (let x = x0 + 16; x < x1 - 8; x += 34) rim.push([x, 3 + Math.min(1, tdeDepthAt(F, x) * 1.2) * TDE_SHEET + Math.sin(t * 1.4 + x * 0.03) * 1.6]);
    rim.push([x1, 0]);
    poly(ctx, catmullPts(rim, 2)); ctx.closePath();
    ctx.fillStyle = TDE_SHADE; ctx.fill();
    ctx.strokeStyle = TDE_INK; ctx.lineWidth = 2.4; ctx.stroke();
    // o corpo: mais claro em cima, fundo embaixo, sempre opaco
    let peak = 0;
    for (let i = a; i <= b; i++) peak = Math.max(peak, h[i]);
    const Hp = Math.max(6, peak * TDE_PX);
    const g = ctx.createLinearGradient(0, -Hp, 0, 8);
    g.addColorStop(0, TDE_HI); g.addColorStop(0.28, TDE_BASE); g.addColorStop(1, TDE_SHADE);
    poly(ctx, top); ctx.lineTo(x1, 5); ctx.lineTo(x0, 5); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    // veios de corrente dentro do corpo
    ctx.strokeStyle = 'rgba(230,251,255,0.26)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = a; i <= b; i += 2) {
      if (h[i] < 0.9) continue;
      const x = tdeCellX(i) + ((t * 60 * (i < TDE_CELLS - 1 ? q[i] : 0) * 3) % 26), y = -h[i] * TDE_PX * (0.32 + 0.3 * Math.sin(i * 1.7));
      poly(ctx, [[x - 12, y], [x + 12, y + Math.sin(i) * 2]]); ctx.stroke();
    }
    // contorno de tinta só por cima
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    poly(ctx, top); ctx.strokeStyle = TDE_INK; ctx.lineWidth = 3.2; ctx.stroke();
    // espuma: onde a água corre ou a inclinação é forte
    for (let i = a; i < b; i++) {
      const flow = Math.abs(q[i] || 0), slope = Math.abs(h[i + 1] - h[i]), foam = clamp(flow * 1.9 + slope * 0.7, 0, 1);
      if (foam < 0.16) continue;
      const xa = tdeCellX(i), xb = tdeCellX(i + 1), ya = -h[i] * TDE_PX - 2, yb = -h[i + 1] * TDE_PX - 2;
      ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 1.4 + foam * 3.4;
      poly(ctx, [[xa, ya], [xb, yb]]); ctx.stroke();
    }
  }
}
// véu na frente dos pés: um pouco de transparência no corpo, a linha de cima opaca. A água sobe na canela de quem pisa
function tdeSurfaceFront(ctx, F, env) {
  const h = F.tdeFloor, t = env.time;
  for (const [a, b] of tdeRuns(h)) {
    const top = tdeContour(h, a, b, t), x0 = top[0][0], x1 = top[top.length - 1][0];
    ctx.save();
    ctx.globalAlpha = 0.5;
    poly(ctx, top); ctx.lineTo(x1, 7); ctx.lineTo(x0, 7); ctx.closePath();
    ctx.fillStyle = TDE_BASE; ctx.fill();
    ctx.restore();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    poly(ctx, top); ctx.strokeStyle = TDE_INK; ctx.lineWidth = 2.2; ctx.stroke();
    poly(ctx, top.map(p => [p[0], p[1] + 2.4])); ctx.strokeStyle = TDE_HI; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // marcas em volta de quem está na água: anel de quem pisa
  const M = env.M;
  for (const G of M.fighters) {
    const d = tdeDepthAt(F, G.x);
    if (d < 0.25 || G.y < -6) continue;
    ctx.save();
    ctx.translate(G.x, -d * TDE_PX - 1); ctx.scale(1, 0.24);
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3;
    circle(ctx, 0, 0, 25 + Math.sin(env.time * 7 + G.slot) * 3); ctx.stroke();
    ctx.strokeStyle = TDE_INK; ctx.lineWidth = 1.2;
    circle(ctx, 0, 0, 31 + Math.sin(env.time * 7 + G.slot) * 3); ctx.stroke();
    ctx.restore();
  }
  // seca: seta sobre a poça mais funda, dizendo onde está a água
  if (F.tdeHeld !== undefined && tdeAvail(F) < TDE_LOW) {
    let best = -1, bh = 0.5;
    for (let i = 0; i < TDE_CELLS; i++) if (h[i] > bh) { bh = h[i]; best = i; }
    if (best >= 0) {
      const x = tdeCellX(best), y = -bh * TDE_PX - 46 + Math.sin(env.time * 6) * 6;
      tdeInkFill(ctx, [[x - 16, y - 14], [x + 16, y - 14], [x, y + 8]], '#ffb36a', 3.4);
    }
  }
}
FXD.tdeSurface = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F || !F.tdeFloor || F.char !== 'tide') return;
    if (e.front) tdeSurfaceFront(ctx, F, env); else tdeSurfaceBack(ctx, F, env);
  },
};
function tdeEnsureSurface(F, view) {
  if (view.tdeSurfaces && Effects.list.includes(view.tdeSurfaces[0]) && Effects.list.includes(view.tdeSurfaces[1])) return;
  if (view.tdeSurfaces) for (const e of view.tdeSurfaces) { const i = Effects.list.indexOf(e); if (i >= 0) Effects.list.splice(i, 1); }
  view.tdeSurfaces = [Effects.spawn('tdeSurface', { slot: F.slot, layer: 'back' }), Effects.spawn('tdeSurface', { slot: F.slot, layer: 'front', front: true })];
}

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  tdeSlap: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 30 + big * 10, spikes: 7 });
    tdeDropsBurst(x, y, 4 + Math.round(dmg / 14), dir, 420);
    Sound.sfx('tdeDrip', 0.4);
  },
  tdeKick: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 36 + big * 12, spikes: 6 });
    tdeDropsBurst(x, y, 4 + Math.round(dmg / 16), dir, 460, 70);
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 220, size: 12, life: 0.4, alpha: 0.28, grow: 1.5, drag: 4, rgb: [200, 226, 232] });
  },
  tdeSplash: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 44 + big * 12, spikes: 9 });
    tdeDropsBurst(x, y, 8 + Math.round(dmg / 10), dir, 540, 150);
  },
  tdeSplashBig: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 72 + big * 14, spikes: 11 });
    tdeDropsBurst(x, y, 14 + Math.round(dmg / 8), dir, 680, 200);
    Effects.spawn('tdeCrown', { x, w: 90, h: 90, n: 9, life: 0.5 });
    Effects.spawn('tdeRipple', { x, r1: 170, w: 8 });
    Kairos.wave(x, y, { amp: 10 + big * 4, r: 240, life: 0.3 });
    Camera.shake(7 + big * 2, 0.25);
  },
  // estalo do chicote: uma lasca fina de espuma e o espirro
  tdeWhipHit: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 34 + big * 12, spikes: 6 });
    Effects.spawn('slash', { p: [x, y], r: 62, face: dir, a0: -60, a1: 40, color: '230,251,255', life: 0.12 });
    tdeDropsBurst(x, y, 5 + Math.round(dmg / 14), dir, 500, 60);
  },
  // jato: o espirro vai na direção do tiro
  tdeJetHit: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 44 + big * 12, spikes: 8 });
    Particles.burst(PT.BLOOD, x, y, 10 + Math.round(dmg / 8), { dir: dir > 0 ? 0 : 180, spread: 40, speed: 760, size: 5, life: 0.5, drag: 1, grav: 1100, rgb: [24, 134, 158] });
    Particles.burst(PT.SPARK, x, y, 8, { dir: dir > 0 ? 0 : 180, spread: 60, speed: 620, size: 2.6, life: 0.3, drag: 3, rgb: TDE_FOAM_RGB });
    Kairos.wave(x, y, { amp: 8, r: 170, life: 0.22 });
  },
  tdeDropHit: (x, y, dir) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 24, spikes: 6, life: 0.14 });
    tdeDropsBurst(x, y, 4, dir, 320, 140);
  },
  tdeWaveHit: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 66 + big * 14, spikes: 10 });
    tdeDropsBurst(x, y, 14 + Math.round(dmg / 6), dir, 760, 90);
    Kairos.wave(x, y, { amp: 16, r: 300, life: 0.34 });
    Kairos.shot('bump', { dir });
    Camera.shake(9, 0.28);
  },
  tdeWaveHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(2, { ink: TDE_INK_RGB, paper: TDE_PAPER_RGB });
    Effects.spawn('tdeStar', { p: [x, y], size: 110, spikes: 13 });
    Effects.spawn('tdeCrown', { x, w: 150, h: 170, n: 11, life: 0.6 });
    tdeDropsBurst(x, y, 24 + Math.round(dmg / 5), dir, 980, 130);
    Kairos.wave(x, y, { amp: 26, r: 460, life: 0.5 });
    Kairos.shot('slam', { dir });
    Camera.shake(14, 0.36);
  },
  tdeGeyserHit: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 52 + big * 14, spikes: 9 });
    Particles.burst(PT.BLOOD, x, y, 14 + Math.round(dmg / 8), { dir: -90, spread: 50, speed: 820, size: 5.4, life: 0.8, drag: 0.5, grav: 1500, rgb: [24, 134, 158] });
    Kairos.wave(x, y, { amp: 12, r: 220, life: 0.3 });
  },
  tdeGeyserBig: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(2, { ink: TDE_INK_RGB, paper: TDE_PAPER_RGB });
    Effects.spawn('tdeStar', { p: [x, y], size: 88, spikes: 12 });
    Kairos.debris('drop', x, y, 20, { dir: -90, spread: 70, speed: 1100, size: 10, life: 1.6, colors: TDE_COLORS, z: 50, vz: 160 });
    tdeDropsBurst(x, y, 12 + Math.round(dmg / 6), dir, 900, 70);
    Kairos.wave(x, y, { amp: 24, r: 340, life: 0.4 });
    Camera.shake(13, 0.32);
  },
  // aperto da esfera, no supremo: a água empurra para dentro
  tdeCrushHit: (x, y, dir, big, dmg) => {
    Effects.spawn('tdeStar', { p: [x, y], size: 60, spikes: 10 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 10)), dir, 340, 200);
    Kairos.wave(x, y, { amp: 22, r: 380, life: 0.35 });
  },
  // o fim de combo: quadro de impacto em azul e espuma, onda e o chão sentindo
  tdeHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: TDE_INK_RGB, paper: TDE_PAPER_RGB });
    Kairos.grade({ sat: 0.9, tint: [0.84, 1.0, 1.1], contrast: 1.1 }, 0.5, 0.7);
    Effects.spawn('tdeStar', { p: [x, y], size: 120, spikes: 14 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 210, w: 7, color: '10,84,104', life: 0.32 });
    tdeDropsBurst(x, y, 22 + Math.round(dmg / 6), dir, 900, 150);
    Kairos.debris('tdeShellBit', x, y, 4, { speed: 620, spread: 260, size: 8, color: 0xf0e2c4, life: 1.2, z: 40, vz: 200 });
    Kairos.wave(x, y, { amp: 22, r: 360, life: 0.4 });
    Camera.shake(12, 0.34);
  },
});

// ---------- golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: a superfície existe, os pés molham, as cristas respingam; sons da entrada e da vitória
  'frame.tide'(F, view) {
    if (!view.S || !F.tdeFloor) return;
    tdeEnsureSurface(F, view);
    const M = G_tdeMatch(), frame = M ? M.frame : 0;
    // quem anda na água levanta marola e respingo
    for (const Q of M ? M.fighters : []) {
      const d = tdeDepthAt(F, Q.x);
      if (d > 0.3 && Q.y > -6 && Math.abs(Q.vx) > 120 && frame % 8 === Q.slot * 4) {
        Effects.spawn('tdeRipple', { x: Q.x, r1: 60 + d * 14, w: 5, life: 0.45 });
        Particles.burst(PT.BLOOD, Q.x, -d * TDE_PX, 2, { dir: Q.vx > 0 ? -120 : -60, spread: 40, speed: 240, size: 3.6, life: 0.4, grav: 1500, rgb: [28, 140, 164] });
      }
    }
    // cristas altas e correndo soltam gotas
    if (frame % 3 === 0) {
      for (let i = 1; i < TDE_CELLS - 1; i++) {
        const flow = Math.abs(F.tdeFlux[i]);
        if (flow < 0.5 || F.tdeFloor[i] < 2.4) continue;
        Particles.burst(PT.BLOOD, tdeCellX(i), -F.tdeFloor[i] * TDE_PX, 1, { dir: F.tdeFlux[i] > 0 ? -50 : -130, spread: 50, speed: 260, size: 3.6, life: 0.4, grav: 1500, rgb: [28, 140, 164] });
      }
    }
    if (F.anim === 'intro') {
      if (F.af === 1) { Effects.spawn('tdeCrown', { x: F.x, w: 70, h: 60, life: 0.6 }); Sound.sfx('tdeSplash', 0.7); }
      if (F.af === 48) { Effects.spawn('tdeCrown', { x: F.x, w: 90, h: 110, life: 0.6 }); tdeFloorSpray(F.x, 14); Sound.sfx('tdeSplashBig', 0.6); }
      if (F.af === 74) Sound.sfx('tdeDrip', 0.9);
      if (F.af === 108) { Sound.sfx('tdeSing', 0.8); if (view.extra) view.extra.orbit.kick(F.x, F.y - 100, 600); }
    }
    if (F.anim === 'victory' && F.af === 20) Sound.sfx('tdeSing', 1);
  },
  'land.tide'(F) { Effects.spawn('tdeRipple', { x: F.x, r1: 80, w: 6, life: 0.5 }); tdeFloorSpray(F.x, 5, 200); },
  'jump.tide'(F, view, e) { if (e.n > 1) { tdeDropsBurst(F.x, F.y - 30, 7, F.face, 260, 240); } else tdeFloorSpray(F.x, 3, 180); },
  'dash.tide'(F) { tdeFloorSpray(F.x - F.face * 18, 6, 300); Effects.spawn('tdeRipple', { x: F.x, r1: 70, w: 5, life: 0.4 }); },

  tdeFlick(F, view) { const p = view.S.hF; Particles.burst(PT.BLOOD, p[0], p[1], 5, { dir: F.face > 0 ? -10 : 190, spread: 40, speed: 460, size: 4, life: 0.4, drag: 1, grav: 1200, rgb: [28, 140, 164] }); },
  tdeFlickB(F, view) { const p = view.S.hB; Particles.burst(PT.BLOOD, p[0], p[1], 5, { dir: F.face > 0 ? -10 : 190, spread: 40, speed: 460, size: 4, life: 0.4, drag: 1, grav: 1200, rgb: [28, 140, 164] }); },
  tdeWhipCrack(F, view) {
    const S = view.S, p = (S.sigil || S.hF).slice();
    Effects.spawn('tdeStar', { p, size: 22, spikes: 5, life: 0.1 });
    if (view.extra) view.extra.whip.kick(p[0], p[1], F.face * 700, -300, 200);
    Kairos.wave(p[0], p[1], { amp: 6, r: 110, life: 0.16 });
  },
  // junta a água: os globos fecham em volta das mãos
  tdeGather(F, view) { if (view.extra) view.extra.gather = 1; Effects.spawn('tdeRipple', { x: F.x, r1: 56, w: 4, life: 0.35 }); },
  tdeSwingArc(F, view) { const S = view.S; Effects.spawn('tdeArc', { follow: () => view.S.sh, r: 96, face: F.face, a0: -140, a1: 40, life: 0.18 }); void S; },
  tdeRiseArc(F, view) { Effects.spawn('tdeArc', { follow: () => view.S.sh, r: 84, face: F.face, a0: 50, a1: -110, life: 0.2 }); tdeFloorSpray(view.S.hF[0], 7, 360); },
  tdeFootArc(F, view) { const p = view.S.hip; Effects.spawn('tdeArc', { follow: () => view.S.hip, r: 90, face: F.face, a0: 50, a1: -60, life: 0.14, w: 12 }); void p; },
  tdeSweepFx(F) { tdeFloorSpray(F.x + F.face * 76, 8, 260); Effects.spawn('tdeRipple', { x: F.x + F.face * 70, r1: 70, w: 5, life: 0.35 }); },
  tdeSkimFx(F) { tdeFloorSpray(F.x, 5, 230); Effects.spawn('tdeRipple', { x: F.x, r1: 54, w: 4, life: 0.3 }); },
  tdeLanceFx(F, view) { const S = view.S; Kairos.gust(F.x, 400, 200); Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 10, alpha: 0.35 }); tdeDropsBurst(S.hF[0], S.hF[1], 6, F.face, 420, 40); },
  tdeJetFx(F, view) { const S = view.S; tdeDropsBurst(S.hF[0], S.hF[1], 7, -F.face, 280, 90); Effects.spawn('tdeStar', { p: S.hF.slice(), size: 28, spikes: 6, life: 0.12 }); },
  tdeFloorDip(F, view) { const x = view.S.hF[0]; Effects.spawn('tdeRipple', { x, r1: 90, w: 7, life: 0.4 }); tdeFloorSpray(x, 5, 220); },
  // as mãos varrem o chão atrás dela: dois arcos de água rente
  tdeSweepBack(F) {
    Effects.spawn('tdeRipple', { x: F.x - F.face * 90, r0: 30, r1: 150, w: 7, life: 0.4 });
    for (let i = 0; i < 3; i++) tdeFloorSpray(F.x - F.face * (60 + i * 60), 4, 280);
    Kairos.gust(F.x, -F.face * 300, 240);
  },
  tdeFloorSlam(F, view) {
    const x = view.S.hF[0];
    Effects.spawn('tdeCrown', { x, w: 110, h: 120, n: 9, life: 0.55 });
    Effects.spawn('tdeRipple', { x, r1: 190, w: 8 });
    tdeFloorSpray(x, 14, 460);
    Decals.crack(x, 50, 5, 2);
    Kairos.wave(x, -8, { amp: 14, r: 260, life: 0.3 });
    Camera.shake(8, 0.26);
  },
  tdeHardLand(F) {
    Effects.spawn('tdeCrown', { x: F.x, w: 130, h: 110, n: 9, life: 0.55 });
    tdeFloorSpray(F.x, 14, 480);
    Kairos.wave(F.x, -8, { amp: 12, r: 240, life: 0.3 });
    Camera.shake(8, 0.24);
  },
  tdeRainFx(F, view) { if (view.extra) { view.extra.orbit.kick(F.x, F.y - 100, 500); } tdeDropsBurst(F.x, F.y - 170, 10, F.face, 400, 40); },
  tdeRecallFlourish(F, view) { const S = view.S; tdeDropsBurst(S.hF[0], S.hF[1], 8, F.face, 360, 180); },
});
function G_tdeMatch() { return typeof G !== 'undefined' ? G.M : null; }
// arco de água: fita em leque com contorno
FXD.tdeArc = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face;
    const a0 = e.a0 * DEG, a1 = e.a1 * DEG, u = Ease.o(Math.min(1, k * 1.7)), pts = [];
    for (let i = 0; i <= 9; i++) {
      const v = (i / 9) * u, a = lerp(a0, a1, v);
      pts.push([x + Math.cos(a) * e.r * f, y + Math.sin(a) * e.r]);
    }
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    tdeRibbon(ctx, pts.reverse(), e.w || 15, 1.6);
  },
};

// ---------- projéteis ----------
PROJ.tdeJet.draw = (ctx, P, x, y, G) => {
  const a = Math.atan2(P.vy, P.vx), L = 74, tx = x - Math.cos(a) * L, ty = y - Math.sin(a) * L;
  tdeRibbon(ctx, [[x, y], [lerp(x, tx, 0.5), lerp(y, ty, 0.5) + Math.sin(G.frame * 0.9) * 2], [tx, ty]], 15, 2);
  tdeBlobs(ctx, [[x, y, 13 + Math.sin(G.frame * 0.7)], [x - Math.cos(a) * 13, y - Math.sin(a) * 13 + 3, 8], [x - Math.cos(a) * 26, y - Math.sin(a) * 26 - 3, 5]]);
  if (G.frame % 2 === 0) Particles.burst(PT.BLOOD, x, y, 1, { dir: P.vx > 0 ? 180 : 0, spread: 50, speed: 120, size: 3.4, life: 0.3, grav: 900, rgb: [28, 140, 164] });
};
PROJ.tdeSpray.draw = (ctx, P, x, y, G) => {
  const k = P.t / P.life, f = P.face;
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.26, L = 30 + k * 60;
    tdeRibbon(ctx, [[x - f * 30, y], [x - f * 30 + f * Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.6], [x - f * 30 + f * Math.cos(a) * L, y + Math.sin(a) * L + 4]], 6, 1, false);
  }
  void G;
};
PROJ.tdeRainDrop.draw = (ctx, P, x, y, G) => {
  // gota gorda com cauda; lá em cima, um aviso de sombra molhada no chão
  tdeRibbon(ctx, [[x, y - 40], [x, y - 20], [x, y]], 1.6, 10, false);
  tdeBlobs(ctx, [[x, y + 4, 11]]);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(x, 6); ctx.scale(1, 0.18); ctx.fillStyle = TDE_SHADE; circle(ctx, 0, 0, 32 - Math.min(16, -y * 0.03)); ctx.fill(); ctx.restore();
  void G;
};
// a crista: por cima da superfície (que é a própria simulação), o lábio que quebra e as gotas
PROJ.tdeCrest.draw = (ctx, P, x, y, G) => {
  const H = P.o.h * TDE_PX, d = P.o.dir;
  if (H < 10) return;
  const lip = H * 0.42 + 8, w = lip * 0.9;
  const pts = catmullPts([[x - d * w * 0.9, -H * 0.7], [x - d * w * 0.1, -H - lip * 0.2], [x + d * w * 0.65, -H - lip * 0.5], [x + d * w * 1.15, -H - lip * 0.05], [x + d * w * 0.8, -H + lip * 0.25], [x + d * w * 0.4, -H * 0.82]], 3);
  tdeInkFill(ctx, pts, TDE_BASE, 3.4);
  // espuma por cima do lábio
  const foam = pts.slice(2, 9);
  ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3.4 + P.o.h * 0.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, foam); ctx.stroke();
  const rr = rng(P.id + (G.frame >> 2)), blobs = [];
  for (let i = 0; i < 4 + P.o.h; i++) blobs.push([x + d * rr() * w * 1.5 - d * w * 0.2, -H - rr() * lip * 1.3 - 6, 2 + rr() * 3.2]);
  tdeBlobs(ctx, blobs, 1.5);
  if (G.frame % 2 === 0 && typeof Kairos !== 'undefined') Kairos.debris('drop', x + d * 18, -H, 1, { dir: d > 0 ? -50 : -130, spread: 50, speed: 340, size: 5, life: 1, colors: TDE_COLORS, z: 20, vz: 60 });
};
// coluna d'água: larga no pé, irregular nas bordas, e no alto abre em fonte. Nunca termina em cúpula: a água estoura e cai
function tdeColumn(ctx, x, top, W, t, seed, foamTop = true) {
  const n = 7, L = [], R = [], rr = rng(seed);
  for (let i = 0; i <= n; i++) {
    const u = i / n, y = lerp(4, top, u), w = W * lerp(1.15, 0.5, Math.pow(u, 0.7));
    L.push([x - w + Math.sin(t * 13 + i * 2.1 + seed) * 4, y]);
    R.push([x + w + Math.sin(t * 11 + i * 1.7 + seed) * 4, y]);
  }
  // o topo em pontas de alturas diferentes
  const crest = [];
  for (let i = 1; i < 6; i++) { const u = i / 6, wob = Math.sin(t * 17 + i * 2.3 + seed); crest.push([lerp(L[n][0], R[n][0], u), top - W * (i % 2 ? 0.75 + 0.3 * wob : 0.08)]); }
  tdeInkFill(ctx, L.concat(crest, R.slice().reverse()), TDE_BASE, 3.6);
  ctx.lineCap = 'round';
  ctx.strokeStyle = TDE_SHADE; ctx.lineWidth = Math.max(2, W * 0.28);
  poly(ctx, [[x + W * 0.55, 0], [x + W * 0.32 + Math.sin(t * 8) * 2, top * 0.6]]); ctx.stroke();
  ctx.strokeStyle = TDE_HI; ctx.lineWidth = Math.max(2, W * 0.2);
  poly(ctx, [[x - W * 0.5, 0], [x - W * 0.26 + Math.sin(t * 9) * 2, top * 0.5], [x - W * 0.2, top * 0.92]]); ctx.stroke();
  ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) { const v = (t * 1.5 + i / 5 + rr() * 0.1) % 1, y = lerp(0, top, v), px = x + (rr() - 0.5) * W * 0.8 * (1 - v * 0.5); poly(ctx, [[px, y], [px + 1, y + 18]]); ctx.stroke(); }
  if (!foamTop) return;
  // a fonte: jatos que saem do topo, abrem e caem, com gotas
  const jets = 6;
  for (let i = 0; i < jets; i++) {
    const u = i / (jets - 1) - 0.5, ph = (t * 1.8 + i * 0.37 + seed) % 1, reach = W * (1.3 + Math.abs(u) * 2.2), hh = W * (1.3 - Math.abs(u));
    const pts = catmullPts([[x + u * W, top + 4], [x + u * reach * 0.5, top - hh], [x + u * reach * 1.1, top - hh * 0.5], [x + u * reach * 1.5, top + hh * 0.9]], 3);
    tdeRibbon(ctx, pts, Math.max(3, W * 0.2), 1, i % 2 === 0);
    const q = pts[Math.floor(pts.length * ph * 0.99)];
    tdeBlobs(ctx, [[q[0], q[1] - 3, 2.4 + W * 0.05]], 1.4);
  }
}
PROJ.tdeGeyser.draw = (ctx, P, x, y, G) => {
  const k = P.o.k, t = P.t;
  if (t < 9) {
    // aviso: o chão borbulha e sobe uma corcova
    const u = t / 9, H = 14 + u * 22 * k;
    tdeInkFill(ctx, catmullPts([[x - 34 - k * 20, 4], [x - 14, -H * 0.6], [x, -H], [x + 14, -H * 0.6], [x + 34 + k * 20, 4]], 3), TDE_BASE, 3);
    const rr = rng(P.id + t);
    tdeBlobs(ctx, [[x + (rr() - 0.5) * 40, -H - 4 - rr() * 14, 3 + rr() * 3], [x + (rr() - 0.5) * 30, -H - rr() * 22, 2 + rr() * 2]], 1.6);
    return;
  }
  const up = t < 13 ? Ease.back((t - 9) / 4) : t > P.life - 12 ? clamp((P.life - t) / 12, 0, 1) : 1;
  tdeColumn(ctx, x, -(130 + k * 240) * up, 34 + k * 30, G.time, P.id * 3);
};
PROJ.tdeTromba.draw = (ctx, P, x, y, G) => {
  const F = G.M.fighters[P.owner], top = Math.min(-40, F.y + 10), k = P.o.k, end = clamp((P.life - P.t) / 8, 0, 1);
  // tromba em espiral sob os pés dela
  const W = (22 + k * 22) * end, t = G.time;
  tdeColumn(ctx, x, top, W, t, P.id, false);
  ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const v = ((t * 3 + i * 0.2) % 1), yy = lerp(0, top, v), w = W * lerp(1, 0.66, v);
    ctx.beginPath(); ctx.ellipse(x, yy, w, Math.max(1, w * 0.22), 0, 0.1, Math.PI - 0.1); ctx.stroke();
  }
};
// a cortina: uma folha larga d'água de parede, a crista rasgada e o pé que espuma
PROJ.tdeCurtain.draw = (ctx, P, x, y, G) => {
  const t = G.time, up = Math.min(1, P.t / 12), end = clamp((P.life - P.t) / 18, 0, 1), H = 240 * up * Ease.o(end), L = [], R = [];
  if (H < 8) return;
  const n = 7, W = 42;
  for (let i = 0; i <= n; i++) {
    const u = i / n, yy = lerp(4, -H, u), w = W * lerp(1.25, 0.86, u);
    L.push([x - w + Math.sin(t * 7 + i * 1.3) * 5, yy]); R.push([x + w + Math.sin(t * 6 + i * 1.6 + 1) * 5, yy]);
  }
  const crest = [];
  for (let i = 1; i < 7; i++) { const u = i / 7, wob = Math.sin(t * 9 + i * 2.1); crest.push([lerp(L[n][0], R[n][0], u), -H - (i % 2 ? 16 + wob * 10 : -2 + wob * 3)]); }
  tdeInkFill(ctx, L.concat(crest, R.slice().reverse()), TDE_BASE, 3.6);
  ctx.lineCap = 'round';
  // listras verticais que escorrem: é uma folha, não uma coluna
  for (let i = 0; i < 5; i++) {
    const ox = -W * 0.7 + i * W * 0.35;
    ctx.strokeStyle = i % 2 ? TDE_SHADE : TDE_HI; ctx.lineWidth = 5;
    poly(ctx, [[x + ox + Math.sin(t * 7 + i) * 3, -4], [x + ox + Math.sin(t * 6 + i * 2) * 4, -H * 0.5], [x + ox * 0.86, -H * 0.92]]); ctx.stroke();
  }
  ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2.6;
  for (let i = 0; i < 7; i++) { const yy = -((t * 170 + i * 37) % H), ox = -W * 0.8 + ((i * 29) % (W * 1.6)); poly(ctx, [[x + ox, yy], [x + ox, yy + 22]]); ctx.stroke(); }
  poly(ctx, crest.map(p => [p[0], p[1] + 3])); ctx.lineWidth = 4; ctx.stroke();
  // rachada: quando o golpe bate, a água abre
  if (P.hp < 2) { ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3; poly(ctx, [[x - 30, -H * 0.62], [x + 2, -H * 0.5], [x - 10, -H * 0.38], [x + 30, -H * 0.26]]); ctx.stroke(); }
};
PROJ.tdeUndertow.draw = () => {};
PROJ.tdeLandWave.draw = (ctx, P, x) => {
  const r = 50 + P.t * 15, x1 = x + P.face * r, k = 1 - P.t / P.life;
  tdeInkFill(ctx, catmullPts([[x, 4], [lerp(x, x1, 0.4), -10 * k], [lerp(x, x1, 0.8), -42 * k], [x1, 4]], 3), TDE_BASE, 3);
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // água que cai no chão: respingo proporcional ao volume
  tdeDrop(e) {
    const n = e.n;
    if (n >= 2) Effects.spawn('tdeCrown', { x: e.px, w: 30 + n * 3.4, h: 22 + n * 4, n: 5 + Math.round(n * 0.2), life: 0.45 });
    Effects.spawn('tdeRipple', { x: e.px, r1: 44 + n * 7, w: 4 + n * 0.3, life: 0.5 });
    tdeFloorSpray(e.px, Math.round(3 + n * 0.8), 180 + n * 16);
    Sound.sfx(n >= 8 ? 'tdeSplash' : 'tdeDrip', clamp(0.35 + n * 0.04, 0.3, 0.9));
  },
  // especial sem água: um arroto seco. As mãos só soltam um pingo, e a tag diz o que falta
  tdeDry(e, G) {
    const F = G.M.fighters[e.slot], S = G.views[e.slot].S;
    Effects.spawn('tdeTag', { p: [F.x, F.y - 240], text: 'SEM ÁGUA', color: '#ffb36a', size: 30 });
    if (S) {
      Particles.burst(PT.DUST, S.hF[0], S.hF[1], 4, { spread: 360, speed: 90, size: 6, life: 0.3, alpha: 0.5, drag: 3, rgb: TDE_DRY_RGB });
      tdeDrop(S.hF[0], S.hF[1], 0, 30, 3);
    }
    Sound.sfx('tdeDry', 0.9);
  },
  tdeVaga(e, G) {
    const V = e.v, F = G.M.fighters[e.slot];
    Effects.spawn('tdeTag', { p: [e.px, -200 - V * 2], text: `VAGA ${Math.round(V)}`, color: '#bdf2f8', size: 20 + Math.min(16, V * 0.3) });
    tdeFloorSpray(e.px, 8 + Math.round(V * 0.3), 300 + V * 6);
    Kairos.gust(e.px, e.dir * (300 + V * 8), 340);
    Kairos.wave(e.px, -30, { amp: 6 + V * 0.3, r: 200 + V * 4, life: 0.35 });
    if (V >= 30) Kairos.shot('push', { dir: e.dir });
    Camera.shake(3 + V * 0.1, 0.24);
    Sound.sfx(V >= 24 ? 'tdeWaveBig' : 'tdeWave', clamp(0.5 + V * 0.012, 0.5, 1));
    void F;
  },
  // quase seca: só um borrifo. A tag diz por quê
  tdeVagaEnd(e) {
    if (!e.spray) return;
    Effects.spawn('tdeTag', { p: [e.px, -170], text: 'CHÃO SECO', color: '#ffb36a', size: 20 });
    Sound.sfx('tdeSlap', 0.5);
  },
  tdeWaveWall(e) {
    const side = e.px > 0 ? 1 : -1, x = side * (TDE_HALF - 30), H = 60 + e.h * TDE_PX;
    Effects.spawn('tdeCrown', { x, w: 80, h: H, n: 7, life: 0.55 });
    Kairos.debris('drop', x, -H, 14, { dir: side > 0 ? -120 : -60, spread: 80, speed: 720, size: 8, life: 1.3, colors: TDE_COLORS, z: 40, vz: 120 });
    Kairos.wave(x, -60, { amp: 12, r: 280, life: 0.4 });
    Camera.shake(6, 0.28);
    Sound.sfx('tdeSplashBig', 0.8);
  },
  tdeGeyserNew(e) {
    Sound.sfx('tdeSip', e.weak ? 0.5 : 1);
    Effects.spawn('tdeRipple', { x: e.px, r0: 90, r1: 10, w: 6, life: 0.26 });
    tdeFloorSpray(e.px, 6, 200);
    if (e.weak) Effects.spawn('tdeTag', { p: [e.px, -160], text: 'POUCA ÁGUA', color: '#ffb36a', size: 18 });
  },
  tdeTrombaNew(e) { tdeFloorSpray(e.px, 8 + Math.round(e.k * 10), 420); Kairos.wave(e.px, -30, { amp: 8 + e.k * 8, r: 200, life: 0.26 }); Sound.sfx('tdeSpout', 1); },
  // ressaca: a corrente volta toda, com tag do volume
  tdeRecall(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('tdeRecallLines', { slot: e.slot, life: TDE_RECALL_LEN / 60 });
    Effects.spawn('tdeTag', { p: [F.x, F.y - 250], text: 'RESSACA', color: '#8fe8f2', size: 34 });
    Kairos.grade({ sat: 0.86, tint: [0.88, 1, 1.08], contrast: 1.08 }, 0.8, 0.6);
    Sound.sfx('tdeDrain', 1);
    if (typeof Music !== 'undefined') Music.duck(0.5, 0.6);
  },
  tdeRecallStrike(e, G) {
    const A = G.M.fighters[e.slot];
    Effects.spawn('tdeCrown', { x: e.px, w: 130, h: 160, n: 9, life: 0.6 });
    Kairos.shot('slam', { dir: A.face });
    Sound.sfx('tdeSplashBig', 1);
  },
  tdeRecallEnd(e, G) {
    const F = G.M.fighters[e.slot];
    if (typeof Music !== 'undefined') Music.duck(1, 0.5);
    if (e.cut) { Effects.spawn('tdeTag', { p: [F.x, F.y - 220], text: 'CORTOU O FLUXO', color: '#ffb36a', size: 22 }); return; }
    if (e.n > 1) { Effects.spawn('tdeTag', { p: [F.x, F.y - 220], text: `+${Math.round(e.n)}`, color: '#bdf2f8', size: 30 }); Sound.sfx('tdeGather', 0.8); }
  },
  tdeCurtainNew(e) { Effects.spawn('tdeCrown', { x: e.px, w: 70, h: 90, life: 0.45 }); tdeFloorSpray(e.px, 10, 420); Sound.sfx('tdeWall', 1); },
  tdeSuck(e) {
    if (e.n < 1) { Effects.spawn('tdeTag', { p: [e.px, -140], text: 'CHÃO SECO', color: '#ffb36a', size: 18 }); return; }
    Effects.spawn('tdeRipple', { x: e.px, r0: 200, r1: 20, w: 8, life: 0.3 });
    Effects.spawn('tdeTag', { p: [e.px, -230], text: `+${Math.round(e.n)}`, color: '#bdf2f8', size: 26 });
    Sound.sfx('tdeSip', 1);
  },
  // mergulho
  tdeDiveIn(e) {
    Effects.spawn('tdeCrown', { x: e.px, w: 90, h: 130, n: 8, life: 0.5 });
    Effects.spawn('tdeRipple', { x: e.px, r1: 150, w: 7 });
    tdeFloorSpray(e.px, 14, 460);
    Kairos.wave(e.px, -10, { amp: 12, r: 220, life: 0.3 });
    Sound.sfx('tdeDive', 1);
  },
  tdeDiveDry(e) {
    Effects.spawn('tdeTag', { p: [e.px, -150], text: 'CHÃO SECO', color: '#ffb36a', size: 22 });
    Particles.burst(PT.DUST, e.px, -4, 10, { dir: -90, spread: 170, speed: 260, size: 13, life: 0.45, alpha: 0.3, grow: 1.6, drag: 3, rgb: DUST_RGB });
    Sound.sfx('stomp', 0.7);
  },
  tdeDiveOut(e) {
    Effects.spawn('tdeCrown', { x: e.px, w: 100, h: 180, n: 9, life: 0.55 });
    Effects.spawn('tdeRipple', { x: e.px, r1: 150, w: 7 });
    tdeFloorSpray(e.px, 18, 620);
    Sound.sfx('tdeGeyser', 0.9);
  },
  tdeFlooded(e) {
    Effects.spawn('tdeTag', { p: [e.px, -240], text: 'PALCO ALAGADO', color: '#bdf2f8', size: 38, life: 1.4 });
    Sound.sfx('tdeTsunami', 0.5);
  },
});
// linhas de corrente correndo até ela: mostram o fluxo mesmo com pouca água
FXD.tdeRecallLines = {
  layer: 'back', life: 2.4,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F || !(F.tdeRecallT > 0)) { e.life = Math.min(e.life, age); return; }
    const t = env.time;
    ctx.lineCap = 'round';
    for (let i = 0; i < TDE_CELLS; i += 2) {
      const d = F.tdeFloor[i];
      if (d < 0.08) continue;
      const x = tdeCellX(i), dir = sgn(F.x - x) || 1, ph = ((t * 3 + i * 0.37) % 1), xx = x + dir * ph * TDE_CW * 2, y = -d * TDE_PX * 0.5;
      ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2.4;
      poly(ctx, [[xx - dir * 16, y], [xx + dir * 6, y]]); ctx.stroke();
      poly(ctx, [[xx + dir * 6, y], [xx, y - 5]]); ctx.stroke();
      poly(ctx, [[xx + dir * 6, y], [xx, y + 5]]); ctx.stroke();
    }
  },
};
