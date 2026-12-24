// Sons dos elementos fixos novos (para-raios, vento, canhão, portal, espelho, areia, esteira, alavanca, comporta),
// sintetizados como os de src/audio/sfx-fixos.js. Tocados pelos eventos da simulação em src/fx/fixos-novos.js.
'use strict';

Object.assign(SFX, {
  // trovão: estalo seco de alta, depois o ribombo grave rolando
  fixThunder(X, t, g) {
    aNoise(X, t, 0.09, { type: 'highpass', f: 2600, q: 0.7, a: 0.0005, peak: 0.6 * g, d: 0.08 }, X.sfx);
    aNoise(X, t + 0.03, 0.35, { type: 'bandpass', f: 1400, f1: 500, ft: 0.3, q: 0.9, a: 0.001, peak: 0.45 * g, d: 0.3 }, X.sfx);
    aNoise(X, t + 0.06, 2.4, { brown: true, type: 'lowpass', f: 900, f1: 120, ft: 2.0, q: 0.6, a: 0.05, peak: 0.85 * g, d: 2.2 }, X.sfx);
    aTone(X, t + 0.05, { f: 48, f1: 30, ft: 1.4, d: 1.6, peak: 0.5 * g, a: 0.02 }, X.sfx);
  },
  // estalo elétrico: zumbido serrilhado com crepitar
  fixZap(X, t, g) {
    aTone(X, t, { f: 120, f1: 180, ft: 0.25, d: 0.3, peak: 0.16 * g, a: 0.005, type: 'sawtooth', lp: 2400 }, X.sfx);
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.04, 0.03, { type: 'highpass', f: 3800, a: 0.0005, peak: 0.22 * g, d: 0.025 }, X.sfx);
  },
  // rajada: ruído filtrado que sobe e desce, com assobio leve
  fixWind(X, t, g) {
    aNoise(X, t, 1.6, { type: 'bandpass', f: 380, f1: 900, ft: 0.8, q: 1.2, a: 0.35, peak: 0.36 * g, d: 1.2 }, X.sfx);
    aNoise(X, t + 0.1, 1.3, { type: 'bandpass', f: 1800, f1: 2600, ft: 0.7, q: 6, a: 0.3, peak: 0.08 * g, d: 1.0 }, X.sfx);
  },
  // tiro de canhão: estrondo seco mais curto que a explosão do barril, com eco
  fixCannon(X, t, g) {
    aTone(X, t, { f: 90, f1: 34, ft: 0.4, d: 0.55, peak: 0.95 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 3000, f1: 200, ft: 0.45, q: 0.6, a: 0.0005, peak: 0.9 * g, d: 0.45 }, X.sfx);
    aNoise(X, t + 0.28, 0.6, { brown: true, type: 'lowpass', f: 600, f1: 150, ft: 0.5, q: 0.6, a: 0.02, peak: 0.25 * g, d: 0.5 }, X.sfx);
  },
  // portal: sopro que varre de grave a agudo, com um brilho cristalino
  fixWhoosh(X, t, g) {
    aNoise(X, t, 0.45, { type: 'bandpass', f: 300, f1: 2400, ft: 0.35, q: 2.5, a: 0.06, peak: 0.32 * g, d: 0.35 }, X.sfx);
    aTone(X, t + 0.05, { f: 660, f1: 1320, ft: 0.25, d: 0.4, peak: 0.08 * g, a: 0.01, type: 'triangle' }, X.sfx);
  },
  // espelho rebatendo: "ping" de vidro
  fixPing(X, t, g) {
    for (const [f, p, d] of [[2093, 0.16, 0.6], [3136, 0.09, 0.45], [4699, 0.05, 0.3]]) aTone(X, t, { f, d, peak: p * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.03, { type: 'highpass', f: 5000, a: 0.0005, peak: 0.12 * g, d: 0.02 }, X.sfx);
  },
  // areia: chiado granulado e abafado
  fixSand(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 1300, f1: 700, ft: 0.4, q: 1.4, a: 0.05, peak: 0.2 * g, d: 0.4 }, X.sfx);
    aNoise(X, t, 0.4, { brown: true, type: 'lowpass', f: 400, a: 0.05, peak: 0.12 * g, d: 0.3 }, X.sfx);
  },
  // esteira invertendo: engrenagem batendo e corrente rangendo
  fixClank(X, t, g) {
    for (let i = 0; i < 3; i++) {
      aTone(X, t + i * 0.07, { f: 420 - i * 60, d: 0.18, peak: 0.16 * g, a: 0.001, type: 'square', lp: 1800 }, X.sfx);
      aNoise(X, t + i * 0.07, 0.05, { type: 'bandpass', f: 2400, q: 3, a: 0.0005, peak: 0.2 * g, d: 0.04 }, X.sfx);
    }
    aTone(X, t + 0.2, { f: 70, f1: 50, ft: 0.4, d: 0.5, peak: 0.25 * g, a: 0.02, type: 'sawtooth', lp: 500 }, X.sfx);
  },
  // alavanca: catraca e baque de ferro
  fixLeverClunk(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.025, 0.02, { type: 'bandpass', f: 3200, q: 4, a: 0.0005, peak: 0.16 * g, d: 0.015 }, X.sfx);
    aTone(X, t + 0.11, { f: 160, f1: 90, ft: 0.15, d: 0.25, peak: 0.4 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.11, 0.12, { brown: true, type: 'lowpass', f: 900, a: 0.001, peak: 0.3 * g, d: 0.1 }, X.sfx);
  },
  // jorro d'água da comporta (e respingo da bala no mar)
  fixGush(X, t, g) {
    aNoise(X, t, 0.9, { type: 'lowpass', f: 2600, f1: 900, ft: 0.8, q: 0.7, a: 0.02, peak: 0.55 * g, d: 0.8 }, X.sfx);
    aNoise(X, t, 0.5, { type: 'bandpass', f: 600, q: 1, a: 0.01, peak: 0.25 * g, d: 0.4 }, X.sfx);
  },
});
