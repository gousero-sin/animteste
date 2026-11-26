// Leva das Mergies — Ultimate Real em 3 Atos de Sanctum: RUPTURA DO DARKHOLD (CINE.sncRealUlt).
//  - Tela cheia via ctx.getTransform() (`sncCineView`): Dimensão Espelhada fraturada em planos geométricos,
//    astrolábios arcanos gigantes girando, 4 portais carmesim-dourados cercando o rival e o Darkhold Colossal
//    rasgando o céu inteiro acima da arena!
//  - Ato 1 (f 0..74): A Dimensão Espelhada dobra-se ao redor do oponente; 4 portais abrem-se em quadrado e disparam
//    dois golpes cruzados de chicote dimensional.
//  - Ato 2 (f 75..170): Engrenagens de mandalas carmesins-violetas colossais comprimem o espaço com gavinhas proibidas.
//  - Ato 3 (f 171..266): O Grimório Darkhold Colossal abre-se devorando o firmamento, dispara um impactFrame preto-e-carmesim
//    de 3 quadros e desaba em um colapso dimensional devastador (330 de dano total)!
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

// Fundo de tela cheia: Dimensão Espelhada + Astrolábio Carmesim-Ouro + O Darkhold Colossal devorando o céu!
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

    // Céu abissal carmesim-violeta cobrindo toda a viewport
    const bg = ctx.createLinearGradient(0, V.top, 0, V.bot);
    bg.addColorStop(0, act3 > 0.2 ? '#12020b' : '#090616');
    bg.addColorStop(0.55, act2 > 0.2 ? '#29071d' : '#14122e');
    bg.addColorStop(1, '#1a0612');
    ctx.fillStyle = bg;
    ctx.fillRect(V.x0, V.top - 120, V.x1 - V.x0, V.bot - V.top + 240);

    // Prismas geométricos da Dimensão Espelhada flutuando e dobrando
    const rr = rng(e.seed || 91);
    for (let i = 0; i < 16; i++) {
      const px = lerp(V.x0 + 120, V.x1 - 120, rr());
      const py = lerp(V.top + 40, V.bot - 60, rr());
      const sz = 55 + rr() * 95;
      const rot = rr() * TAU + t * (i % 2 ? 0.35 : -0.35) + act2 * 0.8;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.globalAlpha = fade * (0.28 + act2 * 0.22);
      sncFill(
        ctx,
        [[-sz, -sz * 0.45], [sz * 0.65, -sz * 0.72], [sz * 0.9, sz * 0.42], [-sz * 0.55, sz * 0.78]],
        i % 3 === 0 ? 'rgba(92,16,58,0.48)' : 'rgba(28,36,84,0.45)',
        i % 2 ? 'rgba(255,188,56,0.52)' : 'rgba(230,28,70,0.56)',
        2.0
      );
      ctx.restore();
    }

    // Astrolábio colossal de mandalas carmesim-ouro girando atrás da vítima
    ctx.globalAlpha = fade * 0.92;
    drawSncMandala(ctx, cx, midY, 220 + act2 * 95, t * 1.1, SNC_PAL_DARK, fade * 0.85, 1);
    drawSncMandala(ctx, cx, midY, 155 + act2 * 55, -t * 1.8, SNC_PAL_GOLD, fade * 0.78, 0);

    // Os 4 portais monumentais cercando o rival (Atos 1 e 2)
    if (f < 210) {
      const pAlpha = fade * clamp((210 - f) / 22, 0, 1);
      const spread = lerp(220, 140, act2);
      const pts = [
        [cx - spread, -190], [cx + spread, -190],
        [cx - spread * 0.85, -80], [cx + spread * 0.85, -80],
      ];
      for (let i = 0; i < pts.length; i++) {
        sncDrawPortalRing(ctx, pts[i][0], pts[i][1], 40, 72, t * (i % 2 ? 1.8 : -1.8) + i, i % 2 === 0 || act2 > 0.3, pAlpha);
      }
    }

    // Ato 3: O DARKHOLD COLOSSAL rasga e devora o céu inteiro acima da arena!
    if (act3 > 0.02) {
      const k = Ease.back(act3), by = V.top + 145;
      const bw = 340 * k, bh = 160 * k;
      ctx.save();
      ctx.translate(cx, by);
      sncGlow(ctx, 0, 0, 440 * k, SNC_DARK_RGB, 0.55 * fade);
      sncGlow(ctx, 0, 0, 320 * k, SNC_VIOLET_RGB, 0.42 * fade);
      // Capa colossal aberta em asas sombrias
      sncFill(ctx, [
        [-bw, -bh * 0.78], [-18, -bh * 0.48], [18, -bh * 0.48], [bw, -bh * 0.78],
        [bw * 0.9, bh * 0.88], [18, bh * 0.55], [-18, bh * 0.55], [-bw * 0.9, bh * 0.88],
      ], '#12040c', '#ff3062', 4.2);
      // Páginas abertas incandescentes
      sncFill(ctx, [[-bw * 0.86, -bh * 0.62], [-14, -bh * 0.38], [-14, bh * 0.44], [-bw * 0.8, bh * 0.72]], '#2c0b1a', '#12040c', 2.4);
      sncFill(ctx, [[bw * 0.86, -bh * 0.62], [14, -bh * 0.38], [14, bh * 0.44], [bw * 0.8, bh * 0.72]], '#3a0e22', '#12040c', 2.4);
      // Olho proibido do Darkhold no centro das páginas
      ctx.fillStyle = '#ff244e';
      ctx.beginPath(); ctx.ellipse(0, 0, 44 * k, 22 * k, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff0f4';
      ctx.beginPath(); ctx.ellipse(0, 0, 12 * k, 20 * k, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // Piso espelhado com rachaduras carmesim-ouro
    ctx.strokeStyle = act2 > 0.3 ? '#ff3a66' : '#ffbc38';
    ctx.lineWidth = 3.2;
    poly(ctx, [[V.x0, 2], [V.x1, 2]]); ctx.stroke();
    ctx.restore();
  },
};

// Camada frontal: feixes entre portais, gavinhas proibidas do Darkhold e colapso final em tela cheia!
FXD.sncXCineFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    if (!sncCineOn(env.M)) { e.life = Math.min(e.life, age + 0.08); return; }
    const f = sncCineF(env), V = sncCineView(ctx);
    const cx = e.cx || 0;

    // Ato 1 e 2: cortes de chicote atravessando os 4 portais
    if (f >= 32 && f <= 66) {
      const a = Math.sin(clamp((f - 32) / 34, 0, 1) * Math.PI);
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = '#ff2854'; ctx.lineWidth = 10;
      poly(ctx, [[cx - 240, -200], [cx + 240, -60]]); ctx.stroke();
      poly(ctx, [[cx + 240, -200], [cx - 240, -60]]); ctx.stroke();
      ctx.strokeStyle = '#fff0c4'; ctx.lineWidth = 3.5;
      poly(ctx, [[cx - 240, -200], [cx + 240, -60]]); ctx.stroke();
      poly(ctx, [[cx + 240, -200], [cx - 240, -60]]); ctx.stroke();
      ctx.restore();
    }

    // Ato 3: Feixe cataclísmico do Darkhold Colossal rasgando do céu ao solo no instante do impacto final!
    if (f >= SNC_REAL_FINAL - 8 && f <= SNC_REAL_FINAL + 34) {
      const u = clamp((f - (SNC_REAL_FINAL - 8)) / 42, 0, 1);
      const a = Math.sin(u * Math.PI), w = (145 + Math.sin(f * 1.2) * 20) * (1 - u * 0.45);
      ctx.save();
      ctx.globalAlpha = a * 0.94;
      sncFill(ctx, [[cx - w, V.top - 40], [cx + w, V.top - 40], [cx + w * 1.25, 24], [cx - w * 1.25, 24]], '#e61c46', '#12040c', 4);
      sncFill(ctx, [[cx - w * 0.56, V.top - 40], [cx + w * 0.56, V.top - 40], [cx + w * 0.7, 24], [cx - w * 0.7, 24]], '#b842ff', null);
      sncFill(ctx, [[cx - w * 0.24, V.top - 40], [cx + w * 0.24, V.top - 40], [cx + w * 0.28, 24], [cx - w * 0.28, 24]], '#fff5d6', null);
      ctx.restore();
    }
  },
};

function sncRealFinalHit(x, y, dir) {
  Effects.spawn('sncMandalaBurst', { x, y: -90, r0: 28, r1: 360, dark: true, life: 0.65 });
  Effects.spawn('sncMandalaBurst', { x, y: -90, r0: 20, r1: 280, dark: false, life: 0.55 });
  Effects.spawn('sncFloorRing', { x, r1: 580, w: 14, dark: true, life: 0.78 });
  sncSparks(x, -40, 32, { dir: -90, spread: 175, speed: 920, size: 5.4, rgb: SNC_DARK_RGB });
  sncSparks(x, -40, 24, { dir: -90, spread: 175, speed: 820, size: 4.8, rgb: SNC_GOLD_RGB });
  sncSparks(x, -40, 18, { dir: -90, spread: 175, speed: 740, size: 4.4, rgb: SNC_VIOLET_RGB });
  Decals.crack(x, 125, 10, 3);
  if (sncK4()) {
    Kairos.impactFrame(3, { ink: [14, 4, 14], paper: [255, 76, 118] });
    Kairos.wave(x, -50, { amp: 48, r: 720, life: 0.56 });
    Kairos.shot('final', { dir });
    Kairos.bloom(0.9, 0.58);
  }
  Camera.shake(22, 0.52);
}

Object.assign(FXP.hitTypes, {
  sncRealFinal: (x, y, dir) => sncRealFinalHit(x, y, dir),
});

Object.assign(FXP.events, {
  sncRealCall(e, G) {
    const F = G.M.fighters[e.slot];
    sncTag(F.x, F.y - 260, 'RUPTURA DO DARKHOLD!', '#ff4d7a', 30);
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 120, r0: 220, r1: 20, dark: true, life: 0.45 });
    Sound.sfx('sncDarkToll', 1);
  },
  sncRealUnleash(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 30, r1: 320, dark: true, life: 0.48 });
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
      Kairos.grade({ sat: 1.18, tint: [1.14, 0.86, 1.08], contrast: 1.14 }, 4.2, 0.8);
      Kairos.shot({ dur: 0.55, zoom: [[0, 0.08], [0.3, 0.14], [0.55, 0]], dutch: [[0, -2.6 * A.face], [0.55, 0]] });
    }
    Camera.shake(11, 0.3);
  },
  sncRealSlash(e, G, A, D) {
    const step = (e && e.o && e.o.step) || 1;
    Sound.sfx('sncRealSlash', 1, { pitch: 0.95 + step * 0.12 });
    sncSparks(D.x, D.y - 110, 18, { spread: 360, speed: 560, rgb: step === 1 ? SNC_GOLD_RGB : SNC_DARK_RGB });
    if (sncK4()) {
      Kairos.impactFrame(2, { ink: [16, 4, 14], paper: step === 1 ? [255, 224, 140] : [255, 110, 150] });
      Kairos.shot({ dur: 0.4, zoom: [[0, 0.1], [0.4, 0]], dutch: [[0, (step === 1 ? 3.2 : -3.6) * A.face], [0.4, 0]] });
    }
    Camera.shake(10, 0.24);
  },
  sncRealAct2(e, G, A, D) {
    Sound.sfx('sncDarkToll', 1);
    Effects.spawn('sncFloorRing', { x: D.x, r1: 320, w: 11, dark: true, life: 0.55 });
    if (sncK4()) {
      Kairos.wave(D.x, D.y - 120, { amp: 26, r: 620, life: 0.5 });
      Kairos.shot({ dur: 0.65, zoom: [[0, -0.08], [0.4, -0.12], [0.65, 0]] });
    }
    Camera.shake(12, 0.34);
    void A;
  },
  sncRealCrushHit(e, G, A, D) {
    Sound.sfx('sncDarkHit', 1);
    Effects.spawn('sncMandalaBurst', { x: D.x, y: D.y - 120, r0: 18, r1: 210, dark: true, life: 0.36 });
    sncSparks(D.x, D.y - 120, 20, { spread: 360, speed: 600, rgb: SNC_VIOLET_RGB });
    Camera.shake(13, 0.28);
    void A;
  },
  sncRealAct3(e, G, A, D) {
    Sound.sfx('sncDarkToll', 1, { pitch: 0.78 });
    ScreenFX.doFlash(0.42, SNC_DARK_RGB);
    if (sncK4()) {
      Kairos.grade({ sat: 1.24, tint: [1.2, 0.78, 0.96], contrast: 1.18 }, 1.8, 0.85);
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
    sncSparks(A.x, A.y - 100, 12, { spread: 360, speed: 300, rgb: SNC_GOLD_RGB });
    Sound.sfx('sncDarkEnd', 0.8);
  },
});
