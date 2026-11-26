// Além da Criação: uma fenda atravessa o cenário. No Vazio, luz e planos ganham forma.
'use strict';

const SML_VOID_RGB = '218,206,248';
const SML_VOID_LIGHT = [218, 206, 248];
const smlCineOn = M => M?.cine?.id === 'smlInferno';
const smlCineF = env => env.M.cine.f + (env.alpha || 0);

function smlCineView(ctx) {
  const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height;
  return {
    top: Math.min(-340, -T.f / T.d),
    bot: Math.max(45, (H - T.f) / T.d),
    x0: -T.e / T.a,
    x1: (W - T.e) / T.a,
  };
}

function smlDrawBreach(ctx, x, y, width, height, openness) {
  const w = width / 2, h = height / 2;
  const half = w * openness;
  const body = [[x, y - h], [x + half, y - h * 0.38], [x + half, y + h * 0.46],
    [x, y + h], [x - half, y + h * 0.46], [x - half, y - h * 0.38]];
  const g = ctx.createLinearGradient(x, y - h, x, y + h);
  g.addColorStop(0, '#080610');
  g.addColorStop(0.55, '#292137');
  g.addColorStop(1, '#100b1b');
  smlFill(ctx, body, g, '#dacef8', 2.4);
  smlGlow(ctx, x, y, Math.max(1, half * 1.2), SML_VOID_RGB, 0.24);
  for (const sign of [-1, 1]) {
    ctx.strokeStyle = '#b6a5d2';
    ctx.lineWidth = 1.5;
    poly(ctx, [[x, y - h], [x + sign * half * 0.48, y - h * 0.19], [x + sign * half * 0.24, y + h * 0.34], [x, y + h]]);
    ctx.stroke();
  }
}

FXD.smlBreach = {
  layer: 'back', life: 0.65,
  draw(ctx, e, age, env) {
    if (e.width <= 0) return;
    if (!e.active && env.M?.fighters[e.slot]?.mv !== 'XF') { e.life = age; return; }
    const k = age / e.life;
    ctx.globalAlpha = e.active ? 1 - k : Math.min(0.75, k * 4.5);
    const t = e.active ? 1 - k * 0.78 : 0.3 + k * 0.62;
    smlDrawBreach(ctx, e.x, e.y, e.width, e.height, t);
    if (e.active) return;
    const x0 = e.x - e.width / 2, y0 = e.y - e.height / 2;
    ctx.strokeStyle = 'rgba(218,206,248,0.65)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 7]);
    ctx.strokeRect(x0, y0, e.width, e.height);
  },
};

FXD.smlXCineBack = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    if (!smlCineOn(env.M)) { e.life = age; return; }
    const f = smlCineF(env), V = smlCineView(ctx);
    const on = Ease.o(clamp(f / 18, 0, 1)) * (1 - Ease.i2(clamp((f - 222) / 32, 0, 1)));
    if (on < 0.01) return;
    const width = V.x1 - V.x0, horizon = lerp(-100, -162, clamp(f / 175, 0, 1));
    const ax = e.ax, vx = e.vx;
    const shape = Ease.o(clamp((f - 28) / 115, 0, 1));
    const fold = Ease.i2(clamp((f - 174) / 31, 0, 1));

    ctx.save();
    ctx.globalAlpha = on;
    const sky = ctx.createLinearGradient(0, V.top, 0, V.bot);
    sky.addColorStop(0, '#090914'); sky.addColorStop(0.62, '#171526'); sky.addColorStop(1, '#382936');
    ctx.fillStyle = sky;
    ctx.fillRect(V.x0 - 2, V.top * 1.15, width + 4, V.bot - V.top * 1.15 + 2);

    if (f < 55) smlDrawBreach(ctx, lerp(vx, ax, 0.4), -115, 225, 330, Math.max(0.05, 1 - f / 55));
    const starX = lerp(ax, vx, shape), starY = lerp(horizon - 130, -58, fold);
    ctx.globalAlpha = on * (1 - fold * 0.6);
    smlGlow(ctx, starX, starY, 144 + shape * 110, SML_VOID_RGB, 0.45);
    smlDrawStar(ctx, starX, starY, 13 + shape * 33, 0, '#eee7ff', '#8b7caa', '#ffffff');

    ctx.globalAlpha = on * shape;
    for (let i = 0; i < 7; i++) {
      const u = i - 3;
      const span = (190 + Math.abs(u) * 30) * (1 - fold * 0.78);
      const x = lerp(ax, vx, fold) + u * width * 0.18 * (1 - fold);
      const y = horizon - 12 + Math.abs(u) * 10;
      const rise = shape * (58 + (i % 3) * 24);
      smlFill(ctx, [[x - span * 0.57, y], [x + span * 0.2, y - rise],
        [x + span * 0.56, y - rise * 0.24], [x + span * 0.08, y + rise * 0.42]],
      i % 2 ? '#282538' : '#211e30', '#716785', 1.4);
    }

    const ground = ctx.createLinearGradient(0, horizon, 0, V.bot);
    ground.addColorStop(0, '#333044'); ground.addColorStop(1, '#0d0a16');
    ctx.fillStyle = ground;
    ctx.fillRect(V.x0 - 2, horizon, width + 4, V.bot - horizon + 2);
    ctx.strokeStyle = '#665a7a'; ctx.lineWidth = 1;
    const focus = lerp(ax, vx, fold);
    for (let i = -5; i <= 5; i++) {
      poly(ctx, [[focus + i * 8, horizon], [focus + i * width * 0.265, V.bot]]);
      ctx.stroke();
    }
    for (const k of [0.08, 0.19, 0.34, 0.53, 0.79]) {
      const y = lerp(horizon, V.bot, k);
      poly(ctx, [[V.x0, y], [V.x1, y]]); ctx.stroke();
    }
    ctx.restore();
  },
};

FXD.smlXCineFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    if (!smlCineOn(env.M)) { e.life = age; return; }
    const f = smlCineF(env);
    for (const [strike, tilt] of [[76, -0.4], [114, 0.42], [152, 0]]) {
      if (f < strike - 9 || f > strike + 14) continue;
      const k = clamp((f - strike + 9) / 23, 0, 1);
      const D = env.M.fighters[1 - env.M.cine.a];
      ctx.save();
      ctx.globalAlpha = Math.sin(Math.PI * k);
      ctx.translate(D.x, D.y - 90);
      ctx.rotate(tilt);
      const w = lerp(22, 104, k), h = 132;
      smlFill(ctx, [[0, -h], [w, 0], [0, h], [-w, 0]], 'rgba(137,115,188,0.4)', '#cbbdee', 2);
      smlFill(ctx, [[0, -h], [0, h], [-w, 0]], 'rgba(229,222,255,0.25)', null);
      ctx.restore();
    }

    if (f >= SML_CINE_FINAL - 8 && f < SML_CINE_FINAL + 25) {
      const k = clamp((f - SML_CINE_FINAL + 8) / 33, 0, 1);
      ctx.save();
      ctx.globalAlpha = Math.sin(Math.PI * k);
      smlDrawBreach(ctx, e.vx, -124, lerp(280, 38, Ease.o(k)), 320, 1);
      ctx.restore();
    }
  },
};

Object.assign(FXP.events, {
  smlXCineSetup(e) {
    Effects.spawn('smlXCineBack', { ax: e.ax, vx: e.vx });
    Effects.spawn('smlXCineFront', { vx: e.vx });
  },
});

Object.assign(Supreme.extra, {
  smlCineAct1(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.28, 0.8);
    ScreenFX.darkTarget = 0;
    ScreenFX.barsTarget = 1;
    Sound.sfx('smlVoidOpen', 0.8);
    if (smlK4()) Kairos.shot({ dur: 0.6, zoom: [[0, 0.08], [0.3, 0.14], [0.6, 0]], dutch: [[0, -2.4 * A.face], [0.6, 0]] });
  },

  smlCineJudge(e, G, A, D) {
    const step = e?.o?.step || e.step || 1;
    Sound.sfx('smlBell', 0.95, { pitch: 0.72 + step * 0.17 });
    if (smlK4()) Kairos.light(D.x, D.y - 100, SML_VOID_LIGHT, 380, 0.28, 0.56);
    Camera.shake(7 + step * 2, 0.22);
  },

  smlCineSun(e, G, A) {
    Sound.sfx('smlVoidOpen', 1);
    if (smlK4()) Kairos.shot({ dur: 0.6, zoom: [[0, -0.06], [0.35, -0.14], [0.6, 0]], panY: [[0, -40], [0.6, 0]] });
  },

  smlCineDrop(e, G, A, D) {
    if (smlK4()) {
      Kairos.ramp(0.36, 0.26);
      Kairos.blur(D.x, D.y - 90, 0.42, 0.3);
    }
  },

  smlCineFade(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    Effects.spawn('ring', { p: [D.x, -20], r0: 12, r1: 230, w: 3, color: SML_VOID_RGB, life: 0.35 });
    Camera.shake(10, 0.32);
  },
});
