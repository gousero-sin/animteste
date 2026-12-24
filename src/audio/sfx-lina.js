// Lina: sons. O PAPEL é ruído agudo em rajadas curtas (o estalo seco da folha que dobra, o farfalhar que se arrasta),
// o BAMBU das varetas é um toque oco de madeira (tons triangulares curtos com o ressoar do gomo), a BOLSA de couro é
// um baque abafado (ruído marrom em passa-baixa), o VENTO da pipa é um passa-banda que sobe, o ASSOBIO da abertura é
// um seno que desliza para cima com vibrato, o LACRE de cera é um baque grave com o clique do carimbo. O corpo dela é
// leve: os chutes estalam mais do que pesam.
'use strict';

const lnaPitch = o => (o && o.pitch ? o.pitch : 1);
// a folha que estala: um clique agudo de papel e o rasgo curto
function lnaCrack(X, t, g, f = 3800) {
  aNoise(X, t, 0.03, { type: 'highpass', f, q: 0.9, a: 0.0004, peak: 0.42 * g, d: 0.028 }, X.sfx);
  aNoise(X, t + 0.006, 0.05, { type: 'bandpass', f: f * 0.6, q: 2.2, a: 0.001, peak: 0.18 * g, d: 0.045 }, X.sfx);
}
// o farfalhar: o papel que se arrasta (várias rajadas pequenas)
function lnaRustleNoise(X, t, g, dur = 0.22, n = 5) {
  for (let i = 0; i < n; i++) aNoise(X, t + i * dur / n, dur / n * 1.4, { type: 'bandpass', f: 2600 + (i % 3) * 700, q: 1.4, a: 0.002, peak: (0.16 - i * 0.015) * g, d: dur / n }, X.sfx);
}
// a vareta de bambu: o toque oco de madeira
function lnaWood(X, t, g, f = 720) {
  aTone(X, t, { f, f1: f * 0.82, ft: 0.05, d: 0.07, peak: 0.34 * g, a: 0.0006, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2.7, d: 0.035, peak: 0.1 * g, a: 0.0004, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 1.6, q: 4, a: 0.0005, peak: 0.16 * g, d: 0.03 }, X.sfx);
}
// o baque do corpo: grave curto (o golpe que entra)
function lnaThump(X, t, g, f = 150) {
  aTone(X, t, { f, f1: f * 0.45, ft: 0.08, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 1400, q: 0.8, a: 0.001, peak: 0.24 * g, d: 0.05 }, X.sfx);
}
// o couro da bolsa: baque abafado, ruído marrom
function lnaLeather(X, t, g, dur = 0.12) {
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f: 900, f1: 300, ft: dur, q: 0.8, a: 0.002, peak: 0.5 * g, d: dur * 0.9 }, X.sfx);
  aTone(X, t, { f: 110, f1: 60, ft: 0.1, d: 0.14, peak: 0.4 * g, a: 0.002 }, X.sfx);
}
// o pano da jaqueta estalando no chute
function lnaCloth(X, t, g) { aNoise(X, t, 0.06, { type: 'bandpass', f: 1500, f1: 900, ft: 0.05, q: 1.2, a: 0.001, peak: 0.22 * g, d: 0.05 }, X.sfx); }
// o vento da pipa: passa-banda que sobe (ou desce)
function lnaGust(X, t, g, dur = 0.3, f0 = 500, f1 = 1800) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.9, q: 1.1, a: dur * 0.3, peak: 0.28 * g, d: dur * 0.7 }, X.sfx);
}

Object.assign(SFX, {
  // ---- golpes de mão: a palma seca, o tapa, o cotovelo ----
  lnaPalm(X, t, g, o) { lnaThump(X, t, 0.7 * g, 190 * lnaPitch(o)); lnaCrack(X, t, 0.35 * g, 3200); },
  lnaSlap(X, t, g, o) { aNoise(X, t, 0.04, { type: 'highpass', f: 1800 * lnaPitch(o), q: 0.8, a: 0.0004, peak: 0.55 * g, d: 0.035 }, X.sfx); lnaThump(X, t, 0.35 * g, 220); },
  lnaElbow(X, t, g, o) { lnaThump(X, t, 0.9 * g, 160 * lnaPitch(o)); lnaCloth(X, t, 0.6 * g); },
  // ---- a vareta de bambu ----
  lnaRod(X, t, g, o) { lnaWood(X, t, g, 760 * lnaPitch(o)); lnaThump(X, t + 0.004, 0.45 * g, 200); },
  lnaRodLow(X, t, g, o) { lnaWood(X, t, 0.9 * g, 540 * lnaPitch(o)); lnaThump(X, t, 0.5 * g, 140); aNoise(X, t, 0.12, { brown: true, type: 'lowpass', f: 700, q: 0.7, a: 0.003, peak: 0.2 * g, d: 0.1 }, X.sfx); },
  // ---- a bolsa ----
  lnaBag(X, t, g, o) { lnaLeather(X, t, g, 0.12); lnaRustleNoise(X, t + 0.01, 0.5 * g, 0.12, 3); void o; },
  lnaBagHeavy(X, t, g) { lnaLeather(X, t, 1.2 * g, 0.2); lnaThump(X, t, 0.8 * g, 110); lnaRustleNoise(X, t + 0.02, 0.7 * g, 0.2, 5); },
  // ---- pernas ----
  lnaKick(X, t, g, o) { lnaThump(X, t, 0.8 * g, 170 * lnaPitch(o)); lnaCloth(X, t, 0.7 * g); },
  lnaHeel(X, t, g) { lnaThump(X, t, 1 * g, 130); aTone(X, t, { f: 80, f1: 45, ft: 0.1, d: 0.16, peak: 0.4 * g, a: 0.002 }, X.sfx); lnaCloth(X, t, 0.5 * g); },
  lnaKnee(X, t, g, o) { lnaThump(X, t, 1 * g, 150 * lnaPitch(o)); lnaCloth(X, t + 0.005, 0.5 * g); },
  lnaSweep(X, t, g) { aNoise(X, t, 0.16, { brown: true, type: 'lowpass', f: 1200, f1: 500, ft: 0.14, q: 0.8, a: 0.004, peak: 0.35 * g, d: 0.14 }, X.sfx); lnaThump(X, t + 0.02, 0.6 * g, 160); },
  lnaSweepHeavy(X, t, g) { SFX.lnaSweep(X, t, 1.2 * g); lnaWood(X, t + 0.01, 0.6 * g, 600); lnaGust(X, t, 0.5 * g, 0.22, 900, 400); },
  lnaFlyKick(X, t, g) { lnaGust(X, t - 0.04, 0.5 * g, 0.12, 700, 2000); lnaThump(X, t, 1.1 * g, 140); lnaCloth(X, t, 0.8 * g); },
  // ---- o carimbo e o pisão ----
  lnaStomp(X, t, g) { lnaThump(X, t, 1 * g, 120); aNoise(X, t, 0.14, { brown: true, type: 'lowpass', f: 600, q: 0.7, a: 0.002, peak: 0.36 * g, d: 0.12 }, X.sfx); },
  lnaStampHeavy(X, t, g) { SFX.lnaStomp(X, t, 1.1 * g); SFX.lnaSeal(X, t + 0.01, 0.8 * g); },
  // ---- papel ----
  lnaPaper(X, t, g, o) { lnaCrack(X, t, g, 4000 * lnaPitch(o)); lnaThump(X, t, 0.35 * g, 230); },
  lnaPaperCut(X, t, g, o) { aNoise(X, t, 0.08, { type: 'highpass', f: 2600 * lnaPitch(o), f1: 6000, ft: 0.07, q: 1.5, a: 0.001, peak: 0.42 * g, d: 0.07 }, X.sfx); lnaThump(X, t + 0.01, 0.5 * g, 180); },
  lnaWhoosh(X, t, g) { lnaGust(X, t, 0.7 * g, 0.18, 600, 2200); },
  lnaWindHit(X, t, g) { lnaGust(X, t - 0.02, 0.8 * g, 0.24, 400, 1600); lnaThump(X, t, 0.6 * g, 150); lnaCrack(X, t + 0.01, 0.4 * g, 3000); },
  // ---- a rasante e o mergulho ----
  lnaGlideHit(X, t, g) { lnaGust(X, t - 0.05, 0.7 * g, 0.16, 900, 2600); lnaThump(X, t, 1.1 * g, 140); lnaCrack(X, t, 0.6 * g, 3400); lnaWood(X, t + 0.01, 0.5 * g, 680); },
  lnaDiveHit(X, t, g) { lnaThump(X, t, 1.2 * g, 110); aTone(X, t, { f: 70, f1: 38, ft: 0.14, d: 0.2, peak: 0.5 * g, a: 0.002 }, X.sfx); lnaCrack(X, t + 0.01, 0.5 * g, 2800); },
  // ---- a carta ----
  lnaLetterHit(X, t, g) { lnaCrack(X, t, 0.9 * g, 4200); lnaThump(X, t, 0.6 * g, 200); },
  lnaLetterBlast(X, t, g) {
    lnaCrack(X, t, 1.1 * g, 3600); lnaRustleNoise(X, t + 0.01, 0.9 * g, 0.3, 7); lnaThump(X, t, 1 * g, 120);
    aTone(X, t, { f: 60, f1: 34, ft: 0.2, d: 0.3, peak: 0.45 * g, a: 0.003 }, X.sfx);
  },
  // ---- o supremo ----
  lnaXKnee(X, t, g) { lnaThump(X, t, 1.2 * g, 140); lnaCloth(X, t, 0.7 * g); SFX.lnaWhistle(X, t + 0.04, 0.5 * g); },
  lnaKiteTap(X, t, g, o) { lnaWood(X, t, 0.8 * g, 900 * lnaPitch(o)); aNoise(X, t, 0.12, { type: 'bandpass', f: 1600 * lnaPitch(o), f1: 700, ft: 0.1, q: 3, a: 0.001, peak: 0.24 * g, d: 0.1 }, X.sfx); lnaThump(X, t, 0.6 * g, 170); },
  lnaXFinal(X, t, g) {
    SFX.lnaSeal(X, t, 1.3 * g); lnaThump(X, t, 1.3 * g, 90); lnaRustleNoise(X, t + 0.02, 1 * g, 0.45, 9);
    aTone(X, t, { f: 52, f1: 30, ft: 0.4, d: 0.6, peak: 0.6 * g, a: 0.004 }, X.sfx);
    lnaGust(X, t + 0.05, 0.6 * g, 0.6, 1800, 300);
  },
  // ---- a mecânica e a apresentação ----
  // o estalo de uma vareta (cada limiar da queda)
  lnaSnap(X, t, g, o) { lnaWood(X, t, 0.8 * g, 1100 * lnaPitch(o)); lnaCrack(X, t + 0.004, 0.4 * g, 5000); },
  // o assobio direcional da abertura: o seno desliza para cima
  lnaWhistle(X, t, g, o) {
    const p = lnaPitch(o), pan = o && o.pan ? clamp(o.pan, -0.8, 0.8) : 0;
    aTone(X, t, { f: 900 * p, f1: 2100 * p, ft: 0.2, d: 0.26, peak: 0.16 * g, a: 0.02, type: 'sine', pan }, X.sfx);
    aTone(X, t + 0.01, { f: 1800 * p, f1: 4200 * p, ft: 0.2, d: 0.2, peak: 0.04 * g, a: 0.02, type: 'sine', pan }, X.sfx);
    lnaGust(X, t, 0.5 * g, 0.28, 700, 2600);
  },
  // o pouso seco de papel amassado
  lnaCrumple(X, t, g) { lnaRustleNoise(X, t, 1 * g, 0.18, 6); lnaCrack(X, t, 0.6 * g, 2600); lnaThump(X, t, 0.4 * g, 160); },
  // a pipa batendo (abre e fecha)
  lnaFlap(X, t, g) { aNoise(X, t, 0.07, { type: 'bandpass', f: 1300, f1: 2400, ft: 0.05, q: 1.6, a: 0.004, peak: 0.24 * g, d: 0.06 }, X.sfx); aNoise(X, t + 0.07, 0.06, { type: 'bandpass', f: 1800, q: 1.6, a: 0.004, peak: 0.14 * g, d: 0.05 }, X.sfx); },
  lnaUnfold(X, t, g) { lnaRustleNoise(X, t, 0.8 * g, 0.16, 4); lnaWood(X, t + 0.12, 0.5 * g, 980); },
  lnaClose(X, t, g) { lnaWood(X, t, 0.6 * g, 820); lnaCrack(X, t + 0.02, 0.4 * g, 3400); },
  // a carta que sai voando
  lnaThrow(X, t, g) { lnaGust(X, t, 0.6 * g, 0.16, 1200, 3400); lnaCrack(X, t, 0.3 * g, 4400); },
  lnaEnvelope(X, t, g) { lnaRustleNoise(X, t, 0.7 * g, 0.2, 4); },
  // o lacre de cera: baque grave e o clique do carimbo
  lnaSeal(X, t, g) {
    aTone(X, t, { f: 120, f1: 70, ft: 0.08, d: 0.14, peak: 0.55 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.02, { type: 'highpass', f: 3000, q: 1, a: 0.0003, peak: 0.3 * g, d: 0.018 }, X.sfx);
  },
  lnaWind(X, t, g) { lnaGust(X, t, 0.7 * g, 0.5, 300, 1200); },
  lnaStep(X, t, g) { lnaThump(X, t, 0.35 * g, 210); lnaRustleNoise(X, t, 0.2 * g, 0.06, 2); },
  lnaRustle(X, t, g) { lnaRustleNoise(X, t, 0.6 * g, 0.24, 6); },
});
