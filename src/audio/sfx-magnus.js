// Magnus — síntese sonora WebAudio (SFX.mgn*): zumbido eletromagnético, estalo de trilho railgun,
// ressonância metálica de aço, cúpula de Escudo Polar, vórtice polar e esmagamento de vigas no Colapso Magnético.
'use strict';

const mgnPitch = o => (o && o.pitch ? o.pitch : 1);

// Ressonância metálica de viga/placa de aço (parciais frios de ferro)
function mgnIronClang(X, t, g, f0 = 520, dur = 0.26) {
  aTone(X, t, { f: f0, f1: f0 * 0.985, ft: dur, d: dur, peak: 0.26 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f0 * 2.41, d: dur * 0.65, peak: 0.14 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f0 * 4.62, d: dur * 0.32, peak: 0.08 * g, a: 0.0008, type: 'sine' }, X.sfx);
}

// Zumbido eletromagnético grave com modulação de frequência
function mgnHum(X, t, g, f0 = 88, f1 = 152, dur = 0.34) {
  aTone(X, t, { f: f0, f1, ft: dur * 0.8, d: dur, peak: 0.32 * g, a: 0.012, type: 'sawtooth' }, X.sfx);
  aTone(X, t, { f: f0 * 1.5, f1: f1 * 1.5, ft: dur * 0.8, d: dur * 0.9, peak: 0.18 * g, a: 0.014, type: 'triangle' }, X.sfx);
}

Object.assign(SFX, {
  mgnPulse(X, t, g, o) {
    const p = mgnPitch(o);
    aTone(X, t, { f: 240 * p, f1: 86 * p, ft: 0.09, d: 0.13, peak: 0.42 * g, a: 0.001, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 2400 * p, q: 1.6, a: 0.0006, peak: 0.32 * g, d: 0.045 }, X.sfx);
    mgnIronClang(X, t, 0.45 * g, 780 * p, 0.14);
  },

  mgnSteel(X, t, g, o) {
    const p = mgnPitch(o);
    aNoise(X, t, 0.06, { type: 'highpass', f: 3100, q: 1.0, a: 0.0005, peak: 0.38 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 185 * p, f1: 72 * p, ft: 0.08, d: 0.12, peak: 0.48 * g, a: 0.001 }, X.sfx);
    mgnIronClang(X, t, 0.85 * g, 640 * p, 0.24);
  },

  mgnRail(X, t, g, o) {
    const p = mgnPitch(o);
    // Disparo eletromagnético seco (railgun spike)
    aTone(X, t, { f: 1180 * p, f1: 180 * p, ft: 0.12, d: 0.17, peak: 0.48 * g, a: 0.0006, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.11, { type: 'bandpass', f: 3400 * p, f1: 950, ft: 0.1, q: 1.4, a: 0.0006, peak: 0.42 * g, d: 0.1 }, X.sfx);
    mgnIronClang(X, t + 0.006, 0.65 * g, 960 * p, 0.18);
  },

  mgnPull(X, t, g, o) {
    const p = mgnPitch(o);
    mgnHum(X, t, 0.9 * g, 72 * p, 220 * p, 0.34);
    aNoise(X, t, 0.28, { type: 'bandpass', f: 680 * p, f1: 2200 * p, ft: 0.24, q: 1.5, a: 0.01, peak: 0.28 * g, d: 0.25 }, X.sfx);
    mgnIronClang(X, t + 0.05, 0.55 * g, 540 * p, 0.2);
  },

  mgnVortex(X, t, g, o) {
    const p = mgnPitch(o);
    mgnHum(X, t, 1.0 * g, 92 * p, 340 * p, 0.42);
    aNoise(X, t, 0.36, { type: 'bandpass', f: 900 * p, f1: 3100 * p, ft: 0.3, q: 1.2, a: 0.01, peak: 0.36 * g, d: 0.32 }, X.sfx);
    mgnIronClang(X, t + 0.02, 0.72 * g, 720 * p, 0.26);
  },

  mgnShield(X, t, g, o) {
    const p = mgnPitch(o);
    mgnHum(X, t, 0.85 * g, 110 * p, 148 * p, 0.44);
    aTone(X, t + 0.02, { f: 660 * p, f1: 880 * p, ft: 0.18, d: 0.36, peak: 0.18 * g, a: 0.01, type: 'sine' }, X.sfx);
    aTone(X, t + 0.04, { f: 990 * p, d: 0.32, peak: 0.12 * g, a: 0.01, type: 'sine' }, X.sfx);
  },

  mgnShieldAbsorb(X, t, g, o) {
    const p = mgnPitch(o);
    aTone(X, t, { f: 980 * p, f1: 1560 * p, ft: 0.14, d: 0.28, peak: 0.28 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 220 * p, f1: 110 * p, ft: 0.1, d: 0.18, peak: 0.52 * g, a: 0.001, type: 'triangle' }, X.sfx);
    mgnIronClang(X, t, 0.65 * g, 1140 * p, 0.22);
  },

  mgnCrush(X, t, g, o) {
    const p = mgnPitch(o);
    aTone(X, t, { f: 132 * p, f1: 38, ft: 0.18, d: 0.32, peak: 0.88 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.24, { brown: true, type: 'lowpass', f: 880, f1: 200, ft: 0.22, q: 0.9, a: 0.002, peak: 0.54 * g, d: 0.22 }, X.sfx);
    mgnIronClang(X, t, 0.95 * g, 420 * p, 0.36);
  },

  mgnPolarBurst(X, t, g, o) {
    const p = mgnPitch(o);
    aTone(X, t, { f: 124 * p, f1: 30, ft: 0.28, d: 0.52, peak: 0.96 * g, a: 0.001 }, X.sfx);
    mgnHum(X, t, 0.95 * g, 180 * p, 62 * p, 0.44);
    aNoise(X, t, 0.34, { brown: true, type: 'lowpass', f: 1050, f1: 180, ft: 0.3, q: 0.9, a: 0.002, peak: 0.6 * g, d: 0.32 }, X.sfx);
    mgnIronClang(X, t, 1.0 * g, 380 * p, 0.52);
  },

  mgnBoot(X, t, g, o) {
    const p = mgnPitch(o);
    aTone(X, t, { f: 150 * p, f1: 56, ft: 0.09, d: 0.14, peak: 0.62 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.08, { brown: true, type: 'lowpass', f: 700, q: 0.8, a: 0.001, peak: 0.38 * g, d: 0.07 }, X.sfx);
  },

  // ---------- Supremo: Colapso Magnético ----------
  mgnXCall(X, t, g) {
    mgnHum(X, t, 1.1 * g, 64, 192, 0.68);
    aTone(X, t, { f: 108, f1: 36, ft: 0.36, d: 0.65, peak: 0.92 * g, a: 0.004 }, X.sfx);
    mgnIronClang(X, t + 0.04, 0.9 * g, 310, 0.62);
  },

  mgnXCrush(X, t, g, o) {
    const p = mgnPitch(o);
    aTone(X, t, { f: 145 * p, f1: 42, ft: 0.2, d: 0.36, peak: 0.92 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 1900 * p, q: 1.2, a: 0.001, peak: 0.42 * g, d: 0.2 }, X.sfx);
    mgnIronClang(X, t, 1.05 * g, 480 * p, 0.44);
  },

  mgnXFinal(X, t, g) {
    aTone(X, t, { f: 138, f1: 26, ft: 0.46, d: 0.8, peak: 1.0 * g, a: 0.001 }, X.sfx);
    mgnHum(X, t, 1.15 * g, 210, 48, 0.68);
    aNoise(X, t, 0.58, { brown: true, type: 'lowpass', f: 1120, f1: 180, ft: 0.48, q: 0.85, a: 0.002, peak: 0.68 * g, d: 0.54 }, X.sfx);
    mgnIronClang(X, t, 1.1 * g, 340, 0.72);
    mgnIronClang(X, t + 0.05, 0.72 * g, 680, 0.52);
  },
});
