// Emiscero: sons. Quatro famílias: VENTO (ruído filtrado com um assobio grave por baixo; quanto maior o furacão, mais
// grave), PEDRA (baque curto e estilhaço), CORPO (mão larga, sola pesada) e SILÊNCIO (o hush: um sopro que é sugado para
// trás e uma nota quase inaudível). O trovão é seco e distante: ele não chama a tempestade.
'use strict';

const emsSP = o => (o && o.pitch ? o.pitch : 1);
function emsSAir(X, t, g, f, f1, dur, q = 1.1, a = 0.3) { aNoise(X, t, dur, { type: 'bandpass', f, f1, ft: dur * 0.75, q, a: dur * a, peak: g, d: dur * (1 - a) }, X.sfx); }
function emsSHowl(X, t, g, f, f1, dur) { for (const [m, k] of [[1, 1], [1.505, 0.45]]) aTone(X, t, { f: f * m, f1: f1 * m, ft: dur * 0.7, d: dur * 0.6, peak: 0.14 * g * k, a: dur * 0.35, type: 'triangle' }, X.sfx); }
function emsSThud(X, t, g, f = 105, d = 0.18) { aTone(X, t, { f, f1: f * 0.42, ft: d * 0.7, d, peak: 0.85 * g, a: 0.001 }, X.sfx); }
function emsSCrack(X, t, g, f = 900) { for (const [m, a, d] of [[1, 0.2, 0.05], [1.73, 0.12, 0.035], [2.9, 0.07, 0.02]]) aTone(X, t, { f: f * m, f1: f * m * 0.8, ft: d, d, peak: a * g, a: 0.0006, type: 'square' }, X.sfx); aNoise(X, t, 0.07, { type: 'lowpass', f: 2600, f1: 600, ft: 0.06, q: 0.7, a: 0.0006, peak: 0.5 * g, d: 0.065 }, X.sfx); }
function emsSGravel(X, t, g, n, span) { for (let i = 0; i < n; i++) aNoise(X, t + span * (i / n) ** 1.3, 0.02, { type: 'bandpass', f: 1100 + (i * 677) % 1500, q: 3, a: 0.0006, peak: 0.24 * g * (1 - i / n * 0.6), d: 0.018 }, X.sfx); }

Object.assign(SFX, {
  // ---- vento ----
  emsWind(X, t, g, o) { const p = emsSP(o); emsSAir(X, t, 0.5 * g, 330 * p, 250 * p, 0.95, 1.6, 0.42); emsSHowl(X, t, 0.55 * g, 104 * p, 88 * p, 0.9); },
  emsWhiff(X, t, g, o) { const p = emsSP(o); emsSAir(X, t, 0.42 * g, 640 * p, 1700 * p, 0.13, 1.3); },
  emsWhiffBig(X, t, g, o) { const p = emsSP(o); emsSAir(X, t, 0.55 * g, 300 * p, 980 * p, 0.24, 1.1); emsSHowl(X, t, 0.5 * g, 120 * p, 170 * p, 0.2); },
  emsRise(X, t, g, o) { const p = emsSP(o); emsSAir(X, t, 0.55 * g, 260 * p, 2100 * p, 0.42, 1.4, 0.5); emsSHowl(X, t, 0.9 * g, 90 * p, 260 * p, 0.42); },
  emsDrop(X, t, g) { emsSAir(X, t, 0.6 * g, 2100, 240, 0.34, 1.2, 0.25); emsSHowl(X, t, 0.9 * g, 260, 80, 0.36); },
  emsInhale(X, t, g, o) { const p = emsSP(o); emsSAir(X, t, 0.46 * g, 380 * p, 1500 * p, 0.3, 1.8, 0.85); },
  emsPuff(X, t, g, o) { emsSAir(X, t, 0.4 * g, 700 * emsSP(o), 260, 0.12, 0.9, 0.1); },
  emsSow(X, t, g) { emsSAir(X, t, 0.5 * g, 420, 1300, 0.4, 1.8, 0.4); emsSHowl(X, t + 0.05, 1 * g, 150, 96, 0.55); emsSGravel(X, t + 0.06, 0.8 * g, 9, 0.3); },
  emsGrow(X, t, g, o) { const p = emsSP(o); emsSHowl(X, t, 1.5 * g, 128 * p, 84 * p, 0.6); emsSAir(X, t, 0.5 * g, 300 * p, 720 * p, 0.5, 1.2, 0.45); emsSGravel(X, t, 0.6 * g, 7, 0.35); },
  emsFade(X, t, g, o) { const p = emsSP(o); emsSAir(X, t, 0.3 * g, 520 * p, 180 * p, 0.55, 1.4, 0.12); },
  emsLap(X, t, g, o) { const p = emsSP(o); for (let i = 0; i < 2; i++) emsSAir(X, t + i * 0.3, (0.55 - i * 0.12) * g, 260 * p, 1000 * p, 0.38, 1.6, 0.5); emsSHowl(X, t, 1.2 * g, 96 * p, 150 * p, 0.7); },
  emsSqueeze(X, t, g) { emsSHowl(X, t, 1.1 * g, 110, 290, 0.45); emsSAir(X, t, 0.4 * g, 500, 2400, 0.42, 2.6, 0.75); },
  emsBurst(X, t, g) { emsSThud(X, t, 0.95 * g, 88, 0.3); emsSAir(X, t, 0.85 * g, 1900, 260, 0.5, 0.7, 0.02); emsSHowl(X, t, 1 * g, 170, 70, 0.6); emsSGravel(X, t + 0.03, 1 * g, 12, 0.4); },
  emsStorm(X, t, g, o) { const p = emsSP(o); emsSAir(X, t, 0.75 * g, 190 * p, 640 * p, 1.5, 1, 0.6); emsSHowl(X, t, 1.8 * g, 72 * p, 118 * p, 1.5); aNoise(X, t, 1.5, { type: 'lowpass', f: 170, f1: 420, ft: 1.1, q: 0.8, a: 0.7, peak: 0.6 * g, d: 0.8 }, X.sfx); },
  // ---- silêncio ----
  emsHush(X, t, g) { emsSAir(X, t, 0.34 * g, 1800, 160, 0.22, 1.2, 0.8); for (const [f, k] of [[528, 1], [792, 0.4]]) aTone(X, t + 0.16, { f, d: 1.1, peak: 0.05 * g * k, a: 0.18, type: 'sine' }, X.sfx); },
  emsTouch(X, t, g) { aTone(X, t, { f: 66, f1: 40, ft: 0.4, d: 0.7, peak: 0.9 * g, a: 0.002 }, X.sfx); for (const [f, k] of [[528, 1], [1056, 0.4], [1584, 0.16]]) aTone(X, t, { f, d: 1.2, peak: 0.13 * g * k, a: 0.002, type: 'sine' }, X.sfx); },
  // ---- pedra ----
  emsRock(X, t, g, o) { const p = emsSP(o); emsSThud(X, t, 0.8 * g, 150 * p, 0.12); emsSCrack(X, t, 1 * g, 620 * p); emsSGravel(X, t + 0.02, 1 * g, 8, 0.22); },
  emsCrackle(X, t, g) { for (let i = 0; i < 5; i++) aNoise(X, t + [0, 0.02, 0.055, 0.07, 0.12][i], 0.025, { type: 'highpass', f: 2400 - i * 260, q: 0.8, a: 0.0005, peak: (0.6 - i * 0.09) * g, d: 0.024 }, X.sfx); aNoise(X, t + 0.03, 0.5, { type: 'lowpass', f: 340, f1: 90, ft: 0.4, q: 0.7, a: 0.03, peak: 0.5 * g, d: 0.45 }, X.sfx); },
  emsScrape(X, t, g) { emsSAir(X, t, 0.4 * g, 900, 420, 0.17, 1.4, 0.1); emsSGravel(X, t, 0.6 * g, 5, 0.12); },
  // ---- corpo ----
  emsPalm(X, t, g, o) { emsSThud(X, t, 0.75 * g, 140 * emsSP(o), 0.13); aNoise(X, t, 0.06, { type: 'bandpass', f: 1300, f1: 500, ft: 0.05, q: 0.8, a: 0.0006, peak: 0.75 * g, d: 0.055 }, X.sfx); emsSAir(X, t + 0.02, 0.3 * g, 700, 1500, 0.14); },
  emsSole(X, t, g, o) { emsSThud(X, t, 1 * g, 104 * emsSP(o), 0.18); aNoise(X, t, 0.09, { type: 'lowpass', f: 1500, f1: 300, ft: 0.08, q: 0.8, a: 0.0006, peak: 0.75 * g, d: 0.08 }, X.sfx); },
  emsGale(X, t, g) { emsSThud(X, t, 0.85 * g, 112, 0.2); emsSAir(X, t, 0.75 * g, 1500, 340, 0.3, 0.9, 0.04); emsSHowl(X, t, 0.8 * g, 160, 92, 0.32); },
  emsHeavy(X, t, g) { emsSThud(X, t, 1.15 * g, 84, 0.3); aNoise(X, t, 0.14, { type: 'lowpass', f: 1900, f1: 260, ft: 0.12, q: 0.7, a: 0.0006, peak: 0.85 * g, d: 0.13 }, X.sfx); emsSGravel(X, t + 0.03, 0.6 * g, 6, 0.2); },
  emsSweep(X, t, g) { emsSThud(X, t, 0.7 * g, 130, 0.12); emsSAir(X, t, 0.45 * g, 800, 380, 0.18, 1.1, 0.05); },
  emsGrab(X, t, g) { emsSAir(X, t, 0.6 * g, 340, 1700, 0.26, 1.8, 0.7); emsSThud(X, t + 0.02, 0.8 * g, 96, 0.24); emsSHowl(X, t, 1 * g, 104, 180, 0.4); },
  emsStep(X, t, g) { emsSThud(X, t, 0.6 * g, 92, 0.1); emsSGravel(X, t, 0.4 * g, 3, 0.05); },
  emsStepBig(X, t, g) { emsSThud(X, t, 1.1 * g, 72, 0.24); aNoise(X, t, 0.16, { type: 'lowpass', f: 900, f1: 180, ft: 0.13, q: 0.8, a: 0.001, peak: 0.7 * g, d: 0.15 }, X.sfx); emsSGravel(X, t + 0.02, 0.6 * g, 6, 0.18); },
  emsXFinal(X, t, g) { emsSThud(X, t, 1.4 * g, 62, 0.6); emsSCrack(X, t, 1.3 * g, 420); aNoise(X, t, 0.9, { type: 'lowpass', f: 1400, f1: 90, ft: 0.7, q: 0.7, a: 0.002, peak: 1 * g, d: 0.85 }, X.sfx); emsSGravel(X, t + 0.05, 1.2 * g, 16, 0.7); emsSHowl(X, t + 0.1, 1.2 * g, 130, 60, 0.9); },
});
