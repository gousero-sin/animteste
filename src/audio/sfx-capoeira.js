// Sons próprios do Mestre da Ginga: o berimbau (arame metálico pinçado com a cabaça ressoando, em
// ritmo de toque), o atabaque (tambor grave), as palmas da roda e a areia que o pé varre.
'use strict';

Object.assign(SFX, {
  // berimbau: três notas do toque (grave, aguda, grave) — arame metálico com parciais inarmônicas,
  // o chiado do caxixi e a ressonância da cabaça; o.pitch sobe o toque inteiro
  berimbau(X, t, g, o = {}) {
    const p = o.pitch || 1;
    const notes = [[0, 196], [0.22, 220], [0.42, 196], [0.62, 220], [0.8, 196]];
    for (const [dt, f0] of notes) {
      const f = f0 * p, tt = t + dt;
      [1, 2.1, 3.4, 5.2].forEach((m, k) => aTone(X, tt, { f: f * m, d: 0.36 - k * 0.06, peak: 0.13 * g / (1 + k * 0.9), a: 0.001, pan: (X.R() - 0.5) * 0.3 }, X.sfx));
      // cabaça: ressonância grave e abafada
      aTone(X, tt, { f: f * 0.5, f1: f * 0.47, ft: 0.3, d: 0.4, peak: 0.1 * g, a: 0.004, lp: 500 }, X.sfx);
      // caxixi: chiado curto de sementes
      aNoise(X, tt + 0.01, 0.07, { type: 'highpass', f: 5200, q: 0.8, a: 0.002, peak: 0.1 * g, d: 0.06 }, X.sfx);
    }
  },
  // atabaque: tambor grave com a pele estalando
  atabaque(X, t, g) {
    for (const dt of [0, 0.19, 0.3]) {
      aTone(X, t + dt, { f: 150, f1: 62, ft: 0.09, d: 0.22, peak: (dt ? 0.3 : 0.5) * g, a: 0.002 }, X.sfx);
      aNoise(X, t + dt, 0.05, { type: 'bandpass', f: 1800, q: 1.2, a: 0.001, peak: 0.18 * g, d: 0.04 }, X.sfx);
    }
  },
  // palmas da roda: várias mãos batendo quase juntas
  palmas(X, t, g) {
    for (let i = 0; i < 5; i++) {
      const tt = t + i * 0.012 + X.R() * 0.02;
      aNoise(X, tt, 0.06, { type: 'bandpass', f: 1500 + X.R() * 900, q: 1.1, a: 0.001, peak: 0.28 * g, d: 0.05, pan: (X.R() - 0.5) * 0.8 }, X.sfx);
      aNoise(X, tt, 0.02, { type: 'highpass', f: 4000, q: 0.7, a: 0.0005, peak: 0.16 * g, d: 0.02 }, X.sfx);
    }
  },
  // areia: o pé raspa e espalha os grãos
  areia(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 2600, f1: 900, ft: 0.18, q: 0.9, a: 0.006, peak: 0.3 * g, d: 0.2 }, X.sfx);
    for (let i = 0; i < 7; i++) aNoise(X, t + X.R() * 0.16, 0.012, { type: 'highpass', f: 3500 + X.R() * 2500, q: 0.8, a: 0.0005, peak: 0.12 * g, d: 0.01, pan: (X.R() - 0.5) * 0.6 }, X.sfx);
  },
});

// sons da malícia: a finta (um sopro rápido que corta no meio), o dobrão (a moeda que o tocador encosta
// no arame do berimbau: um "dim" metálico curto — a conta que acende) e o golpe malicioso (o berimbau
// subindo num "dim-dom-dim" com as palmas)
Object.assign(SFX, {
  finta(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 1400, f1: 3200, ft: 0.08, q: 1.4, a: 0.004, peak: 0.26 * g, d: 0.1 }, X.sfx);
    aNoise(X, t + 0.07, 0.05, { type: 'highpass', f: 4200, q: 0.8, a: 0.001, peak: 0.12 * g, d: 0.04 }, X.sfx);
  },
  dobrao(X, t, g, o = {}) {
    const f = 880 * (o.pitch || 1);
    [1, 2.76, 5.4].forEach((m, k) => aTone(X, t, { f: f * m, d: 0.22 - k * 0.05, peak: 0.14 * g / (1 + k), a: 0.001 }, X.sfx));
    aNoise(X, t, 0.02, { type: 'highpass', f: 6000, q: 0.7, a: 0.0005, peak: 0.1 * g, d: 0.015 }, X.sfx);
  },
  malicia(X, t, g) {
    for (const [dt, f0] of [[0, 220], [0.09, 247], [0.18, 330]]) {
      [1, 2.1, 3.4].forEach((m, k) => aTone(X, t + dt, { f: f0 * m, d: 0.3 - k * 0.06, peak: 0.14 * g / (1 + k), a: 0.001 }, X.sfx));
      aTone(X, t + dt, { f: f0 * 0.5, d: 0.3, peak: 0.08 * g, a: 0.004, lp: 500 }, X.sfx);
    }
    SFX.palmas(X, t + 0.2, g * 0.6);
  },
});
