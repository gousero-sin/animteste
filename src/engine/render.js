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
    // cenário 3D (src/v4/relevo.js): peças atrás da luta, em perspectiva real
    if (!Vin && typeof Relevo !== 'undefined') Relevo.draw(ctx, V, cam, 'back');
    Camera.apply(ctx, V, cam);
    drawWalls(ctx, G.stage);
    if (G.stage.floor) G.stage.floor(ctx, G.time, cam, V);
    Decals.draw(ctx);
    const env = { time: G.time, frame: G.frame, cam, alpha, M: G.M, V };
    if (ScreenFX.dark > 0.01) { ScreenFX.drawDarken(ctx, V); Camera.apply(ctx, V, cam); }
    Effects.draw(ctx, 'back', env);
    if (typeof drawFixtures === 'function') drawFixtures(ctx, G, env, 'back');
    if (typeof drawStageProps === 'function') drawStageProps(ctx, G, env, 'back');
    if (typeof wqiDrawArena === 'function') wqiDrawArena(ctx, G.M);
    const skels = G.views.map(v => v.skel(alpha));
    env.skels = skels; // item na mão (src/fx/props.js) segue a mão do esqueleto de qualquer motor de vista
    for (const S of skels) drawShadow(ctx, S);
    const order = G.drawOrder || [1, 0];
    for (const i of order) drawTrails(ctx, G.views[i]);
    // poderes 3D (src/matrix/mx-view.js): a metade atrás do plano da luta, e depois dos corpos a da frente
    // quem está sendo carregado na profundidade (F.mxZ) sai atrás da primeira metade ou na frente da segunda
    const has3D = !Vin && typeof MatrixView !== 'undefined';
    const depth = i => (has3D && G.M ? mxDepthOf(G.M.fighters[i]) : 0);
    const body = i => mxAtDepth(ctx, V, cam, G.M && G.M.fighters[i], () => {
      drawFighter(ctx, G.views[i], skels[i], env);
      Effects.draw(ctx, 'mid' + i, env);
    });
    for (const i of order) if (depth(i) < 0) body(i);
    if (has3D) { MatrixView.draw(ctx, V, cam, 'back', G, alpha, skels); Camera.apply(ctx, V, cam); }
    for (const i of order) if (!depth(i)) body(i);
    drawProjectiles(ctx, G, env);
    if (has3D) { MatrixView.draw(ctx, V, cam, 'front', G, alpha, skels); Camera.apply(ctx, V, cam); }
    for (const i of order) if (depth(i) > 0) body(i);
    if (typeof drawStageProps === 'function') drawStageProps(ctx, G, env, 'front');
    if (typeof drawFixtures === 'function') drawFixtures(ctx, G, env, 'front');
    Particles.draw(ctx, alpha);
    Effects.draw(ctx, 'front', env);
    if (G.overlay) G.overlay(ctx, env, V);
    Weather.drawFront(ctx, G.stage, cam, V, G.time);
    if (!Vin && typeof Relevo !== 'undefined') Relevo.draw(ctx, V, cam, 'front');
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
