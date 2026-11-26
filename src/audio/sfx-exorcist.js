// Sons do Monge Exorcista: a alma arrancada (um sopro que sobe e um gemido grave), a alma que volta para o corpo, a
// argola que prende (sino fundo e o papel estalando), a argola gasta e o papel que recusa o especial selado.
'use strict';

Object.assign(SFX, {
  // a alma sai do corpo: rasgo de ar subindo sobre um gemido que desce
  exExpel(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 3400, ft: 0.42, q: 2.4, a: 0.02, peak: 0.34 * g, d: 0.46 }, X.sfx);
    aTone(X, t, { f: 240, f1: 62, ft: 0.6, d: 0.7, peak: 0.34 * g, a: 0.01 }, X.sfx);
    aTone(X, t + 0.03, { f: 371, f1: 92, ft: 0.6, d: 0.62, peak: 0.16 * g, a: 0.02 }, X.sfx);
    SFX.jingle(X, t + 0.05, 0.5 * g);
  },
  // a alma encontra o corpo: acorde curto subindo
  exBack(X, t, g) {
    [392, 588, 784].forEach((f, i) => aTone(X, t + i * 0.05, { f, f1: f * 1.04, ft: 0.2, d: 0.34, peak: 0.13 * g, a: 0.004 }, X.sfx));
    aNoise(X, t, 0.24, { type: 'highpass', f: 2600, q: 0.7, a: 0.02, peak: 0.12 * g, d: 0.2 }, X.sfx);
  },
  // a argola prende: sino fundo, baque e papel
  exCaught(X, t, g) {
    [1, 1.51, 2.02, 3.03].forEach((m, k) => aTone(X, t, { f: 196 * m, d: 1.8 - k * 0.3, peak: 0.2 * g / (1 + k * 0.7), a: 0.002 }, X.sfx));
    aTone(X, t, { f: 110, f1: 40, ft: 0.16, d: 0.24, peak: 0.5 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'bandpass', f: 3000, q: 1.1, a: 0.002, peak: 0.28 * g, d: 0.1 }, X.sfx);
    SFX.jingle(X, t + 0.03, 0.8 * g);
  },
  // gastou uma argola: tilintar claro subindo
  exRing(X, t, g) {
    SFX.jingle(X, t, 0.7 * g);
    aTone(X, t, { f: 1320, f1: 1760, ft: 0.12, d: 0.26, peak: 0.1 * g, a: 0.002 }, X.sfx);
  },
  // especial recusado pelo selo: papel seco e um toque abafado
  exDeny(X, t, g) {
    aNoise(X, t, 0.09, { type: 'bandpass', f: 1800, q: 1.4, a: 0.002, peak: 0.26 * g, d: 0.08 }, X.sfx);
    aTone(X, t, { f: 180, f1: 120, ft: 0.08, d: 0.12, peak: 0.26 * g, a: 0.002 }, X.sfx);
  },
});
