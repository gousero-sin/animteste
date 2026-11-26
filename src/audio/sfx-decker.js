// Leva das Mergies — Detetive Decker: síntese sonora WebAudio tática LAPD.
// Disparo seco de 9mm, clique de recarga do ferrolho, estalo de bastão retrátil, catraca metálica das algemas,
// clique da lanterna tática, brilho metálico do distintivo dourado e varredura de sirene policial.
'use strict';

const dckPitch = o => (o && o.pitch ? o.pitch : 1);

function dckShellClink(X, t, g) {
  aTone(X, t, { f: 4200, d: 0.055, peak: 0.08 * g, a: 0.0005, type: 'sine' }, X.sfx);
  aTone(X, t + 0.014, { f: 5650, d: 0.04, peak: 0.06 * g, a: 0.0005, type: 'triangle' }, X.sfx);
}

Object.assign(SFX, {
  dckGunshot(X, t, g, o) {
    const p = dckPitch(o);
    // Estouro seco da câmara + transiente agudo + estojo caindo
    aNoise(X, t, 0.14, { type: 'bandpass', f: 1850 * p, f1: 540, ft: 0.11, q: 0.9, a: 0.0004, peak: 0.78 * g, d: 0.12 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'highpass', f: 3400, q: 0.8, a: 0.0003, peak: 0.45 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 240 * p, f1: 52, ft: 0.08, d: 0.13, peak: 0.72 * g, a: 0.0005 }, X.sfx);
    dckShellClink(X, t + 0.19, g * 0.85);
  },

  dckBulletImpact(X, t, g, o) {
    const p = dckPitch(o);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 2400 * p, q: 1.2, a: 0.0005, peak: 0.52 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 210 * p, f1: 70, ft: 0.07, d: 0.1, peak: 0.58 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.008, { f: 1480 * p, d: 0.09, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },

  dckReload(X, t, g, o) {
    const p = dckPitch(o);
    // Carregador encaixando + ferrolho deslizando e travando
    aNoise(X, t, 0.035, { type: 'bandpass', f: 2600 * p, q: 2.2, a: 0.0005, peak: 0.34 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 980 * p, d: 0.045, peak: 0.22 * g, a: 0.0008, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.075, 0.055, { type: 'bandpass', f: 3400 * p, f1: 2100 * p, ft: 0.05, q: 1.8, a: 0.001, peak: 0.38 * g, d: 0.05 }, X.sfx);
    aTone(X, t + 0.12, { f: 1560 * p, d: 0.065, peak: 0.24 * g, a: 0.0008, type: 'square' }, X.sfx);
  },

  dckBaton(X, t, g, o) {
    const p = dckPitch(o);
    aNoise(X, t, 0.065, { type: 'bandpass', f: 2100 * p, q: 1.1, a: 0.0005, peak: 0.44 * g, d: 0.055 }, X.sfx);
    aTone(X, t, { f: 290 * p, f1: 105, ft: 0.065, d: 0.1, peak: 0.52 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 1180 * p, d: 0.08, peak: 0.14 * g, a: 0.0006, type: 'sine' }, X.sfx);
  },

  dckBatonHeavy(X, t, g, o) {
    const p = dckPitch(o);
    aTone(X, t, { f: 175 * p, f1: 48, ft: 0.14, d: 0.24, peak: 0.82 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.16, { brown: true, type: 'lowpass', f: 1100, f1: 260, ft: 0.15, q: 0.9, a: 0.001, peak: 0.52 * g, d: 0.14 }, X.sfx);
    aTone(X, t + 0.005, { f: 860 * p, d: 0.14, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },

  dckPunch(X, t, g, o) {
    const p = dckPitch(o);
    aTone(X, t, { f: 180 * p, f1: 72, ft: 0.06, d: 0.09, peak: 0.54 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.055, { brown: true, type: 'lowpass', f: 920, q: 0.8, a: 0.001, peak: 0.36 * g, d: 0.05 }, X.sfx);
  },

  dckKick(X, t, g, o) {
    const p = dckPitch(o);
    aTone(X, t, { f: 155 * p, f1: 56, ft: 0.085, d: 0.13, peak: 0.62 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.075, { brown: true, type: 'lowpass', f: 760, q: 0.8, a: 0.001, peak: 0.4 * g, d: 0.065 }, X.sfx);
  },

  dckCuffSnap(X, t, g, o) {
    const p = dckPitch(o);
    // Catraca rápida de 4 dentes de algema de aço fechando
    for (let i = 0; i < 4; i++) {
      const dt = i * 0.022;
      aNoise(X, t + dt, 0.024, { type: 'highpass', f: (3200 + i * 420) * p, q: 2.2, a: 0.0004, peak: 0.34 * g, d: 0.02 }, X.sfx);
      aTone(X, t + dt, { f: (1850 + i * 260) * p, d: 0.045, peak: 0.18 * g, a: 0.0006, type: 'triangle' }, X.sfx);
    }
  },

  dckFlashbang(X, t, g, o) {
    const p = dckPitch(o);
    aNoise(X, t, 0.035, { type: 'bandpass', f: 2950 * p, q: 2.2, a: 0.0005, peak: 0.38 * g, d: 0.032 }, X.sfx);
    aTone(X, t + 0.022, { f: 2360 * p, f1: 2230 * p, ft: 0.08, d: 0.11, peak: 0.11 * g, a: 0.003 }, X.sfx);
  },

  dckBadgeChime(X, t, g, o) {
    const p = dckPitch(o);
    aTone(X, t, { f: 1175 * p, d: 0.36, peak: 0.17 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + 0.025, { f: 1760 * p, d: 0.32, peak: 0.13 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + 0.05, { f: 2349 * p, d: 0.26, peak: 0.09 * g, a: 0.002, type: 'triangle' }, X.sfx);
  },

  dckSiren(X, t, g, o) {
    const p = dckPitch(o);
    // Varredura clássica de sirene policial LAPD (sobe e desce)
    aTone(X, t, { f: 620 * p, f1: 1240 * p, ft: 0.24, d: 0.26, peak: 0.24 * g, a: 0.015, type: 'sawtooth' }, X.sfx);
    aTone(X, t + 0.22, { f: 1240 * p, f1: 680 * p, ft: 0.28, d: 0.32, peak: 0.22 * g, a: 0.01, type: 'sawtooth' }, X.sfx);
  },

  dckTakedown(X, t, g) {
    aNoise(X, t, 0.15, { brown: true, type: 'lowpass', f: 920, f1: 290, ft: 0.11, q: 0.85, a: 0.001, peak: 0.7 * g, d: 0.14 }, X.sfx);
    aTone(X, t, { f: 136, f1: 48, ft: 0.13, d: 0.22, peak: 0.82 * g, a: 0.0005 }, X.sfx);
    aNoise(X, t + 0.047, 0.067, { type: 'bandpass', f: 3200, q: 2, a: 0.001, peak: 0.26 * g, d: 0.06 }, X.sfx);
  },
});
