// Sons dos props de cenário (impacto, metal, cerâmica, madeira, cristal e captura magnética).
'use strict';

Object.assign(SFX, {
  prpHit(X, t, g) {
    aTone(X, t, { f: 180, f1: 68, ft: 0.08, d: 0.14, peak: 0.55 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.09, { brown: true, type: 'bandpass', f: 900, q: 1.0, a: 0.001, peak: 0.36 * g, d: 0.08 }, X.sfx);
  },
  prpMetalHit(X, t, g) {
    aTone(X, t, { f: 540, f1: 520, ft: 0.22, d: 0.26, peak: 0.32 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 1420, d: 0.18, peak: 0.18 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.06, { type: 'highpass', f: 2200, q: 1.0, a: 0.0008, peak: 0.32 * g, d: 0.05 }, X.sfx);
  },
  prpBreakWood(X, t, g) {
    aNoise(X, t, 0.14, { brown: true, type: 'bandpass', f: 780, f1: 320, ft: 0.12, q: 1.1, a: 0.001, peak: 0.52 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 210, f1: 85, ft: 0.07, d: 0.1, peak: 0.36 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  prpBreakStone(X, t, g) {
    aNoise(X, t, 0.2, { brown: true, type: 'lowpass', f: 640, f1: 180, ft: 0.18, q: 0.8, a: 0.001, peak: 0.62 * g, d: 0.18 }, X.sfx);
    aTone(X, t, { f: 120, f1: 42, ft: 0.14, d: 0.2, peak: 0.52 * g, a: 0.001 }, X.sfx);
  },
  prpBreakCeramic(X, t, g) {
    aNoise(X, t, 0.14, { type: 'highpass', f: 2800, q: 0.8, a: 0.0005, peak: 0.42 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 1680, f1: 1200, ft: 0.09, d: 0.11, peak: 0.22 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.02, { f: 2340, d: 0.09, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  prpBreakCrystal(X, t, g) {
    aTone(X, t, { f: 2200, d: 0.24, peak: 0.2 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.015, { f: 3120, d: 0.2, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.12, { type: 'highpass', f: 3800, q: 1.0, a: 0.0005, peak: 0.28 * g, d: 0.1 }, X.sfx);
  },
  prpBreakMetal(X, t, g) {
    aTone(X, t, { f: 420, f1: 390, ft: 0.3, d: 0.34, peak: 0.34 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 1180, d: 0.24, peak: 0.22 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.018, { f: 1920, d: 0.18, peak: 0.14 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.12, { type: 'bandpass', f: 1800, q: 1.2, a: 0.001, peak: 0.36 * g, d: 0.1 }, X.sfx);
  },
  prpMagGrab(X, t, g) {
    aTone(X, t, { f: 190, f1: 520, ft: 0.14, d: 0.18, peak: 0.26 * g, a: 0.008, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 380, f1: 760, ft: 0.14, d: 0.16, peak: 0.14 * g, a: 0.01, type: 'triangle' }, X.sfx);
  },
});
