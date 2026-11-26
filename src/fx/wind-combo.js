// Monge do Vento: as peças dos dez combos fluidos. Cada combo é uma manobra de vela e a imagem vem dela: o tapa das
// lâminas que batem (Três Aberturas), a vela que estoura (Vela Cheia), a onda de proa de poeira (Quilha Rasante), o fio
// de vento da pipa (Pipa), a sucção que volta para o leque (Barlavento), as nove lâminas açafrão que viram um tessen
// gigante (Nove Lâminas), a bolha de ar que encolhe e estoura (Bolha de Pressão), a folha de ar rente ao chão (Lâmina
// Rasa) e a esteira que gira atrás dele (Esteira de Popa). Peças comuns em fx/wind.js.
'use strict';

Object.assign(MVFX_SFX, {
  vntSailBurstFx: ['vntSail', 0.8], vntKeelFx: ['vntSweep', 0.5], vntKiteFx: ['vntBell', 0.4], vntKiteTugFx: ['vntSail', 0.5], vntKiteCutFx: ['vntSnap', 0.8],
  vntSuctionFx: ['vntTurn', 0.7], vntBladeFx: ['vntSnap', 0.35], vntBladeFanFx: ['vntFan', 0.8], vntBubbleFx: ['vntGust', 0.4], vntBubbleBurst: ['vntHeavy', 0.6],
  vntSheetFx: ['vntFan', 0.6], vntWakeFx: ['vntSail', 0.6],
});

const vntCmbM = () => (typeof G !== 'undefined' && G && G.M ? G.M : null);
const vntCmbView = slot => (typeof G !== 'undefined' && G && G.views ? G.views[slot] : null);
// o golpe ainda está no ar? (a peça some se o combo acabou ou foi interrompido)
function vntInMove(slot, mv, until) {
  const M = vntCmbM(), F = M ? M.fighters[slot] : null;
  return F && F.st === 'attack' && F.mv === mv && (until === undefined || F.mf <= until) ? F : null;
}

// o fio de vento da Pipa: da ponta do tessen até o rival, ondulando; estica nos puxões
FXD.vntKiteLine = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const F = vntInMove(e.slot, 'LCU', 31), M = vntCmbM(), v = vntCmbView(e.slot);
    if (!F || !v || !v.S) { e.life = age; return; }
    const O = M.fighters[1 - e.slot], a = (v.S.sigil || v.S.hF), b = [O.x, O.y - 120];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, taut = F.mf === 11 || F.mf === 12 || F.mf === 19 || F.mf === 20 ? 0.2 : 1;
    ctx.lineCap = 'round';
    for (const [w, col] of [[5, 'rgba(13,15,18,0.45)'], [2.6, 'rgba(255,248,236,0.95)'], [1, `rgba(${VNT_SAFFRON_RGB},0.9)`]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const u = i / 20, s = Math.sin(u * Math.PI * 3 + age * 18) * 10 * taut * Math.sin(Math.PI * u); const x = a[0] + dx * u + nx * s, y = a[1] + dy * u + ny * s + Math.sin(Math.PI * u) * 24 * taut; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
    // a "rabiola": três tiras de bandeira presas ao rival, como a cauda da pipa
    for (let k = 0; k < 3; k++) {
      const x = b[0] - (F.face || 1) * (14 + k * 14), y = b[1] + 30 + k * 16 + Math.sin(age * 9 + k) * 5;
      vntFill(ctx, [[x - 6, y - 4], [x + 6, y - 4], [x + 5, y + 6], [x - 5, y + 6]], `rgb(${VNT_FLAG_RGB[k * 2 % 5]})`, VNT_INK, 1.2);
    }
  },
};
// a bolha de pressão: entre o pé e o rival, cada vez menor e mais brilhante
FXD.vntBubble = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const F = vntInMove(e.slot, 'KCF', 26), M = vntCmbM(), v = vntCmbView(e.slot);
    if (!F || !v || !v.S) { e.life = age; return; }
    const O = M.fighters[1 - e.slot], foot = v.S.fF, c = [lerp(foot[0], O.x, 0.55), lerp(foot[1], O.y - 100, 0.5)];
    const st = e.stage, R = (64 - st * 16) * (1 + Math.sin(age * 40) * 0.04), glow = 0.3 + st * 0.3;
    const g = ctx.createRadialGradient(c[0] - R * 0.3, c[1] - R * 0.3, R * 0.1, c[0], c[1], R);
    g.addColorStop(0, `rgba(255,255,255,${0.5 + glow * 0.4})`); g.addColorStop(0.7, `rgba(255,241,223,${0.18 + glow * 0.2})`); g.addColorStop(1, `rgba(${VNT_SAFFRON_RGB},${0.5 + glow * 0.3})`);
    ctx.fillStyle = g; circle(ctx, c[0], c[1], R); ctx.fill();
    ctx.strokeStyle = 'rgba(13,15,18,0.55)'; ctx.lineWidth = 1.6; circle(ctx, c[0], c[1], R); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(c[0], c[1], R * 0.78, -2.4, -1.4); ctx.stroke();
    if (st >= 2) vntGlow(ctx, c, R * 1.6, 0.6);
  },
};
// a lâmina açafrão que um chute deixa no ar (Nove Lâminas): fica até o tessen gigante juntar todas
FXD.vntBladeTrail = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, a0 = e.a0 * DEG, a1 = e.a1 * DEG, R = e.r;
    ctx.globalAlpha = (1 - k * k) * 0.9; ctx.lineCap = 'round';
    for (const [w, col] of [[9, 'rgba(13,15,18,0.4)'], [6, `rgba(${VNT_SAFFRON_RGB},0.9)`], [2, 'rgba(255,241,223,1)']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      for (let i = 0; i <= 14; i++) { const a = lerp(a0, a1, i / 14), x = e.x + Math.cos(a) * R * f, y = e.y + Math.sin(a) * R; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
  },
};
// a folha de ar rente ao chão (Lâmina Rasa): um retângulo de ar que levanta o rival deitado
FXD.vntSheet = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, w = 220 * (0.6 + 0.4 * Ease.o(Math.min(1, k * 3))), y = -14 - 26 * Math.sin(Math.PI * Math.min(1, k * 1.6));
    ctx.globalAlpha = 1 - k;
    vntFill(ctx, [[x - w / 2, y], [x + w / 2, y - 6], [x + w / 2 + 10, y + 6], [x - w / 2 + 10, y + 12]], 'rgba(255,248,236,0.55)', 'rgba(13,15,18,0.4)', 1.2);
    ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},0.9)`; ctx.lineWidth = 2; poly(ctx, [[x - w / 2 + 6, y + 4], [x + w / 2 + 4, y - 2]]); ctx.stroke();
    for (let i = 0; i < 6; i++) { const px = x - w / 2 + (i + 0.5) * w / 6; ctx.strokeStyle = 'rgba(255,248,236,0.6)'; ctx.lineWidth = 1.2; poly(ctx, [[px, y + 2], [px - 8, y + 18 + Math.sin(age * 20 + i) * 4]]); ctx.stroke(); }
  },
};
// a esteira que gira atrás dele (Esteira de Popa) e a sucção que volta para o leque (Barlavento)
FXD.vntSwirl = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 90) * (1 - k * 0.5), dir = e.dir || 1;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const a0 = age * 14 * dir + i * TAU / 5, a1 = a0 + 1.4 * dir;
      ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = i % 2 ? `rgba(${VNT_SAFFRON_RGB},1)` : `rgba(${VNT_WHITE_RGB},1)`; ctx.lineWidth = 3 - i * 0.3;
      ctx.beginPath(); ctx.ellipse(x, y, R * (1 - i * 0.08), R * 0.55 * (1 - i * 0.08), 0, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    }
  },
};
// a onda de proa da quilha: poeira em V na frente do joelho
FXD.vntBowWave = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, rr = rng(e.seed);
    for (let i = 0; i < 10; i++) {
      const a = (-30 - rr() * 60) * DEG, sp = 300 + rr() * 300, x = e.x + f * Math.cos(a) * sp * age, y = -6 + Math.sin(a) * sp * age + 900 * age * age, r = 4 + rr() * 6;
      if (y > 0) continue;
      ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = `rgba(${VNT_DUST_ARR.join(',')},1)`; circle(ctx, x, y, r * (1 + k)); ctx.fill();
    }
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = 'rgba(255,248,236,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(e.x, -4); ctx.quadraticCurveTo(e.x + f * 30, -30 - k * 20, e.x + f * 70, -10); ctx.stroke();
  },
};

Object.assign(FXP.moves, {
  // as lâminas de ferro batem umas nas outras: o leque fantasma enorme e as faíscas
  vntClapFx(F, view) {
    const h = vntHandOf(view);
    Effects.spawn('vntFanGhost', { p: h, r: 90, face: F.face, ang: 0, spread: 150, life: 0.3 });
    vntSparkBurst(h[0] + F.face * 50, h[1], 14, F.face > 0 ? -20 : -160);
    if (vntK4()) Kairos.gust(F.x + F.face * 80, 1.4, 500);
  },
  // a vela estoura: as mangas e a lâmina enorme
  vntSailBurstFx(F, view) {
    const c = vntChestOf(F, view);
    Effects.spawn('vntArc', { p: c, r: 120, face: F.face, a0: -110, a1: 90, w: 24, life: 0.26 });
    Effects.spawn('vntStreaks', { p: [c[0] + F.face * 80, c[1]], dir: F.face, n: 18, len: 170, span: 200, speed: 1400, life: 0.32 });
    if (view.extra) view.extra.gust = 1;
  },
  vntKeelFx(F, view) { Effects.spawn('vntBowWave', { x: (view.S.kF || view.S.fF)[0] + F.face * 20, face: F.face, life: 0.4 }); Effects.spawn('vntDustRun', { x: F.x, dir: -F.face, n: 8 }); },
  vntKiteFx(F) { Effects.spawn('vntKiteLine', { slot: F.slot, life: 1 }); },
  vntKiteTugFx(F, view) { const t = vntTipOf(view); Effects.spawn('ring', { p: t, r0: 10, r1: 60, w: 3, color: VNT_WHITE_RGB, life: 0.16 }); if (view.extra) view.extra.gust = 1; },
  vntKiteCutFx(F, view) {
    const t = vntTipOf(view);
    Effects.spawn('vntArc', { p: [t[0] - F.face * 30, t[1] - 30], r: 100, face: F.face, a0: -130, a1: 70, w: 22, life: 0.24 });
    vntSparkBurst(t[0], t[1], 12, 90);
  },
  vntSuctionFx(F, view) { const t = vntTipOf(view); Effects.spawn('vntSwirl', { p: t, r: 90, dir: -F.face, life: 0.4 }); Effects.spawn('vntStreaks', { p: [t[0] + F.face * 150, t[1]], dir: -F.face, n: 16, len: 120, span: 160, speed: 1300, life: 0.3 }); },
  // nove lâminas: cada chute risca uma lâmina açafrão que fica no ar
  vntBladeFx(F, view) {
    const h = view.S.hip, n = (view.vntBladeN = ((view.vntBladeN || 0) + 1) % 4);
    Effects.spawn('vntBladeTrail', { x: h[0], y: h[1], r: 100, face: F.face, a0: 70 - n * 15, a1: -80 + n * 10, life: 0.9 });
  },
  // no quinto, as lâminas se juntam num tessen gigante aberto atrás dele e somem num estalo
  vntBladeFanFx(F, view) {
    const h = view.S.neck;
    Effects.spawn('vntFanGhost', { p: [h[0] - F.face * 20, h[1] + 40], r: 210, face: F.face, ang: -90, spread: 150, life: 0.45, alpha: 0.85 });
    if (vntK4()) { Kairos.light(F.x, F.y - 160, [255, 190, 110], 420, 0.4, 0.7); Kairos.bloom(0.4, 0.4); }
    view.vntBladeN = 0;
  },
  vntBubbleFx(F, view) {
    const st = (view.vntBubbleN = F.mf <= 4 ? 0 : Math.min(2, (view.vntBubbleN || 0) + 1));
    Effects.spawn('vntBubble', { slot: F.slot, stage: st, life: 0.5 });
  },
  vntBubbleBurst(F, view) { view.vntBubbleN = 0; Camera.shake(8, 0.2); },
  vntSheetFx(F) { Effects.spawn('vntSheet', { x: F.x + F.face * 100, life: 0.5 }); Effects.spawn('vntDustRun', { x: F.x + F.face * 40, dir: F.face, n: 10 }); },
  vntWakeFx(F) { Effects.spawn('vntSwirl', { p: [F.x - F.face * 40, F.y - 100], r: 110, dir: F.face, life: 0.45 }); Effects.spawn('vntStreaks', { p: [F.x + F.face * 140, F.y - 100], dir: -F.face, n: 14, len: 120, span: 180, speed: 1200, life: 0.3 }); },
});
