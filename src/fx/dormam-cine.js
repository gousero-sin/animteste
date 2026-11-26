// Domínio da Dimensão Negra — supremo em 3 atos de Dormam: DOMÍNIO DA DIMENSÃO NEGRA (CINE.drmDomain).
//  - Tela cheia (drmCineView via ctx.getTransform()): arrasta a arena inteira para a Dimensão Negra com galáxias
//    espirais do vazio, cubos cósmicos magenta/violeta flutuantes e a presença colossal flamejante de Dormam ao fundo.
//  - Ato 1 (f 0..72): Estilhaçamento da realidade e captura do rival no plano fraturado da Dimensão Negra.
//  - Ato 2 (f 72..174): Duas Mãos Flamejantes Colossais da Dimensão Negra esmagam o rival em 3 golpes sincronizados
//    (f 84, 118, 152) com Dutch angles e impact frames violeta-magenta.
//  - Ato 3 (f 174..264): Eclipse 闇 da Dimensão Negra e desintegração planar total da realidade em f = 204!
'use strict';

const drmCineOn = M => M && M.cine && M.cine.id === 'drmDomain';
const drmCineF = env => env.M.cine.f + (env.alpha || 0);

function drmCineView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return {
    top: Math.min(-340, (H * 0.08 - T.f) / T.d),
    bot: Math.max(50, (H - T.f) / T.d + 90),
    x: u => (u * W - T.e) / T.a,
    x0: -T.e / T.a - 360,
    x1: (W - T.e) / T.a + 360,
  };
}

// Cubo cósmico fraturado flutuante da Dimensão Negra
function drmDrawFloatingCube(ctx, x, y, sz, ang, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const pts = [
    [-sz, -sz * 0.58], [0, -sz * 1.16], [sz, -sz * 0.58],
    [sz, sz * 0.58], [0, sz * 1.16], [-sz, sz * 0.58],
  ];
  drmFill(ctx, pts, fill, DRM_INK, 2.8);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2.0;
  poly(ctx, [[0, -sz * 1.12], [0, 0], [sz * 0.96, -sz * 0.55]]); ctx.stroke();
  poly(ctx, [[0, 0], [-sz * 0.96, -sz * 0.55]]); ctx.stroke();
  poly(ctx, [[0, 0], [0, sz * 1.12]]); ctx.stroke();
  ctx.restore();
}

// Galáxia espiral do vazio no céu da Dimensão Negra
function drmDrawVoidGalaxy(ctx, x, y, R, rot, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, 0.48);
  drmGlow(ctx, 0, 0, R * 1.4, DRM_MAG_RGB, 0.42 * alpha);
  for (let arm = 0; arm < 3; arm++) {
    ctx.strokeStyle = arm % 2 ? DRM_MAG_HI : DRM_TRIM_HI;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, a = arm * (TAU / 3) + u * 3.8, r = u * R;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = DRM_VOID; circle(ctx, 0, 0, R * 0.16); ctx.fill();
  ctx.strokeStyle = DRM_CORE; ctx.lineWidth = 2.5; circle(ctx, 0, 0, R * 0.18); ctx.stroke();
  ctx.restore();
}

// Mão Colossal Flamejante da Dimensão Negra (Ato 2)
function drmDrawColossalHand(ctx, x, y, side, close, pulse) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  drmGlow(ctx, 0, 0, 175 + pulse * 45, DRM_MAG_RGB, 0.58);
  const spread = lerp(1.0, 0.42, close);
  // Antebraço & palma flamejante de obsidiana com fogo magenta
  drmInkFill(ctx, [
    [-210, -48], [-52, -56], [12, -88 * spread], [84, -68 * spread], [28, -32 * spread],
    [104, -22 * spread], [32, -2], [108, 22 * spread], [26, 30 * spread],
    [76, 70 * spread], [6, 86 * spread], [-56, 56], [-210, 48],
  ], DRM_ARMOR, 4.0);
  // Chamas magenta crepitando ao longo dos dedos colossais
  drmFill(ctx, [
    [-165, -24], [-38, -34], [62, -54 * spread], [18, -16 * spread],
    [82, 0], [18, 16 * spread], [58, 52 * spread], [-42, 34], [-165, 24],
  ], DRM_MAG, null);
  // Runas geométricas brilhantes na palma
  ctx.strokeStyle = DRM_CORE;
  ctx.lineWidth = 3.2;
  poly(ctx, [[-110, 0], [-20, -26], [18, 0], [-20, 26], [-110, 0]]);
  ctx.stroke();
  ctx.restore();
}

// ==================== CAMADA DE FUNDO: A DIMENSÃO NEGRA EM TELA CHEIA ====================
FXD.drmXCineBack = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!drmCineOn(M)) { e.life = age; return; }
    const f = drmCineF(env);
    const on = clamp(f / 10, 0, 1) * (1 - clamp((f - 236) / 26, 0, 1));
    if (on < 0.01) return;

    const V = drmCineView(ctx), top = V.top, x0 = V.x0, x1 = V.x1, w = x1 - x0;
    const cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;
    const act3 = clamp((f - 174) / 14, 0, 1);
    const t = env.time || age;

    ctx.save();
    ctx.globalAlpha = on;

    // 1) CÉU OPACO DA DIMENSÃO NEGRA EM TELA CHEIA
    const sky = ctx.createLinearGradient(0, top, 0, 20);
    sky.addColorStop(0, '#040108');
    sky.addColorStop(0.45, mixHex('#1c0638', '#330854', act3));
    sky.addColorStop(0.85, mixHex('#4a0a78', '#8713b8', act3));
    sky.addColorStop(1, '#12031f');
    ctx.fillStyle = sky;
    ctx.fillRect(x0, top * 2.2, w, -top * 2.2 + V.bot);

    // 2) GALÁXIAS ESPIRAIS DO VAZIO
    drmDrawVoidGalaxy(ctx, V.x(0.22), top * 0.62, -top * 0.34, t * 0.45, 0.78 * on);
    drmDrawVoidGalaxy(ctx, V.x(0.78), top * 0.56, -top * 0.38, -t * 0.38, 0.78 * on);

    // 3) GRADE PLANAR FRATURADA NO HORIZONTE
    ctx.strokeStyle = 'rgba(232,56,255,0.22)';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 9; i++) {
      const u = i / 8, gx = V.x(u);
      poly(ctx, [[gx, 0], [lerp(cx, gx, 0.45), top * 0.95]]);
      ctx.stroke();
    }

    // 4) CUBOS CÓSMICOS FLUTUANTES DA DIMENSÃO NEGRA
    for (let i = 0; i < 10; i++) {
      const u = (i + 0.5) / 10;
      const bx = V.x(u) + Math.sin(t * 1.1 + i * 1.7) * 28;
      const by = top * (0.2 + ((i * 37) % 62) / 100) + Math.cos(t * 1.4 + i) * 18;
      const sz = 16 + (i % 4) * 11;
      drmDrawFloatingCube(ctx, bx, by, sz, t * (i % 2 ? 0.6 : -0.5) + i, i % 2 ? DRM_ARMOR : DRM_MAG_DEEP, DRM_MAG_HI);
    }

    // 5) ATO 3: ECLIPSE COLOSSAL DA DIMENSÃO NEGRA COM GLIFO 闇 (f 170..260)
    if (f >= 170) {
      const ek = Ease.o(clamp((f - 170) / 16, 0, 1));
      const ey = top * 0.52, er = Math.min(205, -top * 0.38) * ek;
      drmGlow(ctx, cx, ey, er * 2.3, DRM_MAG_RGB, 0.78 * on);
      ctx.fillStyle = DRM_MAG; circle(ctx, cx, ey, er + 10); ctx.fill();
      ctx.fillStyle = DRM_VOID; circle(ctx, cx, ey, er); ctx.fill();
      ctx.strokeStyle = DRM_CORE; ctx.lineWidth = 4; circle(ctx, cx, ey, er * 0.84); ctx.stroke();
      ctx.font = `700 ${Math.round(er * 0.92)}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(232,56,255,0.48)';
      ctx.fillText('闇', cx, ey + 4);
      ctx.textBaseline = 'alphabetic';
    }

    // Chão de obsidiana fraturada flutuando sobre o abismo
    drmFill(ctx, [[x0, 0], [x1, 0], [x1, V.bot], [x0, V.bot]], '#0c0416', DRM_MAG, 3.2);

    // Anel planar brilhante sob a vítima
    ctx.save();
    ctx.translate(cx, -148);
    ctx.rotate(t * 1.9);
    const hex = [];
    for (let i = 0; i < 6; i++) hex.push([Math.cos(i / 6 * TAU) * 124, Math.sin(i / 6 * TAU) * 124]);
    drmFill(ctx, hex, 'rgba(108,16,153,0.18)', DRM_MAG_HI, 3.2);
    ctx.restore();

    ctx.restore();
  },
};

// ==================== CAMADA FRONTAL: MÃOS COLOSSAIS DO ATO 2 + DESINTEGRAÇÃO DO ATO 3 ====================
FXD.drmXCineFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!drmCineOn(M)) { e.life = age; return; }
    const f = drmCineF(env), cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;

    // ATO 2 (f 70..168): Mãos Flamejantes Colossais esmagando dos dois lados nos 3 golpes [84, 118, 152]
    if (f >= 70 && f <= 168) {
      const enter = Ease.o(clamp((f - 70) / 10, 0, 1));
      const exit = 1 - clamp((f - 158) / 10, 0, 1);
      let slam = 0;
      for (const sf of [84, 118, 152]) {
        if (f >= sf - 12 && f <= sf + 12) {
          slam = Math.max(slam, f <= sf ? Ease.i2((f - (sf - 12)) / 12) : Ease.o(1 - (f - sf) / 12));
        }
      }
      const gap = lerp(245, 58, slam);
      ctx.save();
      ctx.globalAlpha = enter * exit * 0.96;
      drmDrawColossalHand(ctx, cx - gap, -150, 1, slam, slam);
      drmDrawColossalHand(ctx, cx + gap, -150, -1, slam, slam);
      ctx.restore();
    }

    // ATO 3 (f 176..234): Convergência e Desintegração Total da Realidade!
    if (f >= 176 && f <= 236) {
      const V = drmCineView(ctx);
      if (f < DRM_X_FINAL) {
        const u = clamp((f - 176) / (DRM_X_FINAL - 176), 0, 1);
        const R = lerp(260, 42, Ease.i2(u));
        ctx.save();
        ctx.globalAlpha = 0.88;
        drmGlow(ctx, cx, -156, R * 1.4, DRM_MAG_RGB, 0.72);
        ctx.strokeStyle = DRM_CORE; ctx.lineWidth = 5 + u * 6;
        circle(ctx, cx, -156, R); ctx.stroke();
        ctx.restore();
      } else {
        const k = clamp((f - DRM_X_FINAL) / 32, 0, 1);
        ctx.save();
        ctx.globalAlpha = 1 - k * k;
        const R = lerp(40, 560, Ease.o(k));
        drmGlow(ctx, cx, -156, R * 1.2, DRM_MAG_RGB, 0.9);
        // Rachaduras de realidade estilhaçada cruzando a tela toda!
        ctx.strokeStyle = DRM_CORE;
        ctx.lineWidth = 6 * (1 - k);
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU + 0.35;
          poly(ctx, [
            [cx, -156],
            [cx + Math.cos(a) * R * 0.55 + Math.sin(i) * 18, -156 + Math.sin(a) * R * 0.55],
            [cx + Math.cos(a) * R * 1.4, -156 + Math.sin(a) * R * 1.4],
          ]);
          ctx.stroke();
        }
        // Pilar desintegrador central
        const bw = 96 * (1 - k * 0.7);
        drmFill(ctx, [[cx - bw, V.top * 1.4], [cx + bw, V.top * 1.4], [cx + bw * 1.2, V.bot], [cx - bw * 1.2, V.bot]], 'rgba(255,240,255,0.75)', DRM_MAG, 4.0);
        ctx.restore();
      }
    }
  },
};

function drmXFinalHit(x, y, dir, dmg) {
  drmHitCore(x, y, dir, dmg, 2.5, 2, DRM_CORE_RGB);
  Effects.spawn('drmFloorShock', { x, r1: 580, w: 14, rgb: DRM_MAG_RGB, life: 0.8 });
  drmSparks(x, y, 36, { spread: 360, speed: 940, size: 5.5, rgb: DRM_CORE_RGB });
  drmSparks(x, y, 28, { spread: 360, speed: 820, size: 4.8, rgb: DRM_MAG_RGB });
  Decals.crack(x, 120, 10, 3);
  if (drmK4()) {
    Kairos.impactFrame(3, { ink: [8, 2, 16], paper: [252, 185, 255] });
    Kairos.wave(x, y, { amp: 48, r: 720, life: 0.56 });
    Kairos.shot('final', { dir });
    Kairos.bloom(0.9, 0.6);
    Kairos.debris('drmCube', x, y, 14, { speed: 920, size: 12, spread: 360, color: 0xe838ff, z: 60, vz: 260, life: 1.5 });
  }
  Camera.shake(22, 0.5);
}

Object.assign(FXP.hitTypes, { drmXFinal: (x, y, dir, big, dmg) => drmXFinalHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  drmXCallFx(F, view) {
    const h = view && view.S ? view.S.head : [F.x, F.y - 165];
    Effects.spawn('ring', { p: h, r0: 185, r1: 12, w: 6, color: DRM_MAG_RGB, life: 0.3 });
    drmSparks(F.x, F.y - 115, 18, { spread: 360, speed: 420 });
    if (view && view.extra) view.extra.pulse = 1;
  },
});

Object.assign(FXP.events, {
  drmXSetup(e) {
    Effects.spawn('drmXCineBack', { life: 7, cx: e.cx, side: e.side, seed: 83 });
    Effects.spawn('drmXCineFront', { life: 7, cx: e.cx, side: e.side });
  },
  drmXBonusDmg(e) {
    drmSparks(e.px, e.py, 14, { spread: 360, speed: 420, rgb: DRM_EYE_RGB });
  },
});

Object.assign(Supreme.extra, {
  drmXAct1Drag(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.28, 0.8);
    ScreenFX.darkTarget = 0;
    ScreenFX.barsTarget = 1;
    Sound.sfx('drmXDomain', 1);
    Effects.spawn('drmWarpPortal', { x: D.x, y: -120, w: 66, h: 190, life: 0.55 });
    if (drmK4()) {
      Kairos.grade({ sat: 1.24, tint: [1.14, 0.82, 1.26], contrast: 1.16 }, 4.0, 0.82);
      Kairos.shot({ dur: 0.6, zoom: [[0, 0.08], [0.28, 0.14], [0.6, 0]], dutch: [[0, -2.5 * A.face], [0.6, 0]] });
    }
    Camera.shake(11, 0.32);
  },
  drmXFracture(e, G, A, D) {
    Sound.sfx('drmRiftOpen', 0.95);
    Effects.spawn('ring', { p: [D.x, D.y - 80], r0: 18, r1: 240, w: 8, color: DRM_MAG_RGB, life: 0.34 });
    if (drmK4()) {
      Kairos.wave(D.x, D.y - 80, { amp: 26, r: 520, life: 0.4 });
      Kairos.debris('drmCube', D.x, D.y - 80, 8, { speed: 620, size: 10, spread: 360, color: 0xe838ff, life: 1.2 });
    }
    Camera.shake(10, 0.28);
    void A;
  },
  drmXAct2Hands(e, G, A, D) {
    Sound.sfx('drmXDrone', 0.95);
    if (drmK4()) Kairos.shot({ dur: 0.55, zoom: [[0, -0.06], [0.3, -0.1], [0.55, 0]] });
    void A; void D;
  },
  drmXHandSlam(e, G, A, D) {
    const step = (e && e.o && e.o.step) || (e && e.step) || 1;
    const dutch = (step === 2 ? 3.8 : step === 3 ? -4.8 : -3.2) * A.face;
    Sound.sfx('drmXSlam', 1, { pitch: 0.9 + step * 0.1 });
    drmSparks(D.x, D.y - 60, 18 + step * 5, { spread: 360, speed: 560 + step * 80, size: 4.4 });
    Effects.spawn('ring', { p: [D.x, D.y - 60], r0: 14, r1: 190 + step * 44, w: 8, color: step === 3 ? DRM_CORE_RGB : DRM_MAG_RGB, life: 0.32 });
    if (drmK4()) {
      Kairos.impactFrame(2, { ink: [9, 4, 16], paper: step === 3 ? [255, 235, 255] : [232, 130, 255] });
      Kairos.shot({ dur: 0.42, zoom: [[0, 0.08 + step * 0.02], [0.42, 0]], dutch: [[0, dutch], [0.42, 0]] });
      Kairos.light(D.x, D.y - 60, DRM_MAG_ARR, 380, 0.35, 0.8);
    }
    Camera.shake(10 + step * 2.5, 0.25);
  },
  drmXAct3Charge(e, G, A, D) {
    Sound.sfx('drmXCharge', 1);
    ScreenFX.doFlash(0.42, DRM_MAG_RGB);
    if (drmK4()) {
      Kairos.ramp(0.36, 0.28);
      Kairos.blur(D.x, D.y - 70, 0.5, 0.38);
    }
    void A;
  },
  drmXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (drmK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.9, 0.8);
    drmSparks(A.x, A.y - 110, 14, { spread: 360, speed: 340 });
    Sound.sfx('drmPowerUp', 0.72);
  },
});
