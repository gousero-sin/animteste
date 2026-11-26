// Chapeuzinho Verde (versão final): as peças dos dez combos fluidos — as cenas do guia que viram golpe.
// Os animais espectrais (a Amora da arte 4, o cervo da arte 5 e a Raposa Branca da arte 9) são OPACOS, com contorno de
// tinta: nunca clarão aditivo. A Amora de verdade some do pé dela nesses quadros (o aparelho lê CHV_CAT_AWAY) e é o
// espírito dela que salta, saindo do chão.
'use strict';

const chvFoe = (F) => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const CHV_SPIRIT = {
  cat: { body: '#173b24', hi: '#2f7a46', eye: '#ffb43a', len: 30, h: 15, leg: 12 },
  deer: { body: '#2a6a44', hi: '#bff5cf', eye: '#e8fff0', len: 52, h: 26, leg: 34 },
  fox: { body: '#f3f1e8', hi: '#ffffff', eye: '#3fe07a', len: 40, h: 18, leg: 18 },
};

// um animal espectral visto de lado: corpo, cabeça, orelhas (ou galhada), patas que correm e a cauda
function chvSpiritBody(ctx, kind, x, y, f, run, leap) {
  const C = CHV_SPIRIT[kind], L = C.len, H = C.h;
  ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); ctx.rotate(-leap * 0.35); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // patas: duas de cada lado, em tesoura
  for (const [ox, ph, back] of [[-L * 0.35, 0, 1], [L * 0.35, Math.PI, 1], [-L * 0.3, Math.PI, 0], [L * 0.4, 0, 0]]) {
    const sw = Math.sin(run + ph) * (1 - leap) * 0.7 + leap * (ox > 0 ? -0.9 : 0.9), kx = ox + Math.sin(sw) * C.leg * 0.5, fx = ox + Math.sin(sw) * C.leg;
    for (const [w, c] of [[C.leg * 0.32 + 2, CHV_INK], [C.leg * 0.32, back ? C.body : C.hi]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, [[ox, 0], [kx, C.leg * 0.55], [fx, C.leg]]); ctx.stroke(); }
  }
  // cauda
  const tail = kind === 'fox' ? [[-L * 0.5, -2], [-L * 0.95, -H * 0.4], [-L * 1.3, -H * 0.1]] : kind === 'cat' ? [[-L * 0.5, -2], [-L * 0.8, -H * 1.2], [-L * 0.6, -H * 1.8]] : [[-L * 0.5, -H * 0.3], [-L * 0.62, -H * 0.6]];
  const tb = chvBand(catmullPts(tail, 3), kind === 'fox' ? 16 : 6, kind === 'fox' ? 6 : 3, kind === 'fox' ? 6 : 0);
  chvShape(ctx, tb.outline, C.body, CHV_INK, 2);
  if (kind === 'fox') chvShape(ctx, chvBand(catmullPts(tail, 3).slice(-3), 8, 2).outline, '#ffffff', null);
  // corpo e cabeça
  ctx.beginPath(); ctx.ellipse(0, -H * 0.2, L * 0.55, H * 0.55, 0, 0, TAU); ctx.fillStyle = C.body; ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = C.hi; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, -H * 0.25, L * 0.45, H * 0.38, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  const hx = L * 0.62, hy = -H * (kind === 'deer' ? 1.3 : 0.75), hr = kind === 'deer' ? H * 0.38 : H * 0.48;
  if (kind === 'deer') { ctx.strokeStyle = CHV_INK; ctx.lineWidth = 9; poly(ctx, [[L * 0.3, -H * 0.3], [hx, hy]]); ctx.stroke(); ctx.strokeStyle = C.body; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(hx, hy, hr * 1.25, hr, 0.2, 0, TAU); ctx.fillStyle = C.body; ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.2; ctx.stroke();
  if (kind === 'deer') {
    // a galhada de luar
    for (const s of [-1, 1]) {
      const b = [hx - 2 + s * 3, hy - hr], t = [hx - 10 + s * 6, hy - hr - 30];
      for (const [w, c] of [[4.4, CHV_INK], [2.4, C.hi]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, [b, t]); ctx.stroke(); poly(ctx, [chvMix(b, t, 0.5), [t[0] + 12, t[1] + 4]]); ctx.stroke(); poly(ctx, [chvMix(b, t, 0.8), [t[0] - 8, t[1] - 2]]); ctx.stroke(); }
    }
  } else {
    for (const s of [0, 1]) chvShape(ctx, [[hx - hr * 0.6 + s * hr * 0.6, hy - hr * 0.6], [hx - hr * 0.3 + s * hr * 0.6, hy - hr * 1.7], [hx + s * hr * 0.6, hy - hr * 0.7]], C.body, CHV_INK, 1.6);
    chvShape(ctx, [[hx + hr, hy - 2], [hx + hr * 1.7, hy + hr * 0.25], [hx + hr, hy + hr * 0.5]], C.body, CHV_INK, 1.6);
  }
  ctx.fillStyle = C.eye; circle(ctx, hx + hr * 0.4, hy - hr * 0.15, 2.4); ctx.fill(); ctx.fillStyle = CHV_INK; circle(ctx, hx + hr * 0.48, hy - hr * 0.15, 1.1); ctx.fill();
  if (kind === 'cat') { chvShape(ctx, [[hx - hr * 0.4, hy + hr * 0.8], [hx + hr * 0.6, hy + hr * 0.7], [hx + hr * 0.5, hy + hr * 1.0], [hx - hr * 0.3, hy + hr * 1.1]], '#c23a3a', CHV_INK, 1); chvCrescent(ctx, hx + hr * 0.1, hy + hr * 1.3, 2.4, Math.PI * 0.5, '#dfe6d2', null); }
  ctx.restore();
}
// o espírito corre ou salta de a até b (arco de altura h); quem chama pode prender o fim no rival (to)
FXD.chvSpirit = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = clamp(age / e.life, 0, 1), b = e.to ? e.to(env) : e.b, u = e.ease === 'io' ? Ease.io(k) : Ease.o(k);
    const x = lerp(e.a[0], b[0], u), y = lerp(e.a[1], b[1], u) - Math.sin(Math.PI * u) * (e.h || 0), f = sgn(b[0] - e.a[0]) || e.face || 1;
    const rise = clamp(age / 0.1, 0, 1), fade = clamp((k - 0.85) / 0.15, 0, 1);
    ctx.save(); ctx.globalAlpha = rise * (1 - fade);
    // saindo do chão: a fresta de luz verde por onde ele passa
    if (e.ground && k < 0.3) { ctx.strokeStyle = CHV_INK; ctx.lineWidth = 6; poly(ctx, [[e.a[0] - 26, -1], [e.a[0] + 26, -1]]); ctx.stroke(); ctx.strokeStyle = '#7fe0a0'; ctx.lineWidth = 2.4; ctx.stroke(); }
    chvSpiritBody(ctx, e.kind, x, y, f, age * (e.kind === 'deer' ? 22 : 30), e.h ? Math.sin(Math.PI * u) : 0);
    ctx.restore();
  },
};
const chvSpirit = o => Effects.spawn('chvSpirit', o);
// a erva jogada (lavanda, folha, lírio) que voa em arco até o rival
FXD.chvHerbFly = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = Ease.io(clamp(age / e.life, 0, 1)), b = e.to ? e.to(env) : e.b, x = lerp(e.a[0], b[0], k), y = lerp(e.a[1], b[1], k) - Math.sin(Math.PI * k) * 40, a = age * 14;
    ctx.save();
    if (e.herb === 0) { ctx.strokeStyle = '#6a7a3a'; ctx.lineWidth = 2; poly(ctx, [[x, y], [x + Math.cos(a) * 16, y + Math.sin(a) * 16]]); ctx.stroke(); ctx.fillStyle = '#9b86d6'; for (let i = 0; i < 5; i++) { circle(ctx, x + Math.cos(a) * (6 + i * 2.4), y + Math.sin(a) * (6 + i * 2.4), 2.4); ctx.fill(); } }
    else if (e.herb === 1) chvLeafShape(ctx, x, y, 18, a, CHV_FX.leaf[0], CHV_INK);
    else for (let j = 0; j < 5; j++) chvLeafShape(ctx, x, y, 10, a + j * 1.26, j % 2 ? CHV_FX.lily : CHV_FX.petal, CHV_FX.goldLo, null);
    ctx.restore();
  },
};
// a bolha verde do caldeirão que cresce sobre o rival e estoura
FXD.chvCauldron = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = e.follow ? e.follow(env) : [e.x, e.y], r = 14 + 44 * Ease.o(k);
    ctx.save();
    const g = ctx.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.3, 2, p[0], p[1], r);
    g.addColorStop(0, 'rgba(214,255,224,0.9)'); g.addColorStop(1, 'rgba(47,184,96,0.75)');
    ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.7, -2.6, -1.8); ctx.stroke();
    for (let i = 0; i < 3; i++) chvLeafShape(ctx, p[0] + Math.cos(i * 2 + age * 6) * r * 0.4, p[1] + Math.sin(i * 2 + age * 6) * r * 0.4, 9, i * 2 + age * 4, CHV_FX.leaf[i], CHV_INK, null);
    ctx.restore();
  },
};
// os vagalumes que rodeiam e erguem o rival
FXD.chvFireflies = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const p = e.follow ? e.follow(env) : [e.x, e.y], rr = rng(e.seed), k = age / e.life;
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.8) / 0.2, 0, 1);
    for (let i = 0; i < 14; i++) {
      const a = rr() * TAU + age * (3 + rr() * 3), r = 30 + rr() * 50, x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r * 0.8 - rr() * 40;
      ctx.fillStyle = CHV_INK; circle(ctx, x, y, 3.6); ctx.fill(); ctx.fillStyle = (i % 3) ? '#e8ff9a' : '#f0d98c'; circle(ctx, x, y, 2.4); ctx.fill();
    }
    ctx.restore();
  },
};
// o anel de meias-luas prata que fica no ar no fim das Botas da Floresta
FXD.chvMoonHalo = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, r = 50 + 70 * Ease.o(Math.min(1, k * 2));
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.6) / 0.4, 0, 1);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + age * 2; chvCrescent(ctx, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.35, 7, a, CHV_FX.moon, CHV_INK); }
    ctx.restore();
  },
};
// a pedra de meia-lua que fica de pé e é arremessada (Ponte de Pedras Lunares)
FXD.chvStoneRise = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(Math.min(1, k * 3)), fly = clamp((k - 0.5) / 0.5, 0, 1), x = e.x + e.face * fly * 160, y = -10 - up * 40 - Math.sin(Math.PI * fly) * 30;
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.85) / 0.15, 0, 1);
    chvCrescent(ctx, x, y, 22, -Math.PI / 2 + fly * 6, '#c9d4c0', CHV_INK);
    chvCrescent(ctx, x + 3, y, 15, -Math.PI / 2 + fly * 6, CHV_FX.moon, null);
    ctx.restore();
  },
};
// a cabeça do Cervo de Luar que crava no rival (fim do KCF): opaca, de contorno de tinta, e a galhada de luar se
// abre em ramos (arte 5) enquanto ela avança e some
FXD.chvAntler = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), g = Ease.o(Math.min(1, k * 3)), C = CHV_SPIRIT.deer, hx = 26 * Ease.o(k);
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.6) / 0.4, 0, 1); ctx.translate(e.x - e.face * 34, e.y); ctx.scale(e.face * 1.45, 1.45); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const b = [hx - 6 + s * 5, -12], t = [hx - 30 + s * 14, -12 - 64 * g], m = chvMix(b, t, 0.45), n = chvMix(b, t, 0.78);
      for (const [w, c] of [[7, CHV_INK], [3.6, C.hi]]) {
        ctx.strokeStyle = c; ctx.lineWidth = w;
        poly(ctx, [b, t]); ctx.stroke(); poly(ctx, [m, [m[0] + 24 * g, m[1] - 10 * g]]); ctx.stroke();
        poly(ctx, [n, [n[0] + 18 * g, n[1] - 18 * g]]); ctx.stroke(); poly(ctx, [t, [t[0] - 14 * g, t[1] + 4 * g]]); ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.ellipse(hx, 0, 22, 15, 0.25, 0, TAU); ctx.fillStyle = C.body; ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.6; ctx.stroke();
    chvShape(ctx, [[hx + 14, -6], [hx + 36, 6], [hx + 12, 12]], C.body, CHV_INK, 2);
    ctx.fillStyle = C.eye; circle(ctx, hx + 6, -4, 3); ctx.fill(); ctx.fillStyle = CHV_INK; circle(ctx, hx + 7, -4, 1.3); ctx.fill();
    ctx.restore();
  },
};
Object.assign(FXP.hitTypes, {
  // Cervo de Luar: a galhada crava, folhas douradas e verdes voam com o tranco e o lírio abre no chão (via big)
  chvDeer: (x, y, dir, big, dmg) => {
    chvHitCore(x, y, dir, dmg, 1.1 + big * 0.25, big);
    Effects.spawn('chvAntler', { x, y, face: dir > 0 ? 1 : -1 });
    chvBits('leaf', x, y, 10 + big * 3, { dir: dir > 0 ? -20 : -160, spread: 110, speed: 520, size: 6 });
    chvBits('petal', x, y, 5, { dir: -90, spread: 200, speed: 260, size: 5 });
  },
});

Object.assign(MVFX_SFX, {
  chvHerbThrow: ['chvLeaf', 0.3], chvCauldron: ['chvRune', 0.4], chvBubblePop: ['chvLily', 0.6], chvBridgeStone: ['chvBoot', 0.3], chvBridgeRise: ['chvRoot', 0.4],
  chvBridgeThrowFx: ['chvBlade', 0.6], chvFairyShroom: ['chvLeaf', 0.3], chvFairyRing: ['chvBloom', 0.5], chvFairyTrip: ['chvBoot', 0.4], chvFireflyLift: ['chvLily', 0.4],
  chvClapFx: ['chvRune', 0.5], chvConstellationFx: ['chvEchoKeep', 0.5], chvAmoraSlip: ['chvMeow', 0.5], chvAmoraPounce: ['chvMeow', 0.8], chvGuardLeaves: ['chvLeafStep', 0.5],
  chvBellSpin: ['chvBell', 0.4], chvMoonRing: ['chvTide', 0.6], chvDeerCall: ['chvXSpirit', 0.5], chvDeerCharge: ['chvXSpirit', 0.7], chvRootLasso: ['chvRoot', 0.7],
  chvRootTug: ['chvRoot', 0.5], chvAmoraHop: ['chvMeow', 0.4], chvAmoraLeap: ['chvMeow', 0.7], chvAmoraPaws: ['chvHiss', 0.6], chvFoxCall: ['chvXSpirit', 0.5], chvFoxRing: ['chvLeafStep', 0.6],
});
Object.assign(FXP.moves, {
  // Receita da Avó: três ervas, a colher no ar e a bolha
  chvHerbThrow(F, view) {
    view.chvHerbN = ((view.chvHerbN || 0) + 1) % 3;
    const O = chvFoe(F); if (!O) return;
    Effects.spawn('chvHerbFly', { a: view.S.hF.slice(), to: () => [O.x, O.y - 110], herb: view.chvHerbN, life: 0.25 });
  },
  chvCauldron(F, view) { const O = chvFoe(F); if (!O) return; Effects.spawn('chvRune', { follow: () => view.S.hF, r: 26, face: F.face, life: 0.4 }); Effects.spawn('chvCauldron', { follow: () => [O.x, O.y - 110], life: 0.42 }); },
  chvBubblePop(F) { const O = chvFoe(F); if (!O) return; Effects.spawn('ring', { p: [O.x, O.y - 110], r0: 30, r1: 110, w: 6, color: '79,210,122', life: 0.3 }); chvBits('leaf', O.x, O.y - 110, 14, { speed: 420, size: 6, spread: 360 }); },
  // Ponte de Pedras Lunares
  chvBridgeStone(F, view) { const p = chvFoot(view); chvRing(p[0], 'moon', 18, { n: 3, life: 0.6, size: 9 }); Effects.spawn('ring', { p: [p[0], -2], r0: 6, r1: 40, squash: 0.25, w: 3, color: '216,245,224', life: 0.25 }); },
  chvBridgeRise(F) { Effects.spawn('chvStoneRise', { x: F.x + F.face * 50, face: F.face, life: 0.45 }); },
  chvBridgeThrowFx(F) { const O = chvFoe(F); if (!O) return; chvSlash({ p: [O.x - F.face * 30, O.y - 100], r: 70, face: F.face, a0: -100, a1: 80, w: 16, life: 0.22 }); chvBits('shard', O.x, O.y - 100, 8, { speed: 420, size: 6 }); },
  // Anel de Fadas
  chvFairyShroom(F) { const O = chvFoe(F); if (!O) return; chvRing(O.x, 'shroom', 60, { n: 4, life: 0.5, size: 10, spin: 1 }); },
  chvFairyRing(F) { const O = chvFoe(F); if (!O) return; chvRing(O.x, 'shroom', 80, { n: 12, life: 0.9, size: 13 }); },
  chvFairyTrip(F) { const O = chvFoe(F); if (!O) return; Particles.burst(PT.DUST, O.x, -4, 10, { dir: -90, spread: 160, speed: 260, size: 14, life: 0.5, alpha: 0.35, grow: 1.5, drag: 3, rgb: [150, 120, 90] }); chvBits('leaf', O.x, -20, 8, { speed: 300, size: 5 }); },
  // Vagalumes do Morro
  chvFireflyLift(F) { const O = chvFoe(F); if (!O) return; Effects.spawn('chvFireflies', { follow: () => [O.x, O.y - 90], life: 0.55 }); },
  chvClapFx(F, view) { const h = chvHand(view); chvBits('star', h[0], h[1], 8, { speed: 300, size: 4, spread: 360, life: 0.5 }); },
  chvConstellationFx(F) { const O = chvFoe(F); if (!O) return; Effects.spawn('chvConst', { x: O.x, y: O.y - 200, n: 3, life: 1 }); },
  // Travessura de Amora: some numa fresta e salta por trás do rival
  chvAmoraSlip(F) { chvSpirit({ kind: 'cat', a: [F.x - F.face * 50, -14], b: [F.x - F.face * 50, 20], ground: true, life: 0.2 }); Decals.crack(F.x - F.face * 50, 30, 3, 1); },
  chvAmoraPounce(F) {
    const O = chvFoe(F); if (!O) return;
    const bx = O.x + F.face * 90;
    chvSpirit({ kind: 'cat', a: [bx, -10], to: () => [O.x + F.face * 10, O.y - 90], h: 60, ground: true, life: 0.3 });
    Sound.sfx('chvHiss', 0.5);
  },
  chvGuardLeaves(F) { const O = chvFoe(F); if (!O) return; chvBits('leaf', O.x - F.face * 20, O.y - 110, 16, { speed: 380, size: 6, spread: 300 }); chvTag(O.x, O.y - 230, 'guarda em folhas', '127,240,166', 16, 0.8); },
  // Botas da Floresta: a capa abre em sino a cada giro e o anel de meias-luas no fim
  chvBellSpin(F, view) { chvSlash({ p: view.S.hip.slice(), r: 76, face: F.face, a0: 170, a1: -10, w: 12, kind: 'boot', life: 0.18 }); },
  chvMoonRing(F, view) { const p = chvFoot(view); Effects.spawn('chvMoonHalo', { x: p[0], y: p[1] - 20, life: 0.8 }); },
  // Cervo de Luar
  chvDeerCall(F) { chvSpirit({ kind: 'deer', a: [F.x - F.face * 120, -36], b: [F.x + F.face * 10, -36], life: 0.3 }); },
  chvDeerCharge(F) { const O = chvFoe(F); if (!O) return; chvSpirit({ kind: 'deer', a: [F.x, -36], b: [O.x + F.face * 260, -36], life: 0.45, ease: 'io' }); chvBits('leaf', O.x, -20, 12, { dir: F.face > 0 ? -30 : -150, speed: 420, size: 5 }); },
  // Laço do Juramento
  chvRootLasso(F) { const O = chvFoe(F); if (!O) return; Effects.spawn('chvRoots', { xa: O.x, xb: F.x + F.face * 30, h: 60, life: 0.6 }); },
  chvRootTug(F) { const O = chvFoe(F); if (!O) return; chvBits('fork', O.x, -10, 5, { speed: 300, size: 5 }); Camera.shake(4, 0.15); },
  // Salto de Amora
  chvAmoraHop(F, view) { const k = view.S.kF; chvSpirit({ kind: 'cat', a: [F.x - F.face * 30, -10], b: [k[0], k[1] - 14], h: 30, ground: true, life: 0.2 }); },
  chvAmoraLeap(F, view) { const O = chvFoe(F); if (!O) return; const k = view.S.kF; chvSpirit({ kind: 'cat', a: [k[0], k[1] - 14], to: () => [O.x, O.y - 150], h: 50, life: 0.3 }); },
  chvAmoraPaws(F) {
    const O = chvFoe(F); if (!O) return;
    chvSpirit({ kind: 'cat', a: [O.x - F.face * 10, O.y - 160], b: [O.x + F.face * 40, O.y - 60], life: 0.25 });
    for (let i = 0; i < 3; i++) chvSlash({ p: [O.x - 6 + i * 8, O.y - 110], r: 30, face: F.face, a0: -110, a1: 20, w: 5, kind: 'ecl', life: 0.16 });
  },
  // Caminho Escondido: a Raposa Branca dá a volta no rival e deixa o anel de folhas e luar
  chvFoxCall(F) {
    const O = chvFoe(F); if (!O) return;
    chvSpirit({ kind: 'fox', a: [O.x - F.face * 110, -20], b: [O.x + F.face * 110, -20], h: 26, life: 0.4 });
  },
  chvFoxRing(F) { const O = chvFoe(F); if (!O) return; chvRing(O.x, 'leaf', 90, { n: 14, life: 1, size: 9, spin: 2.4 }); chvRing(O.x, 'moon', 70, { n: 6, life: 1, size: 7, spin: -2 }); },
});
Object.assign(FXP.events, {
  // perdido no anel: de costas, a cabeça procurando o caminho
  chvFoxLost(e, G) { const O = G.M.fighters[1 - e.slot]; chvTag(O.x, O.y - 240, '?', '240,240,232', 38, 1); },
});
