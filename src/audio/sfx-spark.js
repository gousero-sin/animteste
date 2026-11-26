// Sons da Faísca: o giro das rodas no asfalto (que sobe de tom com a velocidade), a derrapagem que grita, o metal da chapa riscando o
// chão, a remada, o ollie, o estalo do lenço, o capacete, o disco que zune, a Zona entrando e o tempo que para no supremo, quando só
// restam as rodas. Tudo sintetizado.
'use strict';

Object.assign(SFX, {
  // uma volta de roda: o clique da emenda do asfalto e o ronco baixo
  fscRoll(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 900, f1: 500, ft: 0.05, q: 1.4, a: 0.002, peak: 0.28 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 120, f1: 90, ft: 0.05, d: 0.06, peak: 0.16 * g, a: 0.002 }, X.sfx);
  },
  // borracha e metal arrastando: o grito da derrapagem
  fscSkid(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 2400, f1: 900, ft: 0.4, q: 3, a: 0.01, peak: 0.42 * g, d: 0.36 }, X.sfx);
    aNoise(X, t, 0.28, { type: 'highpass', f: 5200, f1: 3000, ft: 0.28, q: 1, a: 0.005, peak: 0.16 * g, d: 0.26 }, X.sfx);
    aTone(X, t, { f: 760, f1: 420, ft: 0.34, d: 0.36, peak: 0.07 * g, a: 0.01 }, X.sfx);
  },
  // metal riscando o chão
  fscGrind(X, t, g) {
    aNoise(X, t, 0.2, { type: 'highpass', f: 3800, f1: 2600, ft: 0.2, q: 2, a: 0.002, peak: 0.34 * g, d: 0.18 }, X.sfx);
    [1, 1.41, 2.07].forEach((m, i) => aTone(X, t, { f: 1500 * m, f1: 1100 * m, ft: 0.18, d: 0.18, peak: 0.05 * g / (1 + i), a: 0.002 }, X.sfx));
  },
  // a remada: uma empurrada curta no chão
  fscPush(X, t, g) {
    aNoise(X, t, 0.09, { type: 'lowpass', f: 1500, f1: 400, ft: 0.08, q: 0.7, a: 0.002, peak: 0.36 * g, d: 0.08 }, X.sfx);
    aTone(X, t, { f: 170, f1: 80, ft: 0.08, d: 0.1, peak: 0.28 * g, a: 0.001 }, X.sfx);
  },
  // o estalo do pé de trás no ollie, e o ar
  fscOllie(X, t, g) {
    aTone(X, t, { f: 300, f1: 120, ft: 0.05, d: 0.08, peak: 0.42 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.02, 0.2, { type: 'bandpass', f: 1200, f1: 3200, ft: 0.18, q: 1, a: 0.01, peak: 0.18 * g, d: 0.18 }, X.sfx);
  },
  // cotovelada: plástico da cotoveleira, seco
  fscHit(X, t, g) {
    aTone(X, t, { f: 240, f1: 90, ft: 0.06, d: 0.09, peak: 0.55 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.04, { type: 'bandpass', f: 2600, f1: 900, ft: 0.03, q: 1.2, a: 0.001, peak: 0.34 * g, d: 0.04 }, X.sfx);
  },
  fscHitBig(X, t, g) {
    SFX.fscHit(X, t, g);
    aTone(X, t + 0.01, { f: 110, f1: 44, ft: 0.16, d: 0.24, peak: 0.55 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.14, { type: 'lowpass', f: 1200, f1: 240, ft: 0.12, q: 1.2, a: 0.002, peak: 0.3 * g, d: 0.12 }, X.sfx);
  },
  // capacete: casco oco
  fscHelm(X, t, g) {
    SFX.fscHitBig(X, t, 0.9 * g);
    [1, 1.62, 2.3].forEach((m, i) => aTone(X, t, { f: 480 * m, d: 0.12, peak: 0.13 * g / (1 + i), a: 0.0006 }, X.sfx));
  },
  fscKick(X, t, g) {
    aTone(X, t, { f: 170, f1: 66, ft: 0.08, d: 0.13, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1500, f1: 500, ft: 0.05, q: 1, a: 0.001, peak: 0.32 * g, d: 0.06 }, X.sfx);
  },
  // roda girando batendo no corpo: um rrrá curto
  fscWheelHit(X, t, g) {
    SFX.fscKick(X, t, 0.8 * g);
    [0, 0.018, 0.036, 0.054].forEach((d, i) => aNoise(X, t + d, 0.018, { type: 'bandpass', f: 1900 - i * 160, q: 2.4, a: 0.001, peak: 0.24 * g, d: 0.016 }, X.sfx));
  },
  fscStomp(X, t, g) {
    aTone(X, t, { f: 130, f1: 44, ft: 0.13, d: 0.24, peak: 0.72 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'lowpass', f: 1600, f1: 300, ft: 0.09, q: 1, a: 0.001, peak: 0.42 * g, d: 0.1 }, X.sfx);
    [1, 1.5].forEach(m => aTone(X, t, { f: 980 * m, d: 0.09, peak: 0.07 * g, a: 0.0006 }, X.sfx));
  },
  fscGrab(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1000, f1: 600, ft: 0.05, q: 1.2, a: 0.002, peak: 0.4 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 200, f1: 110, ft: 0.05, d: 0.07, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // o estalo do lenço
  fscWhip(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 900, f1: 4200, ft: 0.1, q: 1.4, a: 0.02, peak: 0.26 * g, d: 0.05 }, X.sfx);
    aNoise(X, t + 0.1, 0.03, { type: 'highpass', f: 3000, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.03 }, X.sfx);
  },
  // o disco de faísca: um zunido que corre
  fscDisc(X, t, g) {
    aTone(X, t, { f: 1500, f1: 900, ft: 0.3, d: 0.3, peak: 0.1 * g, a: 0.01 }, X.sfx);
    aNoise(X, t, 0.26, { type: 'bandpass', f: 3000, f1: 1500, ft: 0.26, q: 3, a: 0.01, peak: 0.2 * g, d: 0.24 }, X.sfx);
  },
  fscDiscHit(X, t, g) {
    SFX.fscGrind(X, t, 0.8 * g);
    aTone(X, t, { f: 200, f1: 70, ft: 0.08, d: 0.11, peak: 0.42 * g, a: 0.001 }, X.sfx);
  },
  // subir a parede: as rodas sobem de tom
  fscPipeUp(X, t, g) {
    aNoise(X, t, 0.34, { type: 'bandpass', f: 500, f1: 1900, ft: 0.32, q: 1.8, a: 0.03, peak: 0.3 * g, d: 0.1 }, X.sfx);
    aTone(X, t, { f: 180, f1: 460, ft: 0.32, d: 0.34, peak: 0.12 * g, a: 0.02 }, X.sfx);
  },
  fscPipeDown(X, t, g) {
    aNoise(X, t, 0.26, { type: 'bandpass', f: 1800, f1: 600, ft: 0.25, q: 1.8, a: 0.01, peak: 0.3 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 420, f1: 170, ft: 0.25, d: 0.27, peak: 0.12 * g, a: 0.01 }, X.sfx);
  },
  // o rótulo de manobra: duas notas de fliperama
  fscTrick(X, t, g) {
    aTone(X, t, { f: 660, d: 0.08, peak: 0.13 * g, a: 0.002, type: 'square' }, X.sfx);
    aTone(X, t + 0.07, { f: 990, d: 0.13, peak: 0.13 * g, a: 0.002, type: 'square' }, X.sfx);
  },
  fscBurn(X, t, g) {
    aNoise(X, t, 0.08, { type: 'highpass', f: 4200, q: 1, a: 0.002, peak: 0.22 * g, d: 0.07 }, X.sfx);
  },
  fscBump(X, t, g) {
    aTone(X, t, { f: 150, f1: 70, ft: 0.08, d: 0.13, peak: 0.5 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 1400, q: 0.8, a: 0.001, peak: 0.26 * g, d: 0.05 }, X.sfx);
  },
  fscPhones(X, t, g) {
    aNoise(X, t, 0.03, { type: 'bandpass', f: 3400, q: 2, a: 0.001, peak: 0.26 * g, d: 0.03 }, X.sfx);
    aTone(X, t + 0.02, { f: 1320, d: 0.05, peak: 0.08 * g, a: 0.002 }, X.sfx);
  },
  // na Zona: as rodas sobem até virar música
  fscZoneOn(X, t, g) {
    [0, 0.07, 0.14, 0.21].forEach((d, i) => aTone(X, t + d, { f: 330 * [1, 1.25, 1.5, 2][i], d: 0.2, peak: 0.16 * g, a: 0.004, type: 'sawtooth' }, X.sfx));
    aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 3800, ft: 0.46, q: 1.2, a: 0.05, peak: 0.26 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 70, f1: 110, ft: 0.4, d: 0.5, peak: 0.34 * g, a: 0.02 }, X.sfx);
  },
  fscZoneOff(X, t, g) {
    aTone(X, t, { f: 520, f1: 150, ft: 0.34, d: 0.36, peak: 0.16 * g, a: 0.01, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 1800, f1: 400, ft: 0.3, q: 1.2, a: 0.01, peak: 0.16 * g, d: 0.26 }, X.sfx);
  },
  // o fim de um combo fluido
  fscFinalHit(X, t, g) {
    aTone(X, t, { f: 90, f1: 34, ft: 0.22, d: 0.34, peak: 0.8 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.22, { type: 'lowpass', f: 2600, f1: 300, ft: 0.2, q: 1, a: 0.002, peak: 0.5 * g, d: 0.2 }, X.sfx);
  },
  // o tempo para: um sopro que escorrega para baixo e some
  fscStopTime(X, t, g) {
    aNoise(X, t, 0.7, { type: 'bandpass', f: 3200, f1: 180, ft: 0.62, q: 1, a: 0.01, peak: 0.34 * g, d: 0.62 }, X.sfx);
    aTone(X, t, { f: 880, f1: 55, ft: 0.62, d: 0.68, peak: 0.13 * g, a: 0.005 }, X.sfx);
  },
  fscSnap(X, t, g) {
    aNoise(X, t, 0.025, { type: 'bandpass', f: 2600, q: 3, a: 0.0006, peak: 0.7 * g, d: 0.02 }, X.sfx);
    aTone(X, t, { f: 1400, f1: 800, ft: 0.02, d: 0.03, peak: 0.16 * g, a: 0.0006 }, X.sfx);
  },
  // o tempo voltou: tudo no mesmo instante
  fscFinal(X, t, g) {
    aTone(X, t, { f: 66, f1: 26, ft: 0.5, d: 0.8, peak: 0.95 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.6, { type: 'lowpass', f: 4200, f1: 240, ft: 0.5, q: 1, a: 0.002, peak: 0.7 * g, d: 0.55 }, X.sfx);
    [1, 1.41, 2.1, 3.3].forEach((m, i) => aTone(X, t, { f: 700 * m, d: 0.3, peak: 0.11 * g / (1 + i * 0.5), a: 0.001 }, X.sfx));
  },
});
