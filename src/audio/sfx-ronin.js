// Sons do Rōnin da Lâmina Longa: o desembainhe (aço deslizando na bainha e o "shing" da lâmina), o
// corte de iai (assobio curto e seco), cortes fundos com a ōdachi, a pancada do pomo, o estalo da
// bainha de laca, a lâmina cravando a pedra e o clique da bainha ao embainhar.
'use strict';

Object.assign(SFX, {
  // desembainhe: ruído subindo (aço contra a boca da bainha) e o tilintar da lâmina livre
  draw(X, t, g) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 1600, f1: 6200, ft: 0.14, q: 2.2, a: 0.01, peak: 0.3 * g, d: 0.13 }, X.sfx);
    [1, 2.5, 4.1].forEach((m, i) => aTone(X, t + 0.1, { f: 2100 * m, d: 0.45 - i * 0.1, peak: 0.07 * g / (1 + i), a: 0.001 }, X.sfx));
    aNoise(X, t + 0.09, 0.05, { type: 'highpass', f: 5000, q: 0.7, a: 0.001, peak: 0.25 * g, d: 0.04 }, X.sfx);
  },
  // iai: assobio curtíssimo da lâmina rasgando o ar e um baque grave
  iaiCut(X, t, g) {
    aNoise(X, t, 0.09, { type: 'bandpass', f: 3200, f1: 9000, ft: 0.05, q: 1.4, a: 0.001, peak: 0.55 * g, d: 0.08 }, X.sfx);
    aNoise(X, t + 0.02, 0.18, { type: 'bandpass', f: 900, f1: 300, ft: 0.15, q: 1, a: 0.002, peak: 0.3 * g, d: 0.16 }, X.sfx);
    aTone(X, t, { f: 140, f1: 48, ft: 0.1, d: 0.14, peak: 0.45 * g, a: 0.002 }, X.sfx);
    [1, 2.7].forEach((m, i) => aTone(X, t + 0.03, { f: 2600 * m, d: 0.3 - i * 0.1, peak: 0.05 * g / (1 + i), a: 0.001 }, X.sfx));
  },
  // corte fundo: o rasgar da carne com o aço
  cut(X, t, g) {
    SFX.slash(X, t, 0.8 * g);
    aNoise(X, t + 0.01, 0.2, { type: 'lowpass', f: 1100, f1: 260, ft: 0.16, q: 2, a: 0.002, peak: 0.42 * g, d: 0.18 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'highpass', f: 4000, q: 0.7, a: 0.0005, peak: 0.3 * g, d: 0.05 }, X.sfx);
  },
  cutBig(X, t, g) {
    SFX.cut(X, t, g);
    SFX.H(X, t, 0.7 * g);
    [1, 2.4].forEach((m, i) => aTone(X, t + 0.02, { f: 1700 * m, d: 0.5 - i * 0.15, peak: 0.08 * g / (1 + i), a: 0.001 }, X.sfx));
  },
  // pancada do pomo: seca e curta
  tsuka(X, t, g) {
    aTone(X, t, { f: 240, f1: 90, ft: 0.07, d: 0.1, peak: 0.5 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 2200, f1: 500, ft: 0.04, q: 0.8, a: 0.001, peak: 0.4 * g, d: 0.045 }, X.sfx);
  },
  // bainha de laca: estalo de madeira oca
  sayaHit(X, t, g) {
    [1, 1.9, 3.3].forEach((m, i) => aTone(X, t, { f: 640 * m, d: 0.12 - i * 0.03, peak: 0.16 * g / (1 + i), a: 0.0008 }, X.sfx));
    aNoise(X, t, 0.04, { type: 'bandpass', f: 1800, q: 1.5, a: 0.0005, peak: 0.35 * g, d: 0.035 }, X.sfx);
    aTone(X, t, { f: 160, f1: 70, ft: 0.08, d: 0.1, peak: 0.35 * g }, X.sfx);
  },
  // a lâmina cravando a pedra: clangor e pedras
  bladeStab(X, t, g) {
    SFX.clang(X, t, 0.6 * g);
    SFX.stomp(X, t, 0.7 * g);
    SFX.rock(X, t + 0.03, 0.5 * g);
  },
  // embainhar: a lâmina deslizando e o clique da tsuba na boca da bainha
  sheathClick(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 4200, f1: 1800, ft: 0.2, q: 3, a: 0.01, peak: 0.14 * g, d: 0.2 }, X.sfx);
    aTone(X, t + 0.22, { f: 2400, f1: 1200, ft: 0.02, d: 0.06, peak: 0.22 * g, a: 0.0005 }, X.sfx);
    aNoise(X, t + 0.22, 0.03, { type: 'bandpass', f: 3000, q: 2, a: 0.0004, peak: 0.3 * g, d: 0.025 }, X.sfx);
    aTone(X, t + 0.23, { f: 180, f1: 90, ft: 0.05, d: 0.08, peak: 0.2 * g }, X.sfx);
  },
});
