// Vendaval: as peças dos dez combos fluidos. Cada combo é um feitiço curto e a imagem vem dele: a rajada que brota do
// chão com raiz de folhas (Raiz do Vento), a coluna de bolso que gira de pé (Coluna de Bolso), o anel de ar que os pés
// desenham e estoura (Ciclone de Pés), o colchão de folhas que segura o rival deitado (Folhas que Varrem) e o redemoinho
// de bolso que o prende girando (Redemoinho Curto). A faixa de verdade da Corrente que Leva é a da mecânica
// (fx/vendaval-extra.js); o sopro encostado é o do Sopro de Flauta (fx/vendaval.js).
'use strict';

Object.assign(MVFX_SFX, {
  vdvRootFx: ['vdvSwirl', 0.8], vdvPocketFx: ['vdvDraw', 0.5], vdvCycloneFx: ['vdvGust', 0.35], vdvCycloneBurst: ['vdvWhirl', 0.6], vdvMattressFx: ['vdvLeaves', 0.8],
  vdvPocketWhirlFx: ['vdvSwirl', 0.7],
});

const vdvCmbM = () => (typeof G !== 'undefined' && G && G.M ? G.M : null);
const vdvCmbView = slot => (typeof G !== 'undefined' && G && G.views ? G.views[slot] : null);
// o golpe ainda está no ar? (a peça some se o combo acabou ou foi interrompido)
function vdvInMove(slot, mv, until) {
  const M = vdvCmbM(), F = M ? M.fighters[slot] : null;
  return F && F.st === 'attack' && F.mv === mv && (until === undefined || F.mf <= until) ? F : null;
}

// a coluna de bolso: um poço de ar estreito que acompanha o bambu girando, do chão até o rival
FXD.vdvPocket = {
  layer: 'back', life: 1,
  draw(ctx, e, age) {
    const F = vdvInMove(e.slot, 'LCU', 30), v = vdvCmbView(e.slot);
    if (!F || !v || !v.S) { e.life = age; return; }
    const x = F.x + F.face * 50, top = Math.min(-200, F.y - 260);
    ctx.save(); ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(0, 0, 0, top);
    g.addColorStop(0, 'rgba(255,250,236,0.3)'); g.addColorStop(1, 'rgba(255,250,236,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 60, top, 120, -top);
    vdvColHelix(ctx, x, top, 52, age * 1.6, -1, 1, false);
    vdvColHelix(ctx, x, top, 52, age * 1.6, -1, 1, true);
    ctx.restore();
  },
};
// o anel de ar do Ciclone de Pés: uma elipse em volta dele que gira mais rápido e cresce a cada chute
FXD.vdvCyclone = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age) {
    const F = vdvInMove(e.slot, 'KC', 30), v = vdvCmbView(e.slot);
    if (!F || !v || !v.S) { e.life = age; return; }
    const c = v.S.hip, n = Math.min(4, (v.vdvCycN || 1)), R = 70 + n * 16;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = c[1] - 20 - i * 40, r = R * (1 - i * 0.12), rot = age * (10 + n * 3) + i;
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = VDV_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(c[0], yy, r, r * 0.24, 0, rot, rot + 4.6); ctx.stroke();
      ctx.strokeStyle = i === 1 ? `rgba(${VDV_SAFFRON_RGB},1)` : 'rgba(255,250,236,1)'; ctx.lineWidth = 2.4; ctx.stroke();
    }
    for (let i = 0; i < 2 + n; i++) { const a = age * 9 + i * 1.6; vdvLeaf(ctx, c[0] + Math.cos(a) * R, c[1] - 40 + Math.sin(a) * R * 0.24, a * 1.5, 7, 0.95); }
    ctx.restore();
  },
};
// o colchão de folhas: uma camada de folhas e ar rente ao chão que segura o rival deitado
FXD.vdvMattress = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const F = vdvInMove(e.slot, 'KCD', 30), M = vdvCmbM();
    if (!F || !M) { e.life = age; return; }
    const O = M.fighters[1 - e.slot], x = O.x, y = Math.min(-8, O.y + 4), k = Math.min(1, age * 5);
    ctx.save(); ctx.lineCap = 'round';
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([x - 110 + 220 * u, y + Math.sin(u * 9 + age * 12) * 4]); }
    vdvAirLine(ctx, pts, 0.9 * k, 2.4, false);
    vdvAirLine(ctx, pts.map(p => [p[0], p[1] + 12]), 0.7 * k, 1.6, true);
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9; vdvLeaf(ctx, x - 100 + 200 * u, y + 4 + Math.sin(age * 10 + i) * 5, Math.sin(age * 6 + i * 2) * 0.6, 8, k); }
    ctx.restore();
  },
};
// o redemoinho de bolso do Redemoinho Curto: um funil pequeno onde o rival gira
FXD.vdvPocketWhirl = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const F = vdvInMove(e.slot, 'KCB', 30), M = vdvCmbM();
    if (!F || !M) { e.life = age; return; }
    const O = M.fighters[1 - e.slot];
    vdvFunnel(ctx, O.x, 0, 230, 26, 80, age * 60, -F.face, Math.min(1, age * 6));
  },
};
// a rajada que brota do chão: a raiz de folhas e a espiral que sobe
FXD.vdvRoot = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const dx = (i - 2) * 18, pts = [];
      for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push([x + dx * (1 - u) + Math.sin(u * 6 + i) * 6, -u * 260 * Ease.o(Math.min(1, k * 2.5))]); }
      vdvAirLine(ctx, pts, 1 - k, i === 2 ? 2.6 : 1.6, i === 2);
    }
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  vdvRootFx(F) { const x = F.x + F.face * 90; Effects.spawn('vdvRoot', { x, life: 0.5 }); vdvLeafBurst(x, -10, 12, -90, 50, 900); vdvDust(x, -4, 8); },
  vdvPocketFx(F) { Effects.spawn('vdvPocket', { slot: F.slot, life: 1 }); vdvLeafBurst(F.x + F.face * 50, -10, 6, -90, 40, 700); },
  vdvCycloneFx(F, view) {
    view.vdvCycN = F.mf <= 4 ? 1 : Math.min(4, (view.vdvCycN || 0) + 1);
    if (view.vdvCycN === 1) Effects.spawn('vdvCyclone', { slot: F.slot, life: 1.2 });
    Effects.spawn('vdvArc', { p: view.S.hip.slice(), r: 100, face: F.face, a0: 70 - view.vdvCycN * 10, a1: -80, w: 12, life: 0.18 });
  },
  vdvCycloneBurst(F, view) {
    view.vdvCycN = 0;
    const c = view.S.hip;
    Effects.spawn('ring', { p: [c[0], c[1] - 40], r0: 60, r1: 260, w: 10, squash: 0.3, color: VDV_WHITE_RGB, life: 0.3 });
    vdvLeafBurst(c[0], c[1] - 40, 14, -90, 360, 700);
    if (vdvK4()) { Kairos.wave(c[0], c[1] - 40, { amp: 22, r: 320, life: 0.3 }); Kairos.gust(c[0], 1.5, 600); }
  },
  vdvMattressFx(F) { Effects.spawn('vdvMattress', { slot: F.slot, life: 0.9 }); vdvLeafBurst(F.x + F.face * 100, -10, 10, -90, 120, 500); },
  vdvPocketWhirlFx(F) { Effects.spawn('vdvPocketWhirl', { slot: F.slot, life: 1 }); },
});
