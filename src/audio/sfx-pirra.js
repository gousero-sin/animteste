// The Ember Crucible — Pirra, a Ferreira da Têmpera: síntese sonora da Grande Forja.
// Bigorna aguda e grave com parciais metálicos inarmônicos, fole soprando brasa, chiado pressurizado do vapor de têmpera,
// tinido cristalino do Aço Temperado, impacto colossal de carga nível 2, correntes da forja e o estrondo da Bigorna Primordial.
'use strict';

const pirPitch = o => (o && o.pitch ? o.pitch : 1);

// Parciais metálicos reais de bigorna de ferro forjado (1 : 2.72 : 5.18)
function pirAnvilRing(X, t, g, f0 = 620, dur = 0.28) {
  aTone(X, t, { f: f0, f1: f0 * 0.992, ft: dur, d: dur, peak: 0.28 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f0 * 2.72, d: dur * 0.65, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f0 * 5.18, d: dur * 0.35, peak: 0.09 * g, a: 0.0006, type: 'sine' }, X.sfx);
}

// Chiado de vapor d'água ao mergulhar metal incandescente
function pirSteamHiss(X, t, g, dur = 0.45) {
  aNoise(X, t, dur, { type: 'bandpass', f: 3200, f1: 1600, ft: dur * 0.85, q: 1.1, a: 0.004, peak: 0.38 * g, d: dur * 0.9 }, X.sfx);
  aNoise(X, t, dur * 0.8, { type: 'highpass', f: 5200, q: 0.7, a: 0.006, peak: 0.2 * g, d: dur * 0.75 }, X.sfx);
}

Object.assign(SFX, {
  pirClang(X, t, g, o) {
    const p = pirPitch(o);
    aNoise(X, t, 0.04, { type: 'highpass', f: 2800, q: 0.9, a: 0.0005, peak: 0.38 * g, d: 0.035 }, X.sfx);
    aTone(X, t, { f: 190 * p, f1: 95 * p, ft: 0.05, d: 0.08, peak: 0.44 * g, a: 0.001 }, X.sfx);
    pirAnvilRing(X, t, 0.75 * g, 680 * p, 0.22);
  },

  pirHeavy(X, t, g, o) {
    const p = pirPitch(o);
    aTone(X, t, { f: 135 * p, f1: 42, ft: 0.16, d: 0.28, peak: 0.85 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 850, f1: 220, ft: 0.2, q: 0.8, a: 0.002, peak: 0.52 * g, d: 0.2 }, X.sfx);
    pirAnvilRing(X, t, 0.95 * g, 460 * p, 0.36);
  },

  pirColossusHit(X, t, g, o) {
    const p = pirPitch(o);
    aTone(X, t, { f: 118 * p, f1: 32, ft: 0.28, d: 0.52, peak: 0.96 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.36, { brown: true, type: 'lowpass', f: 960, f1: 180, ft: 0.32, q: 0.9, a: 0.002, peak: 0.62 * g, d: 0.32 }, X.sfx);
    pirAnvilRing(X, t, 1.05 * g, 380 * p, 0.55);
    pirAnvilRing(X, t + 0.02, 0.65 * g, 760 * p, 0.38);
  },

  pirGrandSpark(X, t, g, o) {
    const p = pirPitch(o);
    aNoise(X, t, 0.18, { type: 'bandpass', f: 2400 * p, f1: 980, ft: 0.16, q: 1.1, a: 0.001, peak: 0.45 * g, d: 0.16 }, X.sfx);
    aTone(X, t, { f: 220 * p, f1: 78, ft: 0.14, d: 0.22, peak: 0.58 * g, a: 0.001, type: 'sawtooth' }, X.sfx);
    pirAnvilRing(X, t, 0.85 * g, 880 * p, 0.28);
  },

  pirChainClank(X, t, g, o) {
    const p = pirPitch(o);
    for (let i = 0; i < 3; i++) {
      const dt = i * 0.032;
      aNoise(X, t + dt, 0.04, { type: 'bandpass', f: (2600 + i * 500) * p, q: 1.8, a: 0.0005, peak: 0.28 * g, d: 0.035 }, X.sfx);
      aTone(X, t + dt, { f: (920 + i * 240) * p, d: 0.08, peak: 0.18 * g, a: 0.001, type: 'triangle' }, X.sfx);
    }
  },

  pirColossusHorn(X, t, g) {
    aTone(X, t, { f: 65.4, f1: 61.7, ft: 0.7, d: 0.85, peak: 0.48 * g, a: 0.04, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 130.8, d: 0.75, peak: 0.28 * g, a: 0.05, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.55, { brown: true, type: 'lowpass', f: 380, q: 1.2, a: 0.04, peak: 0.42 * g, d: 0.5 }, X.sfx);
  },

  pirBoot(X, t, g, o) {
    const p = pirPitch(o);
    aTone(X, t, { f: 150 * p, f1: 58, ft: 0.09, d: 0.14, peak: 0.62 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.08, { brown: true, type: 'lowpass', f: 680, q: 0.8, a: 0.001, peak: 0.38 * g, d: 0.07 }, X.sfx);
    aTone(X, t + 0.01, { f: 980 * p, d: 0.06, peak: 0.09 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },

  pirBellows(X, t, g, o) {
    const p = pirPitch(o);
    aNoise(X, t, 0.36, { brown: true, type: 'bandpass', f: 260 * p, f1: 920 * p, ft: 0.22, q: 0.9, a: 0.02, peak: 0.52 * g, d: 0.3 }, X.sfx);
    aNoise(X, t + 0.05, 0.26, { type: 'bandpass', f: 1600 * p, q: 1.3, a: 0.02, peak: 0.22 * g, d: 0.22 }, X.sfx);
    aTone(X, t, { f: 90 * p, f1: 150 * p, ft: 0.2, d: 0.26, peak: 0.24 * g, a: 0.02 }, X.sfx);
  },

  pirQuench(X, t, g, o) {
    const p = pirPitch(o);
    pirSteamHiss(X, t, g, 0.55);
    aTone(X, t, { f: 180 * p, f1: 72, ft: 0.14, d: 0.24, peak: 0.45 * g, a: 0.003 }, X.sfx);
    aTone(X, t + 0.08, { f: 1318 * p, d: 0.55, peak: 0.14 * g, a: 0.006, type: 'sine' }, X.sfx);
    aTone(X, t + 0.11, { f: 1975 * p, d: 0.48, peak: 0.1 * g, a: 0.006, type: 'sine' }, X.sfx);
    aTone(X, t + 0.14, { f: 2637 * p, d: 0.4, peak: 0.07 * g, a: 0.006, type: 'sine' }, X.sfx);
  },

  pirChime(X, t, g, o) {
    const p = pirPitch(o);
    aTone(X, t, { f: 1760 * p, d: 0.34, peak: 0.15 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.015, { f: 2637 * p, d: 0.28, peak: 0.1 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.03, { f: 3520 * p, d: 0.2, peak: 0.06 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },

  pirOverheat(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 1900, f1: 520, ft: 0.12, q: 1.6, a: 0.001, peak: 0.45 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 340, f1: 78, ft: 0.26, d: 0.34, peak: 0.55 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    pirSteamHiss(X, t + 0.03, 0.45 * g, 0.28);
  },

  pirTempEnd(X, t, g) {
    aTone(X, t, { f: 1320, f1: 660, ft: 0.22, d: 0.26, peak: 0.1 * g, a: 0.004, type: 'sine' }, X.sfx);
  },

  pirSpark(X, t, g, o) {
    const p = pirPitch(o);
    aNoise(X, t, 0.07, { type: 'highpass', f: 3600, q: 1.2, a: 0.0005, peak: 0.32 * g, d: 0.06 }, X.sfx);
    pirAnvilRing(X, t, 0.55 * g, 1120 * p, 0.16);
  },

  // ---------- Supremo: Bigorna Primordial ----------
  pirXAnvil(X, t, g) {
    aTone(X, t, { f: 110, f1: 38, ft: 0.35, d: 0.65, peak: 0.92 * g, a: 0.004 }, X.sfx);
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 520, q: 0.8, a: 0.01, peak: 0.58 * g, d: 0.45 }, X.sfx);
    pirAnvilRing(X, t + 0.04, 0.85 * g, 310, 0.65);
  },

  pirXStrike(X, t, g, o) {
    const p = pirPitch(o);
    aTone(X, t, { f: 150 * p, f1: 46, ft: 0.18, d: 0.34, peak: 0.9 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 2200 * p, q: 1.1, a: 0.001, peak: 0.38 * g, d: 0.18 }, X.sfx);
    pirAnvilRing(X, t, g, 540 * p, 0.45);
  },

  pirXQuench(X, t, g) {
    pirSteamHiss(X, t, 1.1 * g, 0.85);
    aTone(X, t + 0.05, { f: 1046, d: 0.8, peak: 0.18 * g, a: 0.01, type: 'sine' }, X.sfx);
    aTone(X, t + 0.09, { f: 1568, d: 0.75, peak: 0.14 * g, a: 0.01, type: 'sine' }, X.sfx);
    aTone(X, t + 0.13, { f: 2093, d: 0.7, peak: 0.11 * g, a: 0.01, type: 'sine' }, X.sfx);
  },

  pirXFinal(X, t, g) {
    aTone(X, t, { f: 140, f1: 28, ft: 0.42, d: 0.75, peak: 0.98 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.55, { brown: true, type: 'lowpass', f: 950, f1: 200, ft: 0.45, q: 0.8, a: 0.002, peak: 0.65 * g, d: 0.5 }, X.sfx);
    pirAnvilRing(X, t, g, 420, 0.7);
    pirSteamHiss(X, t + 0.06, 0.75 * g, 0.55);
    aTone(X, t + 0.08, { f: 2093, d: 0.55, peak: 0.14 * g, a: 0.004, type: 'sine' }, X.sfx);
  },
});
