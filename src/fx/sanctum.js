// Leva das Mergies — Sanctum: efeitos arcanos (ouro limpo; carmesim-violeta sujo no Darkhold), Portais Místicos no palco,
// desenho dos projéteis PROJ.snc*, impactos FXP.hitTypes, movimentos FXP.moves e eventos FXP.events.
// Refeito em 5/12/2026 (só a aparência): luz em camadas, geometria que se traça, faíscas que esfriam e portais com
// profundidade. As peças de luz e geometria ficam em src/fx/sanctum-extra.js (sncLight, sncMandalaArt, sncPortalArt…).
'use strict';

const sncK4 = () => typeof Kairos !== 'undefined';
const SNC_GOLD_RGB = '255,188,56', SNC_DARK_RGB = '230,28,70', SNC_VIOLET_RGB = '168,52,255', SNC_CLOAK_RGB = '210,42,56';
const SNC_GOLD_ARR = [255, 188, 56], SNC_DARK_ARR = [230, 28, 70], SNC_VIOLET_ARR = [168, 52, 255];

Object.assign(PROJ_SFX, {
  sncBolt: 'sncMandala', sncPortalBeam: 'sncWhip', sncRiftWave: 'sncHeavy', sncRealSeal: 'sncRealOpen',
});
Object.assign(MVFX_SFX, {
  sncArcFx: ['sncMandala', 0.42], sncGlintFx: ['sncMandala', 0.28], sncWhipFx: ['sncWhip', 0.52],
  sncShieldFx: ['sncMandala', 0.48], sncPortalCastFx: ['sncPortal', 0.6], sncCloakSnapFx: ['sncCloak', 0.45],
  sncLiftFx: ['sncCloak', 0.55], sncAbyssFx: ['sncHeavy', 0.65],
  sncDarkCallFx: ['sncDarkToll', 0.78], sncDarkBurstFx: ['sncDarkHit', 0.85],
});
Object.assign(ELEMENT_SFX, {
  sncMandala: 'sncMandala', sncWhip: 'sncWhip', sncHeavy: 'sncHeavy', sncCloak: 'sncCloak',
  sncPortal: 'sncPortal', sncDarkToll: 'sncDarkToll', sncDarkHit: 'sncDarkHit',
  sncRealOpen: 'sncRealOpen', sncRealSlash: 'sncRealSlash', sncRealFinal: 'sncRealFinal',
});

const sncFxPal = dark => (dark ? SNC_PAL_DARK : SNC_PAL_GOLD);
const sncFxRgb = F => (F && F.sncDarkT > 0 ? SNC_DARK_RGB : SNC_GOLD_RGB);

// ---------- Anel de Portal Místico (palco, travessia, combos e cinemática): a peça é sncPortalArt ----------
function sncDrawPortalRing(ctx, x, y, rx, ry, t, dark, alpha = 1, open = 1) {
  sncPortalArt(ctx, x, y, rx, ry, t, dark, alpha, open);
}

// ---------- Peça persistente que desenha os Portais Místicos ativos (F.sncPortals) no palco ----------
// cada portal se traça ao abrir (idade = vida total − p.t) e se apaga nos últimos 25 quadros; o par ligado troca
// contas de luz que correm de um ao outro
FXD.sncPortalField = {
  layer: 'back', life: 12,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
    if (!F || !F.sncPortals || !F.sncPortals.length) {
      e.life = Math.min(e.life, age + 0.05);
      return;
    }
    e.life = age + 0.5;
    const t = env.time || age, dark = F.sncDarkT > 0, list = F.sncPortals, m = sncMagic(dark ? 1 : 0);
    const total = typeof SNC_PORTAL_LIFE !== 'undefined' ? SNC_PORTAL_LIFE : 600;
    if (list.length === 2) {
      const [a, b] = list;
      for (let j = 0; j < 3; j++) {
        const u = sncFrac(t * 0.8 + j / 3), arc = Math.sin(u * Math.PI);
        sncLight(ctx, lerp(a.x, b.x, u), lerp(a.y, b.y, u) - arc * 22, 7, j % 2 ? m.rgb : m.hot, 0.55 * arc);
      }
    }
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const fade = Math.min(1, p.t / 25), open = clamp((total - p.t + (env.alpha || 0)) / 16, 0, 1);
      const pulse = 1 + Math.sin(t * 6 + i * 2) * 0.04;
      sncPortalArt(ctx, p.x, p.y, 34 * pulse, 58 * pulse, t + i * 1.4, dark, fade * 0.96, open);
    }
  },
};

// ---------- FXD: faíscas, arcos, mandalas, portais rápidos, anéis no chão e rótulos ----------
// faíscas com arrasto e gravidade (forma fechada, sementes fixas), estiradas pela velocidade e esfriando de cor
FXD.sncSparks = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = Math.min(e.n || 10, 26), m = e.m || (e.m = sncMagicOf(e.rgb || SNC_GOLD_RGB));
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 360) * DEG, sz = e.size || 3.4;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 420) * (0.45 + rr() * 0.7), life = e.life * (0.55 + rr() * 0.45);
      sncSparkSeg(e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp, age, life, 3.2, 1100, 7 * sz);
    }
    sncSegFlush(ctx, m, sz * 0.62, 1);
    const k0 = age / (e.life * 0.3);
    if (k0 < 1) sncLight(ctx, e.x, e.y, 26 + n * 1.4, m.hot, 0.55 * (1 - k0));
  },
};

// mandala que se abre (traçada depressa e se apagando) ou que se fecha (antecipação: contas de luz convergindo)
FXD.sncMandalaBurst = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, r0 = e.r0 || 16, r1 = e.r1 || 96, dk = e.dark ? 1 : 0;
    const R = lerp(r0, r1, Ease.o(k));
    if (r1 >= r0) {
      sncMandalaArt(ctx, e.x, e.y, R, (e.rot || 0) + k * 2.8, dk, Math.pow(1 - k, 1.3), clamp(k / 0.3, 0.06, 1));
      return;
    }
    const A = Math.min(1, k * 5) * (1 - k * k * 0.5), m = sncMagic(dk), rr = rng(e.seed);
    sncMandalaArt(ctx, e.x, e.y, R, (e.rot || 0) - k * 3.2, dk, A, 1);
    for (let i = 0; i < 9; i++) {
      const a = rr() * TAU + k * 2.4, d = r0 * (1.1 + rr() * 0.5) * (1 - Ease.i2(k));
      sncLight(ctx, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 6 + rr() * 4, i % 3 ? m.rgb : m.hot, A);
    }
  },
};

// arco eldritch: crescente de luz (vidro aditivo sobre tinta rala), borda da frente quente e brasas que se soltam
FXD.sncEldritchArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 105, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG;
    const u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.58 - k * 0.24));
    const m = e.cloak ? SNC_MAGIC_CLOAK : sncMagic(e.dark ? 1 : 0), W = (e.w || 15) * (1 - k * 0.45), A = 1 - k * k;
    const P = (i, side) => { const v = i / 12, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1)) * side; return [x + Math.cos(a) * (R + w * 0.5) * f, y + Math.sin(a) * (R + w * 0.5)]; };
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const p = P(i, 1); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    for (let i = 12; i >= 0; i--) { const p = P(i, -1); ctx.lineTo(p[0], p[1]); }
    ctx.closePath();
    const op = ctx.globalCompositeOperation;
    ctx.globalAlpha = A * 0.3; ctx.fillStyle = m.ink; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = A * 0.55; ctx.fillStyle = m.main; ctx.fill();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let i = 3; i <= 12; i++) { const p = P(i, 1); if (i > 3) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    sncLightStroke(ctx, 2.2 * (1 - k * 0.5), m, A, { ink: 0.3 });
    for (let j = 0; j < 7; j++) {
      const v = (j + 0.5) / 7, a = lerp(start, end, v), rr = R + W * 0.5 + age * 150 * (0.4 + sncFrac(j * 0.37));
      const px = x + Math.cos(a) * rr * f, py = y + Math.sin(a) * rr + age * age * 260;
      sncSegAdd(px, py, px - Math.sin(a) * 6 * f, py + Math.cos(a) * 6, k < 0.35 ? 0 : k < 0.7 ? 1 : 2);
    }
    sncSegFlush(ctx, m, 1.7, A);
    sncLight(ctx, x + Math.cos(end) * R * f, y + Math.sin(end) * R, 30, m.hot, 0.8 * (1 - k));
  },
};

// portal rápido: abre traçando o aro e se apaga (conjuração, travessia); closing: o aro se fecha num ponto;
// rim: só o estouro do aro (o portal de verdade já está no palco)
FXD.sncPortalFlash = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life, rx = e.rx || 36, ry = e.ry || 62, t = age * 1.6 + (e.seed % 7);
    if (e.rim) {
      const s = 1 + Ease.o(k) * 0.45;
      ctx.beginPath(); ctx.ellipse(e.x, e.y, rx * s, ry * s, 0, 0, TAU);
      sncLightStroke(ctx, 3 * (1 - k), sncMagic(e.dark ? 1 : 0), 1 - k, { ink: 0 });
      return;
    }
    if (e.closing) {
      sncPortalArt(ctx, e.x, e.y, rx, ry, t, e.dark, 1 - k * 0.3, 1 - Ease.i2(k));
      if (k > 0.55) sncLight(ctx, e.x, e.y, 40, sncMagic(e.dark ? 1 : 0).hot, (1 - k) * 2);
      return;
    }
    const s = 0.85 + 0.15 * Ease.o(k);
    sncPortalArt(ctx, e.x, e.y, rx * s, ry * s, t, e.dark, k < 0.6 ? 1 : (1 - k) / 0.4, clamp(k * 3.2, 0, 1));
  },
};

// anel de luz no chão em perspectiva: poça de luz, anel com eco e marcas girando
FXD.sncFloorRing = {
  layer: 'back', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, r0 = e.r0 || 18, r1 = e.r1 || 140, r = lerp(r0, r1, Ease.o(k)), m = sncMagic(e.dark ? 1 : 0), A = 1 - k;
    sncLight(ctx, e.x, 0, r * 1.15, m.rgb, 0.42 * A, 0.2);
    ctx.save();
    ctx.translate(e.x, 2); ctx.scale(1, 0.22);
    ctx.beginPath();
    ctx.moveTo(r, 0); ctx.arc(0, 0, r, 0, TAU);
    if (k > 0.12) { const r2 = lerp(r0, r1 * 0.7, Ease.o((k - 0.12) / 0.88)); ctx.moveTo(r2, 0); ctx.arc(0, 0, r2, 0, TAU); }
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + age * 3; ctx.moveTo(Math.cos(a) * r * 1.04, Math.sin(a) * r * 1.04); ctx.lineTo(Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13); }
    sncLightStroke(ctx, (e.w || 8) * 0.6 * (1 - k * 0.5), m, A, { ink: 0.35 });
    ctx.restore();
  },
};

// o Selo do Abismo (HD): mandala no chão que se traça e colunas curtas de luz pelas fendas (até a altura da caixa)
FXD.sncAbyss = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, R = e.r || 110, m = sncMagic(e.dark ? 1 : 0), A = 1 - k * k;
    sncLight(ctx, e.x, -24, R * 1.3, m.rgb, 0.5 * (1 - k), 0.45);
    ctx.save();
    ctx.translate(e.x, 0); ctx.scale(1, 0.24);
    sncMandalaArt(ctx, 0, 0, R, age * 3, m.k, A, clamp(k / 0.22, 0.05, 1), { w: 4.2 });
    ctx.restore();
    const up = Math.sin(Math.min(1, k * 1.7) * Math.PI);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const px = e.x + (i - 2) * R * 0.36, h = (38 + (i % 2) * 36) * up;
      ctx.moveTo(px, -2); ctx.lineTo(px + Math.sin(i * 2.7) * 6, -2 - h);
    }
    sncLightStroke(ctx, 3.4 * (1 - k * 0.6), m, A, { ink: 0.3 });
  },
};

FXD.sncTag = {
  life: 1.0,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#121018';
    ctx.strokeText(e.text, x, y - Ease.o(k) * 28);
    ctx.fillStyle = e.color || '#ffe38a';
    ctx.fillText(e.text, x, y - Ease.o(k) * 28);
  },
};

const sncSparks = (x, y, n, o = {}) => Effects.spawn('sncSparks', Object.assign({ x, y, n, life: 0.55 }, o));
const sncTag = (x, y, text, color, size = 24) => Effects.spawn('sncTag', { p: [x, y], text, color, size, life: 1.0 });

// ---------- Desenho dos projéteis (draw(ctx, P, x, y, G, env): x e y já interpolados) ----------
// centelha eldritch: cometa de luz com cauda cônica, faíscas que ficam para trás e a mandala girando na cabeça
PROJ.sncBolt.draw = (ctx, P, x, y, G, env) => {
  const t = (env && env.time) || (G && G.time) || 0, m = sncMagic(P.dark ? 1 : 0);
  const sp = Math.hypot(P.vx, P.vy) || 1, ux = P.vx / sp, uy = P.vy / sp, nx = -uy, ny = ux;
  const grow = clamp((P.t + 1) / 5, 0.35, 1), L = 64 * grow, op = ctx.globalCompositeOperation;
  sncLight(ctx, x - ux * 18, y - uy * 18, 52, m.rgb, 0.4);
  ctx.beginPath();
  ctx.moveTo(x + nx * 12, y + ny * 12); ctx.lineTo(x - ux * L, y - uy * L); ctx.lineTo(x - nx * 12, y - ny * 12); ctx.closePath();
  ctx.globalAlpha = 0.3; ctx.fillStyle = m.ink; ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.6; ctx.fillStyle = m.main; ctx.fill();
  ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(x - ux * L * 0.72, y - uy * L * 0.72); ctx.lineTo(x, y);
  sncLightStroke(ctx, 2.4, m, 1, { ink: 0 });
  for (let j = 0; j < 7; j++) {
    const v = sncFrac(P.t * 0.15 + j / 7), d = 18 + v * 72, off = Math.sin(j * 2.3 + P.t * 0.4) * 12 * v;
    const px = x - ux * d + nx * off, py = y - uy * d + ny * off + v * v * 16;
    sncSegAdd(px, py, px - ux * 8, py - uy * 8, v < 0.3 ? 0 : v < 0.65 ? 1 : 2);
  }
  sncSegFlush(ctx, m, 2, 1);
  sncMandalaArt(ctx, x, y, 14 + 6 * grow, t * 9 * (P.face || 1), m.k, 1, clamp(P.t / 4, 0.4, 1));
  if (y > -170) sncLight(ctx, x, 0, 64, m.rgb, 0.28 * (1 + y / 170), 0.16);
};

// raio pelo portal (SD): lança de luz que nasce no portal B, com anéis de velocidade e a mandala na ponta
PROJ.sncPortalBeam.draw = (ctx, P, x, y, G, env) => {
  const t = (env && env.time) || (G && G.time) || 0, m = sncMagic(P.dark ? 1 : 0), f = P.face || 1;
  const A = clamp((P.t + 1) / 3, 0, 1) * clamp((26 - P.t) / 5, 0.2, 1), op = ctx.globalCompositeOperation;
  ctx.globalAlpha = A;
  sncLight(ctx, x, y, 78, m.rgb, 0.45);
  ctx.beginPath();
  ctx.moveTo(x - 52 * f, y - 6); ctx.lineTo(x + 40 * f, y - 15); ctx.lineTo(x + 58 * f, y); ctx.lineTo(x + 40 * f, y + 15); ctx.lineTo(x - 52 * f, y + 6); ctx.closePath();
  ctx.globalAlpha = A * 0.35; ctx.fillStyle = m.ink; ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = A * 0.65; ctx.fillStyle = m.main; ctx.fill();
  ctx.globalCompositeOperation = op; ctx.globalAlpha = A;
  ctx.beginPath(); ctx.moveTo(x - 48 * f, y); ctx.lineTo(x + 56 * f, y);
  sncLightStroke(ctx, 2.6, m, 1, { ink: 0 });
  ctx.beginPath();
  for (let j = 0; j < 2; j++) { const u = sncFrac(t * 3 + j / 2), cx = x + lerp(30, -44, u) * f; ctx.moveTo(cx + 5, y); ctx.ellipse(cx, y, 5, 16 * (1 - u * 0.4), 0, 0, TAU); }
  sncLightStroke(ctx, 1.4, m, 0.8, { ink: 0, lite: true });
  sncMandalaArt(ctx, x + f * 22, y, 22, t * 9 * f, m.k, 1, clamp(P.t / 4, 0.3, 1));
};

// onda arcana do pouso (JSD): anel no chão e duas cristas de luz correndo para os lados (até 50 de altura)
PROJ.sncRiftWave.draw = (ctx, P, x, y, G, env) => {
  const r = P.r || 44, m = sncMagic(P.dark ? 1 : 0), k = clamp(P.t / 18, 0, 1), A = 1 - k * 0.8, h = 50 * (1 - k * 0.45);
  sncLight(ctx, P.x, 0, r * 1.3, m.rgb, 0.45 * A, 0.22);
  ctx.save();
  ctx.translate(P.x, -2); ctx.scale(1, 0.2);
  ctx.beginPath(); ctx.moveTo(r, 0); ctx.arc(0, 0, r, 0, TAU);
  sncLightStroke(ctx, 5, m, A, { ink: 0.3 });
  ctx.restore();
  ctx.beginPath();
  for (let side = -1; side <= 1; side += 2) {
    ctx.moveTo(P.x + side * r * 0.55, -2);
    ctx.quadraticCurveTo(P.x + side * r * 0.9, -h * 1.3, P.x + side * (r + 8), -2);
  }
  sncLightStroke(ctx, 3, m, A, { ink: 0.4 });
  for (let j = 0; j < 8; j++) {
    const side = j % 2 ? 1 : -1, v = sncFrac(P.t * 0.09 + j / 8), px = P.x + side * r * (0.8 + v * 0.1), py = -h * (0.5 + v);
    sncSegAdd(px, py, px - side * 3, py + 9, v < 0.35 ? 0 : v < 0.7 ? 1 : 2);
  }
  sncSegFlush(ctx, m, 2, A);
  void x; void y; void G; void env;
};

// Selo da Ruptura: a mandala corrompida colossal se traça sobre o palco nos 8 quadros de vida
PROJ.sncRealSeal.draw = (ctx, P, x, y, G, env) => {
  const t = (env && env.time) || (G && G.time) || 0;
  sncLight(ctx, P.x, P.y, 340, SNC_MAGIC_DARK.smoke, 0.5, 1, 'source-over');
  sncMandalaArt(ctx, P.x, P.y, 180 + P.t * 28, t * 4, 1, 0.9, clamp((P.t + 1) / 6, 0.15, 1), { w: 5 });
  void x; void y;
};

// ---------- Tipos de impacto ----------
// clarão → estrela e onda → selo que se parte; faíscas que esfriam; no Darkhold, fumaça; a luz cai na cena (Kairos)
function sncHitCore(x, y, dir, big, dark, cloak) {
  const rgb = cloak ? SNC_CLOAK_RGB : dark ? SNC_DARK_RGB : SNC_GOLD_RGB;
  Effects.spawn('sncImpact', { x, y, dir: dir || 1, big, dark: !!dark, cloak: !!cloak, life: big >= 1 ? 0.42 : 0.3 });
  sncSparks(x, y, big >= 2 ? 22 : big >= 1 ? 15 : 9, { dir: dir > 0 ? -20 : -160, spread: 150, speed: big >= 1 ? 640 : 460, rgb, life: 0.6 });
  if (dark) {
    sncSparks(x, y, 6, { spread: 360, speed: 340, rgb: SNC_VIOLET_RGB });
    Effects.spawn('sncSmoke', { p: [x, y], n: 6 + big * 2, r: 60 + big * 20, size: 30, life: 0.6, a: 0.5 });
  }
  if (sncK4() && big >= 1) Kairos.light(x, y, cloak ? [230, 48, 62] : dark ? SNC_DARK_ARR : SNC_GOLD_ARR, 240 + big * 60, 0.26, 0.72);
}

Object.assign(FXP.hitTypes, {
  sncGold: (x, y, dir, big) => sncHitCore(x, y, dir, big || 0, false, false),
  sncGoldBig: (x, y, dir, big) => sncHitCore(x, y, dir, Math.max(1, big || 1), false, false),
  sncDark: (x, y, dir, big) => sncHitCore(x, y, dir, big || 0, true, false),
  sncDarkBig: (x, y, dir, big) => sncHitCore(x, y, dir, Math.max(1, big || 1), true, false),
  sncCloak: (x, y, dir, big) => sncHitCore(x, y, dir, big || 0, false, true),
  sncPortalFx: (x, y, dir, big) => {
    Effects.spawn('sncPortalFlash', { x, y, rx: 30, ry: 54, dark: false, life: 0.3 });
    sncHitCore(x, y, dir, Math.max(1, big || 1), false, false);
  },
});

// ---------- Efeitos de movimento ----------
const sncDarkOf = F => F.sncDarkT > 0;
Object.assign(FXP.moves, {
  'land.sanctum'(F, view, e) {
    const v = (e && e.v) || 550;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 850) Effects.spawn('sncFloorRing', { x: F.x, r1: 86, w: 4.5, dark: sncDarkOf(F), life: 0.3 });
  },
  'jump.sanctum'(F) {
    Effects.spawn('sncFloorRing', { x: F.x, r0: 14, r1: 62, w: 4, dark: sncDarkOf(F), life: 0.26 });
  },
  'dash.sanctum'(F) {
    sncSparks(F.x - F.face * 18, F.y - 80, 8, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 380, rgb: sncFxRgb(F), life: 0.4 });
  },
  sncArcFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('sncEldritchArc', { p: c, r: 96, face: F.face, a0: -78, a1: 42, w: 14, dark: sncDarkOf(F), life: 0.2 });
  },
  // antecipação: a mandala se fecha na mão e as contas de luz convergem
  sncGlintFx(F, view) {
    const p = view && view.S && view.S.sigil ? view.S.sigil.slice() : [F.x + F.face * 60, F.y - 105];
    Effects.spawn('sncMandalaBurst', { x: p[0], y: p[1], r0: 46, r1: 14, dark: sncDarkOf(F), life: 0.18 });
  },
  sncWhipFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('sncEldritchArc', { p: c, r: 148, face: F.face, a0: -98, a1: 48, w: 18, dark: sncDarkOf(F), life: 0.24 });
    sncSparks(F.x + F.face * 100, F.y - 100, 12, { dir: F.face > 0 ? -20 : -160, spread: 160, speed: 480, rgb: sncFxRgb(F) });
    if (sncK4()) Kairos.light(F.x + F.face * 90, F.y - 110, sncDarkOf(F) ? SNC_DARK_ARR : SNC_GOLD_ARR, 200, 0.2, 0.5);
  },
  sncShieldFx(F) {
    Effects.spawn('sncMandalaBurst', { x: F.x + F.face * 68, y: F.y - 104, r0: 18, r1: 84, dark: sncDarkOf(F), life: 0.3 });
  },
  // o gesto de abrir portal: se o portal de verdade nasceu ali, só o estouro do aro; senão (JS, JSD), um portal rápido
  sncPortalCastFx(F) {
    const x = F.x + F.face * 78, y = F.y - 106, dark = sncDarkOf(F);
    const real = F.sncPortals && F.sncPortals.some(p => Math.abs(p.x - x) < 90 && Math.abs(p.y - y) < 90);
    if (real) Effects.spawn('sncMandalaBurst', { x: F.x + F.face * 52, y, r0: 12, r1: 40, dark, life: 0.22 });
    else Effects.spawn('sncPortalFlash', { x, y, rx: 32, ry: 56, dark, life: 0.34 });
    if (sncK4()) Kairos.light(x, y, dark ? SNC_DARK_ARR : SNC_GOLD_ARR, 220, 0.25, 0.5);
  },
  sncCloakSnapFx(F, view) {
    if (view && view.extra) view.extra.cloakSnap = 1;
    if (F.mv === 'SB') Effects.spawn('sncCloakGuard', { slot: F.slot, life: 0.26 });
    Effects.spawn('sncEldritchArc', { p: [F.x, F.y - 100], r: 108, face: F.face, a0: -60, a1: 60, w: 16, cloak: true, life: 0.2 });
  },
  sncLiftFx(F, view) {
    if (view && view.extra) view.extra.cloakFlare = 1;
    Effects.spawn('sncFloorRing', { x: F.x, r1: 115, w: 6, dark: sncDarkOf(F), life: 0.32 });
    Effects.spawn('sncMandalaBurst', { x: F.x + F.face * 36, y: F.y - 130, r0: 20, r1: 90, dark: sncDarkOf(F), life: 0.32 });
    sncSparks(F.x + F.face * 30, F.y - 60, 10, { dir: -90, spread: 60, speed: 560, rgb: sncFxRgb(F), life: 0.45 });
  },
  sncAbyssFx(F, view, e) {
    const r = (e && e.o && e.o.r) || 120, x = F.x + F.face * 74;
    Effects.spawn('sncAbyss', { x, r: r * 0.92, dark: sncDarkOf(F), life: 0.5 });
    Effects.spawn('sncFloorRing', { x, r1: r * 1.25, w: 7, dark: sncDarkOf(F), life: 0.4 });
    sncSparks(x, -6, 16, { dir: -90, spread: 130, speed: 620, rgb: sncFxRgb(F) });
    Decals.crack(x, 56, 5, 2);
    Camera.shake(7, 0.2);
    void view;
  },
  // X, quadro 2: a fumaça do grimório é puxada para dentro e o selo carmesim se fecha sobre ele
  sncDarkCallFx(F) {
    Effects.spawn('sncSmoke', { p: [F.x, F.y - 120], n: 14, r: 170, size: 40, life: 0.6, a: 0.65, inward: true });
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 120, r0: 150, r1: 24, dark: true, life: 0.42 });
    sncSparks(F.x, F.y - 110, 12, { spread: 360, speed: 300, rgb: SNC_VIOLET_RGB });
  },
  // X, quadro 38: o Darkhold estoura (a fumaça abre, o anel corre no chão)
  sncDarkBurstFx(F) {
    Effects.spawn('sncSmoke', { p: [F.x, F.y - 110], n: 16, r: 240, size: 50, life: 0.8, a: 0.7 });
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 22, r1: 210, dark: true, life: 0.44 });
    Effects.spawn('sncFloorRing', { x: F.x, r1: 260, w: 10, dark: true, life: 0.48 });
    Camera.shake(11, 0.28);
  },
});

// ---------- Eventos da simulação ----------
const sncWave = (x, y, amp, r, life) => { if (sncK4()) Kairos.wave(x, y, { amp, r, life }); };
Object.assign(FXP.events, {
  sncPortalOpen(e, G) {
    const hasField = Effects.list && Effects.list.some(fx => fx.type === 'sncPortalField' && fx.slot === e.slot);
    if (!hasField) Effects.spawn('sncPortalField', { slot: e.slot, life: 12 });
    Effects.spawn('sncPortalFlash', { x: e.x, y: e.y, rx: 38, ry: 64, dark: !!e.dark, rim: true, life: 0.3 });
    sncSparks(e.x, e.y, 12, { spread: 360, speed: 360, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    sncWave(e.x, e.y, 9, 150, 0.3);
    Sound.sfx('sncPortal', 0.72);
    void G;
  },
  sncPortalClose(e) {
    Effects.spawn('sncPortalFlash', { x: e.x, y: e.y, rx: 34, ry: 58, dark: !!e.dark, closing: true, life: 0.26 });
    sncSparks(e.x, e.y, 8, { spread: 360, speed: 260, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB, life: 0.45 });
    sncWave(e.x, e.y, 6, 110, 0.24);
  },
  sncPortalStep(e) {
    Effects.spawn('sncPortalFlash', { x: e.x0, y: e.y0, rx: 34, ry: 60, dark: !!e.dark, life: 0.34 });
    Effects.spawn('sncPortalFlash', { x: e.x1, y: e.y1, rx: 38, ry: 66, dark: !!e.dark, life: 0.38 });
    Effects.spawn('sncPortalLink', { ax: e.x0, ay: e.y0, bx: e.x1, by: e.y1, dark: !!e.dark });
    sncSparks(e.x1, e.y1, 14, { spread: 360, speed: 420, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    sncWave(e.x1, e.y1, 12, 180, 0.3);
    Sound.sfx('sncPortalStep', 0.85);
  },
  sncPortalHit(e) {
    Effects.spawn('sncPortalFlash', { x: e.ax, y: e.ay, rx: 36, ry: 62, dark: !!e.dark, rim: true, life: 0.26 });
    Effects.spawn('sncPortalFlash', { x: e.bx, y: e.by, rx: 40, ry: 68, dark: !!e.dark, rim: true, life: 0.32 });
    Effects.spawn('sncPortalLink', { ax: e.ax, ay: e.ay, bx: e.bx, by: e.by, dark: !!e.dark });
    sncSparks(e.bx, e.by, 12, { spread: 360, speed: 460, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    sncWave(e.bx, e.by, 10, 160, 0.26);
    Sound.sfx('sncPortalStep', 0.65);
  },
  sncDarkOn(e, G) {
    const F = G.M.fighters[e.slot];
    sncTag(F.x, F.y - 252, 'O DARKHOLD!', '#ff5c84', 28);
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 24, r1: 210, dark: true, life: 0.45 });
    sncSparks(F.x, F.y - 110, 22, { spread: 360, speed: 520, rgb: SNC_DARK_RGB });
    sncSparks(F.x, F.y - 110, 14, { spread: 360, speed: 440, rgb: SNC_VIOLET_RGB });
    if (sncK4()) {
      Kairos.wave(F.x, F.y - 110, { amp: 28, r: 420, life: 0.42 });
      Kairos.light(F.x, F.y - 110, SNC_DARK_ARR, 380, 0.5, 0.85);
      Kairos.grade({ sat: 0.92, tint: [1.12, 0.84, 0.98], contrast: 1.12 }, 0.7, 0.7);
    }
    Sound.sfx('sncDarkToll', 0.95);
  },
  sncDarkEnd(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('sncSmoke', { p: [F.x, F.y - 100], n: 8, r: 90, size: 34, life: 0.7, a: 0.45 });
    sncSparks(F.x, F.y - 110, 10, { spread: 360, speed: 280, rgb: SNC_VIOLET_RGB });
    Sound.sfx('sncDarkEnd', 0.72);
  },
  sncDarkCharge(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.first) {
      sncTag(F.x, F.y - 256, 'RUPTURA PRONTA! (ULT)', '#ffe478', 26);
      Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 18, r1: 150, dark: true, life: 0.36 });
      if (sncK4()) Kairos.light(F.x, F.y - 110, SNC_DARK_ARR, 300, 0.4, 0.7);
      Sound.sfx('sncDarkReady', 0.9);
    } else {
      sncSparks(F.x, F.y - 110, 6, { spread: 360, speed: 260, rgb: SNC_VIOLET_RGB });
    }
  },
  sncCloakWard(e) {
    Effects.spawn('sncWard', { x: e.px, y: e.py, dir: e.dir || 1, dark: !!e.dark, life: 0.36 });
    sncSparks(e.px, e.py, 12, { spread: 200, dir: (e.dir || 1) > 0 ? 180 : 0, speed: 440, rgb: SNC_CLOAK_RGB });
    if (sncK4()) Kairos.light(e.px, e.py, [230, 48, 62], 220, 0.25, 0.6);
    Sound.sfx('sncCloak', 0.85);
  },
  sncRiftLand(e) {
    Effects.spawn('sncFloorRing', { x: e.px, r1: 190, w: 8.5, dark: !!e.dark, life: 0.42 });
    sncSparks(e.px, -8, 16, { dir: -90, spread: 150, speed: 560, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    Sound.sfx('sncHeavy', 0.78);
  },
});
