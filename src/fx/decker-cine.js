// Leva das Mergies — supremo em 3 atos de Detetive Decker: CASO ENCERRADO (CINE.dckCaseClosed).
//  - Tela cheia (dckCineView via ctx.getTransform()): beco noir de Los Angeles sob chuva inclinada, silhuetas de
//    prédios e viaturas, holofote policial travado no suspeito e sirenes alternando azul e vermelho.
//  - Ato 1 (f 0..38): Holofote policial trava o suspeito; fita policial e sirenes iluminam a cena.
//  - Ato 2 (f 36..156): Sequência CQC de bastão com Dutch angles azul/vermelho culminando nas algemas de aço fechando.
//  - Ato 3 (f 156..248): A detetive derruba o suspeito algemado e o carimbo "CASO ENCERRADO" fecha a cena.
'use strict';

const dckCineOn = M => M && M.cine && M.cine.id === 'dckCaseClosed';
const dckCineF = env => env.M.cine.f + (env.alpha || 0);

function dckCineView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return {
    top: Math.min(-320, (H * 0.08 - T.f) / T.d),
    bot: Math.max(40, (H - T.f) / T.d + 80),
    x: u => (u * W - T.e) / T.a,
    x0: -T.e / T.a - 340,
    x1: (W - T.e) / T.a + 340,
  };
}

// ==================== CAMADA DE FUNDO: BECO NOIR, CHUVA, SIRENES E HOLOFOTE POLICIAL ====================
FXD.dckXCineBack = {
  layer: 'back', life: 6.5,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!dckCineOn(M)) { e.life = age; return; }
    const f = dckCineF(env);
    const on = clamp(f / 8, 0, 1) * (1 - clamp((f - 224) / 22, 0, 1));
    if (on < 0.01) return;

    const V = dckCineView(ctx), top = V.top, x0 = V.x0, x1 = V.x1, w = x1 - x0;
    const cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;
    const sirenBlue = Math.floor(f / 10) % 2 === 0;

    ctx.save();
    ctx.globalAlpha = on;

    // 1) Céu noturno noir de Los Angeles com reflexo alternado de sirene azul / vermelha
    const sky = ctx.createLinearGradient(0, top, 0, 20);
    sky.addColorStop(0, '#070a12');
    sky.addColorStop(0.58, sirenBlue ? '#10203a' : '#2e111b');
    sky.addColorStop(1, sirenBlue ? '#1c3b68' : '#4a1824');
    ctx.fillStyle = sky;
    ctx.fillRect(x0, top * 2.2, w, -top * 2.2 + V.bot);

    // Silhuetas de prédios noir e janelas acesas ao fundo
    const bldgs = [
      [0.06, 0.14, 0.62], [0.22, 0.16, 0.78], [0.42, 0.15, 0.56],
      [0.62, 0.17, 0.74], [0.84, 0.15, 0.66],
    ];
    for (const [u, bwU, hU] of bldgs) {
      const bx = V.x(u), bw = Math.max(60, w * bwU * 0.5), bh = -top * hU;
      dckInkFill(ctx, [[bx - bw, 4], [bx + bw, 4], [bx + bw, -bh], [bx - bw, -bh]], '#0d121c', 2.8);
      ctx.fillStyle = 'rgba(255,232,160,0.22)';
      for (let wy = -bh + 24; wy < -36; wy += 34) {
        for (let wx = bx - bw + 14; wx < bx + bw - 18; wx += 26) {
          if (((Math.round(wx + wy)) & 3) === 0) ctx.fillRect(wx, wy, 10, 14);
        }
      }
    }

    // Halos alternados das viaturas nas bordas da tela (azul à esquerda, vermelho à direita)
    dckGlow(ctx, V.x(0.14), -74, 210, DCK_BLUE_RGB, (sirenBlue ? 0.62 : 0.18) * on);
    dckGlow(ctx, V.x(0.86), -74, 210, DCK_RED_RGB, (sirenBlue ? 0.18 : 0.62) * on);

    // 2) Holofote policial travado no suspeito
    const spotSweep = f < 16 ? lerp(-160, 0, Ease.o(f / 16)) : 0;
    const sx = cx + spotSweep;
    const sg = ctx.createLinearGradient(sx, top * 1.1, sx, 0);
    sg.addColorStop(0, 'rgba(235,248,255,0.58)');
    sg.addColorStop(0.75, 'rgba(166,220,255,0.24)');
    sg.addColorStop(1, 'rgba(166,220,255,0.05)');
    ctx.fillStyle = sg;
    poly(ctx, [[sx - 44, top * 1.2], [sx + 44, top * 1.2], [sx + 150, 8], [sx - 150, 8]]);
    ctx.closePath(); ctx.fill();

    // 3) Chuva noir inclinada
    ctx.strokeStyle = 'rgba(205,230,255,0.26)';
    ctx.lineWidth = 1.6;
    const rr = rng(71);
    for (let i = 0; i < 42; i++) {
      const rx = V.x(rr()) + ((env.time * 180 + i * 37) % 120) - 60;
      const ry = top + ((env.time * 920 + rr() * 700) % (-top + 40));
      poly(ctx, [[rx, ry], [rx - 10, ry + 34]]); ctx.stroke();
    }

    // Asfalto molhado refletindo azul e vermelho
    dckFill(ctx, [[x0, 0], [x1, 0], [x1, V.bot], [x0, V.bot]], '#0c1018', DCK_INK, 2.8);
    ctx.fillStyle = sirenBlue ? 'rgba(43,140,255,0.16)' : 'rgba(230,57,70,0.16)';
    ctx.beginPath(); ctx.ellipse(sx, 8, 155, 22, 0, 0, TAU); ctx.fill();

    ctx.restore();
  },
};

// Camada frontal da prisão, com algemas e carimbo do caso.
FXD.dckXCineFront = {
  layer: 'front', life: 6.5,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!dckCineOn(M)) { e.life = age; return; }
    const f = dckCineF(env), cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;
    const V = dckCineView(ctx);

    // Ato 2 fim (f 132..164): Algemas de aço monumentais fechando no suspeito
    if (f >= 132 && f <= 166) {
      const lock = Ease.o(clamp((f - 132) / 8, 0, 1));
      const fade = 1 - clamp((f - 154) / 12, 0, 1);
      const sep = lerp(84, 24, lock);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(cx, -96);
      for (const sgnX of [-1, 1]) {
        ctx.strokeStyle = DCK_INK; ctx.lineWidth = 11;
        circle(ctx, sgnX * sep, 0, 28); ctx.stroke();
        ctx.strokeStyle = DCK_STEEL_HI; ctx.lineWidth = 5.5;
        circle(ctx, sgnX * sep, 0, 28); ctx.stroke();
      }
      ctx.strokeStyle = DCK_GOLD_HI; ctx.lineWidth = 4;
      poly(ctx, [[-sep + 24, 0], [sep - 24, 0]]); ctx.stroke();
      ctx.restore();
    }

    // Ato 3 carimbo (f 206..244): Carimbo carmesim "CASO ENCERRADO" batendo na tela!
    if (f >= 206 && f <= 246) {
      const slam = Ease.o(clamp((f - 206) / 7, 0, 1));
      const fade = 1 - clamp((f - 230) / 16, 0, 1);
      const sc = lerp(2.15, 1.0, slam);
      const sx = V.x(0.5), sy = V.top * 0.44;
      ctx.save();
      ctx.globalAlpha = fade * 0.94;
      ctx.translate(sx, sy);
      ctx.rotate(-0.14);
      ctx.scale(sc, sc);
      // Moldura dupla do carimbo policial carmesim
      dckFill(ctx, [[-215, -48], [215, -48], [215, 48], [-215, 48]], 'rgba(20,6,10,0.68)', DCK_RED, 6.5);
      ctx.strokeStyle = DCK_RED_HI; ctx.lineWidth = 2.4;
      ctx.strokeRect(-204, -38, 408, 76);
      ctx.font = '900 54px "Bebas Neue", Impact, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.strokeStyle = DCK_INK;
      ctx.strokeText('CASO ENCERRADO', 0, 3);
      ctx.fillStyle = DCK_RED_HI;
      ctx.fillText('CASO ENCERRADO', 0, 3);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
    }
  },
};

function dckXFinalHit(x, y, dir) {
  Effects.spawn('dckShockRing', { x, r1: 185, w: 6, rgb: '174,184,194', life: 0.42 });
  dckSparks(x, y + 70, 10, { dir: -90, spread: 160, speed: 370, size: 2.8, rgb: DCK_GOLD_RGB });
  Particles.burst(PT.DUST, x, -4, 15, { dir: -90, spread: 130, speed: 275, size: 14, life: 0.42, alpha: 0.56, rgb: [157, 168, 184] });
  if (dckK4()) {
    Kairos.impactFrame(2, { ink: [10, 14, 24], paper: [219, 232, 246] });
    Kairos.shot('slam', { dir });
  }
  Camera.shake(12, 0.28);
}

Object.assign(FXP.hitTypes, { dckXFinal: dckXFinalHit });

Object.assign(FXP.moves, {
  dckXCall(F, view) {
    const h = view && view.S ? view.S.head : [F.x, F.y - 150];
    Effects.spawn('ring', { p: h, r0: 160, r1: 10, w: 5.5, color: DCK_BLUE_RGB, life: 0.28 });
    Effects.spawn('dckBadgeBurst', { x: F.x + F.face * 34, y: F.y - 108, life: 0.44 });
  },
});

Object.assign(FXP.events, {
  dckXSetup(e) {
    Effects.spawn('dckXCineBack', { life: 6.5, cx: e.cx, side: e.side, seed: 43 });
    Effects.spawn('dckXCineFront', { life: 6.5, cx: e.cx, side: e.side });
  },
  dckXBonusDmg(e) {
    dckSparks(e.px, e.py, 14, { spread: 360, speed: 380, rgb: DCK_GOLD_RGB });
    dckTag(e.px, e.py - 32, 'LEITURA DO CASO', DCK_GOLD_HI, 22);
  },
});

Object.assign(Supreme.extra, {
  dckXSpotlight(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.32, 0.8);
    ScreenFX.darkTarget = 0;
    ScreenFX.barsTarget = 1;
    Sound.sfx('dckSiren', 0.92);
    Sound.sfx('dckBadgeChime', 0.85);
    Effects.spawn('dckShockRing', { x: D.x, r1: 260, w: 9, rgb: DCK_BLUE_RGB, life: 0.48 });
    if (dckK4()) {
      Kairos.grade({ sat: 1.08, tint: [0.88, 0.96, 1.16], contrast: 1.14 }, 3.8, 0.78);
      Kairos.shot({ dur: 0.52, zoom: [[0, 0.08], [0.25, 0.14], [0.52, 0]], dutch: [[0, -2.4 * A.face], [0.52, 0]] });
    }
    Camera.shake(10, 0.28);
  },
  dckXSirenBeat(e, G, A, D) {
    Sound.sfx('dckSiren', 0.78, { pitch: 1.08 });
    void A; void D;
  },
  dckXStrikeFx(e, G, A, D) {
    const step = (e && e.o && e.o.step) || (e && e.step) || 1;
    const rgb = step === 4 ? DCK_GOLD_RGB : step % 2 ? DCK_BLUE_RGB : DCK_RED_RGB;
    const dutch = (step % 2 ? -3.2 : 3.4) * A.face;
    dckSparks(D.x, D.y - 90, 14 + step * 4, { dir: -90, spread: 165, speed: 520 + step * 70, size: 4.0, rgb });
    Effects.spawn('ring', { p: [D.x, D.y - 96], r0: 10, r1: 120 + step * 24, w: 5.5, color: rgb, life: 0.26 });
    if (dckK4()) {
      Kairos.impactFrame(2, { ink: [10, 14, 24], paper: step % 2 ? [190, 228, 255] : [255, 200, 208] });
      Kairos.shot({ dur: 0.36, zoom: [[0, 0.08 + step * 0.015], [0.36, 0]], dutch: [[0, dutch], [0.36, 0]] });
    }
    Camera.shake(8 + step * 2, 0.22);
  },
  dckXRestrain(e, G, A, D) {
    Sound.sfx('dckCuffSnap', 0.5, { pitch: 0.84 });
    if (dckK4()) {
      Kairos.ramp(0.38, 0.28);
      Kairos.blur(D.x, D.y - 96, 0.42, 0.32);
    }
  },
  dckXStamp(e, G, A) {
    Sound.sfx('dckBatonHeavy', 0.95, { pitch: 0.78 });
    Camera.shake(12, 0.26);
    void A;
  },
  dckXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (dckK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.9, 0.8);
    Sound.sfx('dckBadgeChime', 0.72);
    void A;
  },
});
