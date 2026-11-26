// The Ember Crucible — Hanabi, a Artífice da Pólvora: síntese sonora procedural (prefixo `pav`).
// Chiado de pavio queimando, estalinhos agudos (crackle), tiro oco de tubo-morteiro, assobio ascendente de rojão,
// abertura aberta de crisântemo no céu, falha abafada de pólvora e bateria do Grande Festival de Verão.
'use strict';

const pavP = o => (o && o.pitch ? o.pitch : 1);

function pavSnapPop(X, t, g, f0 = 1600) {
  aNoise(X, t, 0.045, { type: 'bandpass', f: f0, q: 1.8, a: 0.0004, peak: 0.42 * g, d: 0.04 }, X.sfx);
  aTone(X, t, { f: f0 * 0.25, f1: 90, ft: 0.03, d: 0.05, peak: 0.35 * g, a: 0.0005 }, X.sfx);
}

function pavCrackleBurst(X, t, g, n = 5, span = 0.16) {
  for (let i = 0; i < n; i++) {
    const dt = (i / Math.max(1, n - 1)) * span + (i % 2) * 0.011;
    aNoise(X, t + dt, 0.03, { type: 'highpass', f: 2800 + (i % 3) * 700, q: 1.2, a: 0.0003, peak: 0.28 * g, d: 0.025 }, X.sfx);
  }
}

Object.assign(SFX, {
  // Chiado vivo de pavio queimando
  pavHiss(X, t, g, o) {
    const p = pavP(o);
    aNoise(X, t, 0.24, { type: 'bandpass', f: 4200 * p, f1: 6200 * p, ft: 0.2, q: 1.4, a: 0.006, peak: 0.22 * g, d: 0.2 }, X.sfx);
    aNoise(X, t + 0.02, 0.18, { type: 'highpass', f: 5800, q: 0.8, a: 0.01, peak: 0.12 * g, d: 0.15 }, X.sfx);
  },
  // Riscar pederneira e acender a mecha
  pavLight(X, t, g) {
    aTone(X, t, { f: 3200, f1: 1800, ft: 0.03, d: 0.05, peak: 0.24 * g, a: 0.0005, type: 'triangle' }, X.sfx);
    SFX.pavHiss(X, t + 0.02, 0.95 * g, { pitch: 1.1 });
    pavCrackleBurst(X, t + 0.03, 0.55 * g, 3, 0.08);
  },
  // Estalinho seco e festivo
  pavPop(X, t, g, o) {
    const p = pavP(o);
    pavSnapPop(X, t, g, 1750 * p);
    aNoise(X, t + 0.02, 0.06, { type: 'highpass', f: 3600, q: 0.9, a: 0.001, peak: 0.16 * g, d: 0.05 }, X.sfx);
  },
  // Pancada oca de morteiro de laca
  pavStrike(X, t, g) {
    aTone(X, t, { f: 290, f1: 130, ft: 0.04, d: 0.08, peak: 0.45 * g, a: 0.0008 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1900, q: 1.4, a: 0.0006, peak: 0.28 * g, d: 0.04 }, X.sfx);
  },
  // Chute rápido com estalinho de sola
  pavKick(X, t, g) {
    aTone(X, t, { f: 210, f1: 85, ft: 0.05, d: 0.09, peak: 0.48 * g, a: 0.001 }, X.sfx);
    pavSnapPop(X, t + 0.01, 0.55 * g, 2100);
  },
  // Estrondo pesado de culatra e pólvora
  pavHeavy(X, t, g) {
    aTone(X, t, { f: 145, f1: 46, ft: 0.14, d: 0.24, peak: 0.82 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.26, { brown: true, type: 'lowpass', f: 950, f1: 240, ft: 0.22, q: 0.8, a: 0.002, peak: 0.55 * g, d: 0.24 }, X.sfx);
    pavCrackleBurst(X, t + 0.06, 0.55 * g, 4, 0.12);
  },
  // Disparo oco do tubo-morteiro ("thump-boom!")
  pavMortar(X, t, g, o) {
    const p = pavP(o);
    aTone(X, t, { f: 185 * p, f1: 58 * p, ft: 0.11, d: 0.22, peak: 0.78 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 680 * p, f1: 260, ft: 0.18, q: 1.1, a: 0.002, peak: 0.52 * g, d: 0.2 }, X.sfx);
    aNoise(X, t + 0.03, 0.14, { type: 'highpass', f: 3200, q: 0.7, a: 0.005, peak: 0.18 * g, d: 0.12 }, X.sfx);
  },
  // Assobio agudo de rojão subindo/rasante
  pavWhistle(X, t, g, o) {
    const p = pavP(o);
    aTone(X, t, { f: 980 * p, f1: 2650 * p, ft: 0.28, d: 0.32, peak: 0.18 * g, a: 0.01, type: 'sine' }, X.sfx);
    aTone(X, t + 0.01, { f: 1010 * p, f1: 2720 * p, ft: 0.28, d: 0.3, peak: 0.1 * g, a: 0.015, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.28, { type: 'bandpass', f: 2400, f1: 4200, ft: 0.25, q: 1.8, a: 0.01, peak: 0.22 * g, d: 0.25 }, X.sfx);
  },
  // Abertura aberta de Crisântemo Real no ar
  pavBloom(X, t, g) {
    aTone(X, t, { f: 130, f1: 38, ft: 0.22, d: 0.38, peak: 0.88 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.42, { brown: true, type: 'lowpass', f: 1200, f1: 220, ft: 0.35, q: 0.7, a: 0.002, peak: 0.62 * g, d: 0.38 }, X.sfx);
    pavCrackleBurst(X, t + 0.08, 0.85 * g, 6, 0.22);
  },
  // Crepitar agudo de sais de Potássio / estalinhos em série
  pavCrackle(X, t, g) {
    pavSnapPop(X, t, 0.7 * g, 2200);
    pavCrackleBurst(X, t + 0.02, 0.9 * g, 6, 0.18);
  },
  // Cortar o pavio / girar o tambor de sal
  pavSnip(X, t, g) {
    aTone(X, t, { f: 2400, f1: 920, ft: 0.04, d: 0.07, peak: 0.3 * g, a: 0.0005, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.08, { type: 'highpass', f: 3400, q: 1.2, a: 0.001, peak: 0.26 * g, d: 0.07 }, X.sfx);
  },
  pavSalt(X, t, g) {
    aTone(X, t, { f: 880, f1: 1320, ft: 0.04, d: 0.08, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.04, { f: 1320, d: 0.07, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  // Falha de Pólvora abafada no cinto ("pff-thud")
  pavMisfire(X, t, g) {
    aTone(X, t, { f: 150, f1: 52, ft: 0.12, d: 0.2, peak: 0.55 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.28, { brown: true, type: 'lowpass', f: 480, f1: 180, ft: 0.22, q: 0.9, a: 0.004, peak: 0.45 * g, d: 0.24 }, X.sfx);
  },
  // ---- Supremo: Grande Festival de Verão ----
  pavXLaunch(X, t, g) {
    SFX.pavMortar(X, t, g, { pitch: 0.85 });
    aTone(X, t + 0.05, { f: 680, f1: 2900, ft: 0.65, d: 0.72, peak: 0.24 * g, a: 0.02, type: 'sine' }, X.sfx);
    aNoise(X, t + 0.04, 0.68, { type: 'bandpass', f: 1600, f1: 4400, ft: 0.6, q: 1.5, a: 0.02, peak: 0.3 * g, d: 0.6 }, X.sfx);
  },
  pavXSky(X, t, g, o) {
    const p = pavP(o);
    aTone(X, t, { f: 115 * p, f1: 32, ft: 0.28, d: 0.5, peak: 0.92 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.55, { brown: true, type: 'lowpass', f: 1400, f1: 240, ft: 0.45, q: 0.7, a: 0.002, peak: 0.7 * g, d: 0.5 }, X.sfx);
    pavCrackleBurst(X, t + 0.1, 0.9 * g, 7, 0.28);
  },
  pavXGrand(X, t, g) {
    aTone(X, t, { f: 98, f1: 24, ft: 0.45, d: 0.78, peak: 0.98 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.85, { brown: true, type: 'lowpass', f: 1800, f1: 200, ft: 0.7, q: 0.65, a: 0.002, peak: 0.82 * g, d: 0.8 }, X.sfx);
    pavCrackleBurst(X, t + 0.12, g, 10, 0.48);
    aTone(X, t + 0.08, { f: 1174, d: 0.55, peak: 0.08 * g, a: 0.01, type: 'sine' }, X.sfx);
  },
});
