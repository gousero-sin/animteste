// Monge Feiticeiro da Névoa — as peças dos dez combos fluidos. Cada combo tem a sua criatura ou feitiço de névoa:
//   LC  Mãos do Incenso       a mão gigante que sobe do chão na frente dele e esbofeteia para cima
//   LCF Serpente que Abraça   a serpente enrolada no tronco do rival, girando, que aperta no fim
//   LCD Raízes de Névoa       cinco mãozinhas que sobem nos tornozelos do rival, uma a cada dois quadros
//   LCU Voo da Garça Branca   a garça que passa por baixo do rival e o leva para o alto
//   LCB Atrás da Cerração     a fumaça onde ele estava e a que o refaz nas costas do rival
//   KC  Turíbulo em Roda      o anel de fumaça que o turíbulo risca em volta dele
//   KCF Cortejo de Garças     três garças que saem da fumaça dele, uma atrás da outra, e batem no rival
//   KCD Maré de Cerração      ondas de névoa rasteira que rolam para a frente, a última maior
//   KCU Dragão de Incenso     a serpente que sobe em espiral em volta do rival e o segura no alto
//   KCB Mil Mãos              duas mãos de névoa que seguram os braços do rival
// Só apresentação: os quadros, posições e danos estão em moves/cerracao-combos.js.
'use strict';

const crrFoeView = F => (typeof G !== 'undefined' && G && G.views && G.M && G.M.fighters[F.slot] === F ? G.views[1 - F.slot] : null);
const crrViewHip = (V, dflt) => (V && V.S ? V.S.hip : dflt);

// ---------- a serpente enrolada no tronco (Serpente que Abraça) e a que sobe em espiral (Dragão de Incenso) ----------
function crrHelix(cx, y0, y1, rx, turns, phase, n = 26) {
  const out = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = phase + u * turns * TAU; out.push({ p: [cx + Math.cos(a) * rx, lerp(y0, y1, u) + Math.sin(a) * rx * 0.28], front: Math.sin(a) > 0 }); }
  return out;
}
FXD.crrCoilSnake = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const V = e.view, hip = crrViewHip(V, e.p), k = Math.min(1, age * 8) * Math.min(1, (e.life - age) * 6), t = age * 60;
    const tight = e.big ? 1 : 0.7 + 0.3 * Math.min(1, age * 2);
    const H = crrHelix(hip[0], hip[1] + 10, hip[1] - (e.big ? 260 : 90), (e.big ? 70 : 44) * (1.1 - 0.25 * tight), e.big ? 2.4 : 1.6, t * (e.big ? 0.2 : 0.14), 24);
    crrCoilDraw(ctx, H, e.big ? 22 : 16, k, t);
  },
};
// ---------- as mãozinhas nos tornozelos (Raízes de Névoa) e as que seguram os braços (Mil Mãos) ----------
FXD.crrRoots = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const V = e.view, hip = crrViewHip(V, e.p), t = age * 60;
    for (let i = 0; i < 5; i++) {
      const a = t - i * 2;
      if (a < 0) continue;
      const up = Ease.o(Math.min(1, a / 4)), fade = Math.min(1, (e.life - age) * 6), x = hip[0] + (i - 2) * 18;
      crrDrawHand(ctx, x, 0, 46 * up, a < 3 ? 1 : 0, i % 2 ? 1 : -1, fade, t + i * 9, 0.45);
    }
  },
};
FXD.crrArmHands = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const V = e.view;
    if (!V || !V.S) return;
    const S = V.S, t = age * 60, k = Math.min(1, age * 8) * Math.min(1, (e.life - age) * 5);
    for (const [hand, side] of [[S.hF, 1], [S.hB, -1]]) {
      const base = [hand[0] + side * 40, 0], up = Math.max(10, -hand[1] + 6);
      crrDrawHand(ctx, base[0], 0, up * Ease.o(Math.min(1, age * 10)), age > 0.08 ? 0 : 1, -side, k, t, 0.6);
    }
  },
};
// ---------- a garça que leva o rival (Voo da Garça Branca) e o cortejo (Cortejo de Garças) ----------
FXD.crrHeronLift = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const V = e.view, hip = crrViewHip(V, e.p), k = Math.min(1, age * 10) * Math.min(1, (e.life - age) * 6);
    crrDrawHeron(ctx, hip[0], hip[1] + 46, -Math.PI / 2 + e.face * 0.35, 150, 0.5 + 0.5 * Math.sin(age * 40), k, age * 60);
  },
};
FXD.crrHeronFlock = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const V = e.view, tgt = crrViewHip(V, [e.x1, -110]), t = age * 60;
    for (let i = 0; i < 3; i++) {
      const u = (t - i * 4) / 7;
      if (u < 0 || u > 1.25) continue;
      const x = lerp(e.x0, tgt[0], Math.min(1, u)), y = lerp(-150 - i * 30, tgt[1] - 20, Math.min(1, u)) - Math.sin(Math.PI * Math.min(1, u)) * 40;
      crrDrawHeron(ctx, x, y, e.face > 0 ? 0.15 : Math.PI - 0.15, 96, 0.5 + 0.5 * Math.sin(t * 0.8 + i), u > 1 ? 1 - (u - 1) * 4 : 1, t + i * 7);
    }
  },
};
// ---------- a mão gigante (Mãos do Incenso) ----------
FXD.crrGiantHand = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const t = age * 60, up = Ease.o(Math.min(1, t / 4)), swing = t > 4 ? Math.min(1, (t - 4) / 4) : 0, fade = Math.min(1, (e.life - age) * 4);
    crrDrawHand(ctx, e.x + e.face * swing * 30, 0, 150 * up + swing * 40, t < 4 ? 1 : 0.6, e.face, fade, t, 1.6);
  },
};
// ---------- a onda de névoa rasteira (Maré de Cerração) ----------
FXD.crrWaveRoll = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x0 + e.face * (40 + k * (e.big ? 300 : 200)), H = (e.big ? 90 : 56) * (1 - k * 0.3);
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < 6; i++) {
      const px = x - e.face * i * 24, r = H * (0.5 - i * 0.05), py = -r * 0.8;
      ctx.fillStyle = 'rgba(13,16,19,0.6)'; circle(ctx, px, py, r + 2.4); ctx.fill();
      ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; circle(ctx, px, py, r); ctx.fill();
      ctx.fillStyle = 'rgba(222,228,246,0.8)'; circle(ctx, px + e.face * r * 0.2, py - r * 0.35, r * 0.4); ctx.fill();
    }
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  crrGiantHandFx(F) { Effects.spawn('crrGiantHand', { x: F.x + F.face * 110, face: F.face, life: 0.6 }); Effects.spawn('crrRipple', { x: F.x + F.face * 110, r1: 120, w: 6, rings: 3 }); },
  crrCoilFx(F) { Effects.spawn('crrCoilSnake', { view: crrFoeView(F), p: [F.x + F.face * 90, -90], life: 0.45 }); },
  crrSqueezeFx(F) {
    const V = crrFoeView(F), h = crrViewHip(V, [F.x + F.face * 90, -90]);
    crrMistFx(h[0], h[1] - 40, 70, { n: 9, alpha: 0.85, life: 0.6 });
    if (crrK4()) Kairos.wave(h[0], h[1] - 40, { amp: 14, r: 200, life: 0.3 });
  },
  crrRootsFx(F) { Effects.spawn('crrRoots', { view: crrFoeView(F), p: [F.x + F.face * 90, -90], life: 0.32 }); },
  crrRootPullFx(F) { const h = crrViewHip(crrFoeView(F), [F.x + F.face * 90, -90]); crrMistFx(h[0], -20, 60, { n: 8, alpha: 0.8 }); Effects.spawn('crrRipple', { x: h[0], r1: 110, w: 5, rings: 2 }); },
  crrHeronLiftFx(F) { Effects.spawn('crrHeronLift', { view: crrFoeView(F), p: [F.x + F.face * 80, -160], face: F.face, life: 0.36 }); },
  crrOrbitFx(F, view) { Effects.spawn('ring', { p: [view.S.hip[0], view.S.hip[1] - 50], r0: 60, r1: 100, w: 8, color: CRR_FOG_RGB, life: 0.35, squash: 0.4 }); },
  crrHeronFlockFx(F) { const V = crrFoeView(F); Effects.spawn('crrHeronFlock', { view: V, x0: F.x, x1: F.x + F.face * 110, face: F.face, life: 0.5 }); },
  crrFogWaveFx(F) { Effects.spawn('crrWaveRoll', { x0: F.x, face: F.face, life: 0.4 }); },
  crrFogWaveBig(F) { Effects.spawn('crrWaveRoll', { x0: F.x, face: F.face, big: 1, life: 0.55 }); if (crrK4()) Kairos.wave(F.x + F.face * 160, -40, { amp: 12, r: 260, life: 0.3 }); },
  crrDragonFx(F) { Effects.spawn('crrCoilSnake', { view: crrFoeView(F), p: [F.x + F.face * 96, -170], big: 1, life: 0.38 }); },
  crrHandsFx(F) { Effects.spawn('crrArmHands', { view: crrFoeView(F), life: 0.3 }); crrMistFx(F.x, -60, 60, { n: 8, alpha: 0.8 }); },
  crrHeelOut(F, view) { const p = view.S.fB; crrMistFx(p[0], p[1], 50, { n: 7, alpha: 0.8, life: 0.5 }); },
});
Object.assign(FXP.events, {
  crrCross(e) { crrMistFx(e.x0, -100, 60, { alpha: 0.75 }); crrMistFx(e.x1, -100, 60, { alpha: 0.75 }); Sound.sfx('crrVanish', 0.7); },
});
