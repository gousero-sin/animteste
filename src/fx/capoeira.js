// Efeitos do Mestre da Ginga: impactos de "areia da roda" (poeira dourada, faíscas quentes e um arco
// branco nas meias-luas), a rasteira que varre a areia, os aús (estrela) e as esquivas, os arcos das
// pernas chicoteando, o pisão do martelo de cima e a passagem da vingativa para as costas do oponente.
'use strict';

const CP_GOLD = '255,215,90';
const CP_SAND_RGB = [214, 184, 120];
const CP_SAND_DARK = [150, 122, 70];

Object.assign(MVFX_SFX, {
  cpSand: ['areia', 0.5], cpArc: ['whoosh', 0.7], cpArcB: ['whoosh', 0.85], cpSpin: ['whoosh', 0.6], cpStar: ['areia', 0.7],
  cpSweep: ['areia', 0.9], cpDodge: ['whoosh', 0.45], cpStomp: ['stomp', 0.9], cpX: ['berimbau', 1],
});
Object.assign(ELEMENT_SFX, { ginga: 'areia', gingaBig: 'areia', gingaHuge: 'palmas', rasteira: 'areia' });

// areia da roda: poeira dourada baixa com grãos escuros
function cpSandBurst(x, y, n, dir = -90, spread = 160, speed = 300, size = 12) {
  Particles.burst(PT.DUST, x, y, n, { dir, spread, speed, size, flat: 0.35, rise: 10, life: 0.6, alpha: 0.4, grow: 1.6, drag: 3.2, rgb: CP_SAND_RGB });
  Particles.burst(PT.DEBRIS, x, y, Math.round(n * 0.5), { dir, spread: spread * 0.8, speed: speed * 1.4, size: 2.2, life: 0.8, drag: 0.8, grav: 1500, spin: 10, rgb: CP_SAND_DARK });
}
// faíscas quentes douradas e brilhos (o golpe "queima" de velocidade)
function cpSparks(x, y, n, dir, speed = 640) {
  sparks(x, y, n, [255, 232, 150], dir, speed, 120);
  Particles.burst(PT.GLOW, x, y, Math.max(1, Math.round(n / 4)), { spread: 360, speed: 120, size: 22, life: 0.3, drag: 4, alpha: 0.7, rgb: [255, 200, 80] });
}
// arco branco de meia-lua (o rastro do pé)
function cpArcFx(x, y, face, r = 90, a0 = -110, a1 = 50, life = 0.22) {
  Effects.spawn('slash', { p: [x, y], r, face, a0, a1, color: '255,246,220', life });
}
function cpHit(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.4) * s;
  Effects.spawn('impact', { p: [x, y], size: 44 * k, spikes: 9, color: CP_GOLD, spikeColor: '255,250,230', life: 0.2 });
  cpSparks(x, y, Math.round(8 * k), dir, 620 * s);
  cpSandBurst(x, y + 10, Math.round(5 * k), dir > 0 ? -40 : 220, 120, 260 * s, 11);
  bloodSpray(x, y, Math.max(1, Math.round(2 + dmg / 13)), dir);
}

Object.assign(FXP.hitTypes, {
  ginga: (x, y, dir, big, dmg) => cpHit(x, y, dir, big, dmg, 1),
  gingaBig: (x, y, dir, big, dmg) => {
    cpHit(x, y, dir, big, dmg, 1.3);
    cpArcFx(x, y, dir, 96, -120, 60, 0.24);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 110, w: 5, color: '255,236,170', life: 0.3 });
  },
  gingaHuge: (x, y, dir, big, dmg) => {
    cpHit(x, y, dir, big, dmg, 1.7);
    cpArcFx(x, y, dir, 150, -130, 70, 0.3);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 240, w: 8, color: CP_GOLD, life: 0.42 });
    ScreenFX.doFlash(0.2, '255,225,140'); Camera.shake(10, 0.35);
  },
  // rasteira: o pé leva a areia junto, rente ao chão
  rasteira: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 40 + 12 * big, spikes: 8, color: CP_GOLD, life: 0.18 });
    cpSandBurst(x, -2, 14 + big * 4, dir > 0 ? -25 : 205, 70, 420, 13);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 120, squash: 0.2, w: 4, color: '255,236,170', life: 0.3 });
    cpSparks(x, y, 6, dir, 420);
    bloodSpray(x, y, Math.max(1, Math.round(1 + dmg / 16)), dir);
  },
});

// pé que está chicoteando agora (o mais rápido em relação ao quadril)
function cpFastFoot(view, backLeg) {
  const S = view.S;
  if (backLeg !== undefined) return backLeg ? S.fB : S.fF;
  const H = view.hist;
  if (H.length < 2) return S.fF;
  const sp = nm => Math.hypot((H[0][nm][0] - H[0].hip[0]) - (H[1][nm][0] - H[1].hip[0]), (H[0][nm][1] - H[0].hip[1]) - (H[1][nm][1] - H[1].hip[1]));
  return sp('fB') > sp('fF') ? S.fB : S.fF;
}

Object.assign(FXP.moves, {
  'land.capoeira'(F) { cpSandBurst(F.x, -4, 5, -90, 170, 200); },
  // macaco: anel dourado e areia quando ele vira no ar
  'jump.capoeira'(F, view, e) {
    if (e.n > 1) {
      Effects.spawn('ring', { p: [F.x, F.y - 70], r0: 10, r1: 90, w: 4, color: CP_GOLD, life: 0.28, alpha: 0.8 });
      cpSparks(F.x, F.y - 80, 8, -F.face, 320);
    } else cpSandBurst(F.x, -4, 4, -90, 120, 180);
  },
  // aú: as mãos levantam areia ao tocar o chão
  'dash.capoeira'(F) { cpSandBurst(F.x + F.face * 30, -4, 8, F.face > 0 ? 200 : -20, 60, 300); },
  'airdash.capoeira'(F, view, dx) { cpSparks(F.x - dx * 30, F.y - 100, 6, dx, 300); },
  // a cada quadro: de ponta-cabeça (rot perto de 180) as mãos no chão soltam grãos de areia
  'frame.capoeira'(F, view) {
    const S = view.S;
    if (!S || F.y < -8) return;
    const r = Math.abs(((S.P[PX.rot] % 360) + 360) % 360 - 180);
    if (r < 40 && view.t % 3 === 0) {
      for (const h of [S.hF, S.hB]) if (h[1] > -14) Particles.spawn(PT.DUST, h[0] + (Math.random() - 0.5) * 10, -3, (Math.random() - 0.5) * 120, -60 - Math.random() * 60, { life: 0.4, size: 7, alpha: 0.35, grow: 1.5, drag: 3, rgb: CP_SAND_RGB });
    }
  },
  // areia sob os pés (passo, giro, agachamento)
  cpSand(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2;
    cpSandBurst(x, -3, 7, -90, 170, 240);
  },
  // arco branco do pé que chicoteia (perna da frente / perna de trás)
  cpArc(F, view) {
    const p = cpFastFoot(view, false);
    cpArcFx(p[0], p[1], F.face, 70, -140, 30, 0.2);
    cpSparks(p[0], p[1], 5, F.face, 380);
  },
  cpArcB(F, view) {
    const p = cpFastFoot(view, true);
    cpArcFx(p[0], p[1], F.face, 84, -150, 40, 0.24);
    cpSparks(p[0], p[1], 7, F.face, 420);
  },
  // giro do corpo: anel de ar e areia que sobe em espiral
  cpSpin(F, view) {
    const S = view.S;
    Effects.spawn('wind', { follow: () => [view.S.hip[0], view.S.hip[1] - 20], r: 90, squash: 0.4, n: 6, spin: 18, life: 0.38, alpha: 0.6, w: 3, color: '255,240,200' });
    cpSandBurst(S.hip[0], -3, 6, -90, 120, 260);
  },
  // estrela: anel achatado no chão e areia espalhada para os lados
  cpStar(F, view) {
    const S = view.S, x = S.hip[0];
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 110, squash: 0.22, w: 4, color: '255,236,170', life: 0.3, alpha: 0.7 });
    cpSandBurst(x, -3, 10, -90, 200, 320);
    cpSparks(x, -40, 6, F.face, 300);
  },
  // rasteira: a areia corre rente ao chão na direção do chute
  cpSweep(F, view) {
    const p = cpFastFoot(view);
    cpSandBurst(p[0], -3, 12, F.face > 0 ? -20 : 200, 50, 460, 12);
    Decals.skid(F.x + F.face * 40, 60, F.face);
  },
  // esquiva: rastro fantasma e um sopro de ar
  cpDodge(F, view) {
    const S = view.S;
    Effects.spawn('ring', { p: [S.hip[0], S.hip[1] - 30], r0: 10, r1: 70, squash: 0.6, w: 3, color: '255,255,255', life: 0.22, alpha: 0.5 });
    cpSandBurst(S.hip[0], -3, 4, -90, 120, 160);
  },
  // pisão do martelo de cima / escorpião: rachadura, anel e areia
  cpStomp(F, view) {
    const S = view.S, p = cpFastFoot(view), x = p[1] > -60 ? p[0] : F.x + F.face * 60;
    Decals.crack(x, 50, 5, 1);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 150, squash: 0.18, w: 6, color: CP_GOLD, life: 0.36 });
    cpSandBurst(x, -3, 14, -90, 170, 420, 14);
    cpSparks(x, -10, 8, F.face, 400);
    Camera.shake(7, 0.26);
  },
});

// passagem da vingativa para as costas do oponente: areia nos dois pontos e um rastro dourado entre eles
FXP.events.cpCross = (e, G) => {
  const F = G.M.fighters[e.slot];
  cpSandBurst(e.x0, -3, 8, -90, 160, 300);
  cpSandBurst(e.x1, -3, 8, -90, 160, 300);
  Particles.burst(PT.STREAK, (e.x0 + e.x1) / 2, F.y - 90, 10, { dir: e.x1 > e.x0 ? 0 : 180, spread: 14, speed: 900, size: 2.2, life: 0.22, drag: 2, rgb: [255, 232, 160] });
  Effects.spawn('ring', { p: [e.x1, F.y - 90], r0: 10, r1: 90, w: 4, color: CP_GOLD, life: 0.26, alpha: 0.7 });
  Sound.sfx('whoosh', 0.9, { pitch: 1.3 });
  const view = G.views[e.slot];
  view.hist.length = 0; view.Sprev = null;
};
