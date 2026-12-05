// Leva das Mergies — Ultimate Real em 3 Atos de Sanctum: RUPTURA DO DARKHOLD (CINE.sncRealUlt).
//  - Tela cheia via ctx.getTransform() (`sncCineView`): Dimensão Espelhada em placas de vidro que se dobram, astrolábio
//    de mandalas que se traçam e giram em sentidos opostos, 4 portais que se abrem em sequência ao redor do rival e o
//    Darkhold Colossal (fumaça densa, páginas com escrita em brasa, raios carmesins e o olho) rasgando o céu.
//  - Ato 1 (f 0..74): A Dimensão Espelhada dobra-se ao redor do oponente; os 4 portais abrem e disparam dois cortes
//    cruzados de chicote dimensional.
//  - Ato 2 (f 75..170): As mandalas colossais escurecem e comprimem o espaço.
//  - Ato 3 (f 171..266): O Darkhold Colossal abre-se, o feixe desce do céu ao chão e o quadro de impacto preto e carmesim
//    fecha o golpe (330 de dano total). Refeito em 5/12/2026: só a aparência (os tempos e os eventos são os mesmos).
'use strict';

const sncCineOn = M => M && M.cine && M.cine.id === 'sncRealUlt';
const sncCineF = env => env.M.cine.f + (env.alpha || 0);

function sncCineView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return {
    top: Math.min(-340, (H * 0.06 - T.f) / T.d),
    bot: Math.max(40, (H - T.f) / T.d + 80),
    x: u => (u * W - T.e) / T.a,
    x0: -T.e / T.a - 360,
    x1: (W - T.e) / T.a + 360,
  };
}

// placas de vidro da Dimensão Espelhada: giram no plano e "viram" (escala horizontal), com reflexo e fio de luz
function sncCineShards(ctx, V, t, f, fade, act2, seed) {
  const rr = rng(seed), op = ctx.globalCompositeOperation;
  for (let i = 0; i < 16; i++) {
    const px = lerp(V.x0 + 120, V.x1 - 120, rr()), py = lerp(V.top + 40, V.bot - 60, rr()), sz = 55 + rr() * 95;
    const rot = rr() * TAU + t * (i % 2 ? 0.3 : -0.3) + act2 * 0.8, flip = Math.cos(t * 0.9 + i * 1.3 + f * 0.02);
    const g = i % 3 === 0 ? SNC_MAGIC_GLASS_DARK : act2 > 0.5 ? sncMagic(1) : SNC_MAGIC_GLASS;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(rot); ctx.scale(0.25 + 0.75 * Math.abs(flip), 1);
    ctx.beginPath();
    ctx.moveTo(-sz, -sz * 0.45); ctx.lineTo(sz * 0.65, -sz * 0.72); ctx.lineTo(sz * 0.9, sz * 0.42); ctx.lineTo(-sz * 0.55, sz * 0.78); ctx.closePath();
    ctx.globalAlpha = fade * 0.5; ctx.fillStyle = g.shade; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * (0.06 + 0.1 * Math.max(0, flip)); ctx.fillStyle = g.main; ctx.fill();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    sncLightStroke(ctx, 1.6, g, fade * (0.45 + act2 * 0.25), { ink: 0, lite: true });
    ctx.restore();
  }
}

// o grimório colossal: fumaça que gira em volta, capa e páginas escuras, escrita em brasa e o olho
function sncCineBook(ctx, cx, by, k, t, f, fade) {
  const m = sncMagic(1), bw = 340 * k, bh = 160 * k;
  for (let i = 0; i < 14; i++) {
    const a = i * TAU / 14 + t * (i % 2 ? 0.5 : -0.4), r = bw * (0.75 + 0.3 * Math.sin(i * 2.3 + t));
    sncLight(ctx, cx + Math.cos(a) * r, by + Math.sin(a) * r * 0.45, 120 * k, m.smoke, 0.7 * fade, 1, 'source-over');
  }
  sncLight(ctx, cx, by, 460 * k, m.rgb, 0.42 * fade);
  sncLight(ctx, cx, by, 300 * k, m.deepRgb, 0.28 * fade);
  ctx.save();
  ctx.translate(cx, by);
  sncFill(ctx, [[-bw, -bh * 0.78], [-18, -bh * 0.48], [18, -bh * 0.48], [bw, -bh * 0.78], [bw * 0.9, bh * 0.88], [18, bh * 0.55], [-18, bh * 0.55], [-bw * 0.9, bh * 0.88]], '#0c0207', '#5c0b1f', 4.2);
  sncFill(ctx, [[-bw * 0.86, -bh * 0.62], [-14, -bh * 0.38], [-14, bh * 0.44], [-bw * 0.8, bh * 0.72]], '#22060f', '#0c0207', 2.4);
  sncFill(ctx, [[bw * 0.86, -bh * 0.62], [14, -bh * 0.38], [14, bh * 0.44], [bw * 0.8, bh * 0.72]], '#2a0814', '#0c0207', 2.4);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const yy = -bh * 0.3 + i * bh * 0.16, wv = Math.sin(t * 3 + i) * 4;
    ctx.moveTo(-bw * 0.72, yy + wv); ctx.lineTo(-bw * 0.12, yy + 6);
    ctx.moveTo(bw * 0.12, yy + 6); ctx.lineTo(bw * 0.72, yy - wv);
  }
  sncLightStroke(ctx, 2.2 * k, m, fade * (0.6 + 0.4 * Math.sin(t * 5)), { ink: 0, lite: true });
  sncLight(ctx, 0, 0, 120 * k, m.rgb, 0.8 * fade);
  ctx.fillStyle = '#1a0208'; ctx.beginPath(); ctx.ellipse(0, 0, 48 * k, 24 * k, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#dc173f'; ctx.beginPath(); ctx.ellipse(0, 0, 40 * k, 19 * k, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0a0004'; ctx.beginPath(); ctx.ellipse(0, 0, 7 * k, 18 * k, 0, 0, TAU); ctx.fill();
  sncLight(ctx, -12 * k, -6 * k, 14 * k, m.hot, 0.9 * fade);
  ctx.restore();
  // raios carmesins que descem do livro (refeitos a cada 3 quadros)
  const rr = rng(Math.floor(f / 3) + 5);
  ctx.beginPath();
  for (let j = 0; j < 5; j++) {
    let x = cx + (rr() - 0.5) * bw * 1.4, y = by + bh * 0.6;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (rr() - 0.5) * 60; y += 30 + rr() * 40; ctx.lineTo(x, y); }
  }
  sncLightStroke(ctx, 2.2, m, fade * 0.75, { ink: 0 });
}

// Fundo de tela cheia: Dimensão Espelhada + Astrolábio + portais + O Darkhold Colossal devorando o céu
FXD.sncXCineBg = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    if (!sncCineOn(env.M)) { e.life = Math.min(e.life, age + 0.08); return; }
    const f = sncCineF(env), t = env.time || age, V = sncCineView(ctx);
    const fade = f < 14 ? f / 14 : f > 246 ? clamp((SNC_REAL_LEN - f) / 20, 0, 1) : 1;
    const act2 = clamp((f - 74) / 20, 0, 1);
    const act3 = clamp((f - 170) / 24, 0, 1);
    const cx = e.cx || 0, midY = lerp(V.top, V.bot, 0.44);

    ctx.save();
    ctx.globalAlpha = fade;
    const bg = ctx.createLinearGradient(0, V.top, 0, V.bot);
    bg.addColorStop(0, act3 > 0.2 ? '#080104' : act2 > 0.2 ? '#0e0309' : '#06060f');
    bg.addColorStop(0.55, act3 > 0.2 ? '#1a0309' : act2 > 0.2 ? '#22050f' : '#120c22');
    bg.addColorStop(1, '#0c0308');
    ctx.fillStyle = bg;
    ctx.fillRect(V.x0, V.top - 120, V.x1 - V.x0, V.bot - V.top + 240);
    ctx.restore();

    // raios do caleidoscópio (a dimensão rachada) e as placas de vidro
    const gm = act2 > 0.5 ? sncMagic(1) : SNC_MAGIC_GLASS;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.05; ctx.moveTo(cx + Math.cos(a) * 160, midY + Math.sin(a) * 160); ctx.lineTo(cx + Math.cos(a) * 1600, midY + Math.sin(a) * 1600); }
    sncLightStroke(ctx, 1.2, gm, fade * 0.22, { ink: 0, lite: true });
    sncCineShards(ctx, V, t, f, fade, act2, e.seed || 91);

    // astrolábio: a dourada se traça primeiro, a corrompida por fora; no Ato 2 o ouro escurece
    const build = clamp(f / 40, 0.05, 1);
    sncMandalaArt(ctx, cx, midY, 220 + act2 * 95, t * 1.1, 1, fade * 0.9, clamp(build * 1.2 - 0.2, 0.05, 1), { w: 3.4 });
    sncMandalaArt(ctx, cx, midY, 155 + act2 * 55, -t * 1.8, act2 * 0.6, fade * 0.85, build, { w: 3 });

    // os 4 portais monumentais cercando o rival (Atos 1 e 2), abrindo um a um
    if (f < 210) {
      const pAlpha = fade * clamp((210 - f) / 22, 0, 1), spread = lerp(220, 140, act2);
      for (let i = 0; i < 4; i++) {
        const px = cx + (i % 2 ? 1 : -1) * spread * (i < 2 ? 1 : 0.85), py = i < 2 ? -190 : -80;
        sncPortalArt(ctx, px, py, 40, 72, t * (i % 2 ? 1.8 : -1.8) + i, i % 2 === 0 || act2 > 0.3, pAlpha, clamp((f - 6 - i * 5) / 14, 0, 1));
      }
    }

    if (act3 > 0.02) sncCineBook(ctx, cx, V.top + 145, Ease.back(act3), t, f, fade);

    ctx.beginPath(); ctx.moveTo(V.x0, 2); ctx.lineTo(V.x1, 2);
    sncLightStroke(ctx, 2, act2 > 0.3 ? sncMagic(1) : sncMagic(0), fade * 0.8, { ink: 0.4, lite: true });
  },
};

// Camada frontal: os dois cortes cruzados pelos portais e o feixe do Darkhold no golpe final
FXD.sncXCineFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    if (!sncCineOn(env.M)) { e.life = Math.min(e.life, age + 0.08); return; }
    const f = sncCineF(env), V = sncCineView(ctx), cx = e.cx || 0;

    if (f >= 32 && f <= 66) {
      const u = clamp((f - 32) / 34, 0, 1), a = Math.sin(u * Math.PI), m = f < 50 ? sncMagic(0) : sncMagic(1);
      const L = Ease.o(clamp(u * 2.2, 0, 1));
      ctx.beginPath();
      ctx.moveTo(cx - 240, -200); ctx.lineTo(lerp(cx - 240, cx + 240, L), lerp(-200, -60, L));
      ctx.moveTo(cx + 240, -200); ctx.lineTo(lerp(cx + 240, cx - 240, L), lerp(-200, -60, L));
      sncLightStroke(ctx, 5 * a + 1, m, a, { ink: 0.5 });
      ctx.beginPath();
      ctx.moveTo(cx - 240, -188); ctx.lineTo(lerp(cx - 240, cx + 240, L * 0.9), lerp(-188, -48, L * 0.9));
      ctx.moveTo(cx + 240, -188); ctx.lineTo(lerp(cx + 240, cx - 240, L * 0.9), lerp(-188, -48, L * 0.9));
      sncLightStroke(ctx, 2, m, a * 0.35, { ink: 0, lite: true });
    }

    if (f >= SNC_REAL_FINAL - 8 && f <= SNC_REAL_FINAL + 34) {
      const u = clamp((f - (SNC_REAL_FINAL - 8)) / 42, 0, 1), a = Math.sin(u * Math.PI), m = sncMagic(1);
      const w = (145 + Math.sin(f * 1.2) * 20) * (1 - u * 0.45), top = V.top - 40, op = ctx.globalCompositeOperation;
      for (let i = 0; i < 8; i++) {
        const yy = lerp(top, 0, i / 7), side = i % 2 ? 1 : -1;
        sncLight(ctx, cx + side * w * 1.15, yy, w * 0.9, m.smoke, 0.8 * a, 1, 'source-over');
      }
      const beam = (q, q2) => { ctx.beginPath(); ctx.moveTo(cx - w * q, top); ctx.lineTo(cx + w * q, top); ctx.lineTo(cx + w * q2, 24); ctx.lineTo(cx - w * q2, 24); ctx.closePath(); };
      beam(1, 1.25); ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#2a030e'; ctx.fill();
      beam(0.7, 0.88); ctx.globalAlpha = a * 0.95; ctx.fillStyle = m.ember; ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      beam(0.5, 0.62); ctx.globalAlpha = a * 0.7; ctx.fillStyle = m.main; ctx.fill();
      beam(0.2, 0.24); ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#fff2e4'; ctx.fill();
      ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
      ctx.beginPath();
      for (let j = 0; j < 4; j++) { const v = sncFrac(f * 0.05 + j / 4), yy = lerp(top + 60, 0, v), rx = w * lerp(0.75, 0.95, v); ctx.moveTo(cx + rx, yy); ctx.ellipse(cx, yy, rx, rx * 0.16, 0, 0, TAU); }
      sncLightStroke(ctx, 3, m, a * 0.8, { ink: 0 });
      sncLight(ctx, cx, 0, w * 2.4, m.rgb, 0.7 * a, 0.2);
    }
  },
};

function sncRealFinalHit(x, y, dir) {
  Effects.spawn('sncMandalaBurst', { x, y: -90, r0: 28, r1: 360, dark: true, life: 0.65 });
  Effects.spawn('sncMandalaBurst', { x, y: -90, r0: 20, r1: 280, dark: false, life: 0.55 });
  Effects.spawn('sncFloorRing', { x, r1: 580, w: 14, dark: true, life: 0.78 });
  Effects.spawn('sncSmoke', { p: [x, -60], n: 16, r: 420, size: 90, life: 1.1, a: 0.75 });
  sncSparks(x, -40, 26, { dir: -90, spread: 175, speed: 1100, size: 5.4, rgb: SNC_DARK_RGB, life: 0.9 });
  sncSparks(x, -40, 22, { dir: -90, spread: 175, speed: 980, size: 4.8, rgb: SNC_GOLD_RGB, life: 0.85 });
  sncSparks(x, -40, 16, { dir: -90, spread: 175, speed: 900, size: 4.4, rgb: SNC_VIOLET_RGB, life: 0.8 });
  Decals.crack(x, 125, 10, 3);
  if (sncK4()) {
    Kairos.impactFrame(3, { ink: [14, 4, 14], paper: [255, 76, 118] });
    Kairos.wave(x, -50, { amp: 48, r: 720, life: 0.56 });
    Kairos.shot('final', { dir });
    Kairos.bloom(0.9, 0.58);
  }
  Camera.shake(22, 0.52);
  void y;
}

Object.assign(FXP.hitTypes, {
  sncRealFinal: (x, y, dir) => sncRealFinalHit(x, y, dir),
});

Object.assign(FXP.events, {
  sncRealCall(e, G) {
    const F = G.M.fighters[e.slot];
    sncTag(F.x, F.y - 260, 'RUPTURA DO DARKHOLD!', '#ff4d7a', 30);
    Effects.spawn('sncSmoke', { p: [F.x, F.y - 120], n: 14, r: 220, size: 48, life: 0.7, a: 0.7, inward: true });
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 120, r0: 220, r1: 20, dark: true, life: 0.45 });
    Sound.sfx('sncDarkToll', 1);
  },
  sncRealUnleash(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 30, r1: 320, dark: true, life: 0.48 });
    Effects.spawn('sncSmoke', { p: [F.x, F.y - 110], n: 14, r: 300, size: 60, life: 0.8, a: 0.7 });
    Sound.sfx('sncRealOpen', 1);
  },
  sncRealSetup(e) {
    Effects.spawn('sncXCineBg', { life: 7, cx: e.cx, side: e.side, seed: 91 });
    Effects.spawn('sncXCineFront', { life: 7, cx: e.cx, side: e.side });
  },
});

Object.assign(Supreme.extra, {
  sncRealAct1(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.28, 0.8);
    ScreenFX.darkTarget = 0;
    ScreenFX.barsTarget = 1;
    Sound.sfx('sncRealOpen', 1);
    Effects.spawn('sncMandalaBurst', { x: D.x, y: D.y - 110, r0: 30, r1: 250, dark: true, life: 0.45 });
    if (sncK4()) {
      Kairos.grade({ sat: 1.1, tint: [1.12, 0.86, 1.06], contrast: 1.16 }, 4.2, 0.8);
      Kairos.shot({ dur: 0.55, zoom: [[0, 0.08], [0.3, 0.14], [0.55, 0]], dutch: [[0, -2.6 * A.face], [0.55, 0]] });
    }
    Camera.shake(11, 0.3);
  },
  sncRealSlash(e, G, A, D) {
    const step = (e && e.o && e.o.step) || 1;
    Sound.sfx('sncRealSlash', 1, { pitch: 0.95 + step * 0.12 });
    sncSparks(D.x, D.y - 110, 20, { spread: 360, speed: 640, rgb: step === 1 ? SNC_GOLD_RGB : SNC_DARK_RGB });
    if (sncK4()) {
      Kairos.impactFrame(2, { ink: [16, 4, 14], paper: step === 1 ? [255, 224, 140] : [255, 110, 150] });
      Kairos.shot({ dur: 0.4, zoom: [[0, 0.1], [0.4, 0]], dutch: [[0, (step === 1 ? 3.2 : -3.6) * A.face], [0.4, 0]] });
    }
    Camera.shake(10, 0.24);
  },
  sncRealAct2(e, G, A, D) {
    Sound.sfx('sncDarkToll', 1);
    Effects.spawn('sncFloorRing', { x: D.x, r1: 320, w: 11, dark: true, life: 0.55 });
    Effects.spawn('sncSmoke', { p: [D.x, D.y - 120], n: 12, r: 260, size: 56, life: 0.8, a: 0.6 });
    if (sncK4()) {
      Kairos.wave(D.x, D.y - 120, { amp: 26, r: 620, life: 0.5 });
      Kairos.shot({ dur: 0.65, zoom: [[0, -0.08], [0.4, -0.12], [0.65, 0]] });
    }
    Camera.shake(12, 0.34);
    void A;
  },
  sncRealCrushHit(e, G, A, D) {
    Sound.sfx('sncDarkHit', 1);
    Effects.spawn('sncImpact', { x: D.x, y: D.y - 120, dir: A.face, big: 2, dark: true, life: 0.42 });
    Effects.spawn('sncMandalaBurst', { x: D.x, y: D.y - 120, r0: 18, r1: 210, dark: true, life: 0.36 });
    sncSparks(D.x, D.y - 120, 20, { spread: 360, speed: 640, rgb: SNC_VIOLET_RGB });
    Camera.shake(13, 0.28);
  },
  sncRealAct3(e, G, A, D) {
    Sound.sfx('sncDarkToll', 1, { pitch: 0.78 });
    ScreenFX.doFlash(0.42, SNC_DARK_RGB);
    if (sncK4()) {
      Kairos.grade({ sat: 1.05, tint: [1.2, 0.76, 0.9], contrast: 1.22 }, 1.8, 0.85);
      Kairos.shot({ dur: 0.7, zoom: [[0, -0.14], [0.5, -0.18], [0.7, 0]], panY: [[0, -44], [0.7, 0]] });
    }
    void A; void D;
  },
  sncRealFinalPre(e, G, A, D) {
    Effects.spawn('speedlines', { dir: 1, vertical: true, life: 0.28, n: 16, alpha: 0.45 });
    if (sncK4()) {
      Kairos.ramp(0.36, 0.26);
      Kairos.blur(D.x, D.y - 100, 0.5, 0.36);
    }
    void A;
  },
  sncRealSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (sncK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.9, 0.8);
    Effects.spawn('sncSmoke', { p: [A.x, A.y - 100], n: 8, r: 120, size: 40, life: 0.9, a: 0.45 });
    sncSparks(A.x, A.y - 100, 12, { spread: 360, speed: 300, rgb: SNC_GOLD_RGB });
    Sound.sfx('sncDarkEnd', 0.8);
  },
});
