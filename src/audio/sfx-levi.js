// Tiamara: sons. ÁGUA PESADA (onda grossa, coroa de respingo, gêiser, maré que sobe), CARNE (bofetada molhada, pisão, garra)
// e as CINCO VOZES, cada uma com o seu timbre: Sal é vidro cantado, Abismo é um gemido de baleia, Veneno é chiado com
// chocalho, Trovão é estalo elétrico e Coral é ronco de dragão. A mandíbula que bate é osso.
'use strict';

const lvtSP = o => (o && o.pitch ? o.pitch : 1);
const lvtSThud = (X, t, g, f = 110, d = 0.2) => aTone(X, t, { f, f1: f * 0.42, ft: d * 0.7, d, peak: 0.8 * g, a: 0.001 }, X.sfx);
// água: ruído que abre e fecha, com o corpo grave junto
function lvtSWater(X, t, g, d = 0.3, f = 900, up = 2.2) {
  aNoise(X, t, d, { type: 'bandpass', f, f1: f * up, ft: d * 0.5, q: 0.7, a: d * 0.12, peak: 0.42 * g, d: d * 0.8 }, X.sfx);
  aNoise(X, t, d * 1.2, { type: 'lowpass', f: 420, f1: 160, ft: d, q: 0.8, a: d * 0.08, peak: 0.36 * g, d }, X.sfx);
}
// bolhas: bipes curtos que sobem
const lvtSBub = (X, t, g, n = 5, f = 420) => { for (let i = 0; i < n; i++) aTone(X, t + i * 0.035 + (i % 2) * 0.012, { f: f * (1 + (i * 5 % 4) * 0.22), f1: f * (1.7 + (i * 3 % 4) * 0.2), ft: 0.04, d: 0.05, peak: 0.12 * g, a: 0.003, type: 'sine' }, X.sfx); };
// a mandíbula: osso contra osso
function lvtSJaw(X, t, g, f = 520) { for (const [m, a, d] of [[1, 0.34, 0.05], [2.4, 0.18, 0.03], [3.7, 0.1, 0.02]]) aTone(X, t, { f: f * m, f1: f * m * 0.8, ft: 0.03, d, peak: a * g, a: 0.0006, type: 'triangle' }, X.sfx); aNoise(X, t, 0.03, { type: 'bandpass', f: 2400, q: 1, a: 0.0005, peak: 0.5 * g, d: 0.026 }, X.sfx); }
// garganta: serra com vibrato por degraus e filtro de ruído por cima
function lvtSThroat(X, t, g, f, d, type = 'sawtooth', bend = 0.7) { for (const [m, a] of [[1, 0.2], [1.007, 0.16], [2.01, 0.08]]) aTone(X, t, { f: f * m, f1: f * m * bend, ft: d * 0.8, d, peak: a * g, a: d * 0.12, type }, X.sfx); aNoise(X, t, d, { type: 'bandpass', f: f * 5, f1: f * 3.4, ft: d, q: 1.6, a: d * 0.1, peak: 0.16 * g, d: d * 0.9 }, X.sfx); }

Object.assign(SFX, {
  // ---- as mãos e os pés ----
  lvtSlap(X, t, g, o) { aNoise(X, t, 0.05, { type: 'highpass', f: 1700 * lvtSP(o), q: 0.8, a: 0.0005, peak: 0.8 * g, d: 0.045 }, X.sfx); lvtSThud(X, t, 0.6 * g, 190, 0.1); lvtSWater(X, t + 0.01, 0.5 * g, 0.14, 1400); },
  lvtSlapBig(X, t, g) { aNoise(X, t, 0.08, { type: 'highpass', f: 1300, q: 0.8, a: 0.0005, peak: 1 * g, d: 0.07 }, X.sfx); lvtSThud(X, t, 1.05 * g, 130, 0.24); lvtSWater(X, t + 0.01, 0.9 * g, 0.28, 1000); },
  lvtKick(X, t, g) { lvtSThud(X, t, 0.95 * g, 140, 0.17); aNoise(X, t, 0.08, { type: 'lowpass', f: 1600, f1: 500, ft: 0.07, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.07 }, X.sfx); lvtSWater(X, t, 0.3 * g, 0.12, 900); },
  lvtClaw(X, t, g) { for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.014, 0.05, { type: 'bandpass', f: 3000 - i * 330, f1: 1500, ft: 0.045, q: 2, a: 0.001, peak: 0.42 * g, d: 0.045 }, X.sfx); lvtSThud(X, t, 0.55 * g, 170, 0.1); },
  lvtPush(X, t, g) { lvtSWater(X, t, 1.1 * g, 0.3, 700); lvtSThud(X, t, 0.8 * g, 110, 0.22); },
  lvtTailHit(X, t, g) { lvtSThud(X, t, 0.75 * g, 150, 0.14); lvtSWater(X, t, 0.8 * g, 0.2, 1200, 1.4); },
  lvtPoke(X, t, g) { aTone(X, t, { f: 620, f1: 390, ft: 0.04, d: 0.06, peak: 0.36 * g, a: 0.0008, type: 'triangle' }, X.sfx); aNoise(X, t, 0.02, { type: 'highpass', f: 2600, q: 0.8, a: 0.0005, peak: 0.36 * g, d: 0.018 }, X.sfx); },
  lvtPinch(X, t, g) { aTone(X, t, { f: 480, f1: 940, ft: 0.09, d: 0.11, peak: 0.24 * g, a: 0.004, type: 'triangle' }, X.sfx); lvtSBub(X, t, 0.7 * g, 3, 600); },
  lvtEars(X, t, g) { for (const q of [0, 0.012]) aNoise(X, t + q, 0.05, { type: 'highpass', f: 1500, q: 0.8, a: 0.0005, peak: 0.75 * g, d: 0.045 }, X.sfx); aTone(X, t + 0.02, { f: 2650, d: 0.55, peak: 0.07 * g, a: 0.01, type: 'sine' }, X.sfx); lvtSThud(X, t, 0.6 * g, 170, 0.12); },
  lvtGrab(X, t, g) { aNoise(X, t, 0.07, { type: 'bandpass', f: 1100, f1: 600, ft: 0.06, q: 1.2, a: 0.003, peak: 0.5 * g, d: 0.06 }, X.sfx); lvtSThud(X, t, 0.6 * g, 120, 0.12); },
  lvtHip(X, t, g) { lvtSThud(X, t, 1 * g, 95, 0.2); lvtSWater(X, t, 0.4 * g, 0.14, 800); },
  lvtStomp(X, t, g, o) { lvtSThud(X, t, 1.1 * g, 84 * lvtSP(o), 0.3); lvtSWater(X, t + 0.01, 0.8 * g, 0.32, 760); aNoise(X, t, 0.05, { type: 'lowpass', f: 900, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.045 }, X.sfx); },
  lvtStep(X, t, g, o) { aNoise(X, t, 0.07, { type: 'bandpass', f: 1000 * lvtSP(o), f1: 520, ft: 0.06, q: 1, a: 0.003, peak: 0.5 * g, d: 0.06 }, X.sfx); lvtSThud(X, t, 0.4 * g, 120, 0.08); },
  // ---- água ----
  lvtSwing(X, t, g, o) { aNoise(X, t, 0.2, { type: 'bandpass', f: 380 * lvtSP(o), f1: 1200 * lvtSP(o), ft: 0.13, q: 1, a: 0.05, peak: 0.42 * g, d: 0.13 }, X.sfx); },
  lvtFin(X, t, g) { aNoise(X, t, 0.2, { type: 'bandpass', f: 900, f1: 420, ft: 0.18, q: 1.3, a: 0.03, peak: 0.4 * g, d: 0.16 }, X.sfx); for (let i = 0; i < 3; i++) aNoise(X, t + 0.04 + i * 0.03, 0.02, { type: 'bandpass', f: 1800, q: 2, a: 0.001, peak: 0.2 * g, d: 0.018 }, X.sfx); },
  lvtSurge(X, t, g, o) { lvtSWater(X, t, 1.1 * g, 0.42, 500 * lvtSP(o), 2.8); },
  lvtCrash(X, t, g) { lvtSWater(X, t, 1.4 * g, 0.46, 1100, 0.5); lvtSThud(X, t, 1 * g, 96, 0.3); lvtSBub(X, t + 0.12, 0.8 * g, 5, 380); },
  lvtGeyser(X, t, g) { lvtSWater(X, t, 1.6 * g, 0.7, 420, 4); lvtSThud(X, t, 1.1 * g, 70, 0.4); aNoise(X, t + 0.08, 0.6, { type: 'highpass', f: 2200, q: 0.6, a: 0.1, peak: 0.2 * g, d: 0.45 }, X.sfx); },
  lvtTide(X, t, g, o) { const p = lvtSP(o); aNoise(X, t, 2.1, { type: 'lowpass', f: 130 * p, f1: 900 * p, ft: 1.5, q: 0.8, a: 0.9, peak: 0.75 * g, d: 1.1 }, X.sfx); aTone(X, t, { f: 38 * p, f1: 58 * p, ft: 1.6, d: 2, peak: 0.5 * g, a: 0.6, type: 'sine' }, X.sfx); },
  // ---- bocas ----
  lvtBite(X, t, g) { lvtSJaw(X, t, 1.1 * g, 560); lvtSJaw(X, t + 0.035, 0.5 * g, 430); lvtSThud(X, t, 0.7 * g, 150, 0.12); },
  lvtBiteBig(X, t, g) { lvtSJaw(X, t, 1.6 * g, 260); lvtSJaw(X, t + 0.045, 0.9 * g, 190); lvtSThud(X, t, 1.3 * g, 74, 0.36); lvtSWater(X, t + 0.02, 0.8 * g, 0.34, 900); },
  lvtHiss(X, t, g, o) { aNoise(X, t, 0.3, { type: 'highpass', f: 2400 * lvtSP(o), q: 0.8, a: 0.05, peak: 0.34 * g, d: 0.22 }, X.sfx); aNoise(X, t, 0.26, { type: 'bandpass', f: 1300 * lvtSP(o), q: 3, a: 0.04, peak: 0.2 * g, d: 0.2 }, X.sfx); },
  lvtYelp(X, t, g, o) { lvtSThroat(X, t, 1.1 * g, 420 * lvtSP(o), 0.22, 'sawtooth', 1.7); },
  lvtYawn(X, t, g, o) { lvtSThroat(X, t, 0.8 * g, 190 * lvtSP(o), 0.5, 'triangle', 0.55); lvtSBub(X, t + 0.3, 0.7 * g, 4, 300); },
  lvtSpit(X, t, g) { aNoise(X, t, 0.12, { type: 'bandpass', f: 700, f1: 2400, ft: 0.1, q: 1.4, a: 0.01, peak: 0.6 * g, d: 0.1 }, X.sfx); lvtSBub(X, t + 0.1, 1.2 * g, 7, 260); },
  lvtSizzle(X, t, g) { aNoise(X, t, 0.4, { type: 'highpass', f: 4200, q: 0.8, a: 0.01, peak: 0.24 * g, d: 0.36 }, X.sfx); lvtSBub(X, t, 0.8 * g, 6, 520); },
  lvtSaltHit(X, t, g) { for (let i = 0; i < 5; i++) aTone(X, t + i * 0.012, { f: 2100 + i * 610, d: 0.14 - i * 0.015, peak: 0.1 * g, a: 0.0006, type: 'sine' }, X.sfx); aNoise(X, t, 0.07, { type: 'highpass', f: 3600, q: 0.8, a: 0.0005, peak: 0.5 * g, d: 0.06 }, X.sfx); lvtSThud(X, t, 0.4 * g, 190, 0.08); },
  lvtZap(X, t, g) { for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.022, 0.016, { type: 'bandpass', f: 2600 + (i * 7 % 5) * 700, q: 1.5, a: 0.0005, peak: 0.6 * g, d: 0.014 }, X.sfx); aTone(X, t, { f: 118, f1: 90, ft: 0.16, d: 0.18, peak: 0.24 * g, a: 0.002, type: 'square' }, X.sfx); },
  lvtCoral(X, t, g) { for (let i = 0; i < 5; i++) lvtSJaw(X, t + i * 0.03, (0.8 - i * 0.12) * g, 760 + (i * 3 % 4) * 170); lvtSThud(X, t, 0.6 * g, 130, 0.16); },
  // ---- as cinco vozes ----
  lvtVoice0(X, t, g, o) { const p = lvtSP(o); for (const [m, a] of [[1, 0.16], [2.76, 0.09], [5.4, 0.05]]) aTone(X, t, { f: 740 * m * p, f1: 990 * m * p, ft: 0.3, d: 0.6, peak: a * g, a: 0.05, type: 'sine' }, X.sfx); aNoise(X, t, 0.4, { type: 'highpass', f: 5200, q: 0.8, a: 0.1, peak: 0.08 * g, d: 0.3 }, X.sfx); },
  lvtVoice1(X, t, g, o) { const p = lvtSP(o); for (const [m, a] of [[1, 0.36], [1.5, 0.12], [2.02, 0.1]]) aTone(X, t, { f: 62 * m * p, f1: 112 * m * p, ft: 0.55, d: 0.85, peak: a * g, a: 0.14, type: 'triangle' }, X.sfx); lvtSBub(X, t + 0.2, 0.9 * g, 5, 180); },
  lvtVoice2(X, t, g, o) { const p = lvtSP(o); aNoise(X, t, 0.55, { type: 'bandpass', f: 3400 * p, f1: 5200 * p, ft: 0.4, q: 1.1, a: 0.05, peak: 0.42 * g, d: 0.42 }, X.sfx); for (let i = 0; i < 12; i++) aNoise(X, t + i * 0.034, 0.012, { type: 'bandpass', f: 1900 * p, q: 3, a: 0.001, peak: 0.26 * g, d: 0.011 }, X.sfx); },
  lvtVoice3(X, t, g, o) { const p = lvtSP(o); lvtSThroat(X, t, 0.9 * g, 520 * p, 0.2, 'square', 1.5); for (let i = 0; i < 5; i++) aNoise(X, t + 0.05 + i * 0.026, 0.014, { type: 'highpass', f: 3000, q: 1, a: 0.0005, peak: 0.42 * g, d: 0.012 }, X.sfx); lvtSThroat(X, t + 0.16, 0.7 * g, 660 * p, 0.16, 'square', 0.6); },
  lvtVoice4(X, t, g, o) { const p = lvtSP(o); lvtSThroat(X, t, 1.5 * g, 104 * p, 0.62, 'sawtooth', 0.62); aNoise(X, t, 0.55, { type: 'lowpass', f: 900 * p, f1: 300 * p, ft: 0.5, q: 1.2, a: 0.05, peak: 0.42 * g, d: 0.45 }, X.sfx); },
  lvtChorus(X, t, g) { [0.62, 0.8, 0.7, 0.75, 0.6].forEach((p, k) => SFX['lvtVoice' + k](X, t + k * 0.05, 0.8 * g, { pitch: p })); },
  lvtPurr(X, t, g) { for (let i = 0; i < 16; i++) aTone(X, t + i * 0.045, { f: 74, f1: 58, ft: 0.03, d: 0.04, peak: (0.22 - Math.abs(i - 7) * 0.02) * g, a: 0.004, type: 'triangle' }, X.sfx); },
  // ---- a mãe ----
  lvtCall(X, t, g) { lvtSThroat(X, t, 0.8 * g, 300, 0.24, 'triangle', 0.8); lvtSWater(X, t, 0.5 * g, 0.26, 700); },
  lvtHorn(X, t, g, o) { const p = lvtSP(o); for (const [m, a] of [[1, 0.3], [1.5, 0.16], [2, 0.14], [3, 0.06]]) aTone(X, t, { f: 98 * m * p, f1: 110 * m * p, ft: 0.4, d: 1.3, peak: a * g, a: 0.12, type: 'sawtooth' }, X.sfx); aNoise(X, t, 1, { type: 'lowpass', f: 500, q: 0.8, a: 0.2, peak: 0.2 * g, d: 0.8 }, X.sfx); },
  lvtFeast(X, t, g) { SFX.lvtChorus(X, t, 0.6 * g); lvtSThud(X, t, 1 * g, 80, 0.4); },
  lvtXFinal(X, t, g) { for (let i = 0; i < 5; i++) lvtSJaw(X, t + i * 0.03, (1.8 - i * 0.2) * g, 210 - i * 18); lvtSThud(X, t, 1.7 * g, 56, 0.7); lvtSWater(X, t + 0.03, 1.8 * g, 0.9, 1300, 0.35); lvtSBub(X, t + 0.4, 1 * g, 9, 260); },
});
