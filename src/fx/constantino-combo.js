// Constantino (motor 4.5) — as peças dos dez combos fluidos (só desenho): o anel na cabeça, o X de giz, o círculo de sal,
// o frasco, a carteira, a chama em leque, o uísque que pega fogo, as pitadas, o isqueiro girando e os fantasmas em fumaça.
'use strict';

Object.assign(MVFX_SFX, {
  trqTragaFx: ['trqTraga', 0.7], trqAnelCara: ['trqAnel', 0.8], trqAnelEstouraFx: ['trqAnel', 0.6], trqXRisca: ['trqGiz', 0.8], trqEstaloFx: ['trqTapa', 0.8], trqRodaSal: ['trqSalGraos', 0.8],
  trqDerrama: ['trqChiado', 0.7], trqCravaFx: ['trqTombo', 0.8], trqDeslizaFx: ['trqPano', 0.6], trqCarteiraFx: ['trqMoeda', 0.8], trqPisaoFx: ['trqPisao', 0.6], trqLequeFx: ['trqRajada', 0.8],
  trqFrascoJoga: ['trqVidro', 0.4], trqUisque: ['trqChama', 0.8], trqCheiraFx: ['trqTraga', 0.4], trqFrascoQuebra: ['trqVidro', 1], trqPitadaFx: ['trqSalPitada', 0.7], trqEscorregaFx: ['trqRasteira', 0.6],
  trqIsqSobe: ['trqTampa', 0.8], trqFlor: ['trqChama', 0.8], trqApanhaFx: ['trqTampa', 0.6], trqMortosPassam: ['trqFantasma', 0.9], trqMortosFumaca: ['trqAnel', 0.6],
});
Object.assign(ELEMENT_SFX, { trqAnelEstoura: 'trqAnel', trqXEstoura: 'trqEstoura', trqSalRoda: 'trqSalGraos', trqBatismo: 'trqChiado', trqCarteira: 'trqMoeda', trqLeque: 'trqRajada', trqSalFerida: 'trqSalGraos', trqTampaHit: 'trqTampaForte' });

// o rival e a vista dele (G é o estado global da luta)
const trqFoe = F => (typeof G !== 'undefined' && G && G.M && G.M.fighters ? G.M.fighters[1 - F.slot] : null);
const trqFoeView = F => (typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null);
const trqChest = S => [lerp(S.hip[0], S.neck[0], 0.62), lerp(S.hip[1], S.neck[1], 0.62)];

// ---------- peças ----------
// um anel de fumaça que voa da boca até a cabeça do rival e fica como auréola torta até estourar
FXD.trqAnelHalo = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const v = e.dv, a = e.av;
    if (!v || !v.S || !a || !a.S) return;
    const k = clamp(age / 0.16, 0, 1), from = [a.S.head[0], a.S.head[1] + 6], to = [v.S.head[0], v.S.head[1] - v.S.R.hr - 6];
    const p = [lerp(from[0], to[0], Ease.o(k)), lerp(from[1], to[1], Ease.o(k)) - Math.sin(Math.PI * k) * 30], R = lerp(8, 22, k);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(k >= 1 ? 0.25 : 0);
    ctx.strokeStyle = 'rgba(163,154,136,0.9)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.34, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(207,198,180,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -1, R, R * 0.34, 0, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
    ctx.restore();
  },
};
// o X de giz riscado no peito do rival (segue o peito até estourar)
FXD.trqXPeito = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const v = e.dv;
    if (!v || !v.S) return;
    const c = trqChest(v.S), u = clamp(age / 0.12, 0, 1), r = 24;
    ctx.save(); ctx.lineCap = 'round';
    const legs = [[[-r, -r], [r, r]], [[r, -r], [-r, r]]];
    legs.forEach((L, i) => {
      const k = clamp(u * 2 - i, 0, 1);
      if (k <= 0) return;
      const b = [lerp(L[0][0], L[1][0], k), lerp(L[0][1], L[1][1], k)];
      ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 7; poly(ctx, [[c[0] + L[0][0], c[1] + L[0][1]], [c[0] + b[0], c[1] + b[1]]]); ctx.stroke();
      ctx.strokeStyle = TRQ_CHALK; ctx.lineWidth = 3.4; ctx.stroke();
    });
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${TRQ_CHALK_RGB},${0.25 + 0.2 * Math.sin(age * 40)})`; circle(ctx, c[0], c[1], r * 1.4); ctx.fill();
    ctx.restore();
  },
};
// o círculo de sal em volta dos pés do rival (riscado enquanto ele dá a volta)
FXD.trqRodaSalFx = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age) {
    const v = e.dv;
    if (!v || !v.S) return;
    const x = v.S.hip[0], u = clamp(age / 0.24, 0, 1), k = 1 - clamp((age - 0.9) / 0.3, 0, 1);
    ctx.save(); ctx.globalAlpha = k;
    ctx.strokeStyle = 'rgba(169,179,189,0.85)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, -2, 46, 12, 0, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
    ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  },
};
// o frasco virado sobre a cabeça do rival, derramando
FXD.trqDerramaFx = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age) {
    const a = e.av, v = e.dv;
    if (!a || !a.S || !v || !v.S) return;
    const h = a.S.hF, head = v.S.head;
    ctx.save(); ctx.strokeStyle = 'rgba(207,232,242,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    poly(ctx, catmullPts([[h[0], h[1] + 6], [lerp(h[0], head[0], 0.5), h[1] + 20], [head[0], head[1] - 12]], 2)); ctx.stroke();
    ctx.restore();
    if (age < 0.02) { trqDrops(head[0], head[1] - 10, 8, -90, 160, 220); trqSteam(head[0], head[1] - 16, 3); }
  },
};
// a chama em leque do isqueiro (Pisão no Pé) e as três lambidas no uísque (Era Uísque)
FXD.trqLequeChama = {
  layer: 'front', life: 0.35,
  draw(ctx, e, age, env) {
    const p = e.follow ? e.follow(env) : e.p, k = age / e.life, f = e.f;
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.22 + (f > 0 ? 0 : Math.PI), L = (e.L || 150) * Ease.o(clamp(k * 3, 0, 1)) * (1 - k * 0.4) * (1 - Math.abs(i) * 0.12);
      const t = (w, l) => [[p[0], p[1]], [p[0] + Math.cos(a - w) * L * l, p[1] + Math.sin(a - w) * L * l], [p[0] + Math.cos(a) * L * l * 1.1, p[1] + Math.sin(a) * L * l * 1.1], [p[0] + Math.cos(a + w) * L * l, p[1] + Math.sin(a + w) * L * l]];
      trqLingua(ctx, [t(0.09, 1), t(0.05, 0.75), t(0.025, 0.5)]);
    }
    ctx.restore();
  },
};
FXD.trqLambida = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const v = e.dv;
    if (!v || !v.S) return;
    const c = v.S.head, k = age / e.life, h = 40 * Math.sin(Math.PI * k);
    const l = s => catmullPts([[c[0] - 16 * s, c[1] + 10], [c[0] + (e.i * 6 - 8) * s, c[1] - h * 0.6 * s], [c[0] + e.i * 4 * s, c[1] - h * s], [c[0] + 10 * s, c[1] - h * 0.4 * s], [c[0] + 16 * s, c[1] + 10]], 3);
    if (h > 3) trqLingua(ctx, [l(1), l(0.7), l(0.4)]);
  },
};
// o frasco jogado (Era Uísque): voa da mão à cara do rival
FXD.trqFrascoVoa = {
  layer: 'front', life: 0.12,
  draw(ctx, e, age) {
    const a = e.av, v = e.dv;
    if (!a || !a.S || !v || !v.S) return;
    const k = clamp(age / e.life, 0, 1), p = [lerp(a.S.hF[0], v.S.head[0], k), lerp(a.S.hF[1], v.S.head[1], k) - Math.sin(Math.PI * k) * 30];
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(age * 30);
    trqFill(ctx, [[-5, -10], [5, -10], [7, 10], [-7, 10]], 'rgba(207,232,242,0.8)', TRQ_INK, 1.2);
    ctx.restore();
  },
};
// o isqueiro jogado para cima: abre e acende girando sobre o rival (a chama em flor)
FXD.trqIsqGira = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const a = e.av, v = e.dv;
    if (!a || !a.S || !v || !v.S) return;
    const up = Ease.o(clamp(age / 0.18, 0, 1)), x = lerp(a.S.hF[0], v.S.head[0], up), y = lerp(a.S.hF[1], v.S.head[1] - 90, up);
    ctx.save(); ctx.translate(x, y); ctx.rotate(age * 22);
    trqFill(ctx, [[-6, -9], [6, -9], [6, 9], [-6, 9]], '#b58a3c', TRQ_INK, 1.3);
    ctx.restore();
    if (age > 0.12) {
      for (let i = 0; i < 6; i++) {
        const ang = i * TAU / 6 + age * 9, t = r => [[x, y], [x + Math.cos(ang - 0.25) * 30 * r, y + Math.sin(ang - 0.25) * 30 * r], [x + Math.cos(ang) * 46 * r, y + Math.sin(ang) * 46 * r], [x + Math.cos(ang + 0.25) * 30 * r, y + Math.sin(ang + 0.25) * 30 * r]];
        trqLingua(ctx, [t(1), t(0.7), t(0.42)]);
      }
    }
  },
};

// ---------- impactos dos fechos ----------
Object.assign(FXP.hitTypes, {
  trqAnelEstoura: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.3, 2); trqRing([x, y - 20], { r0: 20, r1: 90, w: 10, life: 0.5 }); trqPuff(x, y - 20, 6, 26); },
  trqXEstoura: (x, y, dir, big, dmg) => {
    trqHitCore(x, y, dir, dmg, 1.4, 2); trqChalk(x, y, 18, 520); trqTongues(x, y, 4); trqAsh(x, y, 8);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 150, w: 7, color: TRQ_CHALK_RGB, life: 0.35 });
    if (trqK4()) Kairos.impactFrame(2, { ink: [21, 17, 12], paper: [243, 210, 123] });
  },
  trqSalRoda: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.2, 2); trqSalt(x, -6, 20, -90, 160, 460); Decals.crack(x, 50, 5, 2); },
  trqBatismo: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.3, 2); trqDrops(x, y, 22, -90, 200, 620); trqSteam(x, y, 6); Decals.crack(x, 60, 6, 3); },
  trqCarteira: (x, y) => { Particles.burst(PT.SPARK, x, y, 8, { spread: 360, speed: 200, size: 2.2, life: 0.4, drag: 2, alpha: 1, rgb: [255, 214, 120] }); },
  trqSolaHit: (x, y, dir, big, dmg) => { FXP.hitTypes.trqSapato(x, y, dir, 2, dmg); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 110, w: 5, color: '190,176,150', life: 0.25 }); },
  trqLeque: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.3, 2); trqTongues(x, y, 6, dir > 0 ? -10 : -170); trqEmbers(x, y, 12, 420); if (trqK4()) Kairos.light(x, y, [255, 140, 50], 420, 0.5, 0.9); },
  trqSalFerida: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.2, 2); trqSalt(x, y, 14, dir > 0 ? -20 : 200, 80, 420); Particles.burst(PT.DUST, x, -4, 8, { dir: dir > 0 ? 0 : 180, spread: 30, speed: 360, size: 12, flat: 0.3, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3, rgb: [190, 176, 150] }); },
  trqTampaHit: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.4, 2); sparks(x, y, 12, [255, 214, 120], dir, 600, 60); trqTongues(x, y, 2); },
});

// ---------- as coreografias (mvfx) ----------
Object.assign(FXP.moves, {
  trqTragaFx(F, view) { if (view.extra) view.extra.drag(); const p = trqBrasa(view); trqEmbers(p[0], p[1], 3, 80); },
  trqAnelCara(F, view) { Effects.spawn('trqAnelHalo', { av: view, dv: trqFoeView(F), life: 0.18 }); },
  trqAnelEstouraFx(F) { const D = trqFoe(F); if (D) trqPuff(D.x, D.y - 170, 4, 22); },
  trqXRisca(F) { Effects.spawn('trqXPeito', { dv: trqFoeView(F), life: 0.2 }); },
  trqEstaloFx(F, view) { const p = trqHandF(view); sparks(p[0], p[1], 5, [255, 230, 160], F.face, 200, 120); },
  trqRodaSal(F) { Effects.spawn('trqRodaSalFx', { dv: trqFoeView(F), life: 0.5 }); const D = trqFoe(F); if (D) trqSalt(D.x, -4, 10, -90, 180, 160); },
  trqDerrama(F, view) { Effects.spawn('trqDerramaFx', { av: view, dv: trqFoeView(F), life: 0.16 }); },
  trqCravaFx(F) { const D = trqFoe(F); if (D) { Decals.crack(D.x, 70, 7, 3); Camera.shake(8, 0.25); } },
  trqDeslizaFx(F) { Particles.burst(PT.DUST, F.x, -4, 6, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 260, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [190, 176, 150] }); },
  trqCarteiraFx(F, view) { const p = trqHandB(view); Particles.burst(PT.SPARK, p[0], p[1], 10, { spread: 360, speed: 160, size: 2.4, life: 0.5, drag: 2, alpha: 1, rgb: [255, 214, 120] }); if (trqK4()) Kairos.light(p[0], p[1], [255, 214, 120], 160, 0.4, 0.6); },
  trqPisaoFx(F) { const D = trqFoe(F); if (D) Particles.burst(PT.DUST, D.x, -4, 5, { dir: -90, spread: 160, speed: 160, size: 9, flat: 0.3, life: 0.35, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [190, 176, 150] }); },
  trqLequeFx(F, view) { Effects.spawn('trqLequeChama', { follow: () => view.S.hF.slice(), f: F.face, L: 170, life: 0.35 }); },
  trqFrascoJoga(F, view) { Effects.spawn('trqFrascoVoa', { av: view, dv: trqFoeView(F), life: 0.12 }); },
  trqUisque(F) { for (let i = 0; i < 3; i++) Effects.spawn('trqLambida', { dv: trqFoeView(F), i, life: 0.3, t0: Effects.time + i * 0.07 }); },
  trqCheiraFx(F, view) { const S = view.S; Effects.spawn('popText', { p: [S.head[0] + F.face * 30, S.head[1] - 30], text: 'ERA UÍSQUE', color: '230,223,204', size: 18, life: 0.7, tilt: -4 }); },
  trqFrascoQuebra(F, view) { const p = [view.S.hF[0], -6]; Particles.burst(PT.SHARD, p[0], p[1], 8, { dir: -90, spread: 160, speed: 300, size: 4, life: 0.6, drag: 0.6, grav: 1300, spin: 18, rgb: [207, 232, 242] }); trqSteam(p[0], p[1], 5); trqDrops(p[0], p[1], 8); },
  trqPitadaFx(F, view) { const p = trqHandB(view); trqSalt(p[0], p[1], 8, 90, 50, 200); Particles.burst(PT.SPARK, p[0], p[1] + 20, 4, { dir: 90, spread: 60, speed: 220, size: 2, life: 0.3, drag: 1, alpha: 1, rgb: [255, 255, 255] }); },
  trqEscorregaFx(F) { const D = trqFoe(F); if (D) Decals.skid(D.x, 80, F.face); },
  trqIsqSobe(F, view) { Effects.spawn('trqIsqGira', { av: view, dv: trqFoeView(F), life: 0.36 }); },
  trqFlor(F) { const D = trqFoe(F); if (D) { trqTongues(D.x, D.y - 230, 4); if (trqK4()) Kairos.light(D.x, D.y - 230, [255, 150, 60], 300, 0.4, 0.7); } },
  trqApanhaFx(F, view) { const p = trqHandF(view); sparks(p[0], p[1], 6, [255, 214, 120], F.face, 240, 140); },
  trqMortosPassam(F, view) { if (view.extra) view.extra.ghostA = 1; Particles.burst(PT.SMOKE, F.x + F.face * 60, -20, 8, { dir: F.face > 0 ? 0 : 180, spread: 20, speed: 420, size: 20, life: 0.6, alpha: 0.28, grow: 1.6, drag: 2, rgb: [200, 214, 226] }); },
  trqMortosFumaca(F, view) { if (view.extra) { for (const g of view.extra.ghosts) trqPuff(g.x, g.y - 80, 4, 26); view.extra.ghostA = 0; } },
});
