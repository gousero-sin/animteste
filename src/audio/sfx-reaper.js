// Sons do Ceifador de Sangue: o assobio largo da foice (mais grave e comprido que o de uma espada), o corte que rasga carne,
// a ceifada pesada que crava, o gancho que fisga e puxa (aço raspando e o tranco), a bota de couro, a corrente que tilinta e
// acerta, os espinhos de sangue brotando, o Crescente que corre rente ao chão, a névoa do passo e, na mecânica, a COLHEITA
// (sucção úmida e um coração batendo) e o gole do supremo.
'use strict';

Object.assign(SFX, {
  // a foice cortando o ar: assobio largo que desce de tom
  cfSwish(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 2600, f1: 700, ft: 0.2, q: 1.3, a: 0.02, peak: 0.38 * g, d: 0.18 }, X.sfx);
    aNoise(X, t + 0.03, 0.16, { type: 'lowpass', f: 900, f1: 300, ft: 0.14, q: 0.9, a: 0.01, peak: 0.16 * g, d: 0.14 }, X.sfx);
  },
  // carne rasgada: o úmido grave que acompanha o corte
  cfFlesh(X, t, g) {
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1200, f1: 260, ft: 0.16, q: 2.2, a: 0.002, peak: 0.4 * g, d: 0.18 }, X.sfx);
    aNoise(X, t + 0.04, 0.12, { type: 'bandpass', f: 700, q: 3, a: 0.003, peak: 0.16 * g, d: 0.1 }, X.sfx);
  },
  // corte da foice: a lâmina passando e o aço
  cfSlash(X, t, g) {
    SFX.cfSwish(X, t, 0.7 * g);
    aNoise(X, t + 0.01, 0.06, { type: 'highpass', f: 4200, q: 0.7, a: 0.0005, peak: 0.32 * g, d: 0.05 }, X.sfx);
    [1, 2.6].forEach((m, i) => aTone(X, t + 0.02, { f: 1500 * m, d: 0.3 - i * 0.1, peak: 0.05 * g / (1 + i), a: 0.001 }, X.sfx));
    aTone(X, t, { f: 150, f1: 60, ft: 0.08, d: 0.12, peak: 0.35 * g, a: 0.002 }, X.sfx);
  },
  // ceifada pesada: o corte, o baque e o aço cravando
  cfHeavy(X, t, g) {
    SFX.cfSlash(X, t, g);
    SFX.H(X, t, 0.8 * g);
    aTone(X, t + 0.01, { f: 90, f1: 38, ft: 0.25, d: 0.3, peak: 0.5 * g, a: 0.003 }, X.sfx);
  },
  // o gancho: aço raspando osso e o tranco
  cfHook(X, t, g) {
    SFX.cfSlash(X, t, 0.8 * g);
    aNoise(X, t + 0.05, 0.18, { type: 'bandpass', f: 3200, f1: 1800, ft: 0.16, q: 4, a: 0.004, peak: 0.16 * g, d: 0.16 }, X.sfx);
    SFX.chain(X, t + 0.08, 0.35 * g);
  },
  // bota de couro: baque surdo
  cfKick(X, t, g) {
    SFX.K(X, t, g);
    aNoise(X, t, 0.06, { type: 'lowpass', f: 900, f1: 300, ft: 0.05, q: 1, a: 0.001, peak: 0.3 * g, d: 0.05 }, X.sfx);
  },
  // a foice da corrente acertando
  cfChainHit(X, t, g) { SFX.chain(X, t, 0.8 * g); SFX.cfSlash(X, t + 0.01, 0.8 * g); SFX.cfFlesh(X, t + 0.02, 0.7 * g); },
  // espinhos de sangue brotando do chão
  cfThorns(X, t, g) {
    aNoise(X, t, 0.3, { type: 'lowpass', f: 400, f1: 1600, ft: 0.12, q: 2, a: 0.01, peak: 0.42 * g, d: 0.24 }, X.sfx);
    for (let i = 0; i < 4; i++) aNoise(X, t + 0.1 + i * 0.03, 0.05, { type: 'bandpass', f: 1400 + i * 300, q: 3, a: 0.001, peak: 0.2 * g, d: 0.04 }, X.sfx);
    aTone(X, t + 0.08, { f: 110, f1: 50, ft: 0.2, d: 0.25, peak: 0.4 * g }, X.sfx);
  },
  // o Crescente: um uivo grave que corre
  cfCrescent(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 1400, ft: 0.4, q: 2, a: 0.02, peak: 0.3 * g, d: 0.3 }, X.sfx);
    aTone(X, t, { f: 180, f1: 120, ft: 0.4, d: 0.5, peak: 0.16 * g, a: 0.02 }, X.sfx);
  },
  // névoa de sangue: um sopro úmido
  cfMist(X, t, g) {
    aNoise(X, t, 0.4, { type: 'lowpass', f: 1800, f1: 400, ft: 0.35, q: 0.8, a: 0.03, peak: 0.3 * g, d: 0.35 }, X.sfx);
    aNoise(X, t + 0.02, 0.2, { type: 'bandpass', f: 900, q: 2, a: 0.02, peak: 0.12 * g, d: 0.18 }, X.sfx);
  },
  // o chamado do supremo: um coro grave e o coração
  cfCall(X, t, g) {
    [55, 82.5, 110].forEach((f, i) => aTone(X, t + i * 0.04, { f, f1: f * 0.94, ft: 0.8, d: 1, peak: 0.16 * g / (1 + i * 0.4), a: 0.12 }, X.sfx));
    [0, 0.28].forEach(d => aTone(X, t + 0.2 + d, { f: 60, f1: 40, ft: 0.1, d: 0.14, peak: 0.45 * g, a: 0.003 }, X.sfx));
  },
  // a colheita: sucção úmida subindo e duas batidas de coração
  cfReap(X, t, g) {
    aNoise(X, t, 0.36, { type: 'bandpass', f: 400, f1: 1800, ft: 0.32, q: 2.6, a: 0.04, peak: 0.3 * g, d: 0.12 }, X.sfx);
    [0.12, 0.3].forEach((d, i) => aTone(X, t + d, { f: 64, f1: 44, ft: 0.1, d: 0.14, peak: (0.5 - i * 0.12) * g, a: 0.003 }, X.sfx));
    aNoise(X, t + 0.1, 0.2, { type: 'lowpass', f: 900, f1: 300, ft: 0.18, q: 2.5, a: 0.002, peak: 0.25 * g, d: 0.18 }, X.sfx);
  },
  // o gole: o sangue escorrendo pelo cabo e o engolir
  cfDrink(X, t, g) {
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.16, 0.12, { type: 'lowpass', f: 700, f1: 260, ft: 0.1, q: 4, a: 0.01, peak: 0.28 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.5, { f: 50, f1: 36, ft: 0.3, d: 0.4, peak: 0.5 * g, a: 0.01 }, X.sfx);
  },
});
