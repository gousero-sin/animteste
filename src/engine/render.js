// Composição do quadro: fundo, marcas no chão, sombras, rastros, bonecos, projéteis, efeitos,
// clima e pós-processamento.
'use strict';

function renderWorld(ctx, G, alphaIn, Vin) {
  const D = Display, V = Vin || D.view;
  const alpha = Number.isFinite(alphaIn) ? alphaIn : 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if (D.portrait && !Vin) { ctx.fillStyle = '#141418'; ctx.fillRect(0, 0, D.W, D.H); }
  ctx.save();
  // o recorte nunca pode vazar para a interface, nem se um efeito falhar no meio do quadro
  try {
    ctx.beginPath(); ctx.rect(V.x, V.y, V.w, V.h); ctx.clip();
    const cam = Camera.snap(V, alpha);
    G.cam = cam;
    drawStageBack(ctx, G.stage, cam, V, G.time);
    Weather.drawBack(ctx, G.stage, V);
    Camera.apply(ctx, V, cam);
    drawWalls(ctx, G.stage);
    if (G.stage.floor) G.stage.floor(ctx, G.time, cam, V);
    Decals.draw(ctx);
    const env = { time: G.time, frame: G.frame, cam, alpha, M: G.M, V };
    if (ScreenFX.dark > 0.01) { ScreenFX.drawDarken(ctx, V); Camera.apply(ctx, V, cam); }
    Effects.draw(ctx, 'back', env);
    if (typeof drawStageProps === 'function') drawStageProps(ctx, G, env, 'back');
    const skels = G.views.map(v => v.skel(alpha));
    for (const S of skels) drawShadow(ctx, S);
    const order = G.drawOrder || [1, 0];
    for (const i of order) drawTrails(ctx, G.views[i]);
    for (const i of order) {
      drawFighter(ctx, G.views[i], skels[i], env);
      Effects.draw(ctx, 'mid' + i, env);
    }
    drawProjectiles(ctx, G, env);
    if (typeof drawStageProps === 'function') drawStageProps(ctx, G, env, 'front');
    Particles.draw(ctx, alpha);
    Effects.draw(ctx, 'front', env);
    if (G.overlay) G.overlay(ctx, env, V);
    Weather.drawFront(ctx, G.stage, cam, V, G.time);
    if (G.stage.front) { Camera.apply(ctx, V, cam); G.stage.front(ctx, G.time, cam, V, env); }
    ScreenFX.draw(ctx, V, env);
  } finally {
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // motor Kairos: pós-processamento e peças 3D por cima do mundo, antes da interface
  if (!Vin && typeof Kairos !== 'undefined') {
    try { Kairos.composite(ctx, V); } catch (err) { console.warn('Kairos: pós desligado depois de um erro', err); Kairos.gl = false; }
  }
}
