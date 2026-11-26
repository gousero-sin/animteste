// Sons de Destiny: sinos de ouro e metal antigo na forma dourada; baque molhado, batida de coração e grave na forma de sangue.
// Areia chiando, o enxame de escaravelhos, a coluna de pedra, o gongo, o coro dos deuses e o disco solar que cai.
'use strict';

Object.assign(SFX, {
  // o toque de ouro: um sino curto com a parcial inarmônica do metal
  dtnBell(X, t, g) {
    [660, 1056, 1584, 2376].forEach((f, i) => aTone(X, t + i * 0.006, { f, d: 0.5 - i * 0.09, peak: 0.12 * g / (1 + i * 0.6), a: 0.002 }, X.sfx));
  },
  // o ar empurrado por um gesto
  dtnWhoosh(X, t, g) {
    aNoise(X, t, 0.15, { type: 'bandpass', f: 420, f1: 1800, ft: 0.1, q: 1.1, a: 0.04, peak: 0.22 * g, d: 0.1 }, X.sfx);
  },
  // a ankh pequena batendo: metal seco
  dtnAnkhS(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 2600, f1: 5200, ft: 0.04, q: 1.4, a: 0.001, peak: 0.26 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 230, f1: 110, ft: 0.08, d: 0.1, peak: 0.3 * g, a: 0.001 }, X.sfx);
    SFX.dtnBell(X, t + 0.005, 0.55 * g);
  },
  // a ankh monumental: corpo grave, metal e o sino inteiro
  dtnAnkhB(X, t, g) {
    aTone(X, t, { f: 170, f1: 48, ft: 0.18, d: 0.3, peak: 0.54 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1800, f1: 4200, ft: 0.08, q: 1, a: 0.001, peak: 0.36 * g, d: 0.08 }, X.sfx);
    SFX.dtnBell(X, t + 0.012, 1 * g);
  },
  // sangue: um baque molhado, com o agudo abafado
  dtnBloodS(X, t, g) {
    aNoise(X, t, 0.09, { type: 'lowpass', f: 1400, f1: 300, ft: 0.08, q: 1.8, a: 0.002, peak: 0.42 * g, d: 0.07 }, X.sfx);
    aTone(X, t, { f: 130, f1: 60, ft: 0.1, d: 0.14, peak: 0.42 * g, a: 0.001 }, X.sfx);
  },
  dtnBloodB(X, t, g) {
    aNoise(X, t, 0.16, { type: 'lowpass', f: 900, f1: 180, ft: 0.14, q: 2.2, a: 0.002, peak: 0.5 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 110, f1: 34, ft: 0.22, d: 0.34, peak: 0.6 * g, a: 0.002 }, X.sfx);
    aTone(X, t + 0.04, { f: 330, f1: 220, ft: 0.2, d: 0.26, peak: 0.08 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
  },
  // o coração: duas batidas, tum-tum
  dtnHeartS(X, t, g) {
    aTone(X, t, { f: 70, f1: 40, ft: 0.1, d: 0.16, peak: 0.7 * g, a: 0.004 }, X.sfx);
    aTone(X, t + 0.18, { f: 60, f1: 34, ft: 0.12, d: 0.2, peak: 0.56 * g, a: 0.004 }, X.sfx);
  },
  // a sandália: couro e metal
  dtnKickS(X, t, g) {
    aTone(X, t, { f: 160, f1: 62, ft: 0.08, d: 0.13, peak: 0.52 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 2000, f1: 500, ft: 0.05, q: 0.8, a: 0.001, peak: 0.32 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 1320, d: 0.08, peak: 0.05 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // a areia: chiado que abre e fecha
  dtnSandS(X, t, g) {
    aNoise(X, t, 0.3, { type: 'highpass', f: 2600, f1: 900, ft: 0.28, q: 0.7, a: 0.04, peak: 0.26 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 100, f1: 56, ft: 0.1, d: 0.14, peak: 0.34 * g, a: 0.002 }, X.sfx);
  },
  // o enxame: muitos estalos secos
  dtnScarabS(X, t, g) {
    for (let i = 0; i < 7; i++) aNoise(X, t + i * 0.024, 0.02, { type: 'bandpass', f: 3400 + (i % 3) * 800, q: 3, a: 0.001, peak: 0.18 * g, d: 0.016 }, X.sfx);
  },
  // a coluna: pedra subindo
  dtnColumnS(X, t, g) {
    aTone(X, t, { f: 50, f1: 110, ft: 0.2, d: 0.32, peak: 0.58 * g, a: 0.01 }, X.sfx);
    aNoise(X, t, 0.34, { type: 'lowpass', f: 500, f1: 1800, ft: 0.26, q: 0.8, a: 0.01, peak: 0.34 * g, d: 0.2 }, X.sfx);
  },
  // o sol: um acorde aberto que sobe, com vidro por cima
  dtnSunS(X, t, g) {
    [220, 330, 495].forEach((f, i) => aTone(X, t, { f, f1: f * 1.5, ft: 0.2, d: 0.34, peak: 0.13 * g, a: 0.006, type: 'triangle' }, X.sfx));
    aTone(X, t, { f: 90, f1: 44, ft: 0.16, d: 0.26, peak: 0.42 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 3200, q: 1.2, a: 0.001, peak: 0.24 * g, d: 0.06 }, X.sfx);
  },
  // a balança: dois pratos de metal, um depois do outro
  dtnScaleS(X, t, g) {
    [880, 1320].forEach((f, i) => aTone(X, t + i * 0.09, { f, d: 0.3, peak: 0.1 * g, a: 0.002, type: 'triangle' }, X.sfx));
    SFX.dtnBell(X, t, 0.5 * g);
  },
  // o canto: duas vozes graves em quinta, com o ar passando
  dtnChantS(X, t, g) {
    [110, 165].forEach((f, i) => aTone(X, t + i * 0.03, { f, f1: f * 1.03, ft: 0.5, d: 0.8, peak: 0.14 * g, a: 0.14, type: 'sawtooth' }, X.sfx));
    aNoise(X, t, 0.6, { type: 'bandpass', f: 700, q: 2, a: 0.1, peak: 0.08 * g, d: 0.4 }, X.sfx);
  },
  // o gongo do templo
  dtnGong(X, t, g) {
    [84, 168, 253, 397, 611].forEach((f, i) => aTone(X, t, { f, f1: f * 0.985, ft: 1.2, d: 1.6 - i * 0.2, peak: (0.3 - i * 0.045) * g, a: 0.004 }, X.sfx));
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1600, f1: 300, ft: 0.2, q: 0.7, a: 0.002, peak: 0.28 * g, d: 0.18 }, X.sfx);
  },
  // o ouro racha e a cor vira: vidro, grave que afunda e o coração
  dtnTurnS(X, t, g) {
    aNoise(X, t, 0.3, { type: 'highpass', f: 3000, f1: 800, ft: 0.28, q: 0.8, a: 0.002, peak: 0.42 * g, d: 0.24 }, X.sfx);
    aTone(X, t, { f: 220, f1: 28, ft: 0.8, d: 1, peak: 0.66 * g, a: 0.004 }, X.sfx);
    aTone(X, t, { f: 440, f1: 58, ft: 0.8, d: 0.9, peak: 0.16 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
    SFX.dtnHeartS(X, t + 0.3, 0.9 * g);
  },
  // o coro dos deuses: acorde grave e largo que cresce
  dtnChoir(X, t, g) {
    [55, 82.5, 110, 165, 220, 277].forEach((f, i) => aTone(X, t + i * 0.04, { f, f1: f * 1.02, ft: 1.2, d: 1.8, peak: (0.16 - i * 0.012) * g, a: 0.4, type: i % 2 ? 'triangle' : 'sawtooth' }, X.sfx));
    aNoise(X, t, 1.4, { type: 'bandpass', f: 500, f1: 1400, ft: 1.2, q: 1.4, a: 0.5, peak: 0.1 * g, d: 0.8 }, X.sfx);
  },
  // cada deus que chega: chifre grave
  dtnHorn(X, t, g) {
    [73, 110, 146].forEach((f, i) => aTone(X, t, { f, f1: f * 1.06, ft: 0.5, d: 0.8, peak: 0.2 * g / (1 + i * 0.4), a: 0.06, type: 'sawtooth' }, X.sfx));
    aTone(X, t, { f: 36, d: 0.9, peak: 0.42 * g, a: 0.04 }, X.sfx);
  },
  // o disco solar caindo: rugido que sobe por muito tempo
  dtnSunFall(X, t, g) {
    aNoise(X, t, 1.3, { type: 'bandpass', f: 180, f1: 2800, ft: 1.25, q: 0.8, a: 0.4, peak: 0.5 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 40, f1: 150, ft: 1.25, d: 1.3, peak: 0.42 * g, a: 0.3 }, X.sfx);
  },
  // o estouro
  dtnBoom(X, t, g) {
    aTone(X, t, { f: 120, f1: 24, ft: 0.5, d: 0.9, peak: 0.9 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.6, { type: 'lowpass', f: 3400, f1: 200, ft: 0.5, q: 0.8, a: 0.002, peak: 0.7 * g, d: 0.5 }, X.sfx);
    SFX.dtnBell(X, t + 0.01, 1 * g);
  },
});
