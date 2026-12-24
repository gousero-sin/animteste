// Delírio: sons. A carne que muda BORBULHA molhada, a pinça ESTALA seco, o tentáculo CHICOTEIA elástico, as asas
// BATEM empoeiradas, a risada é ABAFADA e deformada (sem palavras), o termômetro faz "tic", e no fim do supremo o
// vidro se RECOMPÕE (o estilhaço ao contrário).
'use strict';

const dlrP = o => (o && o.pitch) || 1;
// bolhas: blips que sobem de tom, em cima de um ruído grave e molhado
function dlrSWet(X, t, g, f, n, dur) {
  for (let i = 0; i < n; i++) { const tt = t + (i / n) * dur + Math.random() * 0.012, ff = f * (0.75 + Math.random() * 0.6); aTone(X, tt, { f: ff, f1: ff * 2.1, ft: 0.045, d: 0.05, peak: 0.16 * g, a: 0.002, type: 'sine' }, X.sfx); }
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f: 520, f1: 260, ft: dur, q: 2, a: 0.01, peak: 0.3 * g, d: dur }, X.sfx);
}
// o estalo: clique agudo e o corpo curto
function dlrSClick(X, t, g, f) {
  aNoise(X, t, 0.02, { type: 'highpass', f: 2600, q: 1, a: 0.0004, peak: 0.5 * g, d: 0.018 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.7, ft: 0.04, d: 0.05, peak: 0.12 * g, a: 0.0005, type: 'triangle' }, X.sfx);
}
// a pancada: o grave que cai e o ruído abafado
function dlrSThud(X, t, g, f, d) {
  aTone(X, t, { f, f1: f * 0.45, ft: d, d, peak: 0.5 * g, a: 0.002, type: 'sine' }, X.sfx);
  aNoise(X, t, d * 0.8, { brown: true, type: 'lowpass', f: 900, f1: 200, ft: d, q: 0.8, a: 0.002, peak: 0.35 * g, d: d * 0.8 }, X.sfx);
}
// o ar cortado: ruído de banda que varre
function dlrSSwish(X, t, g, f0, f1, d) { aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d, q: 1.6, a: d * 0.3, peak: 0.3 * g, d: d * 0.7 }, X.sfx); }
// a risada abafada: sílabas em serrote com filtro de vogal fechada, a cópia uma oitava abaixo e desafinada (deformada)
function dlrSHa(X, t, g, f, n, gap) {
  for (let i = 0; i < n; i++) {
    const tt = t + i * gap, ff = f * (1 - i * 0.05) * (1 + (Math.random() - 0.5) * 0.06);
    aTone(X, tt, { f: ff * 1.12, f1: ff * 0.82, ft: gap * 0.8, d: gap * 0.75, peak: 0.16 * g, a: 0.012, type: 'sawtooth', lp: 820, lq: 4 }, X.sfx);
    aTone(X, tt + 0.008, { f: ff * 0.5, f1: ff * 0.38, ft: gap, d: gap * 0.8, peak: 0.12 * g, a: 0.015, type: 'sawtooth', lp: 500, lq: 3, detune: 35 }, X.sfx);
    aNoise(X, tt, gap * 0.4, { type: 'bandpass', f: 1300, q: 3, a: 0.004, peak: 0.08 * g, d: gap * 0.35 }, X.sfx);
  }
}
// o tinido de vidro: parciais inarmônicas agudas
function dlrSChime(X, t, g, f, d) { for (const [m, a] of [[1, 0.1], [2.76, 0.05], [5.4, 0.025]]) aTone(X, t, { f: f * m, d: d / m ** 0.3, peak: a * g, a: 0.001, type: 'sine' }, X.sfx); }

Object.assign(SFX, {
  dlrBoil(X, t, g, o) { dlrSWet(X, t, g, 300 * dlrP(o), 9, 0.32); },
  dlrSquish(X, t, g, o) { dlrSWet(X, t, 0.8 * g, 220 * dlrP(o), 4, 0.12); dlrSThud(X, t, 0.4 * g, 160, 0.12); },
  dlrSqueeze(X, t, g) { dlrSWet(X, t, g, 180, 6, 0.3); aTone(X, t, { f: 90, f1: 140, ft: 0.3, d: 0.3, peak: 0.25 * g, a: 0.05, type: 'sawtooth', lp: 300 }, X.sfx); },
  dlrHug(X, t, g) { dlrSWet(X, t, 0.8 * g, 200, 5, 0.2); dlrSThud(X, t, 0.6 * g, 110, 0.2); },
  dlrHugEnd(X, t, g) { dlrSThud(X, t, g, 80, 0.35); dlrSWet(X, t + 0.03, g, 240, 8, 0.3); },
  dlrMelt(X, t, g, o) { aTone(X, t, { f: 420 * dlrP(o), f1: 90, ft: 0.5, d: 0.5, peak: 0.16 * g, a: 0.02, type: 'triangle', lp: 900 }, X.sfx); dlrSWet(X, t, 0.7 * g, 160, 7, 0.45); },
  dlrSplat(X, t, g) { dlrSThud(X, t, g, 70, 0.4); dlrSWet(X, t, g, 260, 12, 0.35); aNoise(X, t, 0.2, { type: 'lowpass', f: 1800, f1: 400, ft: 0.2, q: 1, a: 0.002, peak: 0.4 * g, d: 0.2 }, X.sfx); },
  dlrFlop(X, t, g) { dlrSThud(X, t, 0.6 * g, 120, 0.16); dlrSSwish(X, t, 0.5 * g, 500, 300, 0.12); },
  dlrPop(X, t, g) { aTone(X, t, { f: 700, f1: 1500, ft: 0.03, d: 0.05, peak: 0.25 * g, a: 0.001, type: 'sine' }, X.sfx); dlrSClick(X, t + 0.02, 0.6 * g, 1800); },
  dlrBlow(X, t, g) { dlrSSwish(X, t, 0.4 * g, 600, 900, 0.3); aTone(X, t + 0.08, { f: 260, f1: 340, ft: 0.4, d: 0.4, peak: 0.08 * g, a: 0.1, type: 'sine', detune: 20 }, X.sfx); },
  // a pinça, o tentáculo, as mãos e os pés
  dlrClack(X, t, g, o) { const p = dlrP(o); dlrSClick(X, t, g, 1400 * p); dlrSClick(X, t + 0.035, 0.8 * g, 1100 * p); dlrSThud(X, t, 0.35 * g, 180, 0.1); },
  dlrWhip(X, t, g) { dlrSSwish(X, t, 0.6 * g, 400, 2600, 0.14); aNoise(X, t + 0.12, 0.03, { type: 'highpass', f: 3000, q: 0.8, a: 0.0005, peak: 0.6 * g, d: 0.03 }, X.sfx); dlrSWet(X, t + 0.12, 0.3 * g, 400, 2, 0.05); },
  dlrSnap(X, t, g, o) { dlrSClick(X, t, 1.2 * g, 2200 * dlrP(o)); aNoise(X, t, 0.06, { type: 'bandpass', f: 3400, q: 2, a: 0.0005, peak: 0.25 * g, d: 0.05 }, X.sfx); },
  dlrSnapX(X, t, g) { SFX.dlrSnap(X, t, 1.2 * g); dlrSThud(X, t + 0.02, g, 60, 0.6); dlrSHa(X, t + 0.1, 0.5 * g, 150, 2, 0.12); },
  dlrSlap(X, t, g) { aNoise(X, t, 0.05, { type: 'bandpass', f: 1800, q: 0.9, a: 0.0006, peak: 0.6 * g, d: 0.05 }, X.sfx); dlrSThud(X, t, 0.3 * g, 220, 0.08); },
  dlrPalm(X, t, g) { SFX.dlrSlap(X, t, g); dlrSThud(X, t, 0.4 * g, 140, 0.14); },
  dlrScratch(X, t, g) { for (let i = 0; i < 3; i++) dlrSSwish(X, t + i * 0.025, 0.5 * g, 2200, 4200, 0.06); },
  dlrKick(X, t, g) { dlrSThud(X, t, g, 140, 0.16); aNoise(X, t, 0.04, { type: 'bandpass', f: 1200, q: 1, a: 0.0006, peak: 0.4 * g, d: 0.04 }, X.sfx); },
  dlrThud(X, t, g) { dlrSThud(X, t, g, 100, 0.22); },
  dlrSweep(X, t, g) { dlrSSwish(X, t, 0.7 * g, 300, 900, 0.2); dlrSThud(X, t + 0.1, 0.5 * g, 120, 0.12); },
  dlrTailSlam(X, t, g) { dlrSSwish(X, t, 0.5 * g, 300, 1400, 0.12); dlrSThud(X, t + 0.1, 1.2 * g, 60, 0.5); aNoise(X, t + 0.1, 0.4, { brown: true, type: 'lowpass', f: 500, q: 0.8, a: 0.004, peak: 0.4 * g, d: 0.4 }, X.sfx); },
  // asas e mariposas: o bater empoeirado (ruído grave em pulsos) e o pó que chia
  dlrFlap(X, t, g, o) { const p = dlrP(o); for (let i = 0; i < 2; i++) aNoise(X, t + i * 0.11, 0.1, { type: 'lowpass', f: 700 * p, f1: 250, ft: 0.1, q: 1.2, a: 0.02, peak: 0.4 * g, d: 0.08 }, X.sfx); aNoise(X, t, 0.3, { type: 'highpass', f: 5000, q: 0.7, a: 0.05, peak: 0.05 * g, d: 0.25 }, X.sfx); },
  dlrWing(X, t, g) { SFX.dlrFlap(X, t, g); dlrSThud(X, t, 0.4 * g, 150, 0.12); },
  dlrMoth(X, t, g) { for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.04, 0.035, { type: 'bandpass', f: 900 + i * 120, q: 2, a: 0.005, peak: 0.18 * g, d: 0.03 }, X.sfx); },
  dlrDive(X, t, g) { dlrSSwish(X, t, 0.8 * g, 1600, 300, 0.35); SFX.dlrFlap(X, t, 0.6 * g); },
  // febre: o calor, o termômetro, o vidro
  dlrHeat(X, t, g) { aNoise(X, t, 0.5, { type: 'bandpass', f: 400, f1: 1400, ft: 0.5, q: 0.9, a: 0.1, peak: 0.3 * g, d: 0.35 }, X.sfx); aTone(X, t, { f: 55, f1: 80, ft: 0.5, d: 0.5, peak: 0.3 * g, a: 0.06, type: 'sawtooth', lp: 220 }, X.sfx); },
  dlrTic(X, t, g, o) { const p = dlrP(o); dlrSClick(X, t, 0.7 * g, 3200 * p); dlrSChime(X, t + 0.005, 0.6 * g, 2400 * p, 0.25); },
  dlrThermo(X, t, g) { SFX.dlrGlass(X, t, 0.8 * g); SFX.dlrHeat(X, t + 0.04, 0.6 * g); },
  dlrGlass(X, t, g, o) { const p = dlrP(o); aNoise(X, t, 0.12, { type: 'highpass', f: 3500, q: 0.8, a: 0.0005, peak: 0.5 * g, d: 0.11 }, X.sfx); for (let i = 0; i < 4; i++) dlrSChime(X, t + i * 0.03, 0.5 * g, (1900 + i * 430) * p, 0.4); },
  dlrEcho(X, t, g) { dlrSChime(X, t, 0.4 * g, 700, 0.5); aTone(X, t + 0.04, { f: 350, f1: 330, ft: 0.4, d: 0.4, peak: 0.1 * g, a: 0.02, type: 'sine', detune: 25 }, X.sfx); },
  dlrGlitch(X, t, g) { for (let i = 0; i < 5; i++) aTone(X, t + i * 0.022, { f: 220 * (1 + (i % 3)), d: 0.018, peak: 0.12 * g, a: 0.001, type: 'square', lp: 2400 }, X.sfx); },
  // a risada
  dlrGiggle(X, t, g, o) { dlrSHa(X, t, 0.7 * g, 260 * dlrP(o), 3, 0.085); },
  dlrLaugh(X, t, g, o) { dlrSHa(X, t, g, 190 * dlrP(o), 5, 0.12); },
  dlrLaughHi(X, t, g) { dlrSHa(X, t, g, 230, 7, 0.1); dlrSHa(X, t + 0.05, 0.5 * g, 115, 4, 0.18); },
  // o supremo: a tela derrete (o zumbido cai), o vidro volta inteiro (o estilhaço ao contrário) e o golpe final
  dlrXMelt(X, t, g) {
    for (const [f, a] of [[330, 0.14], [494, 0.09], [262, 0.1]]) aTone(X, t, { f, f1: f * 0.35, ft: 2.4, d: 1.4, hold: 1, peak: a * g, a: 0.08, type: 'triangle', lp: 1400, detune: 12 }, X.sfx);
    dlrSWet(X, t + 0.3, 0.6 * g, 140, 14, 1.4);
  },
  dlrXGlass(X, t, g) {
    aNoise(X, t, 0.5, { type: 'highpass', f: 2600, f1: 6000, ft: 0.5, q: 0.7, a: 0.45, peak: 0.35 * g, d: 0.04 }, X.sfx);
    for (let i = 0; i < 7; i++) dlrSChime(X, t + 0.05 + i * 0.06, 0.5 * g, 900 * 2 ** (i / 4), 0.5);
    dlrSChime(X, t + 0.5, g, 1760, 1.4);
  },
  dlrXFinal(X, t, g) { dlrSThud(X, t, 1.3 * g, 50, 0.9); SFX.dlrGlass(X, t + 0.02, g, { pitch: 0.7 }); dlrSWet(X, t + 0.05, g, 200, 14, 0.5); dlrSHa(X, t + 0.3, 0.6 * g, 200, 4, 0.12); },
});
