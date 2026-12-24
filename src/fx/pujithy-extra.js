// Pujithy, o Eremita: o PISO DA LUZ e a lanterna pousada (camada de trás dos efeitos, antes dos dois lutadores). O piso
// é uma faixa quente rente ao chão, com uma cortina de luz baixa que sobe e some, e as DUAS EXTREMIDADES nítidas: um
// risco de tinta com o miolo creme e uma estrelinha de seis pontas no pé, legíveis no bambuzal escuro e no deserto
// claro. Na mão a faixa (90 u) acompanha o eremita, mais fraca; no chão (185 u) fica parada no ponto da simulação e a
// lanterna de pé no meio, com a corrente deitada ao lado. Com os dois dentro, a faixa esquenta e as estrelas das
// pontas abrem. Nos últimos 30 quadros as extremidades piscam cor de brasa. Só leitura: a regra está em moves/pujithy.js.
'use strict';

// uma extremidade da faixa
function pjtPoolEdge(ctx, x, k, both, warn, t, s) {
  const H = (26 + 20 * k) * s, blink = warn && Math.sin(t * 0.6) > 0;
  const core = blink ? '255,138,80' : both ? '255,241,196' : '245,235,208';
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(15,22,26,${0.9 * k})`; ctx.lineWidth = 5.5 * s; poly(ctx, [[x, 2], [x, -H]]); ctx.stroke();
  ctx.strokeStyle = `rgba(${core},${k})`; ctx.lineWidth = 2.4 * s; ctx.stroke();
  pjtDGlow(ctx, [x, -H * 0.4], 22 * s, 0.35 * k * (both ? 1.4 : 1), blink ? '255,138,80' : PJT_D_WARM);
  pjtDStar(ctx, x, -3, 2 * s, (both ? 7 : 4.5) * s, -Math.PI / 2 + t * 0.02);
  ctx.fillStyle = `rgba(${core},${k})`; ctx.fill(); ctx.strokeStyle = `rgba(15,22,26,${k})`; ctx.lineWidth = 1.1 * s; ctx.stroke();
}
// a faixa e a cortina de luz
function pjtPoolBand(ctx, x0, x1, k, both, light) {
  const w = x1 - x0;
  if (!(w > 1)) return;
  const a = (both ? 0.66 : 0.5) * k * clamp(light, 0.4, 1.2);
  // a cortina que sobe do chão
  const g = ctx.createLinearGradient(0, 0, 0, -190);
  g.addColorStop(0, `rgba(255,214,140,${a * 0.55})`); g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; ctx.fillRect(x0, -190, w, 190);
  // o chão aceso: mais forte no meio, nunca some até a borda (a borda é a regra)
  const h = ctx.createLinearGradient(x0, 0, x1, 0);
  h.addColorStop(0, `rgba(255,214,140,${a * 0.7})`); h.addColorStop(0.5, `rgba(255,236,180,${a * 1.3})`); h.addColorStop(1, `rgba(255,214,140,${a * 0.7})`);
  ctx.fillStyle = h; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, 0, w / 2, 13, 0, 0, TAU); ctx.fill();
}

FXD.pjtPool = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const ex = e.ex;
    if (!ex || !ex.S || !ex.zoneEdges) { e.life = age; return; }
    // a vista parou de andar (troca de partida, tela fechada): o piso some
    if (typeof Effects !== 'undefined' && Effects.time - ex.aliveT > 0.3) { e.life = age; return; }
    const F = ex.F, s = ex.S.R.s, floor = ex.lantern.on === 'floor', t = ex.t;
    if (env && env.M && F && env.M.fighters && env.M.fighters[F.slot] !== F) { e.life = age; return; }
    const [x0, x1] = ex.zoneEdges, k = floor || pjtVFloor(F) ? 1 : 0.45, both = !!ex.both, warn = !!ex.warn;
    ctx.save();
    pjtPoolBand(ctx, x0, x1, k, both, ex.light);
    pjtPoolEdge(ctx, x0, k, both, warn, t, s);
    pjtPoolEdge(ctx, x1, k, both, warn, t, s);
    // a lanterna de pé no chão, com a corrente deitada
    if (floor) pjtDLanternOf(ctx, ex, s);
    ctx.restore();
  },
};
