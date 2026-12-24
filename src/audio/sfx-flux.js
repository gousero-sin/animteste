// Flux: sons de SINO E FORNALHA (sinos quentes, plasma que crepita, Sol grave, tacada de vidro, Supernova com coro).
'use strict';

const flxSP = o => (o && o.pitch ? o.pitch : 1);
// sino de ouro: parciais inarmônicas curtas
function flxChime(X, t, g, f = 1500, d = 0.5) {
  for (const [m, a, k] of [[1, 0.1, 1], [2.76, 0.05, 0.7], [5.4, 0.025, 0.45], [1.003, 0.06, 1.1]]) aTone(X, t, { f: f * m, d: d * k, peak: a * g, a: 0.001, type: 'sine' }, X.sfx);
}
// o sopro do plasma: ruído que varre de f0 a f1
function flxWhoosh(X, t, g, f0 = 600, f1 = 2400, dur = 0.22) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.9, q: 1.1, a: dur * 0.25, peak: 0.32 * g, d: dur * 0.7 }, X.sfx);
}
// o zumbido do Sol: grave quente que treme
function flxHum(X, t, g, f = 90, dur = 0.5) {
  aTone(X, t, { f, f1: f * 1.04, ft: dur, d: dur, peak: 0.3 * g, a: dur * 0.2, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.01, d: dur * 0.8, peak: 0.12 * g, a: dur * 0.25, type: 'triangle' }, X.sfx);
}
// o crepitar do plasma
function flxCrackle(X, t, g, dur = 0.2, n = 6) {
  for (let i = 0; i < n; i++) aNoise(X, t + (i / n) * dur + (i % 3) * 0.006, 0.02, { type: 'highpass', f: 2600 + (i % 4) * 700, q: 1, a: 0.0006, peak: (0.22 - i * 0.02) * g, d: 0.018 }, X.sfx);
}
// a pancada quente: o grave que cai
function flxThump(X, t, g, f = 150, f1 = 55) {
  aTone(X, t, { f, f1, ft: 0.1, d: 0.16, peak: 0.6 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// o coro das gêmeas: uma tríade de triângulos desafinados com ataque lento
function flxChord(X, t, g, root = 220, dur = 1.2, cold = false) {
  for (const [m, a] of [[1, 0.16], [1.26, 0.12], [1.5, 0.12], [2, 0.07]]) {
    for (const det of [-7, 6]) aTone(X, t, { f: root * m, d: dur, peak: a * g * 0.5, a: dur * 0.35, type: cold ? 'sine' : 'triangle', detune: det, lp: cold ? 4000 : 2400 }, X.sfx);
  }
}

Object.assign(SFX, {
  // golpes de base
  flxPalm(X, t, g, o) { flxWhoosh(X, t, 0.6 * g, 900, 2600, 0.14); flxChime(X, t + 0.02, 0.6 * g, 1900 * flxSP(o), 0.3); flxThump(X, t + 0.01, 0.4 * g, 200, 90); },
  flxRing(X, t, g, o) { flxChime(X, t, g, 1600 * flxSP(o), 0.7); flxChime(X, t + 0.04, 0.5 * g, 2420 * flxSP(o), 0.5); },
  flxPlasma(X, t, g) { flxCrackle(X, t, g, 0.24, 8); flxWhoosh(X, t, 0.8 * g, 2200, 500, 0.3); flxHum(X, t, 0.5 * g, 120, 0.3); },
  flxFlare(X, t, g) {
    aNoise(X, t, 0.12, { type: 'highpass', f: 3000, f1: 1200, ft: 0.1, q: 0.8, a: 0.001, peak: 0.4 * g, d: 0.1 }, X.sfx);
    flxThump(X, t, 0.8 * g, 170, 50); flxChime(X, t + 0.01, 0.7 * g, 1300, 0.5); flxCrackle(X, t + 0.03, 0.6 * g, 0.18, 5);
  },
  flxRise(X, t, g) { aTone(X, t, { f: 320, f1: 1250, ft: 0.25, d: 0.3, peak: 0.25 * g, a: 0.01, type: 'triangle' }, X.sfx); flxWhoosh(X, t, g, 400, 2400, 0.28); },
  flxKick(X, t, g, o) { flxThump(X, t, g, 160 * flxSP(o), 58); flxWhoosh(X, t, 0.5 * g, 700, 1800, 0.12); flxChime(X, t + 0.01, 0.25 * g, 2200, 0.2); },
  flxSweep(X, t, g) { flxWhoosh(X, t, g, 300, 1200, 0.32); aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 900, f1: 300, ft: 0.25, q: 0.7, a: 0.01, peak: 0.25 * g, d: 0.22 }, X.sfx); },
  flxStep(X, t, g) { flxChime(X, t, 0.4 * g, 2600, 0.18); flxWhoosh(X, t, 0.4 * g, 1200, 2400, 0.1); },
  flxGather(X, t, g) { flxHum(X, t, 0.6 * g, 140, 0.25); aTone(X, t, { f: 600, f1: 1100, ft: 0.2, d: 0.22, peak: 0.08 * g, a: 0.05, type: 'sine' }, X.sfx); },
  // os Sóis
  flxSunBorn(X, t, g) { aTone(X, t, { f: 380, f1: 920, ft: 0.16, d: 0.22, peak: 0.2 * g, a: 0.004, type: 'triangle' }, X.sfx); flxCrackle(X, t + 0.03, 0.5 * g, 0.14, 4); flxHum(X, t, 0.5 * g, 110, 0.3); },
  flxSeed(X, t, g) { flxWhoosh(X, t, g, 500, 1800, 0.2); flxThump(X, t, 0.4 * g, 220, 120); flxChime(X, t + 0.02, 0.35 * g, 1450, 0.3); },
  flxWell(X, t, g) { flxHum(X, t, g, 70, 0.8); aTone(X, t + 0.1, { f: 140, d: 0.5, peak: 0.12 * g, a: 0.2, type: 'sine' }, X.sfx); },
  flxZenith(X, t, g) { aTone(X, t, { f: 600, f1: 1800, ft: 0.3, d: 0.35, peak: 0.16 * g, a: 0.01, type: 'sine' }, X.sfx); flxChime(X, t + 0.25, 0.6 * g, 2100, 0.6); },
  flxCall(X, t, g) { aNoise(X, t, 0.35, { type: 'bandpass', f: 800, f1: 3200, ft: 0.3, q: 6, a: 0.05, peak: 0.25 * g, d: 0.25 }, X.sfx); flxChime(X, t + 0.15, 0.5 * g, 1700, 0.4); },
  flxSunHit(X, t, g) { flxThump(X, t, g, 190, 60); flxCrackle(X, t, 0.9 * g, 0.2, 7); aNoise(X, t + 0.02, 0.25, { type: 'highpass', f: 1800, q: 0.6, a: 0.01, peak: 0.12 * g, d: 0.2 }, X.sfx); },
  flxCool(X, t, g) { aNoise(X, t, 0.4, { type: 'highpass', f: 3500, f1: 900, ft: 0.35, q: 0.7, a: 0.02, peak: 0.12 * g, d: 0.3 }, X.sfx); flxHum(X, t, 0.3 * g, 70, 0.3); },
  // a tacada de bilhar: o clique seco, o tok de madeira e o vidro que canta
  flxBat(X, t, g, o) {
    aNoise(X, t, 0.012, { type: 'highpass', f: 4200, q: 1.5, a: 0.0003, peak: 0.6 * g, d: 0.01 }, X.sfx);
    aTone(X, t, { f: 240, f1: 180, ft: 0.05, d: 0.08, peak: 0.4 * g, a: 0.0005, type: 'triangle' }, X.sfx);
    flxChime(X, t + 0.005, 0.7 * g, 3100 * flxSP(o), 0.35); flxWhoosh(X, t + 0.02, 0.6 * g, 1200, 3000, 0.16);
  },
  flxNova(X, t, g) {
    aTone(X, t, { f: 95, f1: 30, ft: 0.6, d: 0.8, peak: 0.9 * g, a: 0.002, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.7, { type: 'lowpass', f: 2600, f1: 200, ft: 0.6, q: 0.8, a: 0.004, peak: 0.6 * g, d: 0.6 }, X.sfx);
    flxCrackle(X, t + 0.04, g, 0.4, 10); flxChime(X, t + 0.06, 0.6 * g, 980, 1);
  },
  flxHyper(X, t, g) { SFX.flxNova(X, t, 1.1 * g); flxChord(X, t + 0.08, 0.8 * g, 196, 1.4); aTone(X, t, { f: 60, f1: 24, ft: 1, d: 1.2, peak: 0.6 * g, a: 0.01, type: 'sine' }, X.sfx); },
  flxConverge(X, t, g) { aTone(X, t, { f: 55, f1: 130, ft: 0.6, d: 0.7, peak: 0.45 * g, a: 0.05, type: 'sine' }, X.sfx); aNoise(X, t, 0.6, { type: 'bandpass', f: 300, f1: 2200, ft: 0.55, q: 2, a: 0.3, peak: 0.25 * g, d: 0.15 }, X.sfx); },
  flxPulse(X, t, g) { for (let i = 0; i < 2; i++) { aTone(X, t + i * 0.09, { f: 220, f1: 110, ft: 0.08, d: 0.12, peak: 0.35 * g, a: 0.002, type: 'triangle' }, X.sfx); } flxChime(X, t, 0.4 * g, 1250, 0.4); },
  flxDive(X, t, g) { flxWhoosh(X, t, g, 2600, 400, 0.3); flxThump(X, t + 0.22, 0.8 * g, 140, 40); flxCrackle(X, t + 0.22, 0.6 * g, 0.2, 6); },
  flxCrown(X, t, g) { flxChime(X, t, 0.8 * g, 1320, 0.9); flxChime(X, t + 0.06, 0.6 * g, 1660, 0.8); flxChime(X, t + 0.12, 0.5 * g, 1980, 0.7); },
  flxMirror(X, t, g) {
    for (let i = 0; i < 4; i++) flxChime(X, t + i * 0.035, (0.6 - i * 0.1) * g, 2600 - i * 380, 0.4);
    aNoise(X, t, 0.3, { type: 'highpass', f: 5000, q: 0.5, a: 0.02, peak: 0.1 * g, d: 0.25 }, X.sfx);
  },
  flxChoir(X, t, g) { flxChord(X, t, g, 220, 1.3); },
  // o supremo: a prata fria da Ikra e o golpe final das gêmeas
  flxMoonHit(X, t, g) { flxChime(X, t, 0.8 * g, 2900, 0.5); aNoise(X, t, 0.18, { type: 'highpass', f: 4200, q: 0.6, a: 0.002, peak: 0.25 * g, d: 0.16 }, X.sfx); flxThump(X, t, 0.4 * g, 260, 120); },
  flxEclipse(X, t, g) { aTone(X, t, { f: 48, d: 1.6, peak: 0.5 * g, a: 0.5, type: 'sine' }, X.sfx); flxChord(X, t, 0.6 * g, 147, 1.8, true); },
  flxXFinal(X, t, g) {
    SFX.flxNova(X, t, 1.2 * g); flxChord(X, t + 0.05, g, 220, 1.8); flxChord(X, t + 0.05, 0.6 * g, 330, 1.6, true);
    for (let i = 0; i < 3; i++) flxChime(X, t + 0.1 + i * 0.12, 0.6 * g, 1320 * (1 + i * 0.25), 1.2);
  },
});
