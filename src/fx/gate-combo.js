// Arcanos — Mestre dos Portais: as peças dos dez combos fluidos (só apresentação).
//  - Molho de Chaves (LC): a fechadura que aparece no peito do rival, a chave entrando e o giro (a luz do Dia por dentro).
//  - Porta Giratória (LCF): quatro folhas de porta giratória em volta do rival; cada empurrão gira um quarto de volta (mola)
//    e a folha bate nele; na quarta ele é cuspido.
//  - Elevador (LCU): o tapa de chave para baixo a cada queda; a porta tranca no fim.
//  - Címbalo de Folhas (KC) e Porta na Cara (KCB): uma folha de porta de pé que bate junto com o chute, como címbalo.
//  - O quinto chute do Címbalo: a porta inteira tomba em cima do rival.
// As portas de bolso (o par efêmero dos combos) são desenhadas pelo fx/gate-extra.js, translúcidas; aqui só o aviso.
'use strict';

const prtFoe = F => (typeof G !== 'undefined' && G && G.M && G.M.fighters ? G.M.fighters[1 - F.slot] : null);
const prtFoeView = F => (typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null);
const prtFoeChest = F => {
  const v = prtFoeView(F), O = prtFoe(F);
  if (v && v.S) return [lerp(v.S.hip[0], v.S.neck[0], 0.62), lerp(v.S.hip[1], v.S.neck[1], 0.62)];
  return O ? [O.x, O.y - 120] : [0, -120];
};

// ---------- a fechadura no peito (Molho de Chaves) ----------
FXD.prtChestLock = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, p = e.follow ? e.follow() : e.p, a = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
    ctx.globalAlpha = a;
    prtGlow(ctx, p, 60, 0.8);
    // a placa de latão e a fechadura, girando um quarto de volta na segunda metade
    prtLockPlate(ctx, p[0], p[1], 12, 0, 0, false, Effects.time, clamp((k - 0.4) / 0.3, 0, 1) * Math.PI / 2);
  },
};

// ---------- a porta giratória (Porta Giratória) ----------
// quatro folhas presas num eixo vertical sobre o rival, vistas de lado: cada folha é uma faixa de largura cos(ângulo)
FXD.prtRevolve = {
  layer: 'front', life: 0.62,
  step(e) {
    if (!e.S) e.S = { a: 0, v: 0, tgt: 0 };
    e.S.v += (360 * (e.S.tgt - e.S.a) - 12 * e.S.v) * DT; e.S.a += e.S.v * DT;
  },
  draw(ctx, e, age) {
    const k = age / e.life, O = e.foe, x = O ? O.x : e.x, base = O ? O.y : 0, R = 70, H = 200;
    const a = e.S ? e.S.a : 0, fade = k < 0.08 ? k / 0.08 : k > 0.85 ? (1 - k) / 0.15 : 1;
    ctx.save(); ctx.globalAlpha = fade * 0.92; ctx.lineJoin = 'round';
    // o tambor de vidro: o aro de latão em cima e embaixo
    for (const y of [base - H, base]) { ctx.strokeStyle = PRT_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, R, 12, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = PRT_BRASS; ctx.lineWidth = 2.4; ctx.stroke(); }
    // as folhas: as de trás primeiro (seno negativo)
    const leaves = [0, 1, 2, 3].map(i => { const th = a + i * Math.PI / 2; return { c: Math.cos(th), s: Math.sin(th) }; }).sort((p, q) => p.s - q.s);
    for (const L of leaves) {
      const ex = x + L.c * R, front = L.s > 0;
      prtFill(ctx, [[x, base - H], [ex, base - H + L.s * 10], [ex, base + L.s * 10], [x, base]], front ? 'rgba(92,70,54,0.92)' : 'rgba(58,42,34,0.75)', PRT_INK, 2);
      ctx.fillStyle = `rgba(${PRT_DAY_RGB},${front ? 0.28 : 0.12})`; ctx.fillRect(Math.min(x, ex) + 3, base - H + 24, Math.abs(ex - x) - 6 > 0 ? Math.abs(ex - x) - 6 : 0, H * 0.45);
    }
    ctx.strokeStyle = PRT_BRASS; ctx.lineWidth = 4; poly(ctx, [[x, base - H - 8], [x, base + 4]]); ctx.stroke();
    ctx.restore();
  },
};
// uma folha que bate no rival como címbalo (vem do lado, bate e volta)
FXD.prtLeafSlap = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, O = e.foe, x = O ? O.x : e.x, base = O ? Math.min(0, O.y) : 0, s = e.side || 1;
    const sw = k < 0.4 ? Ease.i(k / 0.4) : 1 - Ease.o((k - 0.4) / 0.6) * 0.7, hinge = x + s * 96, w = 84 * (0.15 + 0.85 * sw);
    ctx.save(); ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    prtFill(ctx, [[hinge, base - 196], [hinge - s * w, base - 196 - 14 * sw], [hinge - s * w, base + 8 * sw], [hinge, base]], PRT_WOOD_HI, PRT_INK, 2.4);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.3; ctx.strokeRect(Math.min(hinge, hinge - s * w * 0.8), base - 180, Math.abs(w * 0.6), 70);
    if (w > 30) prtLockPlate(ctx, hinge - s * w * 0.85, base - 96, 6, e.kind || 0, 0, false, Effects.time);
    ctx.restore();
  },
};
// a porta inteira tombando em cima do rival (o quinto chute do Címbalo)
FXD.prtFallingDoor = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, O = e.foe, x = O ? O.x : e.x, s = e.side || 1, fall = Ease.i(clamp(k / 0.35, 0, 1));
    const ang = s * fall * Math.PI / 2 * 0.96, piv = [x - s * 110, 0];
    ctx.save(); ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    ctx.translate(piv[0], piv[1]); ctx.rotate(ang);
    prtFill(ctx, [[-4, 0], [-4, -214], [92 * s, -214], [92 * s, 0]].map(p => [p[0] * (s > 0 ? 1 : 1), p[1]]), PRT_WOOD, PRT_INK, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.4;
    for (const [y0, y1] of [[-200, -120], [-104, -16]]) { ctx.strokeRect(Math.min(10 * s, 76 * s), y0, 66, y1 - y0); }
    prtLockPlate(ctx, 80 * s, -100, 7, e.kind || 0, 0, false, Effects.time);
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  // Molho de Chaves: a chave entra no peito como numa fechadura, gira e destranca
  prtKeyInFx(F) { const O = prtFoe(F); Effects.spawn('prtChestLock', { follow: () => prtFoeChest(F), life: 0.6 }); if (O) prtSparks(O.x, O.y - 120, 6, -90, 300, 300); },
  prtUnlockFx(F) {
    const p = prtFoeChest(F);
    Effects.spawn('ring', { p, r0: 10, r1: 130, w: 6, color: PRT_DAY_RGB, life: 0.3 });
    Effects.spawn('prtArc', { p, r: 60, face: F.face, a0: -180, a1: 170, w: 12, rgb: PRT_DAY_RGB, life: 0.26 });
    Sound.sfx('prtUnlock', 0.9, { pitch: 0.8 });
  },
  // Porta Giratória: o tambor nasce em volta do rival; cada empurrão gira um quarto de volta
  prtRevolveFx(F) { Effects.spawn('prtRevolve', { foe: prtFoe(F), slot: F.slot, life: 0.62 }); Sound.sfx('prtCreak', 0.7, { pitch: 0.8 }); },
  prtLeafFx(F) {
    const R = Effects.list.find(e => e.type === 'prtRevolve' && e.slot === F.slot);
    if (R && R.S) { R.S.tgt += F.face * Math.PI / 2; Sound.sfx('prtSlam', 0.55, { pitch: 1.2 }); return; }
    Effects.spawn('prtLeafSlap', { foe: prtFoe(F), side: F.mv === 'KCB' ? -F.face : F.face, kind: F.slot, life: 0.26 });
    Sound.sfx('prtSlam', 0.6, { pitch: 1.1 });
  },
  prtSpitFx(F) { const O = prtFoe(F); if (O) Effects.spawn('prtStreaks', { x: O.x, y: O.y - 100, vx: F.face * 1400, vy: 0, n: 10, kind: 1 }); Sound.sfx('prtWhoosh', 0.8); },
  // Elevador: o tapa de chave que acelera a queda
  prtSlapFx(F, view) { const p = prtTipOf(view); Effects.spawn('prtArc', { p: [p[0], p[1] - 50], r: 70, face: F.face, a0: -100, a1: 60, w: 12, life: 0.18 }); Sound.sfx('prtTap', 0.6, { pitch: 0.8 }); },
  prtLockFx(F) { const D = (F.prtPocket || [])[0]; if (D) prtSparks(D.x, D.surf === 'ceil' ? PRT_CEIL : -6, 10, -90, 300, 420, [255, 140, 80]); Sound.sfx('prtLocked', 0.6); },
  // Címbalo de Folhas
  prtCymbalFx(F) { Effects.spawn('prtLeafSlap', { foe: prtFoe(F), side: -F.face, kind: F.slot, life: 0.26 }); Sound.sfx('prtStand', 0.6); },
  prtDoorFallFx(F) { Effects.spawn('prtFallingDoor', { foe: prtFoe(F), side: F.face, kind: F.slot, life: 0.7 }); Sound.sfx('prtCreak', 0.8, { pitch: 0.7 }); },
});

Object.assign(FXP.events, {
  // o par de bolso abre: as duas bocas acendem e as folhas rangem
  prtPocket(e) {
    for (const d of [e.a, e.b]) if (d) Effects.spawn('prtMouth', { x: prtMouthX(d.surf, d.px, d.n), surf: d.surf, kind: d.kind, life: 0.22 });
    Sound.sfx('prtCreak', 0.45, { pitch: 1.3 });
  },
});
