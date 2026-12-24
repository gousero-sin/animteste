// Sons dos elementos fixos do cenário (sino, lustre, barril, gêiser), sintetizados como os dos props.
'use strict';

Object.assign(SFX, {
  // sino de bronze: parciais inarmônicos com decaimento longo
  fixBell(X, t, g) {
    for (const [f, p, d] of [[196, 0.32, 2.6], [392 * 1.01, 0.18, 1.9], [588 * 0.98, 0.12, 1.3], [903, 0.07, 0.9], [1240, 0.05, 0.6]]) {
      aTone(X, t, { f, d, peak: p * g, a: 0.002 }, X.sfx);
    }
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1600, q: 1.4, a: 0.001, peak: 0.2 * g, d: 0.04 }, X.sfx);
  },
  fixTinkle(X, t, g) {
    for (let i = 0; i < 6; i++) aTone(X, t + i * 0.045, { f: 2600 + (i * 977) % 1700, d: 0.35, peak: 0.08 * g, a: 0.001 }, X.sfx);
  },
  fixCreak(X, t, g) {
    aTone(X, t, { f: 140, f1: 95, ft: 0.4, d: 0.45, peak: 0.16 * g, a: 0.04, type: 'sawtooth', lp: 900 }, X.sfx);
    aNoise(X, t, 0.4, { type: 'bandpass', f: 700, f1: 420, ft: 0.4, q: 4, a: 0.05, peak: 0.12 * g, d: 0.35 }, X.sfx);
  },
  fixSnap(X, t, g) {
    aNoise(X, t, 0.08, { type: 'highpass', f: 2400, q: 0.8, a: 0.0005, peak: 0.4 * g, d: 0.07 }, X.sfx);
    aTone(X, t, { f: 900, f1: 300, ft: 0.08, d: 0.1, peak: 0.2 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  fixMetalCrash(X, t, g) {
    aTone(X, t, { f: 82, f1: 40, ft: 0.3, d: 0.45, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 1800, f1: 300, ft: 0.5, q: 0.7, a: 0.001, peak: 0.55 * g, d: 0.5 }, X.sfx);
    for (const [f, d] of [[310, 1.4], [737, 0.9], [1290, 0.6]]) aTone(X, t + 0.01, { f, d, peak: 0.13 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  fixGlassCrash(X, t, g) {
    aTone(X, t, { f: 90, f1: 45, ft: 0.25, d: 0.35, peak: 0.45 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.7, { type: 'highpass', f: 3200, q: 0.7, a: 0.001, peak: 0.42 * g, d: 0.6 }, X.sfx);
    for (let i = 0; i < 10; i++) aTone(X, t + 0.03 + i * 0.05, { f: 2200 + (i * 1213) % 2600, d: 0.25, peak: 0.07 * g, a: 0.001 }, X.sfx);
  },
  fixFuse(X, t, g) {
    aNoise(X, t, 0.7, { type: 'bandpass', f: 5200, q: 2.2, a: 0.02, peak: 0.16 * g, d: 0.6 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'highpass', f: 2600, a: 0.001, peak: 0.24 * g, d: 0.05 }, X.sfx);
  },
  fixBoom(X, t, g) {
    aTone(X, t, { f: 70, f1: 28, ft: 0.7, d: 0.9, peak: 0.9 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 1.2, { brown: true, type: 'lowpass', f: 2200, f1: 160, ft: 0.9, q: 0.6, a: 0.001, peak: 0.85 * g, d: 1.0 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'highpass', f: 1800, a: 0.0005, peak: 0.4 * g, d: 0.1 }, X.sfx);
  },
  fixRumble(X, t, g) {
    aNoise(X, t, 1.5, { brown: true, type: 'lowpass', f: 160, f1: 320, ft: 1.4, q: 0.8, a: 0.6, peak: 0.5 * g, d: 0.4 }, X.sfx);
    aTone(X, t, { f: 46, f1: 58, ft: 1.4, d: 1.5, peak: 0.22 * g, a: 0.7 }, X.sfx);
  },
  fixHum(X, t, g) {
    aTone(X, t, { f: 110, f1: 330, ft: 1.4, d: 1.5, peak: 0.2 * g, a: 0.6, type: 'sawtooth', lp: 1200 }, X.sfx);
    aTone(X, t, { f: 220, f1: 660, ft: 1.4, d: 1.5, peak: 0.1 * g, a: 0.6, type: 'square', lp: 1600 }, X.sfx);
  },
  fixErupt(X, t, g) {
    aNoise(X, t, 1.0, { brown: true, type: 'lowpass', f: 600, f1: 2400, ft: 0.15, q: 0.7, a: 0.01, peak: 0.7 * g, d: 0.8 }, X.sfx);
    aTone(X, t, { f: 60, f1: 34, ft: 0.6, d: 0.7, peak: 0.5 * g, a: 0.003 }, X.sfx);
  },
  fixSpout(X, t, g) {
    aNoise(X, t, 1.0, { type: 'bandpass', f: 1400, f1: 3600, ft: 0.2, q: 0.6, a: 0.01, peak: 0.6 * g, d: 0.8 }, X.sfx);
    aNoise(X, t, 0.9, { brown: true, type: 'lowpass', f: 500, q: 0.7, a: 0.02, peak: 0.35 * g, d: 0.7 }, X.sfx);
  },
  fixPlasma(X, t, g) {
    aTone(X, t, { f: 880, f1: 140, ft: 0.6, d: 0.7, peak: 0.25 * g, a: 0.003, type: 'sawtooth', lp: 3000 }, X.sfx);
    aNoise(X, t, 0.8, { type: 'bandpass', f: 3200, f1: 900, ft: 0.6, q: 1.2, a: 0.005, peak: 0.4 * g, d: 0.6 }, X.sfx);
  },
});
