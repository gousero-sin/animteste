// Filó: o que acompanha a mecânica quadro a quadro. O alfinete que finca, a onda que corre no fio quando alguém encosta,
// o pisca de aviso da Renda, o laço girando, o rastro da corrida, o bilro rebatido e o toque de cada pata no chão (som e
// pó saem do apoio REAL da vista: um toque por fincada).
'use strict';

// a fincada: espera o bilro chegar e então risca o chão, ou abre a roseta no alto
FXD.filFxPinLand = {
  layer: 'front', life: 0.55,
  step(e, age) { if (e.done || age < e.wait) return; e.done = 1; Sound.sfx('filPinLand', 0.6, { pitch: e.high ? 1.3 : 1 }); if (!e.high) filDustAt(e.x, 4); },
  draw(ctx, e, age) {
    const k = (age - e.wait) / (e.life - e.wait);
    if (k < 0 || k > 1) return;
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = `rgba(${FIL_FX_LINEN},1)`; ctx.lineWidth = 3 * (1 - k) + 0.6;
    ctx.beginPath(); ctx.ellipse(e.x, e.high ? e.y : -3, 8 + 34 * Ease.o(k), (e.high ? 8 + 34 * Ease.o(k) : 3 + 6 * k), 0, 0, TAU); ctx.stroke();
  },
};
const filFxF = (env, slot) => (env && env.M ? env.M.fighters[slot] : null);
// ponto da corda da simulação, com u de 0 a 1
function filFxOn(F, i, u) { const q = clamp(u, 0, 1) * (FIL_N - 1), k = Math.min(FIL_N - 2, Math.floor(q)), r = q - k; return [lerp(filNodeX(F, i, k), filNodeX(F, i, k + 1), r), lerp(filNodeY(F, i, k), filNodeY(F, i, k + 1), r)]; }
// a onda: dois pulsos que saem do toque e correm até os alfinetes, em cima da corda viva
FXD.filFxWave = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const F = filFxF(env, e.slot);
    if (!F || !filLive(F, e.i)) return;
    const k = age / e.life, q = filPins(F, e.i), u0 = clamp((e.x - q[0]) / ((q[2] - q[0]) || 1), 0, 1);
    ctx.globalAlpha = 1 - k * 0.7;
    for (const u of [lerp(u0, 0, Ease.o(k)), lerp(u0, 1, Ease.o(k))]) { const p = filFxOn(F, e.i, u); ctx.fillStyle = FIL_FX_INK; circle(ctx, p[0], p[1], 9 - k * 4); ctx.fill(); ctx.fillStyle = '#ffe3a0'; circle(ctx, p[0], p[1], 6.4 - k * 3); ctx.fill(); }
  },
};
// o aviso da Renda: traços que correm por todos os fios na direção dela
FXD.filFxWarn = {
  layer: 'front', life: 0.27,
  draw(ctx, e, age, env) {
    const F = filFxF(env, e.slot);
    if (!F || !F.filW) return;
    const k = age / e.life; ctx.lineCap = 'round';
    for (let i = 0; i < FIL_MAX; i++) {
      if (!filLive(F, i)) continue;
      const q = filPins(F, i), to = Math.abs(q[0] - F.x) < Math.abs(q[2] - F.x) ? 0 : 1;
      for (let m = 0; m < 4; m++) {
        const u = (m / 4 + k * 1.2) % 1, a = filFxOn(F, i, to ? u : 1 - u), b = filFxOn(F, i, to ? Math.min(1, u + 0.1) : Math.max(0, 0.9 - u));
        for (const [c, w] of [[FIL_FX_INK, 10], ['#ffe3a0', 6]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      }
    }
  },
};
// o laço que gira acima da mão
FXD.filFxLasso = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = e.big ? 34 - 10 * k : 18 + 12 * k;
    ctx.globalAlpha = e.big ? 1 - k * k : 1;
    for (const [c, w] of [[FIL_FX_INK, 5.4], [`rgba(${FIL_FX_LINEN},1)`, 2.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, Math.sin(age * 40) * 0.2, 0, TAU); ctx.stroke(); }
  },
};
// o rastro da corrida na linha: três riscos de renda atrás do corpo, que encurtam quando ela para
FXD.filFxTrail = {
  layer: 'back', life: 0.5,
  step(e, age, env) { const F = filFxF(env, e.slot), v = typeof G !== 'undefined' && G && G.views ? G.views[e.slot] : null; e.h = e.h || []; if (F && v && v.S && F.filRun >= 0) e.h.push([(v.S.neck[0] + v.S.hip[0]) / 2, (v.S.neck[1] + v.S.hip[1]) / 2]); else e.h.shift(); if (e.h.length > 9) e.h.shift(); },
  draw(ctx, e) {
    if (!e.h || e.h.length < 3) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [dy, w, a] of [[-26, 5, 0.5], [2, 8, 0.6], [30, 4, 0.45]]) { ctx.globalAlpha = a; ctx.strokeStyle = `rgba(${FIL_FX_LINEN},1)`; ctx.lineWidth = w; poly(ctx, e.h.map(p => [p[0], p[1] + dy])); ctx.stroke(); }
  },
};
// o bilro solto (rebatido pelo rival): enquanto é dela, quem o desenha é o próprio fio
PROJ.filBilro.draw = (ctx, P, x, y, G) => {
  if (P.owner === P.filOwner) return;
  const a = (G ? G.frame : 0) * 0.5, d = Math.sign(P.vx) || 1;
  filBobbin(ctx, [x - Math.cos(a) * 17, y - Math.sin(a) * 17], [x + Math.cos(a) * 17, y + Math.sin(a) * 17], 1.2, false);
  void d;
};

// ---------- ganchos do lutador ----------
Object.assign(FXP.moves, {
  // cada pata que finca dá o seu toque: som de alfinete com a nota da pata, e um sopro de pó correndo
  'frame.filo'(F, view) {
    const ex = view.extra;
    if (!ex || !ex.legs || !ex.legs.taps.length) return;
    const run = F.st === 'run' || F.st === 'dash', T = ex.legs.taps, n = Math.min(2, T.length);
    for (let i = 0; i < n; i++) Sound.sfx('filStep', run ? 0.24 : 0.15, { pitch: 0.92 + ((ex.t * 7 + i * 3) % 5) * 0.05 });
    if (run) for (const t of T) Particles.burst(PT.DUST, t[0], t[1] - 2, 1, { dir: F.vx > 0 ? 200 : -20, spread: 40, speed: 110, size: 7, life: 0.3, alpha: 0.28, grow: 1.4, drag: 4, rgb: FIL_FX_DUST });
  },
  'land.filo'(F, view, e) {
    const v = (e && e.v) || 600;
    if (view.extra) view.extra.land(v);
    Sound.sfx('filStep', clamp(v / 1800, 0.25, 0.6), { pitch: 0.8 });
    if (view.extra && view.extra.legs) for (const l of view.extra.legs.L) if (l.i % 2 === 0) filDustAt(l.x, 2, 0, F.y - 3);
  },
  'jump.filo'(F, view) { if (view.extra) view.extra.puffV += 0.14; Sound.sfx('filCreak', 0.22, { pitch: 1.3 }); },
  'dash.filo'(F, view) { if (view.extra) view.extra.puffV += 0.18; filDustAt(F.x - F.face * 70, 5, -F.face, F.y - 3); },
});
