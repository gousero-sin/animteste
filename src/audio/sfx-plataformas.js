// Sons das plataformas e da beirada (src/engine/plataformas.js), sintetizados como os de src/audio/sfx-cordas.js.
// Tocados pelos eventos da simulação em src/fx/plataformas.js: pouso na telha, passos no telhado, telhas rangendo
// quando alguém desce por elas, a mão que agarra a beirada e o corpo raspando ao subir.
'use strict';

Object.assign(SFX, {
  // pouso na telha vitrificada: estalo oco de barro (corpo grave curto) e o chocalhar das telhas vizinhas
  pltTile(X, t, g) {
    aTone(X, t, { f: 180, f1: 110, ft: 0.07, d: 0.12, peak: 0.28 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1400, q: 3, a: 0.0005, peak: 0.32 * g, d: 0.05 }, X.sfx);
    for (let i = 0; i < 3; i++) {
      aNoise(X, t + 0.03 + i * 0.028, 0.03, { type: 'bandpass', f: 2300 + i * 380, q: 8, a: 0.0005, peak: 0.12 * g * (1 - i * 0.25), d: 0.025 }, X.sfx);
    }
  },
  // passo no telhado: toque curto de barro, mais agudo e leve que o pouso
  pltStep(X, t, g) {
    aNoise(X, t, 0.035, { type: 'bandpass', f: 1900, q: 5, a: 0.0005, peak: 0.16 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 320, f1: 240, ft: 0.04, d: 0.05, peak: 0.06 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // telhas rangendo e o madeirame cedendo quando alguém desce por elas
  pltCreak(X, t, g) {
    for (let i = 0; i < 5; i++) {
      aNoise(X, t + i * 0.038, 0.045, { type: 'bandpass', f: 760 + (i % 3) * 140, q: 9, a: 0.003, peak: 0.16 * g * (1 - i * 0.12), d: 0.035 }, X.sfx);
    }
    aTone(X, t, { f: 118, f1: 84, ft: 0.25, d: 0.3, peak: 0.08 * g, a: 0.02, type: 'sawtooth', lp: 520 }, X.sfx);
    aNoise(X, t + 0.12, 0.05, { type: 'bandpass', f: 2600, q: 6, a: 0.0005, peak: 0.1 * g, d: 0.04 }, X.sfx);
  },
  // mão agarrando a beirada: tapa seco na borda da telha e o baque da viga
  pltGrab(X, t, g) {
    aNoise(X, t, 0.04, { type: 'highpass', f: 1200, a: 0.0003, peak: 0.34 * g, d: 0.035 }, X.sfx);
    aTone(X, t + 0.01, { f: 96, f1: 70, ft: 0.1, d: 0.16, peak: 0.2 * g, a: 0.002, type: 'sine' }, X.sfx);
  },
  // subindo: o corpo raspa na telha (sopro áspero que sobe)
  pltClimb(X, t, g) {
    aNoise(X, t, 0.28, { type: 'bandpass', f: 700, f1: 1500, ft: 0.25, q: 1.6, a: 0.05, peak: 0.12 * g, d: 0.2 }, X.sfx);
  },
});
