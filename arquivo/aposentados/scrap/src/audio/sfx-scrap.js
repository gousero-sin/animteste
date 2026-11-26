// Sons da Sucateira: o zumbido elétrico da bobina (que sobe ou desce de tom ao inverter), o clangor do metal, a
// bigorna, a faísca, a bota de aço, a limalha, o estalo de grudar, a prensa hidráulica com vapor, o tiro de trilho
// e a explosão de sucata do Ferro-Velho.
'use strict';

Object.assign(SFX, {
  // zumbido da bobina: 100 Hz e harmônicos ásperos
  scHum(X, t, g) {
    aTone(X, t, { f: 100, f1: 112, ft: 0.2, d: 0.28, peak: 0.16 * g, a: 0.02, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 200, f1: 226, ft: 0.2, d: 0.26, peak: 0.08 * g, a: 0.02, type: 'square' }, X.sfx);
    aNoise(X, t, 0.26, { type: 'bandpass', f: 2400, q: 6, a: 0.02, peak: 0.08 * g, d: 0.2 }, X.sfx);
  },
  // inverter para ATRAI: o tom desce e fecha
  scFlipIn(X, t, g) {
    aTone(X, t, { f: 620, f1: 90, ft: 0.16, d: 0.22, peak: 0.26 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 310, f1: 60, ft: 0.18, d: 0.24, peak: 0.28 * g, a: 0.002, type: 'square' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'highpass', f: 3800, q: 1, a: 0.0006, peak: 0.34 * g, d: 0.05 }, X.sfx);
    SFX.scSpark(X, t + 0.02, 0.6 * g);
  },
  // inverter para REPELE: o tom sobe e abre
  scFlipOut(X, t, g) {
    aTone(X, t, { f: 80, f1: 720, ft: 0.15, d: 0.22, peak: 0.26 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 60, f1: 360, ft: 0.17, d: 0.24, peak: 0.28 * g, a: 0.002, type: 'square' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'highpass', f: 3800, q: 1, a: 0.0006, peak: 0.34 * g, d: 0.05 }, X.sfx);
    SFX.scSpark(X, t + 0.02, 0.6 * g);
  },
  // faísca: estalos curtos
  scSpark(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.018 + X.R() * 0.01, 0.014, { type: 'highpass', f: 5000 + X.R() * 2600, q: 1.2, a: 0.0003, peak: (0.22 - i * 0.03) * g, d: 0.012 }, X.sfx);
  },
  // clangor de metal: parciais inarmônicas, sino curto e sujo
  scClang(X, t, g) {
    aNoise(X, t, 0.04, { type: 'bandpass', f: 3200, q: 1.1, a: 0.0006, peak: 0.42 * g, d: 0.04 }, X.sfx);
    [1, 2.31, 3.47, 5.13].forEach((m, i) => aTone(X, t + 0.002, { f: 520 * m, d: 0.26 - i * 0.04, peak: (0.13 - i * 0.02) * g, a: 0.001 }, X.sfx));
    aTone(X, t, { f: 170, f1: 90, ft: 0.08, d: 0.1, peak: 0.26 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // bigorna: o baque grave e o sino que fica no ar
  scAnvil(X, t, g) {
    aTone(X, t, { f: 170, f1: 42, ft: 0.13, d: 0.24, peak: 0.62 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.18, { type: 'lowpass', f: 1700, f1: 240, ft: 0.15, q: 1.2, a: 0.001, peak: 0.5 * g, d: 0.16 }, X.sfx);
    [1, 2.76, 4.18, 6.2].forEach((m, i) => aTone(X, t + 0.003, { f: 640 * m, d: 0.62 - i * 0.12, peak: (0.11 - i * 0.018) * g, a: 0.001 }, X.sfx));
  },
  // bota de aço: couro e chapa
  scBoot(X, t, g) {
    aTone(X, t, { f: 150, f1: 58, ft: 0.08, d: 0.13, peak: 0.5 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1500, q: 1, a: 0.0006, peak: 0.34 * g, d: 0.06 }, X.sfx);
    aTone(X, t + 0.002, { f: 1420, d: 0.09, peak: 0.07 * g, a: 0.0006 }, X.sfx);
  },
  // grudou: o clique seco do metal puxado, e o zumbido
  scStuck(X, t, g) {
    aNoise(X, t, 0.02, { type: 'highpass', f: 2600, q: 1, a: 0.0004, peak: 0.42 * g, d: 0.02 }, X.sfx);
    aTone(X, t, { f: 940, f1: 300, ft: 0.05, d: 0.09, peak: 0.2 * g, a: 0.0006, type: 'square' }, X.sfx);
    SFX.scHum(X, t + 0.01, 0.65 * g);
  },
  // puxão: o ar arrastado para perto e o tranco
  scPull(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 500, f1: 2800, ft: 0.16, q: 1.6, a: 0.09, peak: 0.34 * g, d: 0.08 }, X.sfx);
    aTone(X, t, { f: 110, f1: 340, ft: 0.17, d: 0.2, peak: 0.26 * g, a: 0.06, type: 'sawtooth' }, X.sfx);
    SFX.scStuck(X, t + 0.15, 0.7 * g);
  },
  // repelão: o tapa do campo abrindo
  scRepel(X, t, g) {
    aTone(X, t, { f: 240, f1: 38, ft: 0.2, d: 0.3, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.26, { type: 'bandpass', f: 2800, f1: 500, ft: 0.2, q: 0.9, a: 0.001, peak: 0.5 * g, d: 0.24 }, X.sfx);
    aTone(X, t, { f: 660, f1: 1500, ft: 0.08, d: 0.14, peak: 0.1 * g, a: 0.001, type: 'sawtooth' }, X.sfx);
    SFX.scSpark(X, t + 0.01, 0.8 * g);
  },
  // peça que acerta: um tinido pequeno
  scPieceHit(X, t, g) {
    aNoise(X, t, 0.03, { type: 'bandpass', f: 4200, q: 1.3, a: 0.0004, peak: 0.34 * g, d: 0.03 }, X.sfx);
    [1, 2.4].forEach((m, i) => aTone(X, t, { f: 980 * m * (0.92 + X.R() * 0.16), d: 0.15 - i * 0.04, peak: 0.1 * g / (1 + i), a: 0.0006 }, X.sfx));
  },
  // peça caindo no chão: chacoalha e quica
  scPieceLand(X, t, g) {
    for (let i = 0; i < 3; i++) {
      const dt = i * 0.075 + i * i * 0.01;
      aTone(X, t + dt, { f: 1200 + X.R() * 500, d: 0.05, peak: (0.1 - i * 0.025) * g, a: 0.0004 }, X.sfx);
      aNoise(X, t + dt, 0.018, { type: 'highpass', f: 3000, q: 1, a: 0.0004, peak: (0.14 - i * 0.03) * g, d: 0.016 }, X.sfx);
    }
  },
  // a peça vem voando: um silvo que sobe, com chiado
  scPieceFly(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 800, f1: 3800, ft: 0.18, q: 2.4, a: 0.05, peak: 0.2 * g, d: 0.06 }, X.sfx);
  },
  scScrape(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 3400, f1: 2200, ft: 0.12, q: 1.5, a: 0.004, peak: 0.34 * g, d: 0.12 }, X.sfx);
    SFX.scSpark(X, t, 0.5 * g);
  },
  // prensa hidráulica: o pistão desce e o vapor escapa
  scCompress(X, t, g) {
    aTone(X, t, { f: 130, f1: 48, ft: 0.16, d: 0.22, peak: 0.54 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'lowpass', f: 1100, q: 1.4, a: 0.002, peak: 0.42 * g, d: 0.09 }, X.sfx);
    aNoise(X, t + 0.06, 0.34, { type: 'highpass', f: 2800, f1: 5200, ft: 0.3, q: 0.6, a: 0.02, peak: 0.26 * g, d: 0.3 }, X.sfx);
    [1, 1.63].forEach((m, i) => aTone(X, t + 0.01, { f: 340 * m, d: 0.3, peak: 0.07 * g / (1 + i), a: 0.002, type: 'sawtooth' }, X.sfx));
  },
  // carga do tiro: a bobina subindo de tom
  scRailCharge(X, t, g) {
    aTone(X, t, { f: 180, f1: 1500, ft: 0.17, d: 0.2, peak: 0.2 * g, a: 0.05, type: 'sawtooth' }, X.sfx);
    aNoise(X, t + 0.03, 0.15, { type: 'bandpass', f: 1200, f1: 5200, ft: 0.13, q: 3, a: 0.05, peak: 0.16 * g, d: 0.03 }, X.sfx);
  },
  // tiro de trilho: o estalo supersônico e o eco metálico
  scRailShot(X, t, g) {
    aNoise(X, t, 0.04, { type: 'highpass', f: 2200, q: 0.7, a: 0.0003, peak: 0.66 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 1900, f1: 120, ft: 0.1, d: 0.16, peak: 0.4 * g, a: 0.0006, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 200, f1: 44, ft: 0.15, d: 0.24, peak: 0.54 * g, a: 0.001 }, X.sfx);
    [1, 3.1].forEach((m, i) => aTone(X, t + 0.02, { f: 760 * m, d: 0.36, peak: 0.07 * g / (1 + i), a: 0.002 }, X.sfx));
  },
  // o escudo abrindo
  scShield(X, t, g) {
    aTone(X, t, { f: 300, f1: 760, ft: 0.08, d: 0.2, peak: 0.16 * g, a: 0.005, type: 'square' }, X.sfx);
    SFX.scHum(X, t, 0.8 * g);
    SFX.scSpark(X, t, 0.4 * g);
  },
  // Ferro-Velho: o rangido do metal sendo arrastado de todo lado
  scGroan(X, t, g) {
    aTone(X, t, { f: 62, f1: 120, ft: 0.75, d: 0.9, peak: 0.4 * g, a: 0.2, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 280, f1: 470, ft: 0.8, d: 0.9, peak: 0.1 * g, a: 0.2, type: 'square' }, X.sfx);
    aNoise(X, t, 0.9, { type: 'bandpass', f: 500, f1: 1800, ft: 0.8, q: 2, a: 0.25, peak: 0.28 * g, d: 0.5 }, X.sfx);
    for (let i = 0; i < 7; i++) SFX.scPieceHit(X, t + 0.12 + i * 0.1 + X.R() * 0.05, 0.36 * g);
  },
  // Ferro-Velho: a explosão de sucata
  scScrapBoom(X, t, g) {
    aTone(X, t, { f: 140, f1: 26, ft: 0.5, d: 0.75, peak: 0.86 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.7, { type: 'lowpass', f: 3400, f1: 200, ft: 0.6, q: 0.8, a: 0.002, peak: 0.72 * g, d: 0.62 }, X.sfx);
    SFX.scAnvil(X, t, 0.8 * g);
    for (let i = 0; i < 12; i++) SFX.scPieceHit(X, t + 0.14 + i * 0.07 + X.R() * 0.05, (0.42 - i * 0.025) * g);
  },
});
