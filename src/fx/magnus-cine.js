// Magnus — Supremo em 3 atos em tela cheia: COLAPSO MAGNÉTICO (CINE.mgnCollapse).
//  - Ato 1 (f 0..54): Céu de tempestade eletromagnética violeta-carmesim + anéis de fluxo polar prendendo o rival no ar
//    enquanto Magnus levita alto e detona/puxa todos os metais da arena.
//  - Ato 2 (f 46..154): Vigas I de aço colossais, vergalhões e placas blindadas rasgam o solo em órbita esmagando o rival
//    em 3 impactos crescentes (68, 104, 140) formando uma esfera de ferro giratória.
//  - Ato 3 (f 156..256): A Esfera Colossal de Ferro contrai sobre a singularidade polar e desaba esmagando o solo em uma
//    explosão eletromagnética carmesim-violeta de impacto total!
'use strict';

const mgnCineOn = M => M && M.cine && M.cine.id === 'mgnCollapse';
const mgnCineF = env => env.M.cine.f + (env.alpha || 0);

function mgnCineView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return {
    top: Math.min(-340, (H * 0.08 - T.f) / T.d),
    bot: Math.max(40, (H - T.f) / T.d + 90),
    x: u => (u * W - T.e) / T.a,
    x0: -T.e / T.a - 360,
    x1: (W - T.e) / T.a + 360,
  };
}

// ==================== CAMADA DE FUNDO EM TELA CHEIA: TEMPESTADE POLAR + LINHAS DE CAMPO + TORRES METÁLICAS ====================
FXD.mgnXCineField = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mgnCineOn(M)) { e.life = age; return; }
    const f = mgnCineF(env);
    const on = clamp(f / 8, 0, 1) * (1 - clamp((f - 230) / 24, 0, 1));
    if (on < 0.01) return;

    const V = mgnCineView(ctx), top = V.top, x0 = V.x0, x1 = V.x1, w = x1 - x0;
    const cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;
    const act3 = clamp((f - 154) / 14, 0, 1);

    ctx.save();
    ctx.globalAlpha = on;

    // 1) Fundo opaco de tempestade eletromagnética (violeta abissal → púrpura → carmesim)
    const sky = ctx.createLinearGradient(0, top, 0, 20);
    sky.addColorStop(0, '#0a0512');
    sky.addColorStop(0.52, mixHex('#230c34', '#3b091e', act3));
    sky.addColorStop(1, mixHex('#571232', '#9c1736', act3));
    ctx.fillStyle = sky;
    ctx.fillRect(x0, top * 2.2, w, -top * 2.2 + V.bot);

    // Linhas de campo magnético dipolares varrendo toda a tela em volta do epicentro
    const cy = f < MGN_X_FINAL ? -185 : -48;
    mgnGlow(ctx, cx, cy, 340, act3 > 0.5 ? MGN_CRIM_RGB : MGN_MAG_RGB, 0.58 * on);
    ctx.lineWidth = 2.4;
    for (let i = 1; i <= 5; i++) {
      const rx = 120 * i + Math.sin(env.time * 4 + i) * 18;
      const ry = 55 * i + Math.cos(env.time * 3 + i) * 12;
      ctx.strokeStyle = i % 2 ? 'rgba(214,77,255,0.42)' : 'rgba(219,43,77,0.38)';
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, (i - 3) * 0.22 + env.time * 0.35, 0, TAU); ctx.stroke();
    }

    // Glifo 磁 gigantesco girando no fundo do campo polar
    ctx.save();
    ctx.translate(cx, top * 0.52);
    ctx.font = `700 ${Math.round(Math.min(260, -top * 0.56))}px serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(214,77,255,${0.14 + act3 * 0.14})`;
    ctx.fillText('磁', 0, 0);
    ctx.restore();

    // Silhuetas de vigas de aço erguidas da terra nos flancos da tela (Ato 2+)
    if (f >= 44) {
      const rise = Ease.o(clamp((f - 44) / 22, 0, 1));
      for (let i = 0; i < 6; i++) {
        const u = i < 3 ? 0.08 + i * 0.1 : 0.72 + (i - 3) * 0.1;
        const gx = V.x(u), h = (210 + (i % 2) * 85) * rise;
        const tilt = (i < 3 ? 0.18 : -0.18) * (1 + act3 * 0.6);
        mgnGirder(ctx, gx, -h * 0.45, 28, h, tilt);
      }
    }

    // Solo escuro partido por linhas de corrente magnética
    mgnFill(ctx, [[x0, 0], [x1, 0], [x1, V.bot], [x0, V.bot]], '#120b18', MGN_INK, 3.0);
    ctx.strokeStyle = MGN_MAG; ctx.lineWidth = 3.0;
    poly(ctx, [[x0, 1], [x1, 1]]); ctx.stroke();
    ctx.restore();
  },
};

// ==================== CAMADA FRONTAL: VIGAS COLOSSAIS + ESFERA DE FERRO GIRATÓRIA + EXPLOSÃO FINAL ====================
FXD.mgnXCineFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mgnCineOn(M)) { e.life = age; return; }
    const f = mgnCineF(env);
    const cx = e.cx !== undefined ? e.cx : M.fighters[1 - M.cine.a].x;

    // Ato 1 (f 8..58): Anéis polares prendendo o rival suspenso no ar
    if (f >= 8 && f < 66) {
      const lock = Ease.o(clamp((f - 8) / 14, 0, 1));
      ctx.save();
      ctx.globalAlpha = lock * 0.92;
      for (const dy of [-135, -185, -230]) {
        ctx.strokeStyle = MGN_INK; ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.ellipse(cx, dy, 66, 18, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.ellipse(cx, dy, 66, 18, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }

    // Ato 2 & Ato 3 (f 52..210): Vigas I, vergalhões e placas esmagando e formando a ESFERA DE FERRO COLOSSAL!
    if (f >= 52 && f <= 212) {
      const drop = f < 182 ? 0 : Ease.i2(clamp((f - 182) / (MGN_X_FINAL - 182), 0, 1));
      const fade = 1 - clamp((f - MGN_X_FINAL) / 16, 0, 1);
      const sy = lerp(-188, -56, drop);
      const build = Ease.o(clamp((f - 52) / 92, 0, 1));
      const R = lerp(142, 92, clamp((f - 154) / 28, 0, 1)) * (1 + (f >= MGN_X_FINAL ? (f - MGN_X_FINAL) * 0.08 : 0));

      ctx.save();
      ctx.globalAlpha = fade;
      mgnGlow(ctx, cx, sy, R * 1.9, MGN_MAG_RGB, 0.72 * fade);

      // Núcleo da Esfera Metálica (ganha massa após o 2º impacto e fecha completamente no Ato 3)
      if (f >= 100) {
        const coreK = Ease.o(clamp((f - 100) / 56, 0, 1));
        ctx.fillStyle = MGN_INK; circle(ctx, cx, sy, R * 0.88 * coreK + 4); ctx.fill();
        const sg = ctx.createRadialGradient(cx - R * 0.25, sy - R * 0.25, R * 0.1, cx, sy, R * 0.9);
        sg.addColorStop(0, MGN_STEEL_HI);
        sg.addColorStop(0.55, MGN_STEEL_SH);
        sg.addColorStop(1, '#1b1424');
        ctx.fillStyle = sg; circle(ctx, cx, sy, R * 0.88 * coreK); ctx.fill();
      }

      // Vigas I e placas blindadas girando em alta velocidade ao redor da esfera!
      const nBeams = Math.min(10, 4 + Math.floor(build * 6));
      for (let i = 0; i < nBeams; i++) {
        const a = env.time * (4.2 + build * 4.5) + i * (TAU / nBeams);
        const px = cx + Math.cos(a) * R * 0.95;
        const py = sy + Math.sin(a) * R * 0.78;
        mgnGirder(ctx, px, py, 74 + (i % 3) * 24, 18, a + Math.PI * 0.5);
      }

      // Arcos elétricos violeta-carmesim envolvendo a esfera comprimida
      ctx.strokeStyle = MGN_CRIMSON_HI; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.ellipse(cx, sy, R * 1.12, R * 0.44, env.time * 3.8, 0, TAU); ctx.stroke();
      ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(cx, sy, R * 0.44, R * 1.12, -env.time * 3.2, 0, TAU); ctx.stroke();
      ctx.restore();
    }

    // Explosão vertical carmesim-violeta no impacto final (f 196..226)!
    if (f >= MGN_X_FINAL && f <= 226) {
      const V = mgnCineView(ctx);
      const k = (f - MGN_X_FINAL) / 30;
      const bw = 96 * (1 - k * 0.75);
      ctx.save();
      ctx.globalAlpha = 1 - k * k;
      mgnInkFill(ctx, [
        [cx - bw, V.top * 1.3], [cx + bw, V.top * 1.3],
        [cx + bw * 1.45, V.bot], [cx - bw * 1.45, V.bot],
      ], MGN_MAG, 3.6);
      mgnFill(ctx, [
        [cx - bw * 0.45, V.top * 1.3], [cx + bw * 0.45, V.top * 1.3],
        [cx + bw * 0.65, V.bot], [cx - bw * 0.65, V.bot],
      ], '#ffffff', null);
      ctx.restore();
    }
  },
};

function mgnXFinalHit(x, y, dir, dmg) {
  mgnHitCore(x, y, dir, dmg, 2.5, 2, MGN_MAG_RGB);
  Effects.spawn('mgnFloorRing', { x, r1: 580, w: 14, rgb: MGN_CRIM_RGB, life: 0.8 });
  Effects.spawn('mgnFloorRing', { x, r1: 420, w: 10, rgb: MGN_MAG_RGB, life: 0.68 });
  mgnSparks(x, -30, 36, { dir: -90, spread: 175, speed: 940, size: 5.5, rgb: MGN_MAG_RGB });
  mgnSparks(x, -30, 26, { dir: -90, spread: 175, speed: 820, size: 4.8, rgb: MGN_CRIM_RGB });
  Decals.crack(x, 125, 10, 3);
  if (mgnK4()) {
    Kairos.impactFrame(3, { ink: [17, 10, 24], paper: [248, 200, 255] });
    Kairos.wave(x, -45, { amp: 48, r: 700, life: 0.54 });
    Kairos.shot('final', { dir });
    Kairos.bloom(0.9, 0.58);
    Kairos.debris('mgnPlate', x, -50, 14, { speed: 920, size: 12, spread: 170, dir: -90, color: 0xb8c4de, z: 60, vz: 280, life: 1.5 });
  }
  Camera.shake(22, 0.5);
}

Object.assign(FXP.hitTypes, { mgnXFinal: (x, y, dir, big, dmg) => mgnXFinalHit(x, y, dir, dmg) });

Object.assign(FXP.events, {
  mgnXSetup(e) {
    Effects.spawn('mgnXCineField', { life: 7, cx: e.cx, side: e.side, seed: 83 });
    Effects.spawn('mgnXCineFront', { life: 7, cx: e.cx, side: e.side });
  },
  mgnXBonusDmg(e) {
    mgnSparks(e.px, e.py, 14, { spread: 360, speed: 390, rgb: MGN_MAG_RGB });
  },
});

Object.assign(Supreme.extra, {
  mgnXField(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.32, 0.8);
    ScreenFX.darkTarget = 0;
    ScreenFX.barsTarget = 1;
    Sound.sfx('mgnXCall', 1);
    Effects.spawn('mgnFloorRing', { x: D.x, r1: 290, w: 10, rgb: MGN_MAG_RGB, life: 0.52 });
    if (mgnK4()) {
      Kairos.grade({ sat: 1.18, tint: [1.1, 0.88, 1.18], contrast: 1.14 }, 3.8, 0.78);
      Kairos.shot({ dur: 0.55, zoom: [[0, 0.08], [0.25, 0.14], [0.55, 0]], dutch: [[0, -2.4 * A.face], [0.55, 0]] });
    }
    Camera.shake(11, 0.3);
  },

  mgnXGirders(e, G, A, D) {
    Sound.sfx('mgnPull', 1);
    Effects.spawn('ring', { p: [D.x, D.y - 90], r0: 280, r1: 30, w: 8, color: MGN_STEEL_RGB, life: 0.42 });
    if (mgnK4()) Kairos.wave(D.x, D.y - 90, { amp: 24, r: 580, life: 0.5 });
    Camera.shake(12, 0.36);
    void A;
  },

  mgnXCrush(e, G, A, D) {
    const step = (e && e.o && e.o.step) || (e && e.step) || 1;
    const rgb = step === 3 ? MGN_CRIM_RGB : MGN_MAG_RGB;
    const dutch = (step === 2 ? 3.8 : step === 3 ? -4.5 : -3.0) * A.face;
    Sound.sfx('mgnXCrush', 1, { pitch: 0.92 + step * 0.1 });
    mgnSparks(D.x, D.y - 80, 18 + step * 5, { spread: 360, speed: 580 + step * 90, size: 4.5, rgb });
    Effects.spawn('ring', { p: [D.x, D.y - 80], r0: 20, r1: 210 + step * 40, w: 8, color: rgb, life: 0.36 });
    if (mgnK4()) {
      Kairos.impactFrame(2, { ink: [17, 10, 22], paper: step === 3 ? [255, 196, 220] : [240, 204, 255] });
      Kairos.shot({ dur: 0.42, zoom: [[0, 0.08 + step * 0.02], [0.42, 0]], dutch: [[0, dutch], [0.42, 0]] });
      Kairos.light(D.x, D.y - 80, step === 3 ? MGN_CRIM_ARR : MGN_MAG_ARR, 390, 0.34, 0.78);
    }
    Camera.shake(10 + step * 2.5, 0.25);
  },

  mgnXSphere(e, G, A, D) {
    Sound.sfx('mgnVortex', 1);
    ScreenFX.doFlash(0.42, MGN_MAG_RGB);
    Effects.spawn('ring', { p: [D.x, -185], r0: 260, r1: 36, w: 9, color: MGN_CRIM_RGB, life: 0.44 });
    if (mgnK4()) Kairos.grade({ sat: 1.22, tint: [1.16, 0.85, 1.14], contrast: 1.16 }, 1.6, 0.84);
    void A;
  },

  mgnXFinalPre(e, G, A, D) {
    Effects.spawn('speedlines', { dir: 1, vertical: true, life: 0.28, n: 16, alpha: 0.46 });
    if (mgnK4()) {
      Kairos.ramp(0.36, 0.26);
      Kairos.blur(D.x, D.y - 80, 0.5, 0.36);
    }
    void A;
  },

  mgnXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (mgnK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.9, 0.8);
    mgnSparks(A.x, A.y - 102, 12, { spread: 360, speed: 320, rgb: MGN_MAG_RGB });
    Sound.sfx('mgnPull', 0.65);
  },
});
