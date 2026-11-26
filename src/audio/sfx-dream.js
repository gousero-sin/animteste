// Sons do Senhor do Sono: areia em todas as densidades (chiado fino, grão que bate, a massa que desaba), asas de mariposa, a ampulheta de
// vidro, portas no vazio, um bocejo sem boca e o acorde do Sonhar. O supremo tem um grave que quase não se ouve e, no meio, o silêncio.
'use strict';

// chiado de areia correndo: ruído agudo que abre e fecha
function snoSandHiss(X, t, g, dur, f = 5200, q = 0.7) {
  aNoise(X, t, dur, { type: 'bandpass', f, f1: f * 0.7, ft: dur, q, a: dur * 0.3, peak: 0.12 * g, d: dur * 0.7 }, X.sfx);
  aNoise(X, t + dur * 0.1, dur, { type: 'highpass', f: 7000, q: 0.6, a: dur * 0.3, peak: 0.05 * g, d: dur * 0.6 }, X.sfx);
}
// uma nota de vidro: parciais que não são harmônicas, longas e finas
function snoGlassNote(X, t, g, f, d = 1.2) {
  [1, 2.76, 5.4].forEach((m, i) => aTone(X, t, { f: f * m, d: d / (1 + i * 0.6), peak: (0.09 * g) / (1 + i), a: 0.004 }, X.sfx));
}

Object.assign(SFX, {
  snoFlick(X, t, g) {
    aNoise(X, t, 0.06, { type: 'bandpass', f: 3800, f1: 1500, ft: 0.05, q: 1, a: 0.001, peak: 0.34 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 240, f1: 110, ft: 0.05, d: 0.08, peak: 0.34 * g, a: 0.001 }, X.sfx);
  },
  snoSandHit(X, t, g) {
    SFX.snoFlick(X, t, 0.9 * g);
    snoSandHiss(X, t + 0.02, 1.2 * g, 0.16);
  },
  snoSleeve(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 900, f1: 2200, ft: 0.1, q: 0.9, a: 0.01, peak: 0.24 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.06, { f: 170, f1: 80, ft: 0.05, d: 0.08, peak: 0.34 * g, a: 0.001 }, X.sfx);
  },
  snoKick(X, t, g) {
    aTone(X, t, { f: 130, f1: 56, ft: 0.09, d: 0.15, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'lowpass', f: 1400, f1: 400, ft: 0.05, q: 0.8, a: 0.001, peak: 0.3 * g, d: 0.06 }, X.sfx);
  },
  snoBurst(X, t, g) {
    aTone(X, t, { f: 180, f1: 64, ft: 0.12, d: 0.2, peak: 0.42 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'highpass', f: 2600, q: 0.6, a: 0.002, peak: 0.3 * g, d: 0.28 }, X.sfx);
  },
  // massa de areia caindo de uma vez
  snoSlam(X, t, g) {
    aTone(X, t, { f: 92, f1: 36, ft: 0.2, d: 0.34, peak: 0.72 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.42, { type: 'lowpass', f: 2400, f1: 500, ft: 0.34, q: 0.7, a: 0.003, peak: 0.42 * g, d: 0.38 }, X.sfx);
    snoSandHiss(X, t + 0.06, 1.3 * g, 0.5, 4200);
  },
  snoBlade(X, t, g) {
    aNoise(X, t, 0.14, { type: 'highpass', f: 3000, q: 1, a: 0.002, peak: 0.34 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 110, f1: 50, ft: 0.1, d: 0.16, peak: 0.5 * g, a: 0.001 }, X.sfx);
  },
  snoSweep(X, t, g) {
    aNoise(X, t, 0.34, { type: 'bandpass', f: 500, f1: 2800, ft: 0.3, q: 0.7, a: 0.05, peak: 0.34 * g, d: 0.26 }, X.sfx);
    aTone(X, t + 0.16, { f: 120, f1: 54, ft: 0.1, d: 0.18, peak: 0.42 * g, a: 0.002 }, X.sfx);
  },
  snoHiss(X, t, g) { snoSandHiss(X, t, g * 1.4, 0.42); },
  // o sopro do punhado
  snoBlow(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 800, f1: 3000, ft: 0.4, q: 0.6, a: 0.08, peak: 0.24 * g, d: 0.4 }, X.sfx);
    snoSandHiss(X, t + 0.1, g, 0.6);
  },
  // asas: batidas muito rápidas em ruído abafado
  snoMoth(X, t, g) {
    for (let i = 0; i < 9; i++) aNoise(X, t + i * 0.034, 0.024, { type: 'bandpass', f: 720 + (i % 2) * 180, q: 1.6, a: 0.002, peak: 0.1 * g * (1 - i / 14), d: 0.02 }, X.sfx);
  },
  snoMothHit(X, t, g) {
    SFX.snoMoth(X, t, 1.3 * g);
    aTone(X, t, { f: 300, f1: 120, ft: 0.08, d: 0.14, peak: 0.34 * g, a: 0.001 }, X.sfx);
    snoGlassNote(X, t + 0.02, 0.5 * g, 880, 0.5);
  },
  snoWhirl(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 400, f1: 3200, ft: 0.46, q: 1.8, a: 0.04, peak: 0.34 * g, d: 0.44 }, X.sfx);
    aTone(X, t, { f: 90, f1: 220, ft: 0.4, d: 0.42, peak: 0.2 * g, a: 0.02 }, X.sfx);
  },
  // a areia que engole: um grave que afunda e o chiado girando
  snoZone(X, t, g) {
    aTone(X, t, { f: 110, f1: 44, ft: 0.5, d: 0.6, peak: 0.34 * g, a: 0.04 }, X.sfx);
    snoSandHiss(X, t, g, 0.8, 2600);
  },
  snoBite(X, t, g) {
    aTone(X, t, { f: 140, f1: 42, ft: 0.08, d: 0.16, peak: 0.7 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1800, q: 2, a: 0.001, peak: 0.34 * g, d: 0.08 }, X.sfx);
  },
  snoGrip(X, t, g) {
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1500, f1: 500, ft: 0.16, q: 1, a: 0.01, peak: 0.34 * g, d: 0.18 }, X.sfx);
    aTone(X, t, { f: 76, f1: 54, ft: 0.16, d: 0.2, peak: 0.4 * g, a: 0.006 }, X.sfx);
    snoSandHiss(X, t, g, 0.34, 3400);
  },
  snoStep(X, t, g) {
    aTone(X, t, { f: 160, f1: 90, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001 }, X.sfx);
    snoSandHiss(X, t, 0.8 * g, 0.2, 4400);
  },
  // desfazer-se e voltar
  snoLeave(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 3400, f1: 900, ft: 0.46, q: 0.7, a: 0.02, peak: 0.26 * g, d: 0.46 }, X.sfx);
    aTone(X, t, { f: 300, f1: 90, ft: 0.4, d: 0.42, peak: 0.12 * g, a: 0.01 }, X.sfx);
  },
  snoReturn(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 900, f1: 3800, ft: 0.26, q: 0.7, a: 0.14, peak: 0.26 * g, d: 0.14 }, X.sfx);
    aTone(X, t + 0.22, { f: 150, f1: 80, ft: 0.06, d: 0.1, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // portas
  snoDoorKnock(X, t, g) {
    [0, 0.09].forEach(d => aTone(X, t + d, { f: 210, f1: 120, ft: 0.03, d: 0.06, peak: 0.42 * g, a: 0.001 }, X.sfx));
  },
  snoDoorOpen(X, t, g) {
    aTone(X, t, { f: 240, f1: 340, ft: 0.3, type: 'sawtooth', d: 0.34, peak: 0.03 * g, a: 0.04 }, X.sfx);
    aNoise(X, t, 0.34, { type: 'bandpass', f: 500, f1: 1200, ft: 0.3, q: 2, a: 0.06, peak: 0.12 * g, d: 0.26 }, X.sfx);
    snoGlassNote(X, t + 0.1, 0.5 * g, 523, 0.7);
  },
  snoDoorSlam(X, t, g) {
    aTone(X, t, { f: 104, f1: 44, ft: 0.12, d: 0.22, peak: 0.7 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.09, { type: 'lowpass', f: 2200, q: 0.8, a: 0.001, peak: 0.42 * g, d: 0.08 }, X.sfx);
  },
  // ampulheta: vidro e areia
  snoChime(X, t, g) { snoGlassNote(X, t, g, 659, 1.5); snoGlassNote(X, t + 0.16, 0.7 * g, 988, 1.3); },
  snoGlassTick(X, t, g) { snoGlassNote(X, t, 0.9 * g, 1320, 0.26); aNoise(X, t, 0.04, { type: 'highpass', f: 4000, q: 0.7, a: 0.001, peak: 0.12 * g, d: 0.03 }, X.sfx); },
  snoGlassTurn(X, t, g) { SFX.snoSlam(X, t, 0.8 * g); snoGlassNote(X, t, g, 392, 1.1); snoGlassNote(X, t + 0.06, 0.8 * g, 784, 0.9); },
  snoHourFlip(X, t, g) {
    aTone(X, t, { f: 58, f1: 42, ft: 1, d: 1.1, peak: 0.42 * g, a: 0.12 }, X.sfx);
    aNoise(X, t, 1.1, { type: 'bandpass', f: 300, f1: 900, ft: 1, q: 3, a: 0.2, peak: 0.14 * g, d: 0.8 }, X.sfx);
    snoGlassNote(X, t + 0.5, 0.8 * g, 294, 1.5);
    snoSandHiss(X, t + 0.4, 1.3 * g, 0.9, 3800);
  },
  // o bocejo sem boca: um formante que abre e desce
  snoYawn(X, t, g) {
    aNoise(X, t, 0.8, { type: 'bandpass', f: 900, f1: 340, ft: 0.7, q: 4, a: 0.2, peak: 0.1 * g, d: 0.56 }, X.sfx);
    aTone(X, t, { f: 196, f1: 130, ft: 0.7, d: 0.78, peak: 0.08 * g, a: 0.18 }, X.sfx);
  },
  snoNap(X, t, g) {
    snoGlassNote(X, t, 0.9 * g, 392, 1.6);
    snoGlassNote(X, t + 0.22, 0.7 * g, 311, 1.8);
    SFX.snoYawn(X, t + 0.1, g);
  },
  snoSnore(X, t, g) {
    aNoise(X, t, 0.5, { type: 'lowpass', f: 400, q: 3, a: 0.16, peak: 0.16 * g, d: 0.32 }, X.sfx);
    aTone(X, t, { f: 66, f1: 80, ft: 0.4, d: 0.46, peak: 0.1 * g, a: 0.12 }, X.sfx);
  },
  snoWake(X, t, g) {
    aTone(X, t, { f: 180, f1: 720, ft: 0.1, d: 0.16, peak: 0.24 * g, a: 0.002 }, X.sfx);
    snoGlassNote(X, t, 0.8 * g, 1175, 0.4);
  },
  // a reserva cobrada: um baque com o vidro por cima
  snoPay(X, t, g) {
    SFX.snoSlam(X, t, g);
    snoGlassNote(X, t, g, 196, 1.4);
    snoGlassNote(X, t + 0.01, 0.8 * g, 233, 1.2);
  },
  // a entrada no Sonhar: um acorde parado e muito largo
  snoRealm(X, t, g) {
    [146.8, 220, 293.7, 440].forEach((f, i) => aTone(X, t + i * 0.08, { f, d: 2.2, peak: 0.07 * g, a: 0.4 }, X.sfx));
    aTone(X, t, { f: 73, f1: 55, ft: 1.6, d: 2.0, peak: 0.26 * g, a: 0.2 }, X.sfx);
    snoSandHiss(X, t, 1.6 * g, 1.6, 3000);
    snoGlassNote(X, t + 0.3, 0.9 * g, 880, 2);
  },
  snoShatter(X, t, g) {
    [2600, 3400, 4300, 5300, 6400, 7800].forEach((f, i) => aTone(X, t + i * 0.014, { f, f1: f * 0.9, ft: 0.1, d: 0.16 + i * 0.03, peak: 0.1 * g, a: 0.0005 }, X.sfx));
    aNoise(X, t, 0.4, { type: 'highpass', f: 3400, q: 0.7, a: 0.001, peak: 0.42 * g, d: 0.38 }, X.sfx);
    aTone(X, t, { f: 120, f1: 46, ft: 0.16, d: 0.26, peak: 0.5 * g, a: 0.001 }, X.sfx);
  },
  // supremo
  snoXGrab(X, t, g) { SFX.snoBurst(X, t, g); snoSandHiss(X, t, 1.6 * g, 0.7); },
  snoDrone(X, t, g) {
    aTone(X, t, { f: 49, f1: 41, ft: 2.4, d: 2.6, peak: 0.24 * g, a: 0.5 }, X.sfx);
    aTone(X, t, { f: 98, f1: 82, ft: 2.4, d: 2.4, peak: 0.07 * g, a: 0.7 }, X.sfx);
  },
  snoFall(X, t, g) {
    aNoise(X, t, 1.7, { type: 'bandpass', f: 300, f1: 1400, ft: 1.6, q: 0.9, a: 0.4, peak: 0.14 * g, d: 1.3 }, X.sfx);
    aTone(X, t, { f: 110, f1: 62, ft: 1.6, d: 1.7, peak: 0.1 * g, a: 0.3 }, X.sfx);
  },
  snoStars(X, t, g) {
    [1568, 1976, 2349, 2794, 3136].forEach((f, i) => aTone(X, t + i * 0.2, { f, d: 0.9, peak: 0.022 * g, a: 0.02 }, X.sfx));
  },
  // os olhos: um único acorde curto e enorme depois do silêncio
  snoEyes(X, t, g) {
    [73.4, 110, 220, 277, 440, 554].forEach(f => aTone(X, t, { f, d: 1.6, peak: 0.1 * g, a: 0.01 }, X.sfx));
    aNoise(X, t, 0.3, { type: 'highpass', f: 2600, q: 0.7, a: 0.001, peak: 0.2 * g, d: 0.26 }, X.sfx);
  },
  // o golpe seco: um estalo, nada de cauda
  snoXSnap(X, t, g) {
    aNoise(X, t, 0.018, { type: 'highpass', f: 1800, q: 0.7, a: 0.0005, peak: 0.9 * g, d: 0.016 }, X.sfx);
    aTone(X, t, { f: 300, f1: 60, ft: 0.05, d: 0.09, peak: 0.9 * g, a: 0.0006 }, X.sfx);
  },
});
