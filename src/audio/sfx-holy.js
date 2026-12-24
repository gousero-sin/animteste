// Holy: sons. Três famílias: VIDRO (o coro grave: parciais longas de taça, com um batimento lento), METAL GRANDE (aro de ouro
// girando, toque de sino abafado, ranger de engrenagem) e PÁLPEBRA (o estalo seco e curto quando a roda acorda). O vão é um
// sopro que desce e corta. Nada de nota aguda e limpa: o anjo é grave.
'use strict';

const bhSP = o => (o && o.pitch ? o.pitch : 1);
// taça de vidro: duas parciais quase iguais, que batem
function bhSGlass(X, t, g, f, d = 1.1, a = 0.06) { for (const [m, k, q] of [[1, 0.15, 1], [1.006, 0.13, 1], [2.32, 0.05, 0.7], [4.25, 0.018, 0.4]]) aTone(X, t, { f: f * m, d: d * q, peak: k * g, a, type: 'sine' }, X.sfx); }
// metal grande: parciais de sino, a fundamental abafada
function bhSBell(X, t, g, f, d = 0.7) { for (const [m, k, q] of [[0.5, 0.3, 1], [1, 0.2, 0.9], [1.19, 0.12, 0.7], [1.56, 0.08, 0.5], [2.66, 0.05, 0.25]]) aTone(X, t, { f: f * m, d: d * q, peak: k * g, a: 0.0015, type: 'triangle' }, X.sfx); aNoise(X, t, 0.03, { type: 'bandpass', f: f * 7, q: 1.2, a: 0.0006, peak: 0.24 * g, d: 0.026 }, X.sfx); }
function bhSThud(X, t, g, f = 120, d = 0.2) { aTone(X, t, { f, f1: f * 0.42, ft: d * 0.7, d, peak: 0.75 * g, a: 0.001 }, X.sfx); }
function bhSSnap(X, t, g, f = 1800) { aNoise(X, t, 0.02, { type: 'bandpass', f, q: 2.2, a: 0.0004, peak: 0.85 * g, d: 0.017 }, X.sfx); aTone(X, t, { f: f * 0.22, f1: f * 0.1, ft: 0.03, d: 0.045, peak: 0.36 * g, a: 0.0006, type: 'triangle' }, X.sfx); }
function bhSShard(X, t, g) { for (let i = 0; i < 4; i++) aTone(X, t + i * 0.017, { f: 2100 + ((i * 733) % 1500), d: 0.05, peak: 0.05 * g, a: 0.0006, type: 'sine' }, X.sfx); aNoise(X, t, 0.06, { type: 'highpass', f: 3000, q: 0.8, a: 0.0006, peak: 0.26 * g, d: 0.05 }, X.sfx); }

Object.assign(SFX, {
  // ---- corpo ----
  bhStep(X, t, g, o) { bhSThud(X, t, 0.4 * g, 150, 0.07); aNoise(X, t, 0.03, { type: 'bandpass', f: 1300 * bhSP(o), q: 1.4, a: 0.0006, peak: 0.3 * g, d: 0.026 }, X.sfx); aTone(X, t, { f: 1240 * bhSP(o), d: 0.04, peak: 0.05 * g, a: 0.0006, type: 'sine' }, X.sfx); },
  bhSwish(X, t, g, o) { aNoise(X, t, 0.14, { type: 'bandpass', f: 900 * bhSP(o), f1: 2600 * bhSP(o), ft: 0.1, q: 1.3, a: 0.03, peak: 0.36 * g, d: 0.1 }, X.sfx); },
  // a asa: três tapas de ar grosso, das penas compridas às curtas
  bhFlap(X, t, g, o) { const p = bhSP(o); for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.028, 0.13, { type: 'lowpass', f: (900 - i * 170) * p, f1: 260 * p, ft: 0.11, q: 0.9, a: 0.014, peak: (0.5 - i * 0.12) * g, d: 0.1 }, X.sfx); },
  bhQuill(X, t, g, o) { bhSSnap(X, t, 0.8 * g, 2300 * bhSP(o)); bhSShard(X, t + 0.006, 0.8 * g); bhSThud(X, t, 0.4 * g, 190, 0.09); },
  bhWing(X, t, g) { bhSThud(X, t, 0.95 * g, 125, 0.18); aNoise(X, t, 0.14, { type: 'lowpass', f: 1700, f1: 380, ft: 0.12, q: 0.8, a: 0.001, peak: 0.55 * g, d: 0.12 }, X.sfx); bhSShard(X, t + 0.02, 0.6 * g); },
  bhHeel(X, t, g) { bhSThud(X, t, 0.9 * g, 165, 0.15); bhSSnap(X, t, 1.1 * g, 1100); bhSShard(X, t + 0.01, g); },
  // ---- rodas ----
  // o estalo seco da pálpebra que abre
  bhLid(X, t, g, o) { const p = bhSP(o); bhSSnap(X, t, 1.1 * g, 1700 * p); bhSSnap(X, t + 0.034, 0.6 * g, 2500 * p); aTone(X, t, { f: 300 * p, f1: 540 * p, ft: 0.06, d: 0.08, peak: 0.13 * g, a: 0.002, type: 'triangle' }, X.sfx); },
  bhDoze(X, t, g, o) { const p = bhSP(o); aTone(X, t, { f: 320 * p, f1: 120 * p, ft: 0.26, d: 0.3, peak: 0.2 * g, a: 0.012, type: 'triangle' }, X.sfx); bhSSnap(X, t + 0.2, 0.6 * g, 1100 * p); },
  // aro de ouro girando: três voltas que passam
  bhSpin(X, t, g, o) { const p = bhSP(o); for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.07, 0.09, { type: 'bandpass', f: (520 + i * 60) * p, f1: 980 * p, ft: 0.05, q: 3.4, a: 0.03, peak: (0.5 - i * 0.06) * g, d: 0.05 }, X.sfx); aTone(X, t, { f: 92 * p, f1: 138 * p, ft: 0.3, d: 0.36, peak: 0.26 * g, a: 0.05, type: 'triangle' }, X.sfx); },
  bhGrind(X, t, g, o) { const p = bhSP(o); for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.024, 0.02, { type: 'bandpass', f: (760 + (i % 2) * 260) * p, q: 5, a: 0.002, peak: 0.42 * g, d: 0.017 }, X.sfx); aTone(X, t, { f: 176 * p, f1: 150 * p, ft: 0.14, d: 0.16, peak: 0.14 * g, a: 0.01, type: 'sawtooth' }, X.sfx); },
  bhCut(X, t, g) { bhSSnap(X, t, 0.9 * g, 2000); bhSBell(X, t, 0.5 * g, 330, 0.24); },
  bhRim(X, t, g, o) { bhSBell(X, t, 0.95 * g, 262 * bhSP(o), 0.42); bhSThud(X, t, 0.7 * g, 140, 0.16); aNoise(X, t, 0.07, { type: 'bandpass', f: 2400, f1: 1300, ft: 0.06, q: 1, a: 0.0008, peak: 0.42 * g, d: 0.06 }, X.sfx); },
  bhSweep(X, t, g) { bhSBell(X, t, 0.8 * g, 220, 0.36); aNoise(X, t, 0.16, { type: 'bandpass', f: 1200, f1: 600, ft: 0.13, q: 1, a: 0.002, peak: 0.42 * g, d: 0.13 }, X.sfx); },
  bhSaw(X, t, g) { bhSBell(X, t, 0.4 * g, 392, 0.14); for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.018, 0.016, { type: 'bandpass', f: 2600, q: 3, a: 0.001, peak: 0.42 * g, d: 0.014 }, X.sfx); },
  bhToll(X, t, g, o) { bhSBell(X, t, 1.3 * g, 147 * bhSP(o), 1.1); bhSThud(X, t, g, 90, 0.3); },
  // ---- o coro ----
  bhVoice(X, t, g, o) { bhSGlass(X, t, 1.1 * g, 440 * bhSP(o), 1.1); },
  bhGlass(X, t, g, o) { bhSGlass(X, t, 0.8 * g, 330 * bhSP(o), 0.4, 0.05); },
  bhChord(X, t, g, o) { [110, 164.81, 220, 261.63].forEach((f, i) => bhSGlass(X, t + i * 0.02, 0.95 * g, f * bhSP(o), 1.5, 0.05)); },
  bhGather(X, t, g) { [110, 146.83, 164.81].forEach((f, i) => { aTone(X, t + i * 0.09, { f: f * 0.8, f1: f, ft: 0.3, d: 0.5 - i * 0.08, peak: 0.24 * g, a: 0.12, type: 'triangle' }, X.sfx); }); aNoise(X, t, 0.42, { type: 'bandpass', f: 400, f1: 1900, ft: 0.4, q: 1.6, a: 0.3, peak: 0.36 * g, d: 0.1 }, X.sfx); },
  bhChoirGo(X, t, g) { [110, 164.81, 220, 329.63].forEach(f => bhSGlass(X, t, 1.25 * g, f, 1.4, 0.008)); bhSBell(X, t, g, 220, 0.9); bhSThud(X, t, 1.1 * g, 95, 0.36); },
  bhChoirHit(X, t, g) { bhSThud(X, t, 1.2 * g, 100, 0.34); bhSBell(X, t, 1.1 * g, 294, 0.7); bhSShard(X, t, 1.4 * g); aNoise(X, t, 0.24, { type: 'lowpass', f: 2600, f1: 320, ft: 0.2, q: 0.8, a: 0.001, peak: 0.6 * g, d: 0.2 }, X.sfx); },
  // ---- asas fechadas, o vão ----
  bhShell(X, t, g) { for (let i = 0; i < 6; i++) bhSSnap(X, t + i * 0.011, (0.8 - i * 0.09) * g, 900 + i * 260); bhSThud(X, t, 0.8 * g, 130, 0.2); },
  bhInhale(X, t, g, o) { const p = bhSP(o); aNoise(X, t, 0.32, { type: 'bandpass', f: 1500 * p, f1: 240 * p, ft: 0.3, q: 1.5, a: 0.16, peak: 0.55 * g, d: 0.12 }, X.sfx); aTone(X, t, { f: 180 * p, f1: 48 * p, ft: 0.3, d: 0.34, peak: 0.36 * g, a: 0.06, type: 'sine' }, X.sfx); },
  bhPulseS(X, t, g) { aTone(X, t, { f: 58, f1: 150, ft: 0.08, d: 0.28, peak: 0.8 * g, a: 0.004, type: 'sine' }, X.sfx); aNoise(X, t, 0.2, { type: 'lowpass', f: 500, f1: 1800, ft: 0.12, q: 1, a: 0.01, peak: 0.42 * g, d: 0.16 }, X.sfx); },
  bhVoid(X, t, g) { bhSThud(X, t, g, 84, 0.28); aNoise(X, t, 0.18, { type: 'bandpass', f: 1300, f1: 200, ft: 0.16, q: 1.4, a: 0.002, peak: 0.5 * g, d: 0.15 }, X.sfx); },
  bhGulp(X, t, g) { aTone(X, t, { f: 420, f1: 60, ft: 0.16, d: 0.2, peak: 0.6 * g, a: 0.003, type: 'sine' }, X.sfx); bhSSnap(X, t + 0.15, 0.7 * g, 900); },
  // ---- supremo ----
  bhSkyRip(X, t, g) { aNoise(X, t, 0.7, { type: 'bandpass', f: 300, f1: 2600, ft: 0.55, q: 0.9, a: 0.3, peak: 0.6 * g, d: 0.35 }, X.sfx); [73.42, 110, 146.83, 220].forEach((f, i) => bhSGlass(X, t + 0.3 + i * 0.03, 1.3 * g, f, 2, 0.12)); for (let i = 0; i < 9; i++) bhSSnap(X, t + 0.05 + i * 0.05, (0.4 + i * 0.05) * g, 700 + (i * 397) % 1500); },
  bhSkyShut(X, t, g) { bhSThud(X, t, 1.4 * g, 70, 0.6); bhSSnap(X, t, 1.4 * g, 700); bhSBell(X, t, 0.6 * g, 98, 1.2); },
  bhXFinal(X, t, g) { bhSThud(X, t, 1.4 * g, 92, 0.55); [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => bhSGlass(X, t + i * 0.01, 1.3 * g, f, 1.8, 0.006)); bhSBell(X, t, 1.3 * g, 147, 1.4); bhSShard(X, t, 1.8 * g); aNoise(X, t, 0.44, { type: 'lowpass', f: 3600, f1: 260, ft: 0.4, q: 0.8, a: 0.001, peak: 0.8 * g, d: 0.4 }, X.sfx); },
});
