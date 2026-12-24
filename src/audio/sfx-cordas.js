// Sons das cordas, tirolesas e pêndulos (src/engine/cordas.js), sintetizados como os de src/audio/sfx-fixos.js.
// Tocados pelos eventos da simulação em src/fx/cordas.js: rangido da corda, corrente, zunido da roldana e sino.
'use strict';

Object.assign(SFX, {
  // corda de cânhamo esticando: rangido em degraus (fibra contra fibra) sobre um sopro curto
  crdCreak(X, t, g) {
    for (let i = 0; i < 4; i++) {
      aNoise(X, t + i * 0.045, 0.05, { type: 'bandpass', f: 520 + i * 70, q: 7, a: 0.004, peak: 0.2 * g * (1 - i * 0.15), d: 0.04 }, X.sfx);
    }
    aTone(X, t, { f: 140, f1: 96, ft: 0.2, d: 0.24, peak: 0.07 * g, a: 0.01, type: 'sawtooth', lp: 700 }, X.sfx);
  },
  // corrente: elos batendo uns nos outros, metálicos e desencontrados
  crdChain(X, t, g) {
    const at = [0, 0.035, 0.08, 0.11, 0.16, 0.2];
    at.forEach((d, i) => {
      aNoise(X, t + d, 0.04, { type: 'bandpass', f: 3200 + (i % 3) * 600, q: 9, a: 0.0005, peak: 0.18 * g, d: 0.035 }, X.sfx);
      aTone(X, t + d, { f: 1900 + (i % 2) * 430, d: 0.08, peak: 0.035 * g, a: 0.001 }, X.sfx);
    });
  },
  // roldana correndo no cabo: zunido que sobe com a velocidade, com o chiado do aço
  crdZip(X, t, g) {
    aTone(X, t, { f: 260, f1: 620, ft: 1.1, d: 1.2, peak: 0.08 * g, a: 0.05, type: 'sawtooth', lp: 1800 }, X.sfx);
    aNoise(X, t, 1.2, { type: 'bandpass', f: 2600, f1: 4200, ft: 1.0, q: 4, a: 0.08, peak: 0.12 * g, d: 1.0 }, X.sfx);
  },
  // fim da tirolesa: a roldana bate no batente
  crdZipStop(X, t, g) {
    aTone(X, t, { f: 420, f1: 300, ft: 0.08, d: 0.16, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 1800, q: 2, a: 0.0005, peak: 0.25 * g, d: 0.07 }, X.sfx);
  },
  // sino do templo golpeado: fundamental com parciais inarmônicos e cauda longa
  crdBell(X, t, g) {
    const f = 196;
    [[1, 0.5, 3.2], [2.0, 0.28, 2.4], [2.76, 0.2, 1.8], [5.4, 0.08, 0.9], [0.5, 0.18, 3.6]].forEach(([k, p, d]) => {
      aTone(X, t, { f: f * k, d, peak: p * g, a: 0.002 }, X.sfx);
    });
    aNoise(X, t, 0.05, { type: 'highpass', f: 2400, a: 0.0005, peak: 0.25 * g, d: 0.04 }, X.sfx);
  },
  // peso pesado (âncora, gancho) cortando o ar
  crdSwoosh(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 300, f1: 160, ft: 0.35, q: 1.4, a: 0.12, peak: 0.3 * g, d: 0.25 }, X.sfx);
  },
  // corda arrebentando: estalo seco e o chicote da ponta solta
  crdSnap(X, t, g) {
    aNoise(X, t, 0.05, { type: 'highpass', f: 1800, a: 0.0003, peak: 0.6 * g, d: 0.045 }, X.sfx);
    aNoise(X, t + 0.04, 0.25, { type: 'bandpass', f: 900, f1: 300, ft: 0.2, q: 2, a: 0.004, peak: 0.3 * g, d: 0.2 }, X.sfx);
  },
});
