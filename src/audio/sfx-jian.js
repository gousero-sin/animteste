// Sons da Cultivadora das Espadas Voadoras: o canto metálico da jian (parciais inarmônicas de aço que tocam e somem), o assobio
// da espada voando, o baque seco de cravar e a vibração depois, o zumbido da volta, o tilintar de quando ela chega na órbita, o
// sopro das mangas, o toque do dedo-espada, o anel de choque do Círculo. No supremo: cordas de guqin dedilhadas, o sino distante,
// o vento do alto, o acorde das mil lâminas e a espada do céu descendo.
'use strict';

// o anel do aço: parciais inarmônicas que decaem em tempos diferentes
function feiRing(X, t, g, f = 1800, d = 0.6, pan = 0) {
  [[1, 1], [2.32, 0.55], [3.86, 0.34], [5.4, 0.2]].forEach(([m, k], i) => {
    aTone(X, t, { f: f * m, f1: f * m * 0.996, ft: d, d: d * (1 - i * 0.18), peak: 0.12 * g * k, a: 0.001, pan }, X.sfx);
  });
}
// o sopro de qi: ruído claro que sobe
function feiAir(X, t, g, dur, f0, f1, q = 1.4) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur, q, a: dur * 0.3, peak: 0.3 * g, d: dur * 0.7 }, X.sfx);
}
// uma corda de guqin
function feiPluck(X, t, f, g, bend = 0) { pluck(X, t, f, 0.5 * g, { dur: 2.6, bright: 0.42, bend, dest: X.sfx }); }

Object.assign(SFX, {
  // dedo-espada: toque seco com um fio de qi
  feiTap(X, t, g) {
    aTone(X, t, { f: 240, f1: 110, ft: 0.05, d: 0.07, peak: 0.42 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'highpass', f: 2200, q: 0.7, a: 0.001, peak: 0.3 * g, d: 0.05 }, X.sfx);
    feiRing(X, t + 0.01, 0.35 * g, 2600, 0.18);
  },
  feiQi(X, t, g) { feiAir(X, t, 0.6 * g, 0.18, 1200, 3600, 2.4); feiRing(X, t + 0.04, 0.25 * g, 3100, 0.2); },
  // a manga larga cortando o ar: pano grosso
  feiSleeve(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 500, f1: 1400, ft: 0.18, q: 0.8, a: 0.03, peak: 0.36 * g, d: 0.18 }, X.sfx);
    aNoise(X, t + 0.05, 0.12, { type: 'lowpass', f: 900, q: 0.6, a: 0.01, peak: 0.16 * g, d: 0.1 }, X.sfx);
  },
  // a espada sai da órbita para a mão: o anel subindo
  feiDraw(X, t, g) {
    aNoise(X, t, 0.16, { type: 'highpass', f: 3000, f1: 6000, ft: 0.14, q: 0.9, a: 0.02, peak: 0.2 * g, d: 0.14 }, X.sfx);
    feiRing(X, t + 0.06, 0.6 * g, 1500, 0.55);
  },
  feiSwish(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 900, f1: 4200, ft: 0.16, q: 1.8, a: 0.02, peak: 0.42 * g, d: 0.16 }, X.sfx);
  },
  feiSlash(X, t, g) {
    SFX.feiSwish(X, t, 0.8 * g);
    aNoise(X, t + 0.03, 0.08, { type: 'highpass', f: 3200, q: 0.8, a: 0.001, peak: 0.42 * g, d: 0.07 }, X.sfx);
    aTone(X, t + 0.03, { f: 190, f1: 80, ft: 0.08, d: 0.1, peak: 0.36 * g, a: 0.001 }, X.sfx);
    feiRing(X, t + 0.03, 0.5 * g, 2100, 0.35);
  },
  feiSlashBig(X, t, g) {
    SFX.feiSlash(X, t, g);
    aTone(X, t + 0.03, { f: 120, f1: 40, ft: 0.22, d: 0.3, peak: 0.55 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.03, 0.4, { type: 'lowpass', f: 2400, f1: 500, ft: 0.35, q: 0.7, a: 0.004, peak: 0.3 * g, d: 0.35 }, X.sfx);
    feiRing(X, t + 0.05, 0.7 * g, 1300, 0.9);
  },
  feiThrust(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 2600, f1: 900, ft: 0.12, q: 2, a: 0.004, peak: 0.45 * g, d: 0.12 }, X.sfx);
    aTone(X, t + 0.02, { f: 160, f1: 60, ft: 0.12, d: 0.16, peak: 0.5 * g, a: 0.001 }, X.sfx);
    feiRing(X, t + 0.02, 0.6 * g, 2400, 0.5);
  },
  feiStab(X, t, g) {
    aNoise(X, t, 0.06, { type: 'highpass', f: 2600, q: 0.8, a: 0.001, peak: 0.34 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 210, f1: 100, ft: 0.05, d: 0.07, peak: 0.34 * g, a: 0.001 }, X.sfx);
    feiRing(X, t + 0.01, 0.4 * g, 2800, 0.22);
  },
  feiKick(X, t, g) {
    aTone(X, t, { f: 150, f1: 60, ft: 0.08, d: 0.13, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1500, f1: 600, ft: 0.08, q: 1, a: 0.001, peak: 0.32 * g, d: 0.09 }, X.sfx);
    SFX.feiSleeve(X, t - 0.04, 0.4 * g);
  },
  feiKickBig(X, t, g) {
    SFX.feiKick(X, t, g);
    aTone(X, t, { f: 100, f1: 36, ft: 0.2, d: 0.3, peak: 0.6 * g, a: 0.002 }, X.sfx);
    feiRing(X, t + 0.04, 0.5 * g, 1600, 0.6);
  },
  // a espada que voa: assobio fino que passa
  feiWhistle(X, t, g) {
    aNoise(X, t, 0.34, { type: 'bandpass', f: 2400, f1: 5200, ft: 0.3, q: 9, a: 0.04, peak: 0.34 * g, d: 0.28 }, X.sfx);
    aTone(X, t, { f: 2200, f1: 3400, ft: 0.3, d: 0.3, peak: 0.05 * g, a: 0.05 }, X.sfx);
  },
  feiSwordHit(X, t, g) {
    SFX.feiStab(X, t, g);
    feiRing(X, t + 0.02, 0.5 * g, 1900, 0.5);
  },
  // cravar: baque seco e a lâmina vibrando depois
  feiStake(X, t, g) {
    aTone(X, t, { f: 180, f1: 70, ft: 0.06, d: 0.1, peak: 0.55 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'lowpass', f: 1800, q: 0.7, a: 0.001, peak: 0.4 * g, d: 0.06 }, X.sfx);
    for (let i = 0; i < 5; i++) aTone(X, t + 0.03 + i * 0.045, { f: 420 + (i % 2) * 30, d: 0.04, peak: 0.08 * g * (1 - i * 0.16), a: 0.002 }, X.sfx);
    feiRing(X, t + 0.02, 0.45 * g, 1100, 0.7);
  },
  feiStakeBig(X, t, g) {
    SFX.feiStake(X, t, g);
    aTone(X, t, { f: 90, f1: 34, ft: 0.3, d: 0.4, peak: 0.6 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 1400, f1: 300, ft: 0.4, q: 0.7, a: 0.004, peak: 0.35 * g, d: 0.45 }, X.sfx);
  },
  // a volta: zumbido que cresce, com o doppler de quem chega
  feiRecall(X, t, g) {
    aTone(X, t, { f: 300, f1: 620, ft: 0.4, d: 0.42, peak: 0.12 * g, a: 0.1, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.45, { type: 'bandpass', f: 1400, f1: 3600, ft: 0.4, q: 6, a: 0.2, peak: 0.24 * g, d: 0.3 }, X.sfx);
    feiRing(X, t, 0.3 * g, 2200, 0.3);
  },
  feiReturnHit(X, t, g) { SFX.feiSlash(X, t, 0.8 * g); feiAir(X, t, 0.4 * g, 0.2, 3000, 1200); },
  // chegou na órbita: um tilintar curto
  feiHome(X, t, g) { feiRing(X, t, 0.55 * g, 2900, 0.35); feiRing(X, t + 0.05, 0.3 * g, 3700, 0.25); },
  feiGather(X, t, g) {
    feiAir(X, t, 0.7 * g, 0.34, 600, 2400, 1.2);
    [0.05, 0.12, 0.19].forEach((d, i) => feiRing(X, t + d, 0.25 * g, 2000 + i * 400, 0.25));
  },
  feiFanOpen(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.025, 0.2, { type: 'bandpass', f: 2000 + i * 500, f1: 5000, ft: 0.18, q: 6, a: 0.02, peak: 0.2 * g, d: 0.16 }, X.sfx);
    feiRing(X, t + 0.08, 0.5 * g, 1700, 0.5);
  },
  feiQiRush(X, t, g) { feiAir(X, t, 0.8 * g, 0.4, 400, 2600, 0.9); aTone(X, t, { f: 90, f1: 60, ft: 0.3, d: 0.35, peak: 0.3 * g, a: 0.01 }, X.sfx); },
  feiRise(X, t, g) { feiAir(X, t, 0.8 * g, 0.36, 500, 4200, 1.1); feiRing(X, t + 0.04, 0.4 * g, 1700, 0.5); },
  feiDive(X, t, g) { feiAir(X, t, 0.8 * g, 0.3, 4000, 600, 1.1); SFX.feiStab(X, t + 0.04, 0.7 * g); },
  feiCallHit(X, t, g) { SFX.feiTap(X, t, g); aTone(X, t, { f: 120, f1: 50, ft: 0.15, d: 0.2, peak: 0.45 * g, a: 0.002 }, X.sfx); },
  // o Círculo: um sino de aço que fecha
  feiRingOn(X, t, g) {
    feiAir(X, t, 0.6 * g, 0.3, 800, 3000, 1.4);
    feiRing(X, t + 0.04, 0.8 * g, 980, 1.2);
    feiRing(X, t + 0.08, 0.4 * g, 1470, 0.9);
  },
  feiRingHit(X, t, g) {
    aNoise(X, t, 0.05, { type: 'highpass', f: 3000, q: 0.8, a: 0.0005, peak: 0.6 * g, d: 0.05 }, X.sfx);
    feiRing(X, t, 0.9 * g, 1200, 0.9);
    aTone(X, t, { f: 260, f1: 140, ft: 0.08, d: 0.12, peak: 0.4 * g, a: 0.001 }, X.sfx);
  },
  // sem espadas: um toque oco, sem anel
  feiEmpty(X, t, g) {
    aTone(X, t, { f: 180, f1: 120, ft: 0.12, d: 0.14, peak: 0.3 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.1, { type: 'lowpass', f: 700, q: 0.6, a: 0.004, peak: 0.2 * g, d: 0.09 }, X.sfx);
  },
  // acorde de guqin (entrada, vitória, supremo)
  feiChord(X, t, g) {
    [293.66, 392, 440, 587.33].forEach((f, i) => feiPluck(X, t + i * 0.07, f, g * (1 - i * 0.12)));
    feiRing(X, t + 0.3, 0.3 * g, 1760, 1.2);
  },
  // ---- supremo ----
  feiBell(X, t, g) { gong(X, t, 0.5 * g, X.sfx, 220); feiRing(X, t, 0.4 * g, 880, 2.4); },
  feiWind(X, t, g) {
    aNoise(X, t, 2.4, { type: 'bandpass', f: 400, f1: 900, ft: 2.2, q: 0.7, a: 0.8, peak: 0.3 * g, d: 1.4 }, X.sfx);
    aNoise(X, t + 0.5, 2, { type: 'highpass', f: 2400, q: 0.7, a: 0.7, peak: 0.1 * g, d: 1.2 }, X.sfx);
  },
  feiThousand(X, t, g) {
    for (let i = 0; i < 18; i++) feiRing(X, t + i * 0.035, 0.18 * g, 1400 + (i * 397) % 2600, 0.6);
    feiAir(X, t, 0.6 * g, 0.8, 900, 4800, 2);
  },
  feiLotusClose(X, t, g) {
    feiAir(X, t, 0.6 * g, 0.22, 4000, 800, 1.2);
    for (let i = 0; i < 6; i++) aNoise(X, t + 0.1 + i * 0.012, 0.06, { type: 'highpass', f: 2800 + i * 300, q: 0.8, a: 0.001, peak: 0.22 * g, d: 0.05 }, X.sfx);
    feiRing(X, t + 0.12, 0.6 * g, 1150, 0.8);
  },
  feiHeaven(X, t, g) {
    aTone(X, t, { f: 70, f1: 28, ft: 0.8, d: 1.1, peak: 0.8 * g, a: 0.004 }, X.sfx);
    aNoise(X, t, 1.0, { type: 'lowpass', f: 3000, f1: 200, ft: 0.9, q: 0.8, a: 0.004, peak: 0.6 * g, d: 0.9 }, X.sfx);
    feiRing(X, t, 1.0 * g, 640, 2.2);
    feiRing(X, t + 0.02, 0.6 * g, 960, 1.8);
  },
  feiDescend(X, t, g) {
    aNoise(X, t, 0.9, { type: 'bandpass', f: 600, f1: 5000, ft: 0.85, q: 3, a: 0.4, peak: 0.36 * g, d: 0.4 }, X.sfx);
    aTone(X, t, { f: 400, f1: 1600, ft: 0.85, d: 0.9, peak: 0.08 * g, a: 0.5, type: 'triangle' }, X.sfx);
  },
});
