// Peças dos combos fluidos da Cultivadora: cada combo é uma formação das espadas desenhada em volta do oponente.
// Dança das Cinco Lâminas (uma espada corta de cada lado e as cinco convergem), Rio de Espadas (estocadas em fila saindo de trás
// do ombro e a última atravessando até a parede), Gaiola de Lâminas (espadas caem do alto e cravam em volta das canelas), Escada de
// Lâminas (degraus de espada no ar), Troca com a Lâmina (a espada crava atrás dele e ela sai no lugar da espada), Roda de Lâminas
// (roda girando em volta dela), Andorinha sobre a Lâmina (a prancha segue reto depois do salto), Lótus Cravado (pétalas de espada
// em volta dos pés), Grou que Sobe (degraus a cada chute) e Ponte de Espadas (arco de lâminas sobre ele).
// Só apresentação: as posições saem do estado da luta na hora do evento.
'use strict';

const feiMatch = () => (typeof G !== 'undefined' ? G.M : null);
const feiOpp = F => { const M = feiMatch(); return M ? M.fighters[1 - F.slot] : null; };
const feiChest = Q => [Q.x, Q.y - 108];
let feiCageK = 0;

// ---------- peças genéricas ----------
// uma espada que corre de `a` até `b` (com rastro); `stick` > 0 deixa ela cravada no fim por esse tempo (segundos)
FXD.feiCutPass = {
  life: 0.5,
  draw(ctx, e, age) {
    const fly = e.fly || 0.16, B = feiB(), L = FEI_SW_L * (e.scale || 0.9);
    const u = Ease.i2(Math.min(1, age / fly));
    const a = Math.atan2(e.b[1] - e.a[1], e.b[0] - e.a[0]);
    const tip = [lerp(e.a[0], e.b[0], u), lerp(e.a[1], e.b[1], u)];
    const pom = [tip[0] - Math.cos(a) * L, tip[1] - Math.sin(a) * L];
    const fade = age > fly ? clamp(1 - (age - fly) / Math.max(0.05, e.life - fly), 0, 1) : 1;
    ctx.globalAlpha = e.stick ? Math.min(1, fade * 3) : fade;
    if (age < fly + 0.06) feiFlightTrail(ctx, pom[0], pom[1], a, Math.min(220, Math.hypot(tip[0] - e.a[0], tip[1] - e.a[1]) + 20), 7);
    if (!e.stick && age > fly) return;
    feiTassel(ctx, [pom, [pom[0] - Math.cos(a) * 8 + Math.sin(age * 20) * 2, pom[1] + 8], [pom[0] - Math.cos(a) * 12 + Math.sin(age * 18) * 4, pom[1] + 17]], B, 1);
    feiSword(ctx, pom[0], pom[1], a, L, B, { glow: 0.6 });
  },
};
// espada que cai do alto e crava de ponta no chão; vibra e some
FXD.feiDropStake = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age) {
    const B = feiB(), L = FEI_SW_L * 0.95, fall = 0.12, u = Ease.i2(Math.min(1, age / fall));
    const tilt = (e.tilt || 0) * DEG, a = Math.PI / 2 + tilt;
    const tipY = lerp(-520, 18, u), tipX = e.x + Math.sin(-tilt) * (1 - u) * 300;
    const shake = age > fall ? Math.sin(age * 70) * 0.08 * Math.max(0, 1 - (age - fall) / 0.4) : 0;
    const aa = a + shake, pom = [tipX - Math.cos(aa) * L, tipY - Math.sin(aa) * L];
    ctx.globalAlpha = age > e.life - 0.25 ? (e.life - age) / 0.25 : 1;
    if (age < fall) feiFlightTrail(ctx, pom[0], pom[1], aa, 160, 7);
    ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + 2); ctx.clip();
    feiTassel(ctx, [pom, [pom[0] + Math.sin(age * 3) * 3, pom[1] + 10], [pom[0] + Math.sin(age * 3.3) * 6, pom[1] + 20]], B, 1);
    feiSword(ctx, pom[0], pom[1], aa, L, B, { glow: 0.5 });
    ctx.restore();
  },
};
// degrau no ar: uma espada deitada que aparece sob o pé e some
FXD.feiStep = {
  layer: 'back', life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, L = FEI_SW_L, a = e.dir > 0 ? 0 : Math.PI;
    ctx.globalAlpha = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
    const pom = [e.x - Math.cos(a) * L * 0.5, e.y];
    feiRibbon(ctx, [[e.x - 50, e.y + 6], [e.x, e.y + 10], [e.x + 50, e.y + 6]], 3, 3, FEI_QI, FEI_QI_INK);
    feiSword(ctx, pom[0], pom[1], a, L, feiB(), { glow: 0.8 });
  },
};
// roda de espadas em volta dela: gira rápido; no fim abre para fora
FXD.feiWheel = {
  life: 0.6,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], c = [F.x, F.y - 96], n = 6, k = age / e.life, L = FEI_SW_L * 0.8;
    const out = e.out ? Ease.o(k) * 220 : 0, R = 92 + out;
    ctx.globalAlpha = e.out ? 1 - k : Math.min(1, k * 5) * (k > 0.8 ? (1 - k) / 0.2 : 1);
    for (let i = 0; i < n; i++) {
      const th = age * 16 * (e.out ? 0.4 : 1) + i / n * TAU, x = c[0] + Math.cos(th) * R, y = c[1] + Math.sin(th) * R * 0.5;
      const a = th + Math.PI / 2;
      feiSword(ctx, x - Math.cos(a) * L * 0.5, y - Math.sin(a) * L * 0.5, a, L, feiB(), { glow: 0.7 });
    }
    ctx.strokeStyle = FEI_QI_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(c[0], c[1], R, R * 0.5, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = FEI_QI; ctx.lineWidth = 1.6; ctx.stroke();
  },
};
// pétalas: cinco espadas cravadas abertas em volta dos pés dele, como um lótus no chão
FXD.feiLotusStakes = {
  layer: 'back', life: 1.0,
  draw(ctx, e, age) {
    const B = feiB(), L = FEI_SW_L * 0.85;
    ctx.globalAlpha = age > e.life - 0.2 ? (e.life - age) / 0.2 : 1;
    for (let i = 0; i < 5; i++) {
      const t0 = i * 0.05, u = Ease.o(clamp((age - t0) / 0.1, 0, 1));
      if (u <= 0) continue;
      const tilt = (i - 2) * 22 * DEG, a = Math.PI / 2 + tilt, base = [e.x + (i - 2) * 26, 18];
      const tip = [base[0], lerp(-200, base[1], u)];
      const pom = [tip[0] - Math.cos(a) * L, tip[1] - Math.sin(a) * L];
      ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + 2); ctx.clip();
      feiSword(ctx, pom[0], pom[1], a, L, B, { glow: 0.6 });
      ctx.restore();
    }
    // a flor de qi no chão
    ctx.save(); ctx.translate(e.x, 4); ctx.scale(1, 0.22);
    for (let i = 0; i < 8; i++) {
      const th = i / 8 * TAU, r = 70 * Ease.o(Math.min(1, age / 0.25));
      feiInkFill(ctx, [[0, 0], [Math.cos(th - 0.25) * r * 0.6, Math.sin(th - 0.25) * r * 0.6], [Math.cos(th) * r, Math.sin(th) * r], [Math.cos(th + 0.25) * r * 0.6, Math.sin(th + 0.25) * r * 0.6]], i % 2 ? FEI_QI : FEI_WHITE, 3);
    }
    ctx.restore();
  },
};
// ponte: espadas em arco sobre ele, cravadas nas duas pontas do arco e apontadas para fora
FXD.feiBridge = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const B = feiB(), L = FEI_SW_L * 0.8, n = 7, R = 150;
    ctx.globalAlpha = age > e.life - 0.25 ? (e.life - age) / 0.25 : 1;
    for (let i = 0; i < n; i++) {
      const t0 = i * 0.03, u = Ease.o(clamp((age - t0) / 0.12, 0, 1));
      if (u <= 0) continue;
      const th = Math.PI + (i / (n - 1)) * Math.PI, x = e.x + Math.cos(th) * R, y = Math.sin(th) * R * 0.95;
      const a = th, d = L * (1.3 - u * 0.3);
      feiSword(ctx, x - Math.cos(a) * d * 0.5, y - Math.sin(a) * d * 0.5, a, L, B, { glow: 0.5 });
    }
  },
};
// rastro de quem some e reaparece: uma silhueta de qi que se desfaz em lascas
FXD.feiVanish = {
  life: 0.35,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed);
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 9; i++) {
      const x = e.x + (rr() - 0.5) * 60 + (rr() - 0.5) * k * 120, y = -40 - rr() * 150 - k * 60 * rr();
      feiInkFill(ctx, [[x, y - 8], [x + 3, y], [x, y + 8], [x - 3, y]], i % 2 ? FEI_QI : FEI_WHITE, 2);
    }
  },
};

// ---------- os combos ----------
// de onde a espada da dança vem: cima, frente, alto atrás, baixo, trás
const FEI_DANCE_DIRS = [-80, -15, -140, 30, 165];
function feiDanceCut(F, view, k) {
  const O = feiOpp(F);
  if (!O) return;
  const c = feiChest(O), th = FEI_DANCE_DIRS[k] * DEG, f = F.face, R = 240;
  const a = [c[0] + Math.cos(th) * R * f, c[1] + Math.sin(th) * R], b = [c[0] - Math.cos(th) * 120 * f, c[1] - Math.sin(th) * 120];
  Effects.spawn('feiCutPass', { a, b, fly: 0.1, life: 0.2 });
  Effects.spawn('feiArc', { p: c, r: 60, face: f, a0: FEI_DANCE_DIRS[k] - 50, a1: FEI_DANCE_DIRS[k] + 50, w: 14, life: 0.16 });
  if (view.extra) for (const q of view.extra.swarm.items) q.va += 3;
  Sound.sfx('feiWhistle', 0.4);
}
Object.assign(FXP.moves, {
  feiDance0(F, view) { feiDanceCut(F, view, 0); },
  feiDance1(F, view) { feiDanceCut(F, view, 1); },
  feiDance2(F, view) { feiDanceCut(F, view, 2); },
  feiDance3(F, view) { feiDanceCut(F, view, 3); },
  feiDance4(F, view) { feiDanceCut(F, view, 4); },
  // as cinco convergem de uma vez
  feiConvergeFx(F) {
    const O = feiOpp(F);
    if (!O) return;
    const c = feiChest(O);
    for (let i = 0; i < 5; i++) {
      const th = (-90 + i * 72) * DEG;
      Effects.spawn('feiCutPass', { a: [c[0] + Math.cos(th) * 300, c[1] + Math.sin(th) * 300], b: [c[0] + Math.cos(th) * 30, c[1] + Math.sin(th) * 30], fly: 0.08, life: 0.3, stick: 1 });
    }
    Kairos.shot('slam', { dir: F.face });
  },

  // rio de espadas
  feiRiverFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.5, n: 10, alpha: 0.3 }); Sound.sfx('feiRise', 0.6); },
  feiRiverStab(F, view) {
    const O = feiOpp(F);
    if (!O) return;
    const S = view.S, a = [S.sh[0] - F.face * 40, S.sh[1] - 30], b = [O.x + F.face * 70, O.y - 100 + (Effects.time * 997 % 40) - 20];
    Effects.spawn('feiCutPass', { a, b, fly: 0.08, life: 0.16 });
    Sound.sfx('feiWhistle', 0.35);
  },
  feiRiverBurst(F) {
    const O = feiOpp(F);
    if (!O) return;
    const y = O.y - 100;
    Effects.spawn('feiCutPass', { a: [O.x - F.face * 200, y], b: [F.face * 990, y - 10], fly: 0.18, life: 1.0, stick: 1, scale: 1.2 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 16, alpha: 0.45 });
    Kairos.gust(F.x, F.face * 600, 500);
  },

  // gaiola de lâminas
  feiCageFx(F, view) { Effects.spawn('feiGlint', { follow: () => view.S.hF, size: 26 }); Sound.sfx('feiGather', 0.6); },
  feiCageDrop(F) {
    const O = feiOpp(F);
    if (!O) return;
    const side = (feiCageK = feiCageK + 1) % 2 ? -1 : 1;
    Effects.spawn('feiDropStake', { x: O.x + side * 44, tilt: side * 8, life: 1.0 });
    Sound.sfx('feiStake', 0.7);
  },
  feiCageSlam(F) {
    const O = feiOpp(F);
    if (!O) return;
    Effects.spawn('feiRipple', { x: O.x, r1: 220, w: 9, life: 0.5 });
    Decals.crack(O.x, 80, 7, 3);
    feiShards(O.x, -20, 8, F.face, 700);
    Camera.shake(12, 0.3);
  },

  // escada de lâminas e grou que sobe: o degrau aparece sob o pé dela
  feiStairFx(F, view) { Effects.spawn('feiGlint', { follow: () => view.S.hF, size: 24 }); },
  feiStairStep(F, view) {
    const S = view.S, y = Math.max(S.fF[1], S.fB[1]) + 6;
    Effects.spawn('feiStep', { x: (S.fF[0] + S.fB[0]) / 2, y, dir: F.face, life: 0.6 });
    Effects.spawn('feiRipple', { x: (S.fF[0] + S.fB[0]) / 2, y, r1: 70, squash: 0.25, w: 4, life: 0.3 });
    Sound.sfx('feiHome', 0.5);
  },
  feiStairBurst(F) {
    const O = feiOpp(F);
    if (!O) return;
    const c = feiChest(O);
    for (let i = 0; i < 3; i++) Effects.spawn('feiCutPass', { a: [c[0] + (i - 1) * 40, c[1] + 240], b: [c[0] + (i - 1) * 20, c[1] - 260], fly: 0.14, life: 0.24 });
  },
  feiCraneFx(F, view) { Effects.spawn('feiGlint', { follow: () => view.S.hF, size: 22 }); },
  feiCraneDrop(F, view) { Effects.spawn('feiArc', { follow: () => view.S.hip, r: 110, face: F.face, a0: -100, a1: 70, w: 22, life: 0.2 }); },

  // troca com a lâmina
  feiSwapThrowFx(F, view) {
    const O = feiOpp(F);
    if (!O) return;
    const S = view.S, x1 = O.x + sgn(O.x - F.x || F.face) * 72;
    Effects.spawn('feiCutPass', { a: S.hF.slice(), b: [x1, 6], fly: 0.1, life: 0.32, stick: 1 });
  },
  feiSwapVanish(F) { Effects.spawn('feiVanish', { x: F.x, life: 0.4 }); Sound.sfx('feiRecall', 0.6); },
  feiSwapOutFx(F, view) { Effects.spawn('feiVanish', { x: F.x, life: 0.3 }); Effects.spawn('feiGlint', { follow: () => view.S.hF, size: 30 }); Sound.sfx('feiDraw', 0.8); },
  feiSwapBurst(F) { const O = feiOpp(F); if (O) Effects.spawn('feiPierceLine', { x: O.x, y: O.y - 100, dir: F.face, life: 0.24 }); },

  // roda de lâminas
  feiWheelFx(F) { Effects.spawn('feiWheel', { slot: F.slot, life: 0.55 }); Sound.sfx('feiFanOpen', 0.6); },
  feiWheelOutFx(F) { Effects.spawn('feiWheel', { slot: F.slot, life: 0.35, out: 1 }); },

  // andorinha sobre a lâmina
  feiSurfFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.45, n: 10, alpha: 0.3 }); Sound.sfx('feiRise', 0.5); },
  feiSurfLaunch(F, view) {
    const S = view.S, y = Math.max(S.fF[1], S.fB[1]) + 6;
    Effects.spawn('feiCutPass', { a: [F.x, y], b: [F.x + F.face * 520, y - 20], fly: 0.22, life: 0.3 });
  },

  // lótus cravado
  feiStakeFx(F) { const O = feiOpp(F); if (O) Effects.spawn('feiLotusStakes', { x: O.x, life: 1.1 }); Sound.sfx('feiStakeBig', 0.6); },
  feiStakeStep(F) { const O = feiOpp(F); if (O) Effects.spawn('feiRipple', { x: O.x, r1: 90, w: 5, life: 0.3 }); },
  feiStakeSlam(F) {
    const O = feiOpp(F);
    if (!O) return;
    Effects.spawn('feiRipple', { x: O.x, r1: 240, w: 9, life: 0.5 });
    feiShards(O.x, -30, 10, F.face, 760);
    Decals.crack(O.x, 90, 8, 3);
    Camera.shake(12, 0.3);
  },

  // ponte de espadas
  feiBridgeFx(F) { const O = feiOpp(F); if (O) Effects.spawn('feiBridge', { x: O.x, dir: F.face, life: 1.0 }); Sound.sfx('feiFanOpen', 0.7); },
  feiBridgeBurst(F) { const O = feiOpp(F); if (O) feiShards(O.x, O.y - 100, 8, F.face, 700); },
});
