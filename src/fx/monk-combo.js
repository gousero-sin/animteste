// Monge da Gravidade: as peças dos dez combos fluidos. Cada combo é uma cena de peso:
//  LC  Contar as Contas      um clique de chumbo por palma (no grvBeadFx) e o fio do rival balança a cada uma
//  LCF Avanço de Pés Planos  a câmera inclina 2° a mais a cada passo (até 6°) e volta na palma dupla
//  LCD Tirar o Centro        as palmas travam o quadril (dois colchetes amaranto), o giro de 90° e o baque de lado
//  LCU Saco de Arroz         a poeira que sobe com ele e o pouso em cavalo com o rival no ombro
//  LCB Volta do Daruma       o arco do joão-bobo deitando e a pancada de costas
//  KC  Pé que Não Sai        o pé de apoio pregado: um anel fixo no chão sob ele a cada chute
//  KCF Empurrar a Carroça    a ladeira: os riscos de sola no chão a cada saltinho
//  KCD Sentar no Fardo       o degrau (a coxa do rival) e o pisão que crava
//  KCU Erguer e Largar       a mão que segura o pé lá em cima e a queda rente a ele
//  KCB Balança de Dois Pratos o travessão da balança desenhado por cima dele e os dois pratos
'use strict';

// o pé de apoio pregado no chão: um anel que fica parado enquanto o corpo gira em volta
FXD.grvNail = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, a = 1 - k;
    ctx.strokeStyle = `rgba(${GRV_AMA_RGB},${0.8 * a})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(e.x, -1, 22, 5, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(12,11,16,${0.6 * a})`; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { const ang = i * Math.PI / 2 + 0.4; poly(ctx, [[e.x + Math.cos(ang) * 14, -1 + Math.sin(ang) * 3], [e.x + Math.cos(ang) * 26, -1 + Math.sin(ang) * 6]]); ctx.stroke(); }
  },
};
// os riscos de sola que ficam no chão (a carroça subindo a ladeira)
FXD.grvSkid = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.strokeStyle = `rgba(12,11,16,${0.5 * (1 - k)})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) poly(ctx, [[e.x - e.dir * (10 + i * 8), -2 - i * 1.2], [e.x - e.dir * (34 + i * 10), -2 - i * 1.2]]), ctx.stroke();
  },
};
// os dois colchetes que travam o quadril do rival (Tirar o Centro)
FXD.grvBrackets = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = Math.min(1, (1 - k) * 2), w = 30 + 6 * Math.sin(age * 30);
    ctx.strokeStyle = `rgba(${GRV_AMA_RGB},${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const s of [-1, 1]) poly(ctx, [[x + s * w, y - 20], [x + s * (w + 8), y - 20], [x + s * (w + 8), y + 20], [x + s * w, y + 20]]), ctx.stroke();
  },
};
// a balança de dois pratos: o travessão sobre o monge, o prato do lado dele desce e o do rival sobe
FXD.grvScale = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = Math.min(1, (1 - k) * 2.2) * 0.85, tilt = Math.sin(Math.min(1, k * 3) * Math.PI / 2) * 0.32 * (e.dir || 1);
    const L = 120, c = Math.cos(tilt), s = Math.sin(tilt);
    const pA = [x - c * L, y - s * L], pB = [x + c * L, y + s * L];
    ctx.strokeStyle = `rgba(12,11,16,${a})`; ctx.lineWidth = 6; poly(ctx, [pA, pB]); ctx.stroke();
    ctx.strokeStyle = `rgba(210,166,74,${a})`; ctx.lineWidth = 3; poly(ctx, [pA, pB]); ctx.stroke();
    ctx.fillStyle = `rgba(210,166,74,${a})`; circle(ctx, x, y, 5); ctx.fill();
    for (const p of [pA, pB]) {
      ctx.strokeStyle = `rgba(210,166,74,${a * 0.8})`; ctx.lineWidth = 1.2;
      poly(ctx, [p, [p[0] - 18, p[1] + 34]]); ctx.stroke(); poly(ctx, [p, [p[0] + 18, p[1] + 34]]); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(p[0], p[1] + 36, 22, 5, 0, 0, TAU); ctx.stroke();
    }
  },
};
// a queda pela rampa: a linha da diagonal (Telha, supremo) e o arco do joão-bobo deitando (Volta do Daruma)
FXD.grvTipArc = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, a = (1 - k) * 0.8, f = e.face || 1;
    ctx.strokeStyle = `rgba(${GRV_AMA_RGB},${a})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(e.x, -2, 120, Math.PI + (f > 0 ? 0.1 : -0.1), Math.PI + (f > 0 ? 1.05 : -1.05), f < 0); ctx.stroke();
    ctx.setLineDash([6, 6]); ctx.strokeStyle = `rgba(242,236,224,${a * 0.7})`; ctx.lineWidth = 1.2;
    poly(ctx, [[e.x, -2], [e.x, -170]]); ctx.stroke(); ctx.setLineDash([]);
  },
};

Object.assign(MVFX_SFX, {
  grvLockFx: ['grvShim', 0.5], grvTwistFx: ['grvTilt', 0.6], grvSackFx: ['grvThrow', 0.6], grvSackLandFx: ['grvHeavyLand', 0.9], grvTipFx: ['grvRock', 0.7],
  grvPivotFx: ['grvEdge', 0.5], grvCartFx: ['grvHeavy', 0.4], grvHopFx: ['grvStomp', 0.35], grvHoldFx: ['grvCord', 0.5], grvLetGoFx: ['grvXDrop', 0.5], grvPlateFx: ['grvTilt', 0.6],
});

const grvFoeOf = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
Object.assign(FXP.moves, {
  // avanço de pés planos: a câmera inclina 2° a mais a cada passo (até 6°)
  grvTiltCam(F, view, e) {
    const n = e && e.o && e.o.n ? e.o.n : 1, deg = Math.min(6, 2 * n) * F.face;
    if (grvK4()) Kairos.shot({ dur: 0.34, dutch: [[0, 0], [0.06, deg], [0.3, deg * 0.9], [0.34, 0]] });
    const p = grvHandOf(view); Effects.spawn('ring', { p, r0: 6, r1: 40, w: 3, color: GRV_AMA_RGB, life: 0.12 });
    Effects.spawn('grvShock', { x: F.x, r0: 6, r1: 40, w: 2, rgb: '168,160,146', life: 0.2 });
    Sound.sfx('grvPalm', 0.6, { pitch: 1 + n * 0.05 });
  },
  // tirar o centro: as palmas travam o quadril dele
  grvLockFx(F) { const O = grvFoeOf(F); if (O) Effects.spawn('grvBrackets', { follow: () => [O.x, O.y - 70], life: 0.7 }); },
  grvTwistFx(F) {
    const O = grvFoeOf(F); if (!O) return;
    Effects.spawn('ring', { p: [O.x, O.y - 80], r0: 70, r1: 20, w: 3, squash: 0.35, rot: 0, color: GRV_AMA_RGB, life: 0.24 });
    if (grvK4()) Kairos.shot({ dur: 0.3, dutch: [[0, 0], [0.1, -4 * F.face], [0.3, 0]] });
  },
  // saco de arroz: a poeira que sobe com ele e o pouso com o rival no ombro
  grvSackFx(F, view) { const p = view.S.sh.slice(); Effects.spawn('ring', { p, r0: 10, r1: 70, w: 4, color: '242,236,224', life: 0.18 }); },
  grvSackLandFx(F) {
    Effects.spawn('grvShock', { x: F.x, r0: 20, r1: 160, w: 6, life: 0.34 });
    grvDust(F.x, 10, 300); Decals.crack(F.x, 46, 5, 2);
    if (grvK4()) Kairos.wave(F.x, -10, { amp: 14, r: 220, life: 0.26 });
    Camera.shake(9, 0.22);
  },
  // volta do daruma: o arco do joão-bobo deitando até 60° sem tirar os calcanhares
  grvTipFx(F) { Effects.spawn('grvTipArc', { x: F.x, face: F.face, life: 0.4 }); },
  // pé que não sai: o pé de apoio pregado no chão
  grvPivotFx(F, view) { const p = view.S.fB; Effects.spawn('grvNail', { x: p[0], life: 0.6 }); Effects.spawn('grvIronArc', { p: view.S.hip.slice(), r: 120, face: F.face, a0: 60, a1: -100, w: 14, life: 0.22 }); },
  // empurrar a carroça: o ombro planta e cada saltinho deixa riscos de sola no chão
  grvCartFx(F, view) { const p = view.S.sh.slice(); Effects.spawn('ring', { p: [p[0] + F.face * 24, p[1] + 10], r0: 10, r1: 60, w: 4, squash: 1.5, rot: 0, color: GRV_AMA_RGB, life: 0.18 }); },
  grvHopFx(F) { Effects.spawn('grvSkid', { x: F.x - F.face * 20, dir: F.face }); grvDust(F.x - F.face * 30, 3, 180); },
  // erguer e largar: a mão segura o pé lá em cima; depois larga
  grvHoldFx(F, view) { const p = grvHandOf(view); Effects.spawn('ring', { p, r0: 34, r1: 6, w: 3, color: GRV_AMA_RGB, life: 0.16 }); },
  grvLetGoFx(F) { const O = grvFoeOf(F); if (O) Effects.spawn('speedlines', { dir: 0, life: 0.2, n: 6, alpha: 0.25 }); },
  // balança de dois pratos: o travessão sobre ele
  grvPlateFx(F, view) { Effects.spawn('grvScale', { follow: () => (view.S && view.S.head ? [view.S.head[0], view.S.head[1] - 60] : [F.x, F.y - 230]), dir: -F.face, life: 0.9 }); },
});
