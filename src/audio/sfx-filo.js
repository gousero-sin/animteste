// Filó: sons. Três famílias: MADEIRA (bilros que se batem num ritmo miúdo, tamanco oco, pata que pisa), LINHA (corda
// dedilhada quando alguém encosta, rangido de fio esticando, estalo de fio que arrebenta, carretel correndo) e AÇO (o
// alfinete que pica e finca). A estocada é seca e aguda; o tamanco é grave e curto.
'use strict';

const filSP = o => (o && o.pitch ? o.pitch : 1);
// a batida de madeira torneada: dois modos curtos e o estalido
function filSWood(X, t, g, f = 900) {
  aNoise(X, t, 0.02, { type: 'bandpass', f: f * 2.2, q: 1.5, a: 0.0005, peak: 0.32 * g, d: 0.018 }, X.sfx);
  for (const [m, a, d] of [[1, 0.26, 0.055], [2.76, 0.1, 0.03]]) aTone(X, t, { f: f * m, d, peak: a * g, a: 0.0006, type: 'sine' }, X.sfx);
}
// a linha dedilhada: fundamental com harmônicos que morrem de cima para baixo, com um leve desvio (o fio cede)
function filSString(X, t, g, f, d = 0.5) {
  for (const [m, a, k] of [[1, 0.24, 1], [2.01, 0.13, 0.7], [3.03, 0.08, 0.5], [4.98, 0.04, 0.3]]) aTone(X, t, { f: f * m * 1.025, f1: f * m, ft: 0.05, d: d * k, peak: a * g, a: 0.001, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.018, { type: 'highpass', f: 3200, q: 0.8, a: 0.0005, peak: 0.2 * g, d: 0.016 }, X.sfx);
}
// o aço fino: parciais altas e breves
function filSPin(X, t, g, f = 3100) { for (const [m, a, d] of [[1, 0.09, 0.12], [1.52, 0.06, 0.08], [2.31, 0.03, 0.05]]) aTone(X, t, { f: f * m, d, peak: a * g, a: 0.0006, type: 'sine' }, X.sfx); }
function filSThud(X, t, g, f = 130, d = 0.16) { aTone(X, t, { f, f1: f * 0.45, ft: d * 0.7, d, peak: 0.75 * g, a: 0.001 }, X.sfx); }

Object.assign(SFX, {
  // ---- madeira ----
  filStep(X, t, g, o) { filSWood(X, t, 0.8 * g, 1250 * filSP(o)); filSPin(X, t + 0.004, 0.5 * g, 2600 * filSP(o)); },
  filClog(X, t, g, o) { filSThud(X, t, 0.8 * g, 170); filSWood(X, t, 1.5 * g, 430 * filSP(o)); aNoise(X, t, 0.08, { type: 'lowpass', f: 1500, f1: 500, ft: 0.07, q: 0.8, a: 0.001, peak: 0.34 * g, d: 0.07 }, X.sfx); },
  filClogBig(X, t, g) { filSThud(X, t, 1.05 * g, 120, 0.24); filSWood(X, t, 1.7 * g, 330); filSWood(X, t + 0.03, 0.9 * g, 520); aNoise(X, t, 0.16, { type: 'lowpass', f: 1300, f1: 300, ft: 0.14, q: 0.8, a: 0.001, peak: 0.45 * g, d: 0.14 }, X.sfx); },
  // os bilros batendo: um ritmo de renda, dois a dois
  filBobbins(X, t, g, o) { const s = [0, 0.055, 0.14, 0.195, 0.28, 0.32, 0.36, 0.44]; for (let i = 0; i < s.length; i++) filSWood(X, t + s[i], (0.75 - i * 0.03) * g, [820, 1040, 760, 1180][i % 4] * filSP(o)); },
  filWeave(X, t, g) { for (let i = 0; i < 22; i++) filSWood(X, t + i * 0.047 + (i % 3 === 1 ? 0.012 : 0), (0.35 + i * 0.018) * g, [820, 1040, 760, 1180, 940][i % 5] * (1 + i * 0.012)); aNoise(X, t, 1, { type: 'bandpass', f: 500, f1: 1500, ft: 0.95, q: 1.4, a: 0.3, peak: 0.1 * g, d: 0.7 }, X.sfx); },
  filScrape(X, t, g) { aNoise(X, t, 0.16, { type: 'bandpass', f: 1900, f1: 900, ft: 0.14, q: 1.6, a: 0.008, peak: 0.3 * g, d: 0.13 }, X.sfx); filSWood(X, t, 0.4 * g, 700); },
  filSweep(X, t, g) { filSWood(X, t, 1.1 * g, 560); filSThud(X, t, 0.5 * g, 150, 0.12); aNoise(X, t, 0.14, { type: 'bandpass', f: 1400, f1: 700, ft: 0.12, q: 1, a: 0.002, peak: 0.34 * g, d: 0.12 }, X.sfx); },
  // ---- ar ----
  filWhip(X, t, g, o) { aNoise(X, t, 0.09, { type: 'bandpass', f: 1500 * filSP(o), f1: 4300 * filSP(o), ft: 0.07, q: 1.8, a: 0.02, peak: 0.34 * g, d: 0.06 }, X.sfx); },
  filSwish(X, t, g, o) { aNoise(X, t, 0.18, { type: 'bandpass', f: 520 * filSP(o), f1: 1500 * filSP(o), ft: 0.12, q: 1.1, a: 0.05, peak: 0.36 * g, d: 0.12 }, X.sfx); },
  // ---- aço ----
  filTap(X, t, g, o) { filSPin(X, t, 1.1 * g, 2900 * filSP(o)); filSWood(X, t, 0.8 * g, 1000); filSThud(X, t, 0.35 * g, 200, 0.08); aNoise(X, t, 0.04, { type: 'highpass', f: 2600, q: 0.9, a: 0.0006, peak: 0.34 * g, d: 0.035 }, X.sfx); },
  filStab(X, t, g) { filSPin(X, t, 1.5 * g, 2300); filSThud(X, t, 0.85 * g, 150, 0.18); aNoise(X, t, 0.1, { type: 'bandpass', f: 2600, f1: 900, ft: 0.08, q: 0.9, a: 0.0008, peak: 0.55 * g, d: 0.09 }, X.sfx); filSWood(X, t + 0.012, 0.8 * g, 620); },
  filPin(X, t, g) { filSPin(X, t, 1.3 * g, 2700); filSWood(X, t, 1.1 * g, 820); filSThud(X, t, 0.4 * g, 180, 0.1); },
  filPinLand(X, t, g, o) { filSPin(X, t, 1.2 * g, 2400 * filSP(o)); filSWood(X, t, 0.9 * g, 700 * filSP(o)); filSString(X, t + 0.02, 0.45 * g, 196 * filSP(o), 0.35); },
  // ---- linha ----
  filReel(X, t, g, o) { for (let i = 0; i < 7; i++) aNoise(X, t + i * 0.022, 0.012, { type: 'bandpass', f: (1500 + i * 190) * filSP(o), q: 4, a: 0.001, peak: 0.24 * g, d: 0.011 }, X.sfx); aNoise(X, t, 0.17, { type: 'bandpass', f: 2200 * filSP(o), f1: 3600 * filSP(o), ft: 0.15, q: 2.4, a: 0.02, peak: 0.12 * g, d: 0.14 }, X.sfx); },
  filPluck(X, t, g, o) { filSString(X, t, 1.2 * g, 246.94 * filSP(o), 0.7); },
  filChord(X, t, g) { [196, 246.94, 293.66, 392].forEach((f, i) => filSString(X, t + i * 0.028, 0.85 * g, f, 0.9)); },
  filCreak(X, t, g, o) { for (let i = 0; i < 5; i++) aTone(X, t + i * 0.034, { f: (210 + i * 26) * filSP(o), f1: (240 + i * 30) * filSP(o), ft: 0.03, d: 0.035, peak: 0.13 * g, a: 0.004, type: 'sawtooth' }, X.sfx); },
  filSnap(X, t, g, o) { aNoise(X, t, 0.03, { type: 'highpass', f: 2200, q: 0.7, a: 0.0004, peak: 0.6 * g, d: 0.026 }, X.sfx); aTone(X, t, { f: 620 * filSP(o), f1: 130, ft: 0.12, d: 0.16, peak: 0.3 * g, a: 0.0008, type: 'triangle' }, X.sfx); aNoise(X, t + 0.03, 0.12, { type: 'bandpass', f: 3400, f1: 1200, ft: 0.1, q: 2, a: 0.01, peak: 0.2 * g, d: 0.09 }, X.sfx); },
  filTug(X, t, g) { filSString(X, t, 0.8 * g, 164.81, 0.28); aNoise(X, t, 0.1, { type: 'bandpass', f: 900, f1: 1700, ft: 0.08, q: 1.6, a: 0.01, peak: 0.24 * g, d: 0.08 }, X.sfx); },
  filLace(X, t, g) { filSString(X, t, g, 185, 0.35); filSThud(X, t, 0.55 * g, 140, 0.14); aNoise(X, t, 0.1, { type: 'bandpass', f: 1800, f1: 800, ft: 0.08, q: 1, a: 0.001, peak: 0.4 * g, d: 0.08 }, X.sfx); },
  filLine(X, t, g, o) { const p = filSP(o); aTone(X, t, { f: 320 * p, f1: 760 * p, ft: 0.3, d: 0.32, peak: 0.16 * g, a: 0.03, type: 'triangle' }, X.sfx); aNoise(X, t, 0.34, { type: 'bandpass', f: 900 * p, f1: 2600 * p, ft: 0.3, q: 2.4, a: 0.04, peak: 0.3 * g, d: 0.26 }, X.sfx); for (let i = 0; i < 6; i++) filSWood(X, t + i * 0.05, 0.4 * g, 1100 + i * 70); },
  // juntar os fios (o aviso): sobe; puxar de uma vez: a corda e o estalo
  filGather(X, t, g) { for (let i = 0; i < 5; i++) filSString(X, t + i * 0.045, (0.35 + i * 0.1) * g, 196 * (1 + i * 0.16), 0.14); },
  filCinch(X, t, g, o) { const p = filSP(o); filSString(X, t, 1.1 * g, 146.83 * p, 0.5); filSString(X, t + 0.012, 0.8 * g, 220 * p, 0.4); aNoise(X, t, 0.16, { type: 'bandpass', f: 1200, f1: 3800, ft: 0.12, q: 1.4, a: 0.01, peak: 0.4 * g, d: 0.12 }, X.sfx); filSThud(X, t + 0.01, 0.4 * g, 130, 0.14); },
  filNet(X, t, g) { filSString(X, t, 1.1 * g, 146.83, 0.6); filSString(X, t + 0.02, 0.9 * g, 293.66, 0.5); filSPin(X, t, g, 2500); filSThud(X, t, 0.9 * g, 120, 0.22); aNoise(X, t, 0.14, { type: 'bandpass', f: 2200, f1: 700, ft: 0.12, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.12 }, X.sfx); },
  filXFinal(X, t, g) { filSThud(X, t, 1.3 * g, 95, 0.5); filSThud(X, t + 0.03, 0.8 * g, 60, 0.6); [146.83, 220, 293.66, 440].forEach((f, i) => filSString(X, t + i * 0.012, g, f, 1.1)); filSPin(X, t, 1.6 * g, 2100); aNoise(X, t, 0.4, { type: 'lowpass', f: 3800, f1: 300, ft: 0.35, q: 0.7, a: 0.001, peak: 0.7 * g, d: 0.36 }, X.sfx); for (let i = 0; i < 9; i++) filSWood(X, t + 0.16 + i * 0.05, 0.6 * g, [820, 1040, 760, 1180][i % 4]); },
});
