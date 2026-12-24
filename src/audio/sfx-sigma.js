// Sigma: síntese de sons (sub-grave gravitacional pulsante, estalo vítreo-prismático de refração, tic-tac relativístico
// que desacelera na Dilatação Temporal, sucção + explosão cristalina do Buraco Branco, ressonância binária no Colapso
// Binário e coro harmônico abissal no Big Crunch).
'use strict';

const sgmP = o => (o && o.pitch ? o.pitch : 1);

// estalo cristalino de lente gravitacional (parciais agudas vítreas)
function sgmGlass(X, t, g, f = 2400) {
  aNoise(X, t, 0.03, { type: 'highpass', f: 2800, q: 1.6, a: 0.0005, peak: 0.38 * g, d: 0.025 }, X.sfx);
  for (const [m, a, d] of [[1, 0.09, 0.14], [1.62, 0.055, 0.11], [2.78, 0.03, 0.08]]) {
    aTone(X, t, { f: f * m, d, peak: a * g, a: 0.001, type: 'sine' }, X.sfx);
  }
}
// pulso sub-grave de singularidade
function sgmSub(X, t, g, f0 = 115, f1 = 42, dur = 0.22) {
  aTone(X, t, { f: f0, f1, ft: dur * 0.85, d: dur, peak: 0.72 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f0 * 1.5, f1: f1 * 1.5, ft: dur * 0.7, d: dur * 0.8, peak: 0.18 * g, a: 0.003, type: 'triangle' }, X.sfx);
}

Object.assign(SFX, {
  sgmPulse(X, t, g, o) { sgmGlass(X, t, 0.75 * g, 2300 * sgmP(o)); sgmSub(X, t, 0.45 * g, 145, 72, 0.12); },
  sgmPinch(X, t, g, o) {
    const p = sgmP(o);
    aTone(X, t, { f: 520 * p, f1: 120 * p, ft: 0.12, d: 0.16, peak: 0.42 * g, a: 0.001, type: 'triangle' }, X.sfx);
    sgmGlass(X, t + 0.01, 0.65 * g, 2700 * p);
  },
  sgmCrush(X, t, g) {
    sgmSub(X, t, 0.95 * g, 130, 32, 0.34);
    sgmGlass(X, t, 0.85 * g, 1900);
    aNoise(X, t + 0.01, 0.26, { brown: true, type: 'lowpass', f: 1100, f1: 220, ft: 0.24, q: 1.2, a: 0.005, peak: 0.38 * g, d: 0.24 }, X.sfx);
  },
  sgmWarp(X, t, g) {
    aTone(X, t, { f: 280, f1: 1120, ft: 0.16, d: 0.2, peak: 0.22 * g, a: 0.003, type: 'sine' }, X.sfx);
    sgmGlass(X, t + 0.02, 0.85 * g, 2600);
    sgmSub(X, t, 0.65 * g, 120, 48, 0.22);
  },
  sgmLift(X, t, g) {
    aTone(X, t, { f: 180, f1: 760, ft: 0.2, d: 0.24, peak: 0.28 * g, a: 0.003, type: 'triangle' }, X.sfx);
    sgmGlass(X, t, 0.7 * g, 2400);
  },
  sgmKick(X, t, g) { sgmSub(X, t, 0.6 * g, 150, 68, 0.12); sgmGlass(X, t, 0.45 * g, 2000); },
  sgmSweep(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 650, f1: 1700, ft: 0.2, q: 1.5, a: 0.015, peak: 0.22 * g, d: 0.18 }, X.sfx);
    sgmSub(X, t, 0.4 * g, 120, 60, 0.14);
  },
  // criação e estabilização de Micro-Singularidade
  sgmOrbCast(X, t, g) {
    aTone(X, t, { f: 680, f1: 140, ft: 0.18, d: 0.26, peak: 0.32 * g, a: 0.004, type: 'sine' }, X.sfx);
    sgmGlass(X, t + 0.02, 0.7 * g, 2800);
    sgmSub(X, t, 0.55 * g, 95, 44, 0.24);
  },
  sgmOrbHit(X, t, g) { sgmSub(X, t, 0.8 * g, 110, 38, 0.24); sgmGlass(X, t, 0.8 * g, 2100); },
  sgmOrbStable(X, t, g) {
    for (const [f, a] of [[330, 0.08], [495, 0.05], [990, 0.03]]) aTone(X, t, { f, d: 0.35, peak: a * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // Colapso Binário (batimento harmônico que converge e explode!)
  sgmMerge(X, t, g) {
    aTone(X, t, { f: 160, f1: 420, ft: 0.1, d: 0.14, peak: 0.28 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 168, f1: 420, ft: 0.1, d: 0.14, peak: 0.28 * g, a: 0.002, type: 'sine' }, X.sfx);
    sgmSub(X, t + 0.04, 1.0 * g, 110, 26, 0.45);
    sgmGlass(X, t + 0.04, 1.0 * g, 2600);
    sgmGlass(X, t + 0.07, 0.7 * g, 3500);
  },
  // Lança de Fótons e Lente Relativística
  sgmLanceCast(X, t, g) {
    aTone(X, t, { f: 1600, f1: 680, ft: 0.14, d: 0.18, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
    sgmGlass(X, t, 0.7 * g, 3100);
  },
  sgmLanceHit(X, t, g) { sgmGlass(X, t, 0.85 * g, 2900); sgmSub(X, t, 0.48 * g, 155, 75, 0.12); },
  sgmLensHold(X, t, g) {
    aTone(X, t, { f: 1200, f1: 880, ft: 0.14, d: 0.2, peak: 0.14 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + 0.06, { f: 990, d: 0.14, peak: 0.09 * g, a: 0.002, type: 'sine' }, X.sfx);
  },
  sgmLensBoost(X, t, g) {
    aTone(X, t, { f: 620, f1: 2400, ft: 0.16, d: 0.22, peak: 0.22 * g, a: 0.002, type: 'sine' }, X.sfx);
    sgmGlass(X, t + 0.03, 0.9 * g, 3400);
    sgmSub(X, t + 0.02, 0.65 * g, 140, 52, 0.18);
  },
  // Dilatação Temporal (tic-tac desacelerando + domo harmônico)
  sgmDome(X, t, g) {
    sgmSub(X, t, 0.8 * g, 140, 48, 0.42);
    for (let i = 0; i < 4; i++) {
      const dt = i * i * 0.045;
      aTone(X, t + dt, { f: 2200 - i * 260, d: 0.07, peak: (0.14 - i * 0.02) * g, a: 0.0008, type: 'sine' }, X.sfx);
    }
    aTone(X, t, { f: 262, f1: 196, ft: 0.5, d: 0.65, peak: 0.12 * g, a: 0.04, type: 'sine' }, X.sfx);
  },
  sgmDilate(X, t, g) {
    aTone(X, t, { f: 1500, f1: 600, ft: 0.15, d: 0.18, peak: 0.14 * g, a: 0.002, type: 'sine' }, X.sfx);
  },
  // Inversão Causal (estalo invertido subindo em brilho)
  sgmInvert(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 800, f1: 3800, ft: 0.11, q: 3, a: 0.06, peak: 0.26 * g, d: 0.04 }, X.sfx);
    aTone(X, t + 0.06, { f: 440, f1: 1760, ft: 0.14, d: 0.2, peak: 0.2 * g, a: 0.001, type: 'sine' }, X.sfx);
    sgmGlass(X, t + 0.07, 0.95 * g, 3200);
  },
  // Buraco Branco (sucção breve + explosão luminosa de saída)
  sgmWbPrep(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 2400, f1: 500, ft: 0.12, q: 2.5, a: 0.05, peak: 0.22 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 640, f1: 120, ft: 0.12, d: 0.14, peak: 0.24 * g, a: 0.003, type: 'sine' }, X.sfx);
  },
  sgmWhiteHole(X, t, g) {
    sgmSub(X, t, 0.9 * g, 160, 36, 0.32);
    aTone(X, t, { f: 380, f1: 1920, ft: 0.14, d: 0.24, peak: 0.22 * g, a: 0.001, type: 'sine' }, X.sfx);
    sgmGlass(X, t, 1.0 * g, 3000);
    aNoise(X, t, 0.2, { type: 'highpass', f: 1600, q: 0.8, a: 0.001, peak: 0.32 * g, d: 0.18 }, X.sfx);
  },
  // Supremo: Horizonte do Big Crunch
  sgmXCall(X, t, g) {
    sgmSub(X, t, 0.95 * g, 120, 32, 0.55);
    for (const [f, a] of [[220, 0.12], [330, 0.09], [660, 0.06], [1320, 0.04]]) {
      aTone(X, t, { f, d: 0.9, peak: a * g, a: 0.02, type: 'sine' }, X.sfx);
    }
  },
  sgmXSky(X, t, g) {
    aNoise(X, t, 1.4, { brown: true, type: 'lowpass', f: 650, f1: 180, ft: 1.2, q: 0.8, a: 0.15, peak: 0.4 * g, d: 1.1 }, X.sfx);
    for (const [f, a] of [[110, 0.16], [165, 0.1], [247.5, 0.07], [440, 0.05]]) {
      aTone(X, t, { f, d: 1.6, peak: a * g, a: 0.08, type: 'sine' }, X.sfx);
    }
  },
  sgmXFreeze(X, t, g) {
    aTone(X, t, { f: 1800, f1: 420, ft: 0.35, d: 0.5, peak: 0.18 * g, a: 0.005, type: 'sine' }, X.sfx);
    for (let i = 0; i < 3; i++) aTone(X, t + i * 0.14, { f: 2400 - i * 400, d: 0.08, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  sgmXFinal(X, t, g) {
    sgmSub(X, t, 1.0 * g, 130, 22, 0.75);
    SFX.sgmWhiteHole(X, t, g);
    for (const [f, a] of [[523.25, 0.11], [784, 0.08], [1046.5, 0.06], [1568, 0.04]]) {
      aTone(X, t + 0.04, { f, d: 1.4, peak: a * g, a: 0.01, type: 'sine' }, X.sfx);
    }
  },
});
