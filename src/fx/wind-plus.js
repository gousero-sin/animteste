// Efeitos dos golpes por direção, do combo fluido e das sequências do Monge do Vento: pisada no vento
// (anel de ar sob os pés ao saltar atrás do oponente), onda de vento rasteira e pisão de vento.
'use strict';

Object.assign(MVFX_SFX, { windStep: ['whoosh', 0.8], groundGust: ['whoosh', 1], windStomp: ['land', 1] });

Object.assign(FXP.moves, {
  // salto atrás do oponente: o ar se comprime sob os pés
  windStep(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2, y = Math.max(S.fF[1], S.fB[1]) + 4;
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 120, squash: 0.28, w: 5, color: WIND_RGB, life: 0.32, alpha: 0.9 });
    windSwirl(x, y - 10, 70, 0.3, 5);
    windLeaves(x, Math.min(-6, y), 4, -90, 140, 380);
  },
  // giro rasteiro: uma onda de vento corre rente ao chão para a frente
  groundGust(F) {
    const x = F.x + F.face * 90;
    Effects.spawn('ring', { p: [x, -6], r0: 20, r1: 200, squash: 0.14, w: 6, color: WIND_RGB, life: 0.4 });
    Particles.burst(PT.DUST, x, -4, 12, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 520, size: 12, flat: 0.25, rise: 6, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
    windStreaks(x, -24, 10, F.face);
    windLeaves(x, -6, 6, F.face > 0 ? -20 : 200, 60, 520);
  },
  // calcanhar (ou bambu) que crava: o vento explode para os lados no chão
  windStomp(F, view) {
    const S = view.S, foot = S.fF[1] > S.fB[1] ? S.fF : S.fB;
    const x = foot[0];
    Effects.spawn('ring', { p: [x, -4], r0: 12, r1: 170, squash: 0.18, w: 7, color: WIND_RGB, life: 0.38 });
    Particles.burst(PT.DUST, x, -4, 14, { dir: -90, spread: 170, speed: 420, size: 13, life: 0.55, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    windLeaves(x, -6, 8, -90, 150, 520);
    Decals.crack(x, 24, 3, 0);
    Camera.shake(8, 0.3);
  },
});
