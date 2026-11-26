// Identidade sonora do Lutador Rúnico: pedras ressoantes, selos ascendentes e golpes de energia.
'use strict';

Object.assign(SFX, {
  // Três inscrições acendem em sequência sobre um sopro de energia.
  runeCast(X, t, g) {
    aNoise(X, t, 0.23, { type: 'bandpass', f: 720, f1: 2800, ft: 0.18, q: 1.3, a: 0.025, peak: 0.16 * g, d: 0.2 }, X.sfx);
    for (const [i, f] of [392, 493.88, 587.33].entries()) {
      const at = t + i * 0.065;
      aTone(X, at, { f, f1: f * 1.015, ft: 0.16, d: 0.3, peak: 0.1 * g, a: 0.006, type: 'triangle' }, X.sfx);
      aTone(X, at, { f: f * 2.7, d: 0.2, peak: 0.035 * g, a: 0.002 }, X.sfx);
    }
  },

  // O soco conserva um corpo grave, seguido pela ressonância da runa.
  runeHit(X, t, g) {
    aTone(X, t, { f: 155, f1: 52, ft: 0.11, d: 0.18, peak: 0.55 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1600, f1: 600, ft: 0.08, q: 0.9, a: 0.001, peak: 0.38 * g, d: 0.09 }, X.sfx);
    aTone(X, t + 0.012, { f: 1046.5, f1: 920, ft: 0.16, d: 0.22, peak: 0.13 * g, a: 0.002 }, X.sfx);
    aTone(X, t + 0.012, { f: 1674, d: 0.14, peak: 0.045 * g, a: 0.002 }, X.sfx);
  },

  // A marca é gravada com um risco curto e dois harmônicos delicados de pedra.
  runeInscribe(X, t, g) {
    aNoise(X, t, 0.1, { type: 'bandpass', f: 3300, f1: 1800, ft: 0.08, q: 2.2, a: 0.002, peak: 0.13 * g, d: 0.09 }, X.sfx);
    aTone(X, t, { f: 1174.66, f1: 1244.51, ft: 0.08, d: 0.18, peak: 0.1 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.045, { f: 1760, f1: 1567.98, ft: 0.15, d: 0.16, peak: 0.055 * g, a: 0.003 }, X.sfx);
  },

  // A detonação da marca racha como pedra e devolve o eco metálico das runas.
  runeDetonate(X, t, g) {
    aTone(X, t, { f: 105, f1: 43, ft: 0.2, d: 0.28, peak: 0.62 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.18, { type: 'lowpass', f: 2600, f1: 390, ft: 0.14, q: 0.8, a: 0.001, peak: 0.42 * g, d: 0.17 }, X.sfx);
    aNoise(X, t + 0.012, 0.13, { type: 'bandpass', f: 3200, f1: 1900, ft: 0.1, q: 1.8, a: 0.002, peak: 0.16 * g, d: 0.12 }, X.sfx);
    for (const [i, f] of [1318.51, 1975.53, 2637.02].entries()) {
      aTone(X, t + 0.015 + i * 0.025, { f, f1: f * 0.9, ft: 0.14, d: 0.2 - i * 0.035, peak: 0.09 * g / (1 + i * 0.7), a: 0.002 }, X.sfx);
    }
  },

  // O supremo abre um acorde sombrio sobre o impacto e um arpejo luminoso.
  runeBurst(X, t, g) {
    aTone(X, t, { f: 96, f1: 38, ft: 0.32, d: 0.42, peak: 0.68 * g, a: 0.003 }, X.sfx);
    aNoise(X, t, 0.32, { type: 'lowpass', f: 2200, f1: 260, ft: 0.27, q: 0.8, a: 0.002, peak: 0.48 * g, d: 0.3 }, X.sfx);
    aNoise(X, t + 0.015, 0.28, { type: 'bandpass', f: 1600, f1: 4200, ft: 0.21, q: 1.5, a: 0.01, peak: 0.16 * g, d: 0.25 }, X.sfx);
    for (const f of [261.63, 311.13, 392]) {
      aTone(X, t + 0.035, { f, f1: f * 0.995, ft: 0.45, d: 0.65, peak: 0.065 * g, a: 0.015, type: 'triangle' }, X.sfx);
    }
    for (const [i, f] of [523.25, 783.99, 1046.5].entries()) {
      aTone(X, t + 0.035 + i * 0.045, { f, f1: f * 0.97, ft: 0.28, d: 0.42 - i * 0.06, peak: 0.12 * g / (1 + i * 0.5), a: 0.004 }, X.sfx);
    }
  },
});
