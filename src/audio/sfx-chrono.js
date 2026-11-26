// Sons do Mestre das Horas: o tique seco do relógio, a mola que estala, o assobio ao contrário do tempo
// voltando, a areia que chia, o corte de bronze (metal raspando com um eco grave), o baque de engrenagem,
// o sino da hora cheia, o eco (o corte de novo, distante), o silêncio do mundo parando e o vidro da
// ampulheta estilhaçando.
'use strict';

Object.assign(SFX, {
  // tique de relógio: um clique metálico curto e agudo, com um corpo pequeno de madeira
  chTick(X, t, g) {
    aNoise(X, t, 0.02, { type: 'highpass', f: 4200, q: 1.2, a: 0.0003, peak: 0.34 * g, d: 0.018 }, X.sfx);
    aTone(X, t, { f: 2600, f1: 1900, ft: 0.02, d: 0.05, peak: 0.12 * g, a: 0.0005 }, X.sfx);
    aTone(X, t + 0.002, { f: 420, f1: 300, ft: 0.03, d: 0.05, peak: 0.1 * g, a: 0.0005, type: 'triangle' }, X.sfx);
  },
  // mola: um "tuim" que sobe e vibra
  chSpring(X, t, g) {
    aTone(X, t, { f: 240, f1: 1180, ft: 0.11, d: 0.18, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.02, { f: 480, f1: 1720, ft: 0.1, d: 0.16, peak: 0.06 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.03, { type: 'bandpass', f: 3000, q: 3, a: 0.0005, peak: 0.16 * g, d: 0.03 }, X.sfx);
  },
  // o tempo que volta: um assobio que desce e sobe de trás para a frente, com o tique acelerado
  chRewind(X, t, g) {
    aTone(X, t, { f: 240, f1: 1480, ft: 0.3, d: 0.36, peak: 0.16 * g, a: 0.18, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.34, { type: 'bandpass', f: 500, f1: 3400, ft: 0.3, q: 2, a: 0.2, peak: 0.26 * g, d: 0.12 }, X.sfx);
    for (let i = 0; i < 7; i++) SFX.chTick(X, t + 0.3 - i * 0.04, 0.3 * g);
  },
  // areia que chia: ruído fino e seco
  chSand(X, t, g) {
    aNoise(X, t, 0.26, { type: 'bandpass', f: 3600, f1: 1700, ft: 0.22, q: 1.1, a: 0.012, peak: 0.28 * g, d: 0.22 }, X.sfx);
    aNoise(X, t + 0.03, 0.14, { type: 'highpass', f: 6000, q: 0.7, a: 0.004, peak: 0.1 * g, d: 0.12 }, X.sfx);
  },
  // corte de bronze: o metal raspa o ar e deixa um timbre de sino curto
  chCut(X, t, g) {
    aNoise(X, t, 0.09, { type: 'bandpass', f: 2600, f1: 6200, ft: 0.06, q: 1.4, a: 0.001, peak: 0.42 * g, d: 0.08 }, X.sfx);
    aNoise(X, t + 0.01, 0.14, { type: 'lowpass', f: 900, f1: 260, ft: 0.12, q: 1.6, a: 0.002, peak: 0.3 * g, d: 0.12 }, X.sfx);
    [1, 2.76].forEach((m, i) => aTone(X, t + 0.01, { f: 1180 * m, d: 0.22 - i * 0.08, peak: 0.05 * g / (1 + i), a: 0.001 }, X.sfx));
  },
  chCutBig(X, t, g) {
    SFX.chCut(X, t, g);
    aTone(X, t, { f: 150, f1: 46, ft: 0.14, d: 0.2, peak: 0.5 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.01, 0.2, { type: 'lowpass', f: 1400, f1: 240, ft: 0.18, q: 1.2, a: 0.002, peak: 0.4 * g, d: 0.18 }, X.sfx);
    [1, 2.4, 3.9].forEach((m, i) => aTone(X, t + 0.02, { f: 620 * m, d: 0.5 - i * 0.12, peak: 0.07 * g / (1 + i), a: 0.002 }, X.sfx));
  },
  // engrenagem de bronze: estalo seco com um corpo metálico e dentes batendo
  chGearHit(X, t, g) {
    aTone(X, t, { f: 520, f1: 240, ft: 0.08, d: 0.14, peak: 0.28 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.04, { type: 'bandpass', f: 2400, q: 2, a: 0.0005, peak: 0.34 * g, d: 0.04 }, X.sfx);
    aTone(X, t + 0.01, { f: 1480, d: 0.09, peak: 0.07 * g, a: 0.0005 }, X.sfx);
    for (let i = 1; i <= 3; i++) aNoise(X, t + i * 0.03, 0.012, { type: 'highpass', f: 3600, q: 1, a: 0.0003, peak: 0.12 * g / i, d: 0.012 }, X.sfx);
  },
  // sino da hora cheia: fundamental e parciais inarmônicos, longo
  chBell(X, t, g) {
    [[1, 0.2, 1.3], [2.01, 0.11, 1], [2.72, 0.09, 0.8], [4.08, 0.05, 0.55], [5.4, 0.03, 0.35]].forEach(([m, p, d]) => aTone(X, t, { f: 392 * m, d, peak: p * g, a: 0.002 }, X.sfx));
    aNoise(X, t, 0.02, { type: 'highpass', f: 3000, q: 0.7, a: 0.0003, peak: 0.16 * g, d: 0.02 }, X.sfx);
  },
  // o eco do golpe: o corte de novo, longe e abafado, em dois retornos
  chEcho(X, t, g) {
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1500, f1: 3200, ft: 0.07, q: 2.4, a: 0.002, peak: 0.28 * g, d: 0.09 }, X.sfx);
    aTone(X, t, { f: 1180, d: 0.22, peak: 0.05 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.09, 0.08, { type: 'bandpass', f: 1200, q: 2.6, a: 0.002, peak: 0.12 * g, d: 0.07 }, X.sfx);
    aTone(X, t + 0.09, { f: 880, d: 0.16, peak: 0.025 * g, a: 0.001 }, X.sfx);
  },
  // o mundo para: um grave que desce e some, e o último tique sozinho
  chStop(X, t, g) {
    aTone(X, t, { f: 320, f1: 40, ft: 0.5, d: 0.6, peak: 0.34 * g, a: 0.005, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.55, { type: 'lowpass', f: 4000, f1: 120, ft: 0.5, q: 0.8, a: 0.005, peak: 0.26 * g, d: 0.5 }, X.sfx);
    SFX.chTick(X, t + 0.62, g);
    SFX.chBell(X, t + 0.02, 0.4 * g);
  },
  // vidro da ampulheta: estilhaço agudo com cauda de cacos e a areia caindo
  chGlass(X, t, g) {
    aNoise(X, t, 0.06, { type: 'highpass', f: 3000, q: 0.9, a: 0.0006, peak: 0.55 * g, d: 0.05 }, X.sfx);
    for (let i = 0; i < 12; i++) aNoise(X, t + 0.02 + X.R() * 0.34, 0.014, { type: 'bandpass', f: 3000 + X.R() * 4000, q: 3, a: 0.0004, peak: (0.08 + X.R() * 0.12) * g, d: 0.014 }, X.sfx);
    [1, 1.5, 2.3].forEach((m, i) => aTone(X, t, { f: 3100 * m, d: 0.3 - i * 0.06, peak: 0.05 * g, a: 0.0005 }, X.sfx));
    SFX.chSand(X, t + 0.12, 0.8 * g);
  },
});
