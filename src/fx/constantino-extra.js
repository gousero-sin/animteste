// Constantino (refeito, motor 4.5) — efeitos das 13 FRASES: os postos (o anel de giz que avisa e se fecha sob ou atrás do
// rival; depois o fogo que sobe, os cristais de sal, o anel na gola, o gêiser, a roda do isqueiro, o laço de anéis e o
// respingo), os tiros (o fogo que corre, o anel rasteiro, a onda benta, o risco de sal) e as marcas de sal no chão (a
// linha contra tiros e o sal de trás). Só apresentação.
'use strict';

Object.assign(MVFX_SFX, {
  trqFraseRisca: ['trqGiz', 0.7], trqFogoCorreFx: ['trqEstalo', 0.8], trqPalmaChao: ['trqGiz', 0.8], trqSalCorreFx: ['trqSalGraos', 0.9], trqSalArcoFx: ['trqSalGraos', 0.8],
  trqOndaFx: ['trqMarulho', 0.9], trqDespejaFx: ['trqVidro', 0.6], trqSacodeFx: ['trqRespingo', 0.7], trqTestaFx: ['trqGiz', 0.9], trqGritoFx: ['trqGrito', 1],
});
Object.assign(ELEMENT_SFX, { trqFogoSobe: 'trqMacarico', trqSalCristal: 'trqCristal', trqGeiserHit: 'trqJato', trqVadeRetro: 'trqGiz', trqSalQueima: 'trqSalChia' });
Object.assign(PROJ_SFX, { trqCorre: 'trqEstalo', trqAnel: 'trqAnel', trqOnda: 'trqMarulho', trqRisco: 'trqSalGraos', trqRoda: 'trqPedra' });

// o anel de giz do aviso: risca-se em volta (u de 0 a 1), com a borda de latim (o tracejado de fora) e a palavra-ícone no meio
function trqAvisoGiz(ctx, x, y, r, u, word, f) {
  r *= 1.5;
  ctx.save(); ctx.lineCap = 'round';
  const arc = (rr, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.26, 0, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke(); };
  arc(r, 8, 'rgba(21,17,12,0.65)'); arc(r, 4, TRQ_CHALK);
  ctx.setLineDash([5, 6]); arc(r * 1.16, 5, 'rgba(21,17,12,0.5)'); arc(r * 1.16, 2.4, TRQ_CHALK); ctx.setLineDash([]);
  ctx.globalCompositeOperation = 'lighter'; arc(r, 11, `rgba(${TRQ_CHALK_RGB},0.3)`);
  ctx.restore();
  if (u > 0.4 && word) trqSigilDraw(ctx, word, x, y - 8, 20, f, clamp((u - 0.4) / 0.6, 0, 1), 1, 1);
}
// a faixa de sal no chão: sombra de tinta, o cinza-azul e o branco por cima, mais grossos que o rejunte do chão
function trqSalLinha(ctx, a, b) {
  for (const [w, c, y] of [[11, 'rgba(21,17,12,0.45)', -1], [8, '#a9b3bd', -1], [4.5, '#f4f1ea', -3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, [[a, y], [b, y]]); ctx.stroke(); }
}
const trqVistaRival = (G, P) => (G && G.views ? G.views[1 - P.owner] : null);
const trqWarnK = P => clamp(P.t / (PROJ[P.type].warn || 1), 0, 1);
const trqOnK = P => { const d = PROJ[P.type]; return clamp((P.t - d.warn) / d.dur, 0, 1); };

// ---------- os postos ----------
// IGNIS SURGE: o fogo sobe do anel (uma língua torcida de 220 u)
PROJ.trqBaixo.draw = (ctx, P, x) => {
  const d = PROJ.trqBaixo;
  if (P.t < d.warn) { trqAvisoGiz(ctx, x, -4, 44, trqWarnK(P), 'IGNIS', P.side); return; }
  const k = trqOnK(P), H = 230 * Ease.o(clamp(k * 3, 0, 1)) * (1 - clamp((k - 0.75) / 0.25, 0, 1)), t = P.t;
  trqAvisoGiz(ctx, x, -4, 44, 1, null, 1);
  if (H < 4) return;
  trqLingua(ctx, [0, 1, 2].map(i => {
    const w = 30 - i * 9, tw = Math.sin(t * 0.5 + i) * 10;
    return catmullPts([[x - w, 0], [x - w * 0.6 + tw, -H * 0.4], [x + tw * 1.4, -H * (1 - i * 0.2)], [x + w * 0.6 - tw, -H * 0.45], [x + w, 0]], 3);
  }));
  if (P.t % 3 === 0) trqEmbers(x, -H * 0.6, 2, 200);
};
// SAL SURGE: os cristais em leque até o joelho
PROJ.trqSalJoelho.draw = (ctx, P, x) => {
  const d = PROJ.trqSalJoelho;
  if (P.t < d.warn) { trqAvisoGiz(ctx, x, -4, 50, trqWarnK(P), 'SAL', P.side); return; }
  const k = trqOnK(P), up = Ease.o(clamp(k * 4, 0, 1)), fade = 1 - clamp((P.t - d.warn - d.dur) / 30, 0, 1);
  ctx.save(); ctx.globalAlpha = fade;
  for (let i = -3; i <= 3; i++) {
    const h = (60 + (3 - Math.abs(i)) * 18) * up, cx = x + i * 13, lean = i * 0.12;
    trqFill(ctx, [[cx - 7, 0], [cx - 3 + lean * h, -h], [cx + 3 + lean * h, -h * 0.92], [cx + 7, 0]], i % 2 ? '#f4f1ea' : '#e3e8ee', TRQ_INK, 1.4);
    ctx.strokeStyle = '#a9b3bd'; ctx.lineWidth = 1; poly(ctx, [[cx, -2], [cx + lean * h * 0.9, -h * 0.85]]); ctx.stroke();
  }
  ctx.restore();
};
// FUMUS SURGE: o anel desce pela cabeça do rival e aperta na gola
PROJ.trqGola.draw = (ctx, P, x, y, G) => {
  const d = PROJ.trqGola, v = trqVistaRival(G, P), neck = v && v.S ? v.S.neck : [x, -150];
  const yy = P.t < d.warn ? lerp(neck[1] - 150, neck[1] - 20, Ease.io(trqWarnK(P))) : neck[1] + 2;
  const R = P.t < d.warn ? 30 : lerp(30, 14, Ease.o(trqOnK(P)));
  ctx.save(); ctx.translate(P.t < d.warn ? x : neck[0], yy);
  ctx.strokeStyle = 'rgba(163,154,136,0.85)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.32, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(207,198,180,0.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, -1, R, R * 0.32, 0, Math.PI * 1.05, Math.PI * 1.9); ctx.stroke();
  ctx.restore();
};
// AQUA SURGE: o gêiser de água benta, com vapor e gotas de ouro
PROJ.trqGeiser.draw = (ctx, P, x) => {
  const d = PROJ.trqGeiser;
  if (P.t < d.warn) { trqAvisoGiz(ctx, x, -4, 48, trqWarnK(P), 'AQUA', P.side); if (P.t > d.warn - 6) trqDrops(x, -4, 2, -90, 30, 200); return; }
  const k = trqOnK(P), H = 300 * Ease.o(clamp(k * 3, 0, 1)) * (1 - clamp((k - 0.8) / 0.2, 0, 1));
  if (H < 4) return;
  ctx.save();
  trqFill(ctx, catmullPts([[x - 30, 0], [x - 22, -H * 0.6], [x - 34, -H], [x, -H - 18], [x + 34, -H], [x + 22, -H * 0.6], [x + 30, 0]], 3), 'rgba(207,232,242,0.8)', 'rgba(21,17,12,0.6)', 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; poly(ctx, [[x - 10, -10], [x - 8, -H * 0.9]]); ctx.stroke();
  ctx.restore();
  if (P.t % 2 === 0) { Particles.burst(PT.SPARK, x, -H, 2, { spread: 160, speed: 260, size: 2, life: 0.4, drag: 1, grav: 900, alpha: 1, rgb: [243, 210, 123] }); trqSteam(x, -H * 0.5, 1); }
};
// IGNIS RETRO: a roda dentada (a pedra do isqueiro, gigante) que rola até ele
PROJ.trqRoda.draw = (ctx, P, x) => {
  const d = PROJ.trqRoda, k = trqWarnK(P), R = 40 * (P.t < d.warn ? Ease.o(k) : 1), y = -44;
  if (R < 2) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-P.x / 40);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,140,50,0.35)'; circle(ctx, 0, 0, R * 1.4); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  const pts = [];
  for (let i = 0; i < 24; i++) { const a = i * TAU / 24, rr = i % 2 ? R : R * 0.82; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  trqFill(ctx, pts, '#4a3a2a', TRQ_INK, 2);
  ctx.strokeStyle = TRQ_EMBER; ctx.lineWidth = 3; circle(ctx, 0, 0, R * 0.55); ctx.stroke();
  ctx.fillStyle = '#b58a3c'; circle(ctx, 0, 0, R * 0.2); ctx.fill();
  ctx.restore();
  if (P.t >= d.warn && P.t % 2 === 0) trqEmbers(x, -6, 2, 240);
};
// FUMUS RETRO: o laço de anéis encadeados pega o rival pela cintura
PROJ.trqLaco.draw = (ctx, P, x, y, G) => {
  const d = PROJ.trqLaco, v = trqVistaRival(G, P), hip = v && v.S ? v.S.hip : [x, -90];
  const k = P.t < d.warn ? Ease.io(trqWarnK(P)) : 1, pull = P.t >= d.warn ? trqOnK(P) : 0;
  for (let i = 0; i < 4; i++) {
    const u = i / 3, px = lerp(x + P.side * 60, hip[0] - P.side * 20, u * k), py = lerp(-140, hip[1], u * k);
    ctx.save(); ctx.translate(px - P.side * pull * 20, py); ctx.rotate(0.6 * P.side);
    ctx.strokeStyle = 'rgba(163,154,136,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 14, 8, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
};
// AQUA RETRO: o arco d'água por trás, na nuca
PROJ.trqRespingo.draw = (ctx, P, x, y, G) => {
  const d = PROJ.trqRespingo, v = trqVistaRival(G, P), head = v && v.S ? v.S.head : [x, -170];
  if (P.t < d.warn) {
    const u = Ease.io(trqWarnK(P)), a = [head[0] + P.side * 110, head[1] - 90], c = [head[0] + P.side * 30, head[1] - 140];
    const p = [lerp(lerp(a[0], c[0], u), lerp(c[0], head[0], u), u), lerp(lerp(a[1], c[1], u), lerp(c[1], head[1], u), u)];
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(207,232,242,0.85)'; ctx.strokeStyle = 'rgba(21,17,12,0.5)'; circle(ctx, p[0] + i * 6 * P.side, p[1] - i * 4, 4 - i * 0.6); ctx.fill(); ctx.stroke(); }
    return;
  }
  if (P.t === d.warn) { trqDrops(head[0], head[1], 12, -90, 180, 300); trqSteam(head[0], head[1] - 10, 4); }
};

// ---------- os tiros das frases ----------
PROJ.trqCorre.draw = (ctx, P, x) => {
  const f = Math.sign(P.vx) || 1;
  for (let i = 2; i >= 0; i--) {
    const cx = x - f * i * 26, h = 46 - i * 8 + Math.sin(P.t * 0.9 + i) * 6, l = k => catmullPts([[cx - 12 * k, 0], [cx - (4 + f * 6) * k, -h * 0.5 * k], [cx - f * 10 * k, -h * k], [cx + 8 * k, -h * 0.4 * k], [cx + 12 * k, 0]], 3);
    trqLingua(ctx, [l(1), l(0.72), l(0.42)]);
  }
  // o risco de giz queimado atrás
  ctx.strokeStyle = 'rgba(60,46,30,0.7)'; ctx.lineWidth = 3; poly(ctx, [[x - f * 70, -2], [x - f * 150, -2]]); ctx.stroke();
  if (P.t % 2 === 0) trqEmbers(x, -20, 1, 160);
};
PROJ.trqAnel.draw = (ctx, P, x, y) => {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(21,17,12,0.55)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, 0, 18, 40, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(163,154,136,0.95)'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = 'rgba(207,198,180,0.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, 0, 18, 40, 0, (P.t || 0) * 0.4, (P.t || 0) * 0.4 + 1.2); ctx.stroke();
  ctx.restore();
  if ((P.t || 0) % 4 === 0) trqPuff(x - Math.sign(P.vx) * 16, y, 1, 12);
};
PROJ.trqOnda.draw = (ctx, P, x) => {
  const f = Math.sign(P.vx) || 1, h = 120;
  ctx.save();
  trqFill(ctx, catmullPts([[x - f * 70, 0], [x - f * 40, -h * 0.4], [x - f * 4, -h], [x + f * 26, -h * 0.82], [x + f * 18, -h * 0.5], [x + f * 36, 0]], 3), 'rgba(170,210,230,0.75)', 'rgba(21,17,12,0.6)', 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; poly(ctx, catmullPts([[x - f * 34, -h * 0.45], [x - f * 4, -h * 0.96], [x + f * 22, -h * 0.82]], 3)); ctx.stroke();
  ctx.restore();
  if ((P.t || 0) % 2 === 0) { Particles.burst(PT.SPARK, x, -h, 1, { spread: 120, speed: 160, size: 2, life: 0.3, drag: 1, grav: 800, alpha: 1, rgb: [243, 210, 123] }); trqSteam(x - f * 30, -h * 0.6, 1); }
};
PROJ.trqRisco.draw = (ctx, P, x) => {
  trqSalLinha(ctx, P.x0, x);
  trqSalt(x, -4, 2, -90, 140, 220);
};
// a linha de sal (marca sólida: a posição de verdade em x0/x1)
PROJ.trqLinha.draw = (ctx, P) => {
  const k = 1 - clamp((P.age - (TRQ_MARCA_LIFE - 40)) / 40, 0, 1);
  ctx.save(); ctx.globalAlpha = k;
  trqSalLinha(ctx, P.x0, P.x1);
  ctx.fillStyle = '#ffffff';
  for (let x = P.x0; x < P.x1; x += 22) if (((x / 22 | 0) + (P.age >> 3)) % 5 === 0) { ctx.fillRect(x, -5, 2, 2); }
  ctx.restore();
};
// o sal de trás: o arco de grãos que assenta em linha (90 u)
PROJ.trqAtras.draw = (ctx, P) => {
  if (P.px === null || P.px === undefined) return;
  const k = 1 - clamp((P.age - (TRQ_MARCA_LIFE - 40)) / 40, 0, 1), w = TRQ_ATRAS_W / 2;
  ctx.save(); ctx.globalAlpha = k;
  trqSalLinha(ctx, P.px - w, P.px + w);
  // o aviso: a seta em gancho, para quem recua
  trqSigilDraw(ctx, 'RETRO', P.px, -26, 11, P.side || 1, 1, 0.4 + 0.3 * Math.sin(P.age * 0.2), 0.7);
  ctx.restore();
};

Object.assign(FXP.hitTypes, {
  trqFogoSobe: (x, y, dir, big, dmg) => { FXP.hitTypes.trqChama(x, y, dir, big, dmg); trqTongues(x, y, 5); if (trqK4()) Kairos.light(x, y, [255, 140, 50], 340, 0.4, 0.8); },
  trqSalCristal: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.8, big); trqSalt(x, y, 16, -90, 200, 420); if (trqK4()) Kairos.debris('trqCristal', x, y + 40, 6, { speed: 320, size: 5, spread: 160, color: 0xf4f1ea, life: 1 }); },
  trqGeiserHit: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1, big); trqDrops(x, y, 18, -90, 90, 620); trqSteam(x, y, 5); },
  trqSalQueima: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.8, big); trqSalt(x, -6, 10, -90, 120, 300); trqEmbers(x, -10, 6, 220); },
  trqVadeRetro: (x, y, dir, big, dmg) => {
    trqHitCore(x, y, dir, dmg, 1.5, 2); trqChalk(x, y, 18, 560);
    for (const [w, i] of [['VADE', 0], ['RETRO', 1]]) Effects.spawn('trqSigilo', { x: x + dir * (30 + i * 50), y: y - 40 + i * 20, word: w, f: dir, r: 28, life: 0.9 });
    if (trqK4()) { Kairos.impactFrame(2, { ink: [21, 17, 12], paper: [243, 210, 123] }); Kairos.wave(x, y, { amp: 24, r: 420 }); }
  },
});

Object.assign(FXP.moves, {
  trqFraseRisca(F, view) { const p = trqBrasa(view); trqChalk(p[0], p[1], 6, 200); },
  trqFogoCorreFx(F) { Decals.crack(F.x + F.face * 60, 20, 2, 0); trqTongues(F.x + F.face * 60, -10, 3, F.face > 0 ? -20 : -160); },
  trqPalmaChao(F, view) { const p = trqHandF(view); Particles.burst(PT.DUST, p[0], -4, 6, { dir: -90, spread: 160, speed: 180, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [190, 176, 150] }); trqChalk(p[0], -6, 6, 160); },
  trqSalCorreFx(F, view) { const p = trqHandB(view); trqSalt(p[0], p[1], 10, F.face > 0 ? 20 : 160, 40, 300); },
  trqSalArcoFx(F, view) { const p = trqHandB(view); trqSalt(p[0], p[1], 16, F.face > 0 ? -40 : -140, 40, 560); },
  trqOndaFx(F, view) { const p = trqHandF(view); trqDrops(p[0], p[1], 10, F.face > 0 ? -20 : -160, 40, 520); },
  trqDespejaFx(F, view) { const p = trqHandF(view); trqDrops(p[0], p[1], 8, 90, 40, 200); },
  trqSacodeFx(F, view) { const p = trqHandF(view); trqDrops(p[0], p[1], 10, F.face > 0 ? -50 : -130, 50, 480); },
  trqTestaFx(F, view) { const p = trqHandF(view); Effects.spawn('trqSigilo', { x: p[0] + F.face * 8, y: p[1], word: 'RETRO', f: F.face, r: 16, life: 1 }); if (trqK4()) Kairos.light(p[0], p[1], [243, 210, 123], 260, 0.6, 0.7); },
  trqGritoFx(F, view) {
    const S = view.S, p = [S.head[0] + F.face * 20, S.head[1] + 4];
    Effects.spawn('popText', { p: [p[0] + F.face * 60, p[1] - 30], text: 'VADE RETRO!', color: TRQ_CHALK_RGB, size: 36, life: 0.9, tilt: -8 });
    Effects.spawn('ring', { p, r0: 10, r1: 140, w: 5, color: TRQ_CHALK_RGB, life: 0.3 }); Camera.shake(8, 0.3);
  },
});

Object.assign(FXP.events, {
  trqLinhaNasce(e) { trqSalt((e.x0 + e.x1) / 2, -4, 10, -90, 160, 200); },
  trqAtrasNasce(e) { trqSalt(e.px, -4, 12, -90, 120, 240); },
  trqSalMata(e) { trqSalt(e.px, e.py, 10, -90, 200, 300); Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 50, w: 3, color: '244,241,234', life: 0.25 }); Sound.sfx('trqCristal', 0.7); },
  trqSalSome(e) { trqSalt((e.x0 + e.x1) / 2, -4, 4, -90, 160, 80); },
  trqQueimaSal(e) { trqEmbers(e.px, -6, 8, 200); Sound.sfx('trqSalChia', 0.9); },
  trqLava(e) { trqSteam(e.px, e.py, 4); trqDrops(e.px, e.py, 6); Sound.sfx('trqChiado', 0.6); },
});
