// Sons do Mestre das Marionetes: madeira (estalo seco e oco), lascas, fios (pinçado agudo que vibra),
// fios cortados, o boneco-sombra correndo, a caixinha de música do teatro e os sons de DOIS CORPOS:
// o boneco pousando de pé no palco, a troca de lugar pelos fios e o fio esticado rente ao chão.
'use strict';

Object.assign(SFX, {
  // estalo de madeira: pancada seca curta + o tom oco do boneco
  wood(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1800, f1: 600, ft: 0.04, q: 1.2, a: 0.0005, peak: 0.45 * g, d: 0.045 }, X.sfx);
    aTone(X, t, { f: 420, f1: 260, ft: 0.06, d: 0.11, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.005, { f: 1150, d: 0.06, peak: 0.08 * g, a: 0.0005 }, X.sfx);
  },
  // pancada de madeira pesada: o estalo, o corpo grave e um crepitar de lascas
  woodHit(X, t, g) {
    SFX.wood(X, t, g);
    aTone(X, t, { f: 160, f1: 70, ft: 0.1, d: 0.18, peak: 0.45 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.01, 0.16, { type: 'lowpass', f: 1400, f1: 400, ft: 0.14, q: 1, a: 0.002, peak: 0.35 * g, d: 0.14 }, X.sfx);
    SFX.splinter(X, t + 0.02, 0.7 * g);
  },
  // lascas: crepitar curto de madeira rachando
  splinter(X, t, g) {
    for (let i = 0; i < 7; i++) aNoise(X, t + X.R() * 0.09, 0.012, { type: 'bandpass', f: 2200 + X.R() * 2600, q: 3, a: 0.0004, peak: (0.08 + X.R() * 0.14) * g, d: 0.012, pan: (X.R() - 0.5) * 0.6 }, X.sfx);
  },
  // fios: nota pinçada aguda com parciais desafinadas e um vibrato (o fio tenso que estala)
  strings(X, t, g) {
    const f = 1500 + X.R() * 400;
    [1, 1.51, 2.02, 3.1].forEach((m, k) => aTone(X, t, { f: f * m, f1: f * m * 1.04, ft: 0.05, d: 0.26 - k * 0.05, peak: 0.1 * g / (1 + k), a: 0.0006, pan: (X.R() - 0.5) * 0.4 }, X.sfx));
    aNoise(X, t, 0.03, { type: 'highpass', f: 5000, q: 0.8, a: 0.0004, peak: 0.12 * g, d: 0.03 }, X.sfx);
  },
  // fios cortados: estalo e o zunido do fio solto caindo de tom
  stringsCut(X, t, g) {
    aNoise(X, t, 0.04, { type: 'bandpass', f: 3200, q: 1.6, a: 0.0004, peak: 0.4 * g, d: 0.035 }, X.sfx);
    aTone(X, t + 0.01, { f: 2400, f1: 500, ft: 0.28, d: 0.3, peak: 0.14 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.01, { f: 1600, f1: 330, ft: 0.3, d: 0.32, peak: 0.1 * g, a: 0.001 }, X.sfx);
  },
  // boneco-sombra: sopro escuro e grave correndo
  shadowRun(X, t, g) {
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 420, f1: 180, ft: 0.4, q: 0.9, a: 0.03, peak: 0.6 * g, d: 0.45 }, X.sfx);
    aTone(X, t, { f: 90, f1: 55, ft: 0.4, d: 0.45, peak: 0.16 * g, a: 0.02 }, X.sfx);
  },
  // caixinha de música do teatro: três notas em arpejo, com a vibração metálica
  theatre(X, t, g) {
    [NOTE.E5, NOTE.B5, NOTE.D6].forEach((f, i) => {
      const tt = t + i * 0.11;
      [1, 4.1, 6.3].forEach((m, k) => aTone(X, tt, { f: f * m, d: 0.9 - k * 0.3, peak: 0.12 * g / (1 + k * 1.5), a: 0.001, pan: (i - 1) * 0.3 }, X.sfx));
    });
  },
  // o boneco pousa de pé no palco: dois toques ocos de tamanco de madeira
  plant(X, t, g) {
    SFX.wood(X, t, 0.7 * g);
    SFX.wood(X, t + 0.07, 0.45 * g);
    aTone(X, t, { f: 220, f1: 140, ft: 0.08, d: 0.12, peak: 0.18 * g, a: 0.002, type: 'triangle' }, X.sfx);
  },
  // troca de lugar: o fio que zune de um lado ao outro (tom que sobe e desce) e o estalo dos dois corpos
  swap(X, t, g) {
    aTone(X, t, { f: 700, f1: 2400, ft: 0.08, d: 0.12, peak: 0.12 * g, a: 0.002 }, X.sfx);
    aTone(X, t + 0.08, { f: 2400, f1: 600, ft: 0.1, d: 0.14, peak: 0.1 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.16, { type: 'bandpass', f: 3000, f1: 900, ft: 0.15, q: 1.4, a: 0.004, peak: 0.22 * g, d: 0.14 }, X.sfx);
    SFX.strings(X, t + 0.02, 0.7 * g);
    SFX.wood(X, t + 0.16, 0.6 * g);
  },
  // fio esticado rente ao chão: o estalo grave da corda que tesa de uma vez
  wireSnap(X, t, g) {
    aNoise(X, t, 0.03, { type: 'bandpass', f: 2600, q: 2, a: 0.0003, peak: 0.4 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 180, f1: 120, ft: 0.15, d: 0.3, peak: 0.2 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 1250, f1: 1180, ft: 0.2, d: 0.28, peak: 0.08 * g, a: 0.001 }, X.sfx);
  },
});
