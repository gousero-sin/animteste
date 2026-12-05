// As duas cinemáticas de Destiny.
// Rito de Sangue (supremo X): o céu vira carmesim, ankhs vermelhas cravam no oponente, o coração dele sai do peito, vai para a
// balança, pesa mais que a pena e é esmagado.
// Fúria dos Deuses (supremo XF): o céu vira noite dourada, colunas de hieróglifos sobem, seis deuses enormes se erguem do horizonte,
// cada um com o próprio golpe e a própria tomada, e o disco solar se solta do céu e cai. O ouro vira sangue no instante da queda.
'use strict';

const DTN_GOD_FIT = 0.98, DTN_RA_FIT = 0.82;   // altura dos deuses em fração do que a câmera mostra acima do chão
const DTN_GOD_U = { anubis: 0.07, horus: 0.93, sekhmet: 0.23, thoth: 0.77, isis: 0.38, ra: 0.56 };   // lugar de cada um na largura da tela
const DTN_GOD_RISE = 0.5;        // segundos para se erguer
const DTN_SKY_TOP = -1500;
const DTN_SUN_START_Y = -900, DTN_SUN_R = 240;
const DTN_FALL_F = 76;           // quadros da queda do disco até o impacto (do evento dtnFurySun ao golpe final)

// o enquadramento atual, em coordenadas do mundo: os deuses e o céu se ajustam à câmera, senão a cabeça deles sai da tela
const DTN_COLUMN_U = [0.15, 0.85, 0.33, 0.67];   // posição das colunas na largura da tela
const DTN_BARS = 0.1;            // fração da altura escondida pelas faixas de cinema
function dtnView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return { top: Math.min(-300, (H * DTN_BARS - T.f) / T.d), x: u => (u * W - T.e) / T.a, x0: -T.e / T.a - 300, x1: (W - T.e) / T.a + 300 };
}

// ---------- o céu ----------
// fundo opaco, atrás dos lutadores: cobre o cenário do chão para cima, com horizonte, sol, sinais e colunas
FXD.dtnFurySky = {
  layer: 'back', life: 1e6,
  step(e) { if (e.endAt === undefined && !(G.M.cine && G.M.cine.id === 'dtnFury')) e.endAt = Effects.time; if (e.endAt !== undefined && Effects.time - e.endAt > 0.5) e.life = 0; },
  draw(ctx, e, age, env) {
    const V = dtnView(ctx), top = V.top, inn = Ease.o(clamp(age / 0.5, 0, 1)), out = e.endAt === undefined ? 1 : clamp(1 - (Effects.time - e.endAt) / 0.5, 0, 1), red = e.red || 0;
    const x0 = V.x0, x1 = V.x1, w = x1 - x0;
    ctx.globalAlpha = inn * out;
    const g = ctx.createLinearGradient(0, top, 0, 0);
    g.addColorStop(0, mixHex('#0a0c26', '#120205', red)); g.addColorStop(0.5, mixHex('#47265a', '#4a0810', red)); g.addColorStop(0.84, mixHex('#d98a2a', '#a81420', red)); g.addColorStop(1, mixHex('#ffd46e', '#ff5a3a', red));
    ctx.fillStyle = g; ctx.fillRect(x0, DTN_SKY_TOP * 2, w, -DTN_SKY_TOP * 2);
    // estrelas
    const rr = rng(77);
    for (let i = 0; i < 46; i++) {
      const x = x0 + rr() * w, y = top * (0.42 + rr() * 0.6), tw = 0.5 + 0.5 * Math.sin(env.time * 2 + i);
      ctx.fillStyle = `rgba(255,235,170,${0.25 + tw * 0.55})`;
      ctx.beginPath(); ctx.arc(x, y, 1.4 + rr() * 2, 0, TAU); ctx.fill();
    }
    // pirâmides e dunas do horizonte
    ctx.fillStyle = mixHex('#2a1608', '#120304', red);
    for (const [u, ph] of [[0.12, 0.34], [0.3, 0.22], [0.7, 0.4], [0.9, 0.24]]) { const px = V.x(u), q = -top * ph; ctx.beginPath(); ctx.moveTo(px - q, -10); ctx.lineTo(px, -q - 10); ctx.lineTo(px + q, -10); ctx.closePath(); ctx.fill(); }
    for (let q = 0; q < 2; q++) {
      ctx.fillStyle = q ? mixHex('#1c0e06', '#0c0204', red) : mixHex('#4a2a10', '#220508', red);
      ctx.beginPath(); ctx.moveTo(x0, 0);
      for (let i = 0; i <= 12; i++) ctx.lineTo(x0 + w * i / 12, -(q ? 16 : 40) - Math.sin(i * 1.3 + q * 2) * (q ? 10 : 18) - Math.sin(i * 3.1) * 6);
      ctx.lineTo(x1, 0); ctx.closePath(); ctx.fill();
    }
    // os raios que nascem do horizonte (a noite dourada tem luz por trás)
    ctx.globalAlpha = inn * out;
    dtnRaysAt(ctx, V.x(0.5), 20, -top * 1.4, env.time * 0.05, red > 0.5, 0.17);
    dtnGlow(ctx, V.x(0.5), 0, -top * 0.8, red > 0.5, 0.28, 'deep');
    // os sinais que correm pelo céu: cada um se escreve, acende e apaga, em sequência
    const pal = dtnPal(red);
    for (let i = 0; i < 16; i++) {
      const ph = (env.time * 0.45 + i * 0.137) % 1, u = clamp(ph * 3, 0, 1), lit = Math.sin(clamp(ph * 1.6, 0, 1) * Math.PI);
      ctx.globalAlpha = inn * out * (0.35 + lit * 0.45);
      dtnGlyphLit(ctx, i, x0 + ((i * 183 + env.time * 40) % w), top * (0.8 + (i % 3) * 0.08), 16, pal, u, lit);
    }
    ctx.globalAlpha = 1;
  },
};
Supreme.extra.dtnFuryOpen = (e, G, A, D, av) => {
  Supreme.dtnSky = Effects.spawn('dtnFurySky', {});
  if (av.extra) av.extra.flare = 1;
  ScreenFX.darkTarget = 0; ScreenFX.barsTarget = 1;
  Kairos.grade('gold', 5.4, 0.9);
  Kairos.bloom(0.6, 1.6);
  Kairos.wave(A.x, A.y - 120, { amp: 30, r: 900, life: 1 });
  Kairos.shot({ dur: 1.6, zoom: [[0, 0.12], [0.5, 0.02], [1.6, 0]], dutch: [[0, -2.4], [0.5, 0.4], [1.6, 0]], panY: [[0, 40], [1.6, 0]] });
  // colunas de hieróglifos sobem em volta da arena
  DTN_COLUMN_U.forEach((u, i) => Effects.spawn('dtnFuryColumn', { u, delay: i * 0.08, hk: i % 2 ? 0.62 : 0.5 }));
  Sound.sfx('dtnChoir', 1); Sound.sfx('dtnGong', 1);
  Camera.shake(10, 0.6);
};
FXD.dtnFuryColumn = {
  layer: 'back', life: 8,
  step(e) { if (e.gone === undefined && !(G.M.cine && G.M.cine.id === 'dtnFury')) e.gone = Effects.time; if (e.gone !== undefined && Effects.time - e.gone > 0.4) e.life = 0; },
  draw(ctx, e, age, env) {
    const V = dtnView(ctx), up = Ease.o(clamp((age - e.delay) / 0.6, 0, 1)), fade = e.gone === undefined ? 1 : clamp(1 - (Effects.time - e.gone) / 0.4, 0, 1), red = Supreme.dtnSky && Supreme.dtnSky.red || 0, pal = dtnPal(red), H = -V.top * e.hk * up, x = V.x(e.u), W = 26, Wt = 20;
    if (H < 8) return;
    ctx.globalAlpha = fade;
    dtnPool(ctx, x, 90, red > 0.5, 0.6);
    ctx.save();
    ctx.translate(x, 0); ctx.scale(W, 1);
    ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-Wt / W, -H); ctx.lineTo(Wt / W, -H); ctx.lineTo(1, 0); ctx.closePath();
    ctx.fillStyle = dtnColumnGrad(ctx, pal); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(x - Wt - 4, -H, Wt * 2 + 8, 14); ctx.fillRect(x - W, -14, W * 2, 14);
    ctx.save();
    ctx.beginPath(); ctx.rect(x - W, -H, W * 2, H); ctx.clip();
    // os sinais acendem de baixo para cima conforme a coluna sobe, e uma onda de luz sobe por eles de tempos em tempos
    for (let i = 0; i < 9; i++) {
      const yy = -30 - i * 38, on = clamp((H + yy) / 40, 0, 1), wave = Math.max(0, Math.sin(env.time * 3 - i * 0.6 + e.u * 6)) ** 4;
      dtnGlyphLit(ctx, i + Math.round(e.u * 10), x, yy, 11, pal, on, on * (0.35 + wave * 0.65));
    }
    ctx.restore();
    const ay = -H - 24 + Math.sin(env.time * 2 + e.u * 9) * 4;
    drawDtnAnkhLit(ctx, x, ay, 20, 0, pal, 0.8, Math.sin(env.time * 1.5 + e.u * 5) * 0.8);
  },
};

// ---------- o panteão ----------
// cada deus é uma silhueta enorme e opaca, com contorno de ouro, olhos acesos e um gesto: o corpo sai do horizonte e o braço golpeia.
// As formas são desenhadas em unidades de 1 = altura do deus, com o chão em y = 0 e o alto em y = -1
const dtnP = (x, y) => [x, y];
function dtnGodBody(c) {
  // tronco largo que afina na cintura, colar e ombros
  c.beginPath();
  c.moveTo(-0.13, 0); c.lineTo(-0.1, -0.2); c.quadraticCurveTo(-0.11, -0.36, -0.2, -0.5); c.quadraticCurveTo(-0.17, -0.6, -0.07, -0.62); c.lineTo(0.07, -0.62); c.quadraticCurveTo(0.17, -0.6, 0.2, -0.5); c.quadraticCurveTo(0.11, -0.36, 0.1, -0.2); c.lineTo(0.13, 0); c.closePath();
}
const DTN_GOD_HEADS = {
  // chacal: focinho longo e orelhas altas
  anubis(c) { c.moveTo(-0.06, -0.62); c.lineTo(-0.075, -0.7); c.lineTo(-0.07, -0.76); c.lineTo(-0.085, -0.93); c.lineTo(-0.035, -0.8); c.lineTo(-0.005, -0.8); c.lineTo(0.015, -0.93); c.lineTo(0.03, -0.77); c.lineTo(0.17, -0.71); c.lineTo(0.17, -0.68); c.lineTo(0.05, -0.665); c.lineTo(0.055, -0.62); c.closePath(); },
  // falcão: cabeça redonda, bico curto curvo
  horus(c) { c.moveTo(-0.06, -0.62); c.quadraticCurveTo(-0.11, -0.74, -0.04, -0.81); c.quadraticCurveTo(0.05, -0.85, 0.09, -0.77); c.lineTo(0.15, -0.74); c.quadraticCurveTo(0.14, -0.7, 0.09, -0.7); c.lineTo(0.06, -0.62); c.closePath(); },
  // leoa: juba larga e focinho curto
  sekhmet(c) { c.moveTo(-0.1, -0.56); c.quadraticCurveTo(-0.16, -0.7, -0.1, -0.8); c.quadraticCurveTo(-0.07, -0.87, 0, -0.86); c.quadraticCurveTo(0.08, -0.86, 0.09, -0.78); c.lineTo(0.14, -0.74); c.lineTo(0.13, -0.7); c.lineTo(0.08, -0.69); c.quadraticCurveTo(0.1, -0.6, 0.08, -0.56); c.closePath(); },
  // íbis: pescoço fino e bico longo que desce
  thoth(c) { c.moveTo(-0.04, -0.62); c.quadraticCurveTo(-0.08, -0.78, -0.01, -0.84); c.quadraticCurveTo(0.05, -0.86, 0.07, -0.8); c.quadraticCurveTo(0.2, -0.76, 0.27, -0.62); c.quadraticCurveTo(0.17, -0.71, 0.05, -0.74); c.lineTo(0.04, -0.62); c.closePath(); },
  // deusa: toucado com o trono no alto
  isis(c) { c.moveTo(-0.075, -0.56); c.quadraticCurveTo(-0.1, -0.72, -0.05, -0.8); c.lineTo(-0.05, -0.88); c.lineTo(-0.02, -0.88); c.lineTo(-0.02, -0.93); c.lineTo(0.03, -0.93); c.lineTo(0.03, -0.84); c.lineTo(0.06, -0.8); c.quadraticCurveTo(0.09, -0.72, 0.07, -0.66); c.lineTo(0.05, -0.62); c.lineTo(0.07, -0.56); c.closePath(); },
  // Rá: falcão com o disco solar na cabeça
  ra(c) { c.moveTo(-0.06, -0.62); c.quadraticCurveTo(-0.11, -0.74, -0.04, -0.81); c.quadraticCurveTo(0.05, -0.85, 0.09, -0.77); c.lineTo(0.15, -0.74); c.quadraticCurveTo(0.14, -0.7, 0.09, -0.7); c.lineTo(0.06, -0.62); c.closePath(); },
};
// olho (posição em unidades do deus) e o que cada um leva na mão
const DTN_GOD_EYES = { anubis: [0.03, -0.73], horus: [0.04, -0.77], sekhmet: [0.05, -0.76], thoth: [0.03, -0.79], isis: [0.03, -0.73], ra: [0.04, -0.77] };
function dtnGodArm(c, H, sh, ang, L, W, fill, line, hi, item, k, pal) {
  c.save();
  c.translate(sh[0] * H, sh[1] * H); c.rotate(ang);
  c.fillStyle = fill; c.strokeStyle = line; c.lineWidth = 4; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, -W * H); c.quadraticCurveTo(L * H * 0.5, -W * H * 0.9, L * H, -W * H * 0.5); c.lineTo(L * H, W * H * 0.5); c.quadraticCurveTo(L * H * 0.5, W * H * 0.9, 0, W * H); c.closePath(); c.fill(); c.stroke();
  // a braçadeira
  c.fillStyle = hi; c.fillRect(L * H * 0.62, -W * H * 0.8, L * H * 0.08, W * H * 1.6);
  c.translate(L * H, 0);
  if (item) item(c, H, pal, k);
  c.restore();
}
const DTN_GOD_ITEMS = {
  // o cetro do chacal: haste longa com a cabeça em gancho
  anubis(c, H, pal) { c.lineCap = 'round'; for (const [w, col] of [[H * 0.026, pal.ankhInk], [H * 0.014, pal.metal]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-H * 0.05, 0); c.lineTo(H * 0.42, 0); c.lineTo(H * 0.47, -H * 0.05); c.stroke(); } },
  // a asa aberta
  horus(c, H, pal, k) { drawDtnWing(c, 0, 0, H * 0.44, 1, -0.4, 0.5 + k * 0.5, pal); },
  // a garra
  sekhmet(c, H, pal) { c.fillStyle = pal.metalHi; c.strokeStyle = pal.ankhInk; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.save(); c.rotate((i - 1.5) * 0.3); c.beginPath(); c.moveTo(0, -H * 0.012); c.quadraticCurveTo(H * 0.1, -H * 0.02, H * 0.14, H * 0.02); c.quadraticCurveTo(H * 0.08, H * 0.01, 0, H * 0.012); c.closePath(); c.fill(); c.stroke(); c.restore(); } },
  // o estilete do escriba, com um sinal aceso na ponta
  thoth(c, H, pal) { c.strokeStyle = pal.ankhInk; c.lineWidth = H * 0.016; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(H * 0.2, 0); c.stroke(); c.strokeStyle = pal.metalHi; c.lineWidth = H * 0.008; c.beginPath(); c.moveTo(0, 0); c.lineTo(H * 0.2, 0); c.stroke(); dtnGlyph(c, 4, H * 0.27, 0, H * 0.04, pal.ankhHi); },
  isis(c, H, pal, k) { drawDtnWing(c, 0, 0, H * 0.5, 1, -0.2, 0.6 + k * 0.4, pal); },
  // Rá ergue uma ankh do tamanho de um homem
  ra(c, H, pal) { drawDtnAnkhPal(c, H * 0.1, 0, H * 0.13, Math.PI / 2, pal); },
};
// k = 0 de braço armado; 1 no golpe. A pose do braço de cada deus vai de `from` a `to`
const DTN_GOD_POSE = {
  anubis: { from: -2, to: 0.3, L: 0.26 }, horus: { from: -1.7, to: -0.1, L: 0.24 }, sekhmet: { from: -2.2, to: 0.6, L: 0.26 },
  thoth: { from: -1.2, to: -0.3, L: 0.25 }, isis: { from: -2.4, to: -0.5, L: 0.24 }, ra: { from: -1.6, to: -1.2, L: 0.27 },
};
function drawDtnGod(ctx, kind, x, H, f, up, strike, a, pal, red, t) {
  const fillTop = mixHex('#181022', '#16040a', red), fillBot = mixHex('#05030a', '#050102', red), rim = pal.ankh, hi = pal.ankhHi, P = DTN_GOD_POSE[kind], y = (1 - up) * H * 0.82;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y); ctx.scale(f, 1);
  // o halo atrás
  if (kind === 'ra') { drawDtnSunDisc(ctx, 0, -H * 1.0, H * 0.16, t, pal); }
  ctx.save();
  ctx.scale(H, H);
  ctx.lineJoin = 'round';
  const g = ctx.createLinearGradient(0, -1, 0, 0);
  g.addColorStop(0, fillTop); g.addColorStop(1, fillBot);
  ctx.fillStyle = g; ctx.strokeStyle = rim; ctx.lineWidth = 4.5 / H;
  dtnGodBody(ctx); DTN_GOD_HEADS[kind](ctx); ctx.fill(); ctx.stroke();
  // a luz de contorno: o halo do ouro em volta da silhueta, largo e fraco, e um fio quase branco por cima
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${dtnLitOf(red > 0.5).halo},0.22)`; ctx.lineWidth = 16 / H; ctx.stroke();
  ctx.strokeStyle = `rgba(${dtnLitOf(red > 0.5).core},0.55)`; ctx.lineWidth = 1.6 / H; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  // o colar largo e a saia listrada: é o que faz o corpo não ser só uma mancha
  ctx.lineWidth = 7 / H; ctx.strokeStyle = rim; ctx.beginPath(); ctx.arc(0, -0.61, 0.09, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.lineWidth = 3 / H; ctx.strokeStyle = hi; ctx.beginPath(); ctx.arc(0, -0.61, 0.065, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.strokeStyle = rim; ctx.lineWidth = 3 / H;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-0.11 + i * 0.002, -0.19 + i * 0.05); ctx.lineTo(0.11 - i * 0.002, -0.19 + i * 0.05); ctx.stroke(); }
  // o olho aceso
  const E = DTN_GOD_EYES[kind];
  ctx.fillStyle = pal.ankhHi; ctx.beginPath(); ctx.ellipse(E[0], E[1], 0.022, 0.011, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // os braços: o de trás parado, o da frente golpeia
  dtnGodArm(ctx, H, dtnP(-0.15, -0.54), lerp(-2.6, -2.4, strike), 0.22, 0.03, fillBot, rim, hi, null, strike, pal);
  dtnGodArm(ctx, H, dtnP(0.15, -0.54), lerp(P.from, P.to, Ease.i2(strike)), P.L, 0.032, fillTop, rim, hi, DTN_GOD_ITEMS[kind], strike, pal);
  // o brilho nos olhos (sprites em cache) e o risco de lente quando o deus golpeia
  const ex = E[0] * H, ey = E[1] * H, R = H * 0.05;
  dtnGlow(ctx, ex, ey, R * 1.3, red > 0.5, 0.9, 'halo');
  dtnGlow(ctx, ex, ey, R * 0.45, red > 0.5, 1, 'core');
  if (strike > 0.3) dtnGlint(ctx, ex, ey, R * 2.6 * strike, red > 0.5, strike, 0);
  ctx.restore();
}
FXD.dtnGodFx = {
  layer: 'back', life: 1e6,
  step(e) { if (e.gone === undefined && !(G.M.cine && G.M.cine.id === 'dtnFury')) e.gone = Effects.time; if (e.gone !== undefined && Effects.time - e.gone > 0.4) e.life = 0; },
  draw(ctx, e, age, env) {
    const up = Ease.o(clamp(age / DTN_GOD_RISE, 0, 1)), red = (Supreme.dtnSky && Supreme.dtnSky.red) || 0, pal = dtnPal(red), fade = e.gone === undefined ? 1 : clamp(1 - (Effects.time - e.gone) / 0.4, 0, 1);
    // o golpe é o instante em que o evento chega; depois ele volta à guarda, um pouco menor, para dar lugar ao próximo
    e.s = approach(e.s || 0, e.hit ? 1 : Math.min(0.2, age * 0.3), e.hit ? 0.22 : 0.02);
    if (e.hit) { e.hitAge = (e.hitAge || 0) + 1 / 60; if (e.hitAge > 0.4) { e.hit = false; e.settled = true; } }
    const V = dtnView(ctx), big = e.side === 0, H = -V.top * (big ? DTN_RA_FIT : DTN_GOD_FIT) * (e.settled && !big ? 0.92 : 1);
    drawDtnGod(ctx, e.kind, V.x(e.u), H, e.f, up, e.s, fade, pal, red, env.time);
  },
};
// cada chegada é uma tomada própria: empurra a câmera para o lado de onde o deus vem
Supreme.extra.dtnGod = (e, G, A) => {
  const { kind, side } = e.o, u = DTN_GOD_U[kind], x = (A.x + G.M.fighters[1 - A.slot].x) / 2 + (u - 0.5) * 1400;
  Supreme.dtnGods = Supreme.dtnGods || {};
  Supreme.dtnGods[kind] = Effects.spawn('dtnGodFx', { kind, side, u, f: u < 0.5 ? 1 : -1 });
  dtnGodArrive(kind, side, x);
};
function dtnGodArrive(kind, side, x) {
  const k = kind === 'ra' ? 1.6 : 1;
  Sound.sfx('dtnHorn', k > 1 ? 1 : 0.8);
  Camera.shake(10 * k, 0.5);
  Kairos.wave(x, -300, { amp: 16 * k, r: 620, life: 0.6 });
  Kairos.shot({ dur: 0.9, zoom: [[0, 0], [0.3, -0.03 * k], [0.9, 0]], dutch: [[0, 0], [0.3, -side * 1.8], [0.9, 0]], panX: [[0, 0], [0.3, side * 34], [0.9, 0]], panY: [[0, 0], [0.3, -18], [0.9, 0]] });
  Kairos.debris('rock', x, -8, 12, { speed: 620, size: 16, color: 0x6b4a22, life: 1.5, vz: 300 });
  Particles.burst(PT.DUST, x, -6, 16, { dir: -90, spread: 170, speed: 340, size: 40, life: 0.9, alpha: 0.5, grow: 1.6, drag: 2.6, rgb: [160, 110, 60], w: 300, h: 20 });
  if (kind === 'ra') { Kairos.bloom(0.9, 1.2); Kairos.light(x, -860, [255, 220, 120], 900, 1.4, 0.9); }
}
// o golpe de cada deus: forma própria sobre o oponente
Supreme.extra.dtnGodHit = (e, G, A, D, av, dv) => {
  const kind = e.o.kind, g = Supreme.dtnGods && Supreme.dtnGods[kind], x = D.x, y = D.y - 110, pal = dtnPal(0);
  if (g) { g.hit = true; g.hitAge = 0; }
  Kairos.impactFrame(2, { ink: DTN_INK_GOLD, paper: DTN_PAPER_GOLD });
  Kairos.shot('slam', { dir: A.face });
  Kairos.blur(x, y, 0.5, 0.2);
  if (dv.impulse) dv.impulse({ px: x, py: y, dir: A.face }, 40);
  switch (kind) {
    case 'anubis': Effects.spawn('dtnSlashBig', { x, y, a: -0.6, L: 780, W: 44 }); break;
    case 'horus': Effects.spawn('dtnPlumes', { x, y, n: 18, speed: 640, size: 18 }); Effects.spawn('dtnSlashBig', { x, y, a: 0.5, L: 700, W: 34 }); Kairos.gust(x, 1400, 800); break;
    case 'sekhmet': Effects.spawn('dtnClaw', { x, y: y + 40, f: -A.face, red: false, life: 0.36 }); break;
    case 'thoth': for (let i = 0; i < 8; i++) Effects.spawn('dtnGlyphHit', { x, y, a: i / 8 * TAU, i }); break;
    case 'isis': Effects.spawn('dtnPlumes', { x, y, n: 14, speed: 520, size: 16 }); Effects.spawn('dtnRing', { x, y, r0: 20, r1: 360, w: 12, life: 0.4 }); break;
    case 'ra': Effects.spawn('dtnRays', { x, y, r: 620, life: 0.5 }); Kairos.chroma(0.9, 0.4); Kairos.debris('ankh', x, y, 12, { spread: 360, speed: 860, size: 16, color: DTN_GOLD_HEX, life: 1.4 }); break;
    default: break;
  }
  void pal;
};
FXD.dtnSlashBig = {
  life: 0.24, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.06)), L = e.L * grow, W = e.W * (1 - k), pal = dtnPal(0);
    ctx.translate(e.x, e.y); ctx.rotate(e.a);
    ctx.globalAlpha = Math.min(1, (1 - k) * 3);
    const blade = (q, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.quadraticCurveTo(0, -W * q, L / 2, 0); ctx.quadraticCurveTo(0, W * q * 0.5, -L / 2, 0); ctx.closePath(); ctx.fill(); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.scale(1, 2.6); blade(1, `rgba(${DTN_LIT.gold.halo},0.3)`); ctx.restore();
    blade(1.3, pal.ankhInk); blade(1, pal.ankh);
    ctx.globalCompositeOperation = 'lighter'; blade(0.5, DTN_LIT.gold.hot);
    ctx.globalCompositeOperation = 'source-over';
    dtnGlint(ctx, L * (k - 0.5), 0, W * 3, false, 1 - k, 0);
  },
};
// os sinais de Thoth explodem em luz: cada um se escreve enquanto voa para fora, aceso
FXD.dtnGlyphHit = {
  life: 0.55, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, R = 40 + Ease.o(k) * 180, pal = dtnPal(0), x = e.x + Math.cos(e.a) * R, y = e.y + Math.sin(e.a) * R;
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.6);
    dtnGlyphLit(ctx, e.i, x, y, 22 * (1 - k * 0.4), pal, clamp(k * 4, 0, 1), 1 - k * 0.5);
  },
};
// a chuva: ankhs 3D de verdade, que vêm do alto para cima da câmera e quicam no chão
Supreme.extra.dtnFuryRain = (e, G, A, D) => {
  const red = !!e.o.red, n = e.o.n || 10;
  for (let i = 0; i < 4; i++) {
    const x = D.x + (i - 1.5) * 300 + (Math.random() - 0.5) * 120;
    Kairos.debris('ankh', x, -840, Math.ceil(n / 4), { dir: 90, spread: 36, speed: 760, size: 19, colors: red ? [DTN_BLOOD_HEX, 0xff5a4a, DTN_BLOOD2_HEX] : [DTN_GOLD_HEX, DTN_GOLD2_HEX, 0xd99a1c], life: 1.8, z: 260, vz: 80,
      onLand(px) { Particles.burst(PT.DUST, px, -3, 3, { dir: -90, spread: 120, speed: 150, size: 12, life: 0.4, alpha: 0.4, grow: 1.4, drag: 3, rgb: [190, 140, 80] }); } });
  }
};
// ---------- o disco solar ----------
FXD.dtnSunFalling = {
  layer: 'back', life: DTN_FALL_F / 60 + 0.2,
  draw(ctx, e, age, env) {
    const u = clamp(age / (DTN_FALL_F / 60), 0, 1), y = lerp(DTN_SUN_START_Y, -160, Ease.i2(u)), R = DTN_SUN_R * (1 + u * 0.8), red = (Supreme.dtnSky && Supreme.dtnSky.red) || 0, pal = dtnPal(red), x = e.x;
    // a luz que ele joga no chão cresce enquanto ele desce, e o ar treme de calor embaixo dele
    dtnPool(ctx, x, R * (1.2 + u * 1.6), red > 0.5, 0.4 + u * 0.6);
    dtnHeat(ctx, x, -10, R * 1.6, Math.max(60, -y - R), env.time, 0.6 + u * 0.4, red > 0.5);
    drawDtnSunDisc(ctx, x, y, R, env.time * 3, pal);
    // o anel de sinais em volta, girando cada vez mais depressa, acesos
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + env.time * (0.6 + u * 3), q = R * 1.62;
      dtnGlyphLit(ctx, i, Math.cos(a) * q, Math.sin(a) * q, R * 0.08, pal, 1, 0.6 + u * 0.4);
    }
    ctx.restore();
    // o ar queimando embaixo
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, y, 0, 0);
    g.addColorStop(0, `rgba(${pal.rgb},${0.3 + u * 0.4})`); g.addColorStop(1, `rgba(${pal.rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - R, y, R * 2, -y);
  },
};
Supreme.extra.dtnFurySun = (e, G, A, D) => {
  Effects.spawn('dtnSunFalling', { x: D.x });
  Kairos.ramp(0.7, 1.1);
  Kairos.shot({ dur: 1.3, zoom: [[0, 0], [1.05, -0.08], [1.3, 0.04]], dutch: [[0, 0], [1.05, 2.6], [1.3, 0]], panY: [[0, 0], [1.05, -46], [1.3, 0]] });
  Sound.sfx('dtnSunFall', 1);
};
// no meio da queda, o ouro vira sangue: o céu, os deuses e a chuva mudam de cor
Supreme.extra.dtnFuryBlood = (e, G, A, D, av) => {
  if (Supreme.dtnSky) Supreme.dtnSkyTo = 1;
  Supreme.dtnFade = Effects.spawn('dtnSkyFade', {});
  Kairos.grade('blood', 2.2, 1);
  Kairos.chroma(0.7, 0.6);
  if (av.extra) { av.extra.flare = 1; av.extra.crack = 1; }
  Sound.sfx('dtnHeartS', 1);
  ScreenFX.doFlash(0.3, '255,70,60');
};
FXD.dtnSkyFade = {
  layer: 'back', life: 0.5,
  step(e, age) { if (Supreme.dtnSky) Supreme.dtnSky.red = clamp(age / 0.4, 0, 1); },
  draw() {},
};
Supreme.extra.dtnFuryImpact = (e, G, A, D, av) => {
  const x = D.x;
  Kairos.wave(x, -60, { amp: 45, r: 1100, life: 1 });
  Kairos.wave(x, -60, { amp: 26, r: 700, life: 0.7 });
  Kairos.blur(x, -60, 1, 0.7); Kairos.chroma(1, 0.8); Kairos.bloom(1, 1);
  Kairos.grade('blood', 2, 1);
  Kairos.light(x, -80, [255, 90, 60], 1000, 1, 1);
  Kairos.ramp(0.3, 0.9);
  Kairos.shot('ko', { dir: A.face });
  Kairos.debris('ankh', x, -60, 30, { spread: 200, speed: 1300, size: 18, colors: [DTN_BLOOD_HEX, DTN_GOLD_HEX], life: 2.2, vz: 700 });
  Kairos.debris('tile', x, -10, 14, { spread: 170, speed: 1000, size: 18, colors: [0xb08a50, 0x8a6a3a], life: 1.6, vz: 400 });
  Kairos.debris('drop', x, -40, 16, { spread: 240, speed: 980, size: 9, color: DTN_BLOOD_HEX, life: 1.2 });
  Kairos.gust(x, 2000, 1400);
  Effects.spawn('dtnSunDome', { x });
  Effects.spawn('dtnRing', { x, y: -3, r0: 80, r1: 1200, w: 24, squash: 0.2, red: true, life: 0.7 });
  Effects.spawn('dtnRing', { x, y: -160, r0: 60, r1: 800, w: 18, red: true, life: 0.55 });
  Effects.spawn('dtnStar', { x, y: -100, r: 340, red: true, n: 18, life: 0.34 });
  Effects.spawn('dtnDrops', { x, y: -120, n: 40, speed: 1100, spread: 300, size: 9, life: 1 });
  Particles.burst(PT.DUST, x, -6, 34, { dir: -90, spread: 180, speed: 900, size: 54, life: 1.5, alpha: 0.6, grow: 1.7, drag: 2.2, rgb: [120, 50, 34], w: 500, h: 30 });
  Decals.crack(x, 260, 14, 8);
  ScreenFX.doFlash(0.75, '255,120,80');
  Camera.shake(34, 1);
  Sound.sfx('dtnBoom', 1); Sound.sfx('dtnGong', 1);
  if (av.extra) av.extra.flare = 1;
};
Supreme.extra.dtnFuryAsh = (e, G, A, D) => {
  for (let i = 0; i < 3; i++) Kairos.debris('ankh', D.x + (i - 1) * 220, -700, 8, { dir: 90, spread: 30, speed: 240, size: 12, color: 0x5a0910, life: 1.5, z: 120, grav: 700 });
  Effects.spawn('popText', { p: [(A.x + D.x) / 2, -440], text: 'FÚRIA DOS DEUSES', color: '255,200,120', size: 62, life: 1.5, tilt: 0 });
};
Supreme.extra.dtnFuryFade = () => { Supreme.dtnGods = null; };

// ---------- as chamadas da Fúria ----------
FXP.events.dtnFuryCall = (e, G) => {
  const F = G.M.fighters[e.slot], v = G.views[e.slot];
  if (v.extra) { v.extra.flare = 1; v.extra.crack = 1; }
  Effects.spawn('dtnCutIn', { view: v, slot: F.slot, lines: ['FÚRIA', 'DOS DEUSES'], red: true, life: 1 });
  Effects.spawn('charge', { follow: () => v.S.head, life: 1.1, r: 300, n: 46, color: '255,60,60' });
  Kairos.grade('gold', 1.4, 1);
  Kairos.debris('ankh', F.x, F.y - 120, 16, { spread: 360, speed: 620, size: 15, colors: [DTN_BLOOD_HEX, DTN_GOLD_HEX], life: 1.4, grav: 0, floats: true });
  Kairos.shot({ dur: 1.2, zoom: [[0, 0], [1, 0.1], [1.2, 0.02]], dutch: [[0, 0], [1, -2], [1.2, 0]] });
  ScreenFX.doFlash(0.3, '255,210,140');
  Sound.sfx('dtnChoir', 0.8); Sound.sfx('dtnGong', 1);
};
// sem cinemática (quem estava invulnerável escapou) o sol cai do mesmo jeito, só que no vazio
FXP.events.dtnFuryFall = (e, G) => {
  const D = G.M.fighters[e.target];
  Kairos.wave(D.x, -200, { amp: 34, r: 1000, life: 0.8 });
  Kairos.chroma(0.8, 0.4);
  Camera.shake(16, 0.5);
};

// ---------- o rito de sangue ----------
FXD.dtnRiteSky = {
  layer: 'back', life: 1e6,
  step(e) { if (e.endAt === undefined && !(G.M.cine && G.M.cine.id === 'dtnBloodRite')) e.endAt = Effects.time; if (e.endAt !== undefined && Effects.time - e.endAt > 0.5) e.life = 0; },
  draw(ctx, e, age) {
    const V = dtnView(ctx), inn = Ease.o(clamp(age / 0.4, 0, 1)), out = e.endAt === undefined ? 1 : clamp(1 - (Effects.time - e.endAt) / 0.5, 0, 1);
    const x0 = V.x0, x1 = V.x1;
    ctx.globalAlpha = inn * out;
    const g = ctx.createLinearGradient(0, V.top, 0, 0);
    g.addColorStop(0, '#040102'); g.addColorStop(0.6, '#150306'); g.addColorStop(1, '#30060c');
    ctx.fillStyle = g; ctx.fillRect(x0, DTN_SKY_TOP * 2, x1 - x0, -DTN_SKY_TOP * 2);
    // a lua de sangue, grande e opaca: é contra ela que os corpos vermelhos aparecem
    const mx = (x0 + x1) / 2, my = V.top * 0.56, mR = -V.top * 0.46 * inn, mg = ctx.createRadialGradient(mx - 40, my - 40, 40, mx, my, mR);
    dtnGlow(ctx, mx, my, mR * 1.7, true, 0.5, 'deep');
    dtnGlow(ctx, mx, my, mR * 1.25, true, 0.35, 'halo');
    mg.addColorStop(0, '#e8a07e'); mg.addColorStop(0.7, '#b5503c'); mg.addColorStop(1, '#6c1c1c');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mR, 0, TAU); ctx.fill();
    // a borda da lua acesa, de um lado só
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,200,180,0.35)'; ctx.lineWidth = Math.max(2, mR * 0.03); ctx.beginPath(); ctx.arc(mx, my, mR * 0.985, -2.9, -0.7); ctx.stroke(); ctx.restore();
    const rr = rng(9);
    ctx.fillStyle = '#0c0204';
    for (let i = 0; i < 14; i++) { const x = x0 + rr() * (x1 - x0), w = 60 + rr() * 120, h = 40 + rr() * 120; ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.quadraticCurveTo(x, -h, x + w, 0); ctx.closePath(); ctx.fill(); }
  },
};
Supreme.extra.dtnRiteOpen = (e, G, A, D, av) => {
  Effects.spawn('dtnRiteSky', {});
  ScreenFX.darkTarget = 0; ScreenFX.barsTarget = 1;
  if (av.extra) av.extra.flare = 1;
  Kairos.grade('blood', 3.6, 0.9);
  Kairos.shot({ dur: 0.9, zoom: [[0, 0.1], [0.9, 0]], dutch: [[0, 2], [0.9, 0]] });
  Sound.sfx('dtnHeartS', 1);
};
// a ankh vermelha vem de longe e crava no corpo; fica lá até o fim
FXD.dtnStakeFly = {
  layer: 'front', life: 3.4,
  draw(ctx, e, age) {
    const S = e.view && e.view.S;
    if (!S) return;
    const fly = 0.12, u = clamp(age / fly, 0, 1), tx = S.hip[0] + e.ox, ty = lerp(S.hip[1], S.neck[1], e.oy), x = lerp(tx + e.dx, tx, Ease.i2(u)), y = lerp(ty + e.dy, ty, Ease.i2(u)), rot = Math.atan2(ty - (ty + e.dy), tx - (tx + e.dx)) - Math.PI / 2, pal = dtnPal(1), out = clamp((e.life - age) / 0.2, 0, 1), gone = !(G.M.cine && G.M.cine.id === 'dtnBloodRite');
    if (gone) { e.life = Math.min(e.life, age); return; }
    ctx.globalAlpha = out;
    if (u < 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(238,36,54,0.55)'; ctx.lineWidth = 14; poly(ctx, [[lerp(tx + e.dx, x, 0.4), lerp(ty + e.dy, y, 0.4)], [x, y]]); ctx.stroke();
      ctx.restore();
    } else if (age < fly + 0.12) dtnGlint(ctx, tx, ty, 60, true, 1 - (age - fly) / 0.12, rot);
    drawDtnAnkhLit(ctx, x, y, 34, rot, pal, u < 1 ? 0.9 : 0.45 + Math.sin(age * 6) * 0.15, Math.sin(age * 3) * 0.7);
  },
};
const DTN_STAKES = [[-22, 0.8, -420, -320], [24, 0.5, 440, -280], [-16, 0.2, -440, 180], [18, 0.7, 380, -420]];
Supreme.extra.dtnRiteStake = (e, G, A, D, av, dv) => {
  const q = DTN_STAKES[e.o.i % DTN_STAKES.length];
  Effects.spawn('dtnStakeFly', { view: dv, ox: q[0], oy: q[1], dx: q[2], dy: q[3] });
  Kairos.shot('slam', { dir: e.o.i % 2 ? 1 : -1 });
  Kairos.wave(D.x, D.y - 110, { amp: 14, r: 280, life: 0.3 });
  Effects.spawn('dtnDrops', { x: D.x, y: D.y - 110, n: 12, speed: 520, spread: 200, size: 6 });
  bloodSpray(D.x, D.y - 110, 10, e.o.i % 2 ? 1 : -1, 640);
};
// o coração sai do peito, sobe e fica batendo
FXD.dtnRiteHeartFx = {
  layer: 'front', life: 0.56,
  draw(ctx, e, age) {
    const S = e.view && e.view.S, pal = dtnPal(1);
    if (!S || !(G.M.cine && G.M.cine.id === 'dtnBloodRite')) return;
    const u = Ease.o(clamp(age / 0.4, 0, 1)), from = dtnMid(S.hip, S.neck, 0.6), to = e.to(), x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u), beat = 1 + Math.pow(Math.max(0, Math.sin(age * 9)), 8) * 0.28;
    // a luz do coração (sprites em cache) pulsa com a batida
    dtnGlow(ctx, x, y, 90 * beat, true, 0.6, 'deep');
    dtnGlow(ctx, x, y, 60 * beat, true, 0.55, 'halo');
    // o fio de sangue que liga o peito ao coração, com o brilho úmido
    ctx.strokeStyle = '#2a0408'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.quadraticCurveTo((from[0] + x) / 2, y + 30, x, y); ctx.stroke();
    ctx.strokeStyle = '#d8152c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,180,170,0.8)'; ctx.lineWidth = 1; ctx.save(); ctx.translate(-0.8, -1); ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.quadraticCurveTo((from[0] + x) / 2, y + 30, x, y); ctx.stroke(); ctx.restore();
    drawDtnHeart(ctx, x, y, 44, pal, beat);
    dtnGlint(ctx, x - 14, y - 18, 30, true, 0.5 + (beat - 1) * 2, 0.3);
  },
};
Supreme.extra.dtnRiteHeart = (e, G, A, D, av, dv) => {
  const x = (A.x + D.x) / 2;
  Effects.spawn('dtnRiteHeartFx', { view: dv, to: () => [x - A.face * 40, -390] });
  Kairos.shot({ dur: 0.7, zoom: [[0, 0], [0.3, 0.06], [0.7, 0]], panY: [[0, 0], [0.4, -30], [0.7, 0]] });
  Sound.sfx('dtnHeartS', 1);
};
// a balança enorme: o prato do coração desce, a pena sobe
Supreme.extra.dtnRiteScale = (e, G, A) => {
  const x = A.x - A.face * 70;
  Effects.spawn('dtnScaleBig', { x, y: -2, H: 430, red: true, life: 0.72, tiltFn: k => Math.min(1, k * 1.8) * 0.46 * A.face });
  Kairos.ramp(0.6, 0.4);
  Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.4, -0.05], [0.5, 0]], dutch: [[0, 0], [0.4, 2.2 * A.face], [0.5, 0]] });
  Sound.sfx('dtnScaleS', 1); Sound.sfx('dtnGong', 0.6);
};
Supreme.extra.dtnRiteCrush = (e, G, A, D) => {
  const x = D.x;
  Kairos.debris('drop', x, -200, 16, { spread: 320, speed: 900, size: 9, color: DTN_BLOOD_HEX, life: 1.2 });
  Kairos.debris('ankh', x, -100, 18, { spread: 300, speed: 880, size: 16, color: DTN_BLOOD_HEX, life: 1.5, vz: 500 });
  Effects.spawn('dtnDrops', { x, y: -240, n: 30, speed: 900, spread: 320, size: 8, life: 0.9 });
  Effects.spawn('dtnStar', { x, y: -120, r: 240, red: true, n: 14, life: 0.3 });
  Decals.crack(x, 150, 10, 6);
  ScreenFX.doFlash(0.55, '255,70,60');
  Sound.sfx('dtnBoom', 1);
};
Supreme.extra.dtnRiteFade = () => { ScreenFX.barsTarget = 0; };
