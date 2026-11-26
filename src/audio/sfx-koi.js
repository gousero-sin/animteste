// The Ocean Dawn — Koi, a Carpa que Sobe a Cachoeira: sons.
// Tudo nele é MOLHADO: o tapa (estalo de pele molhada, um baque curto e gotinhas que pingam), a cauda batendo na água
// (sopro e o respingo largo), o TAIKO GRAVE nas trocas de forma (subindo: dois golpes e o aro; caindo: um golpe abafado)
// e a FLAUTA DE UMA NOTA no Dragão (sopro com vibrato, a nota longa sobre o rugido da água). No supremo: a cachoeira
// (ruído grave contínuo), os trancos subindo, o arco de pedra, as voltas do dragão e o mergulho.
'use strict';

const koiP = o => (o && o.pitch ? o.pitch : 1);
// gotinhas: blips agudos que caem de tom, espaçados
function koiDrip(X, t, g, n = 3, f0 = 1800) {
  for (let i = 0; i < n; i++) {
    const dt = 0.03 + i * 0.045 + (i % 2) * 0.012, f = f0 * (1 - i * 0.12);
    aTone(X, t + dt, { f, f1: f * 0.55, ft: 0.04, d: 0.05, peak: 0.07 * g, a: 0.001, type: 'sine' }, X.sfx);
  }
}
// água batida: o respingo (ruído passa-banda que abre e fecha) com o grave do corpo d'água
function koiWash(X, t, g, dur = 0.3, f0 = 900, f1 = 2600) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.3, q: 0.9, a: 0.004, peak: 0.34 * g, d: dur * 0.8 }, X.sfx);
  aNoise(X, t + dur * 0.15, dur, { type: 'highpass', f: 3800, q: 0.6, a: 0.01, peak: 0.1 * g, d: dur * 0.6 }, X.sfx);
}
// taiko: o couro grave e o aro
function koiTaiko(X, t, g, f = 78, rim = true) {
  aTone(X, t, { f: f * 1.4, f1: f, ft: 0.05, d: 0.5, peak: 0.85 * g, a: 0.002, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.12, { brown: true, type: 'lowpass', f: 420, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.1 }, X.sfx);
  if (rim) aNoise(X, t, 0.04, { type: 'bandpass', f: 2200, q: 2, a: 0.0005, peak: 0.18 * g, d: 0.03 }, X.sfx);
}
// a flauta de uma nota: sopro com vibrato e o ar por cima
function koiFlute(X, t, g, f = 784, dur = 1.1) {
  // o vibrato do sopro: duas vozes quase iguais batendo devagar (a nota entra um pouco abaixo e sobe)
  aTone(X, t, { f: f * 0.98, f1: f, ft: 0.12, d: dur, peak: 0.1 * g, a: 0.08, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 0.985, f1: f * 1.006, ft: 0.14, d: dur * 0.95, peak: 0.05 * g, a: 0.1, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2, d: dur * 0.8, peak: 0.025 * g, a: 0.1, type: 'sine' }, X.sfx);
  aNoise(X, t, dur, { type: 'bandpass', f: f * 1.5, q: 3, a: 0.06, peak: 0.05 * g, d: dur * 0.9 }, X.sfx);
}

Object.assign(SFX, {
  // o tapa de nadadeira: pele molhada estalando e as gotas
  koiSlap(X, t, g) {
    aNoise(X, t, 0.05, { type: 'highpass', f: 2400, q: 0.8, a: 0.0006, peak: 0.42 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 230, f1: 120, ft: 0.05, d: 0.08, peak: 0.42 * g, a: 0.001 }, X.sfx);
    koiDrip(X, t, 0.8 * g, 2, 2100);
  },
  // a cauda batendo: o sopro e o respingo largo
  koiTail(X, t, g, o) {
    const p = koiP(o);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 500 * p, f1: 1900 * p, ft: 0.08, q: 1.2, a: 0.02, peak: 0.3 * g, d: 0.1 }, X.sfx);
    koiWash(X, t + 0.06, 0.8 * g, 0.26, 700 * p, 2200 * p);
    aTone(X, t + 0.06, { f: 150, f1: 70, ft: 0.08, d: 0.12, peak: 0.4 * g, a: 0.001 }, X.sfx);
  },
  // o pesado: o corpo d'água estoura no rival
  koiHeavy(X, t, g) {
    aTone(X, t, { f: 120, f1: 44, ft: 0.16, d: 0.26, peak: 0.8 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 900, f1: 200, ft: 0.25, q: 0.7, a: 0.003, peak: 0.5 * g, d: 0.28 }, X.sfx);
    koiWash(X, t + 0.02, g, 0.36);
    koiDrip(X, t + 0.12, 0.7 * g, 4, 1600);
  },
  // o esguicho: a água que sai pressionada da mão
  koiSquirt(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 1600, f1: 3400, ft: 0.06, q: 1.6, a: 0.004, peak: 0.36 * g, d: 0.18 }, X.sfx);
    aTone(X, t, { f: 520, f1: 900, ft: 0.08, d: 0.1, peak: 0.08 * g, a: 0.002, type: 'sine' }, X.sfx);
  },
  // contra a correnteza: a onda de proa que corta
  koiRush(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 400, f1: 1400, ft: 0.3, q: 0.8, a: 0.04, peak: 0.36 * g, d: 0.32 }, X.sfx);
    aTone(X, t, { f: 90, f1: 140, ft: 0.25, d: 0.3, peak: 0.22 * g, a: 0.04 }, X.sfx);
  },
  // a varrida rente ao chão: água e lodo
  koiSweep(X, t, g) {
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 1100, f1: 300, ft: 0.25, q: 0.7, a: 0.01, peak: 0.42 * g, d: 0.26 }, X.sfx);
    koiWash(X, t + 0.04, 0.6 * g, 0.24, 600, 1800);
  },
  // subir a cachoeira: a coluna d'água que sobe (o tom sobe junto)
  koiClimb(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 300, f1: 2400, ft: 0.4, q: 1, a: 0.02, peak: 0.36 * g, d: 0.4 }, X.sfx);
    aTone(X, t, { f: 140, f1: 420, ft: 0.35, d: 0.4, peak: 0.14 * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // firmar as nadadeiras: um golpe de taiko seco e as mangas que estalam abrindo
  koiBrace(X, t, g, o) {
    koiTaiko(X, t, 0.7 * g, 96 * koiP(o), true);
    aNoise(X, t + 0.02, 0.08, { type: 'highpass', f: 1800, q: 0.7, a: 0.002, peak: 0.24 * g, d: 0.07 }, X.sfx);
  },
  // a forma sobe: dois golpes de taiko e o aro, um sininho de ouro
  koiFormUp(X, t, g) {
    koiTaiko(X, t, g, 74, false);
    koiTaiko(X, t + 0.16, 0.9 * g, 84, true);
    aTone(X, t + 0.2, { f: 1568, d: 0.6, peak: 0.06 * g, a: 0.004, type: 'sine' }, X.sfx);
    aTone(X, t + 0.2, { f: 2349, d: 0.4, peak: 0.03 * g, a: 0.004, type: 'sine' }, X.sfx);
  },
  // a forma cai: um golpe abafado e a água escorrendo
  koiFormDown(X, t, g, o) {
    koiTaiko(X, t, 0.6 * g, 60 * koiP(o), false);
    koiWash(X, t + 0.05, 0.4 * g, 0.4, 1200, 500);
    koiDrip(X, t + 0.15, 0.6 * g, 4, 1300);
  },
  // o Dragão: o rugido da água e a flauta de uma nota por cima
  koiDragon(X, t, g) {
    aNoise(X, t, 1.0, { brown: true, type: 'lowpass', f: 300, f1: 900, ft: 0.4, q: 0.8, a: 0.08, peak: 0.6 * g, d: 0.9 }, X.sfx);
    koiTaiko(X, t, g, 66, true);
    koiFlute(X, t + 0.12, g, 784, 1.3);
  },
  // gotas e respingo curto (salto d'água, o rabo que pinga)
  koiSplash(X, t, g, o) {
    const p = koiP(o);
    koiWash(X, t, 0.7 * g, 0.2, 1000 * p, 3000 * p);
    koiDrip(X, t + 0.05, 0.7 * g, 3, 2000 * p);
  },
  // atravessou o projétil: o salto da carpa (sopro que sobe e o respingo do outro lado)
  koiLeap(X, t, g) {
    aTone(X, t, { f: 400, f1: 1200, ft: 0.16, d: 0.2, peak: 0.1 * g, a: 0.01, type: 'sine' }, X.sfx);
    koiWash(X, t + 0.14, 0.7 * g, 0.22);
  },
  // as carpas passando: borbulhas rápidas
  koiCarp(X, t, g) {
    for (let i = 0; i < 5; i++) aTone(X, t + i * 0.035, { f: 600 + i * 140, f1: 900 + i * 160, ft: 0.03, d: 0.04, peak: 0.06 * g, a: 0.002, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.18, { type: 'bandpass', f: 1300, q: 1.4, a: 0.01, peak: 0.12 * g, d: 0.14 }, X.sfx);
  },
  // ---- supremo ----
  // a cachoeira: o ruído grave e contínuo da água caindo
  koiXFall(X, t, g) {
    aNoise(X, t, 2.6, { brown: true, type: 'lowpass', f: 500, f1: 900, ft: 1.2, q: 0.6, a: 0.4, peak: 0.55 * g, d: 2.2 }, X.sfx);
    aNoise(X, t, 2.4, { type: 'bandpass', f: 2600, q: 0.5, a: 0.5, peak: 0.12 * g, d: 2 }, X.sfx);
  },
  // cada tranco subindo dentro da água
  koiXClimb(X, t, g) {
    koiTaiko(X, t, g, 70, false);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 300, f1: 1800, ft: 0.2, q: 1, a: 0.01, peak: 0.4 * g, d: 0.26 }, X.sfx);
    aTone(X, t, { f: 200, f1: 520, ft: 0.2, d: 0.25, peak: 0.12 * g, a: 0.01, type: 'sine' }, X.sfx);
  },
  // o arco de pedra: a pedra que ressoa e a névoa
  koiXArch(X, t, g) {
    aTone(X, t, { f: 98, d: 1.2, peak: 0.3 * g, a: 0.02, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 147, d: 1.0, peak: 0.16 * g, a: 0.04, type: 'sine' }, X.sfx);
    aNoise(X, t, 1.0, { type: 'highpass', f: 4200, q: 0.5, a: 0.3, peak: 0.08 * g, d: 0.7 }, X.sfx);
  },
  // a volta do dragão: a água girando e a flauta
  koiXCoil(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 600, f1: 2000, ft: 0.25, q: 1.1, a: 0.04, peak: 0.4 * g, d: 0.4 }, X.sfx);
    aTone(X, t + 0.1, { f: 110, f1: 60, ft: 0.15, d: 0.2, peak: 0.6 * g, a: 0.002 }, X.sfx);
    koiFlute(X, t, 0.6 * g, 880, 0.5);
  },
  // o mergulho com o rival no chão: o rasgo descendo, o grave e o respingo enorme
  koiXDive(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 3000, f1: 500, ft: 0.35, q: 1, a: 0.01, peak: 0.4 * g, d: 0.36 }, X.sfx);
    aTone(X, t + 0.2, { f: 110, f1: 26, ft: 0.4, d: 0.6, peak: 0.95 * g, a: 0.002 }, X.sfx);
    koiTaiko(X, t + 0.2, g, 56, true);
    koiWash(X, t + 0.22, g, 0.7, 500, 2600);
    koiDrip(X, t + 0.5, 0.8 * g, 6, 1500);
  },
});
