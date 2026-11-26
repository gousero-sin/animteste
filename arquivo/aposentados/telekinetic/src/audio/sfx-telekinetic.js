// Sons do Telecinético: o zumbido psíquico que sobe quando ele junta força, o estalo de dedos da pinça, o
// pulso grave da mão espectral batendo, o aperto que range, a palma que crava no palco, o arrasto no chão, a
// arma arrancada e arremessada, e o coro de três mãos do supremo.
'use strict';

Object.assign(SFX, {
  // toque da mão: um "tum" abafado com um brilho vítreo por cima
  tele(X, t, g) {
    aTone(X, t, { f: 240, f1: 110, ft: 0.07, d: 0.12, peak: 0.34 * g, a: 0.001 }, X.sfx);
    aTone(X, t, { f: 1320, f1: 1760, ft: 0.05, d: 0.09, peak: 0.08 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1500, q: 1.1, a: 0.0006, peak: 0.16 * g, d: 0.05 }, X.sfx);
  },
  // o pulso grave do golpe forte: onda que empurra o ar e um anel que some
  teleHit(X, t, g) {
    aTone(X, t, { f: 170, f1: 46, ft: 0.16, d: 0.3, peak: 0.6 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.14, { type: 'lowpass', f: 1900, f1: 300, ft: 0.13, q: 0.8, a: 0.001, peak: 0.4 * g, d: 0.13 }, X.sfx);
    [880, 1318, 1760].forEach((f, i) => aTone(X, t + 0.01, { f, f1: f * 0.84, ft: 0.3, d: 0.34 - i * 0.06, peak: 0.08 * g / (1 + i * 0.5), a: 0.002 }, X.sfx));
  },
  // a garra sobe: um varrido para cima
  teleLift(X, t, g) {
    aTone(X, t, { f: 170, f1: 620, ft: 0.17, d: 0.2, peak: 0.26 * g, a: 0.004 }, X.sfx);
    aTone(X, t, { f: 340, f1: 1240, ft: 0.17, d: 0.18, peak: 0.1 * g, a: 0.004, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 900, f1: 3000, ft: 0.13, q: 1, a: 0.002, peak: 0.16 * g, d: 0.12 }, X.sfx);
  },
  // estalo de dedos: a pinça que pega
  tkSnap(X, t, g) {
    aNoise(X, t, 0.018, { type: 'bandpass', f: 3400, q: 2.2, a: 0.0002, peak: 0.55 * g, d: 0.016 }, X.sfx);
    aTone(X, t + 0.002, { f: 2100, f1: 1200, ft: 0.03, d: 0.05, peak: 0.12 * g, a: 0.0003 }, X.sfx);
  },
  // agarrou: o estalo e a mão fechando, um zumbido que cai
  tkGrip(X, t, g) {
    SFX.tkSnap(X, t, 0.8 * g);
    aTone(X, t, { f: 520, f1: 180, ft: 0.1, d: 0.15, peak: 0.26 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 110, f1: 70, ft: 0.1, d: 0.13, peak: 0.26 * g, a: 0.002 }, X.sfx);
  },
  // aperto: a mão fecha e algo range
  tkSqueeze(X, t, g) {
    aTone(X, t, { f: 150, f1: 92, ft: 0.12, d: 0.18, peak: 0.34 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.13, { type: 'bandpass', f: 720, f1: 340, ft: 0.12, q: 2.8, a: 0.002, peak: 0.3 * g, d: 0.12 }, X.sfx);
    for (let i = 0; i < 4; i++) aNoise(X, t + 0.02 + X.R() * 0.1, 0.012, { type: 'bandpass', f: 1600 + X.R() * 1800, q: 3, a: 0.0004, peak: 0.1 * g, d: 0.01 }, X.sfx);
  },
  // peso que crava: batida grave com o chão tremendo
  tkCrush(X, t, g) {
    aTone(X, t, { f: 130, f1: 34, ft: 0.2, d: 0.38, peak: 0.8 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.26, { type: 'lowpass', f: 1400, f1: 180, ft: 0.24, q: 0.9, a: 0.001, peak: 0.55 * g, d: 0.24 }, X.sfx);
    for (let i = 0; i < 6; i++) aNoise(X, t + 0.03 + X.R() * 0.2, 0.02, { type: 'bandpass', f: 500 + X.R() * 900, q: 2, a: 0.0006, peak: 0.12 * g, d: 0.02 }, X.sfx);
  },
  // raspando no palco
  tkScrape(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 1300, f1: 800, ft: 0.11, q: 1.4, a: 0.004, peak: 0.26 * g, d: 0.1 }, X.sfx);
    aTone(X, t, { f: 90, f1: 70, ft: 0.1, d: 0.11, peak: 0.16 * g, a: 0.003 }, X.sfx);
  },
  // juntando força: o zumbido psíquico sobe devagar
  tkHum(X, t, g) {
    [196, 293.7, 392].forEach((f, i) => aTone(X, t, { f, f1: f * 1.5, ft: 0.28, d: 0.32, peak: 0.08 * g / (1 + i * 0.4), a: 0.06, type: i ? 'triangle' : 'sine' }, X.sfx));
    aNoise(X, t, 0.3, { type: 'bandpass', f: 2200, f1: 3600, ft: 0.28, q: 4, a: 0.05, peak: 0.05 * g, d: 0.24 }, X.sfx);
  },
  // o ar empurrado: um sopro seco
  tkShove(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 500, f1: 1700, ft: 0.11, q: 0.9, a: 0.004, peak: 0.34 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 140, f1: 90, ft: 0.08, d: 0.1, peak: 0.2 * g, a: 0.002 }, X.sfx);
  },
  // o projétil pego no ar: o estalo e um canto vítreo que fica suspenso
  tkCatch(X, t, g) {
    SFX.tkSnap(X, t, g);
    [1046, 1568, 2093].forEach((f, i) => aTone(X, t + 0.01, { f, f1: f * 1.012, ft: 0.4, d: 0.42 - i * 0.08, peak: 0.1 * g / (1 + i * 0.5), a: 0.004 }, X.sfx));
  },
  // devolvido: um peteleco e o projétil saindo
  tkFlick(X, t, g) {
    SFX.tkSnap(X, t, g);
    aNoise(X, t + 0.01, 0.16, { type: 'bandpass', f: 1200, f1: 4200, ft: 0.14, q: 1, a: 0.002, peak: 0.3 * g, d: 0.13 }, X.sfx);
    aTone(X, t + 0.01, { f: 500, f1: 1500, ft: 0.11, d: 0.13, peak: 0.14 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // arma arrancada: o metal escapando da mão
  tkRip(X, t, g) {
    aNoise(X, t, 0.09, { type: 'highpass', f: 2600, q: 0.8, a: 0.0006, peak: 0.42 * g, d: 0.08 }, X.sfx);
    [2300, 3120, 4100].forEach((f, i) => aTone(X, t, { f, f1: f * 0.92, ft: 0.3, d: 0.32 - i * 0.07, peak: 0.1 * g / (1 + i * 0.4), a: 0.0006 }, X.sfx));
    aTone(X, t, { f: 180, f1: 80, ft: 0.1, d: 0.14, peak: 0.3 * g, a: 0.002 }, X.sfx);
  },
  // a arma arremessada acertando
  tkThrow(X, t, g) {
    SFX.teleHit(X, t, 0.8 * g);
    aNoise(X, t, 0.05, { type: 'highpass', f: 3200, q: 0.8, a: 0.0004, peak: 0.34 * g, d: 0.05 }, X.sfx);
  },
  // três mãos: o coro grave que aparece com elas
  tkThree(X, t, g) {
    [65.4, 98, 130.8, 196, 261.6].forEach((f, i) => aTone(X, t + i * 0.03, { f, f1: f * 1.02, ft: 1, d: 1.2 - i * 0.12, peak: 0.2 * g / (1 + i * 0.3), a: 0.1, type: i % 2 ? 'triangle' : 'sawtooth' }, X.sfx));
    aNoise(X, t, 1, { type: 'bandpass', f: 500, f1: 1500, ft: 0.9, q: 2.4, a: 0.2, peak: 0.1 * g, d: 0.8 }, X.sfx);
  },
});
