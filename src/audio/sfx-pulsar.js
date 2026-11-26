// The Cosmos Upgrade — sons de Pulsara, a Estrela Giratória: um relógio de pulsar. Tique de metrônomo cujo tom sobe com o
// Giro; estalos de rádio (o sinal de uma estrela de nêutrons); um chiado curto e BAIXO cada vez que o feixe passa pelo
// oponente (toca o tempo todo, então quase some); um sino fino nos acertos do feixe. O Glitch é o rádio falhando; o
// Magnetar, um zumbido que vibra; o supremo, o tique que acelera até virar um tom e o estalo branco do último feixe.
'use strict';

// estalo de rádio: um clique seco com um pouco de chiado em volta
function plsClick(X, t, g, f = 3200) {
  aNoise(X, t, 0.018, { type: 'bandpass', f, q: 4, a: 0.0004, peak: 0.42 * g, d: 0.018 }, X.sfx);
  aTone(X, t, { f: f * 0.5, d: 0.012, peak: 0.14 * g, a: 0.0004, type: 'square' }, X.sfx);
}
// sino fino: dois parciais altos, curtos
function plsChime(X, t, g, f = 1760) {
  aTone(X, t, { f, d: 0.5, peak: 0.2 * g, a: 0.002 }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: 0.22, peak: 0.07 * g, a: 0.002 }, X.sfx);
}
// varrida de ar (o corpo girando)
function plsWhirl(X, t, g, f0, f1, d) {
  aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d, q: 2.2, a: d * 0.3, peak: 0.34 * g, d: d * 0.7 }, X.sfx);
}

Object.assign(SFX, {
  // o metrônomo: o tom sobe com o Giro (Sound.sfx('plsTick', g, { giro }))
  plsTick(X, t, g) {
    const o = arguments[3] || {}, k = clamp(o.giro || 0, 0, 5);
    aTone(X, t, { f: 880 * Math.pow(1.12, k), d: 0.03, peak: 0.16 * g, a: 0.0005, type: 'triangle' }, X.sfx);
  },
  plsSnap(X, t, g) {
    plsClick(X, t, g, 3600);
    aTone(X, t, { f: 520, f1: 300, ft: 0.05, d: 0.06, peak: 0.36 * g, a: 0.001 }, X.sfx);
  },
  plsKickHit(X, t, g) {
    aTone(X, t, { f: 180, f1: 80, ft: 0.07, d: 0.1, peak: 0.55 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1600, f1: 700, ft: 0.06, q: 1.2, a: 0.001, peak: 0.3 * g, d: 0.07 }, X.sfx);
    plsClick(X, t + 0.01, 0.6 * g, 2800);
  },
  // o Pulso: um estalo de rádio e um tom que cai rápido
  plsPulse(X, t, g) {
    plsClick(X, t, g, 4200);
    aTone(X, t, { f: 2400, f1: 600, ft: 0.08, d: 0.1, peak: 0.26 * g, a: 0.001, type: 'sawtooth', lp: 3200 }, X.sfx);
  },
  plsRicochet(X, t, g) {
    aTone(X, t, { f: 1500, f1: 2600, ft: 0.06, d: 0.09, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
    plsClick(X, t, 0.6 * g, 5000);
  },
  plsBell(X, t, g) { plsChime(X, t, g, 1760); plsClick(X, t, 0.5 * g, 4000); },
  // pirueta: o ar girando em volta
  plsTurn(X, t, g) { plsWhirl(X, t, g, 600, 1800, 0.16); },
  plsRibbon(X, t, g) {
    plsWhirl(X, t, 0.8 * g, 2400, 900, 0.12);
    aNoise(X, t + 0.08, 0.03, { type: 'highpass', f: 3000, q: 0.8, a: 0.0006, peak: 0.3 * g, d: 0.03 }, X.sfx);
  },
  plsSpinUp(X, t, g) {
    plsWhirl(X, t, g, 400, 2600, 0.3);
    aTone(X, t, { f: 300, f1: 1200, ft: 0.3, d: 0.32, peak: 0.12 * g, a: 0.02, type: 'triangle' }, X.sfx);
  },
  // o Glitch: o rádio falhando (estalos fora de ritmo e um tom que pula)
  plsGlitch(X, t, g) {
    for (let i = 0; i < 6; i++) plsClick(X, t + i * 0.025 + (i % 2) * 0.01, g * (1 - i * 0.1), 1800 + (i * 1300) % 3600);
    aTone(X, t, { f: 660, d: 0.05, peak: 0.16 * g, a: 0.001, type: 'square', lp: 2400 }, X.sfx);
    aTone(X, t + 0.06, { f: 1320, d: 0.05, peak: 0.14 * g, a: 0.001, type: 'square', lp: 2400 }, X.sfx);
  },
  // o Magnetar: zumbido grave que vibra e o campo zunindo em cima
  plsMagnetar(X, t, g) {
    aTone(X, t, { f: 90, d: 0.9, peak: 0.36 * g, a: 0.05, type: 'sawtooth', lp: 500 }, X.sfx);
    aTone(X, t, { f: 92.5, d: 0.9, peak: 0.26 * g, a: 0.05, type: 'sawtooth', lp: 500 }, X.sfx);
    aNoise(X, t, 0.6, { type: 'bandpass', f: 2600, q: 6, a: 0.05, peak: 0.12 * g, d: 0.6 }, X.sfx);
  },
  // o feixe passando pelo oponente: chiado curtíssimo e baixo (toca a toda passagem)
  plsSweep(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 5200, f1: 2600, ft: 0.05, q: 3, a: 0.004, peak: 0.08 * g, d: 0.05 }, X.sfx);
  },
  plsColumn(X, t, g) {
    aTone(X, t, { f: 220, f1: 1760, ft: 0.22, d: 0.3, peak: 0.24 * g, a: 0.004, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.3, { type: 'highpass', f: 1800, q: 0.7, a: 0.01, peak: 0.24 * g, d: 0.3 }, X.sfx);
    plsChime(X, t + 0.12, 0.7 * g, 2093);
  },
  plsDrill(X, t, g) {
    for (let i = 0; i < 5; i++) plsClick(X, t + i * 0.03, g * 0.7, 2400 + i * 240);
    plsWhirl(X, t, g, 900, 2200, 0.16);
  },
  plsGiroUp(X, t, g) {
    const o = arguments[3] || {}, k = clamp(o.giro || 1, 1, 5);
    aTone(X, t, { f: 660 * Math.pow(1.12, k), d: 0.08, peak: 0.2 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.06, { f: 990 * Math.pow(1.12, k), d: 0.12, peak: 0.18 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  plsGiroDown(X, t, g) {
    aTone(X, t, { f: 700, f1: 260, ft: 0.18, d: 0.2, peak: 0.2 * g, a: 0.002, type: 'triangle' }, X.sfx);
  },
  // supremo: o tique acelerando, o pisca, o silêncio do ponto branco e o último feixe
  plsXWind(X, t, g) {
    for (let i = 0; i < 14; i++) {
      const dt = 0.5 * (1 - Math.pow(i / 14, 0.6));
      aTone(X, t + i * 0.06 + dt * 0.1, { f: 880 + i * 60, d: 0.025, peak: 0.12 * g, a: 0.0005, type: 'triangle' }, X.sfx);
    }
    plsWhirl(X, t, g, 300, 2800, 0.9);
  },
  plsXStrobe(X, t, g) { plsClick(X, t, g, 5200); aTone(X, t, { f: 3000, d: 0.04, peak: 0.1 * g, a: 0.0005 }, X.sfx); },
  plsXPoint(X, t, g) {
    aTone(X, t, { f: 4186, d: 0.9, peak: 0.08 * g, a: 0.05 }, X.sfx);
    aTone(X, t, { f: 2093, d: 0.9, peak: 0.06 * g, a: 0.08 }, X.sfx);
  },
  plsXBeam(X, t, g) {
    aNoise(X, t, 0.5, { type: 'lowpass', f: 6000, f1: 400, ft: 0.5, q: 0.8, a: 0.002, peak: 0.7 * g, d: 0.5 }, X.sfx);
    aTone(X, t, { f: 1200, f1: 80, ft: 0.5, d: 0.6, peak: 0.4 * g, a: 0.002, type: 'sawtooth', lp: 2400 }, X.sfx);
    plsChime(X, t + 0.02, g, 2637);
  },
});
