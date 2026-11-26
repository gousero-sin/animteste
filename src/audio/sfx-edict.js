// Sons da Magistrada dos Éditos: madeira seca e metal de tribunal, nada de magia. A vara é bambu laqueado (estalo oco), a tala
// é um clique fino, o bloco de espanto (惊堂木) é o estalo mais seco do jogo. O gongo tem parciais desafinadas e cauda longa;
// a lei proclamada é um gongo curto com o tranco da corrente; a multa, duas batidas de madeira e uma moeda. O coro dos
// meirinhos ("wēi wǔ") são duas notas graves sustentadas; a fera do supremo é uma trompa grave e um rugido de ar.
'use strict';

// estalo de madeira: clique seco com corpo oco (f = altura da madeira)
function edtWoodClack(X, t, g, f = 1400, body = 220) {
  aNoise(X, t, 0.04, { type: 'bandpass', f, q: 3.2, a: 0.0005, peak: 0.55 * g, d: 0.04 }, X.sfx);
  aTone(X, t, { f: body, f1: body * 0.7, ft: 0.05, d: 0.07, peak: 0.42 * g, a: 0.0008, type: 'triangle' }, X.sfx);
}
// sopro de pano ou de vara cortando o ar
function edtWhoosh(X, t, g, f0 = 600, f1 = 1800, d = 0.14) {
  aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d * 0.8, q: 1.2, a: d * 0.35, peak: 0.3 * g, d: d * 0.6 }, X.sfx);
}
// gongo: parciais desafinadas com cauda
function edtGongCore(X, t, g, f = 110, d = 2.2) {
  for (const [k, a] of [[1, 0.5], [1.48, 0.32], [2.09, 0.22], [2.7, 0.14], [3.6, 0.08]]) aTone(X, t, { f: f * k, f1: f * k * 0.985, ft: d, d, peak: a * g, a: 0.004 }, X.sfx);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 900, q: 0.8, a: 0.001, peak: 0.3 * g, d: 0.06 }, X.sfx);
}
// voz grave sustentada (coro dos meirinhos)
function edtVoice(X, t, g, f, d) {
  aTone(X, t, { f, f1: f * 0.97, ft: d, d: d * 0.4, hold: d * 0.6, peak: 0.16 * g, a: 0.05, type: 'sawtooth', lp: 700 }, X.sfx);
  aTone(X, t, { f: f * 1.005, d: d * 0.4, hold: d * 0.6, peak: 0.12 * g, a: 0.06, type: 'sawtooth', lp: 500, detune: 12 }, X.sfx);
}

Object.assign(SFX, {
  edtTap(X, t, g) { edtWoodClack(X, t, 0.7 * g, 2600, 420); },
  edtStaffL(X, t, g) { edtWhoosh(X, t, 0.8 * g, 500, 1400, 0.1); edtWoodClack(X, t + 0.04, 0.8 * g, 1500, 240); },
  edtStaffH(X, t, g) {
    edtWhoosh(X, t, g, 300, 1200, 0.16);
    edtWoodClack(X, t + 0.06, g, 1100, 160);
    aTone(X, t + 0.06, { f: 90, f1: 50, ft: 0.12, d: 0.16, peak: 0.5 * g, a: 0.001 }, X.sfx);
  },
  edtSleeve(X, t, g) { aNoise(X, t, 0.2, { type: 'bandpass', f: 400, f1: 1100, ft: 0.16, q: 0.8, a: 0.05, peak: 0.28 * g, d: 0.14 }, X.sfx); },
  edtSlipThrow(X, t, g) { edtWhoosh(X, t, 0.7 * g, 1400, 3600, 0.1); aNoise(X, t, 0.02, { type: 'highpass', f: 4000, a: 0.0005, peak: 0.25 * g, d: 0.02 }, X.sfx); },
  edtSlipStick(X, t, g) { edtWoodClack(X, t, g, 3200, 600); aTone(X, t + 0.01, { f: 900, f1: 700, ft: 0.08, d: 0.12, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx); },
  // o bloco de espanto: o estalo mais seco, com eco curto de sala
  edtBlockHit(X, t, g) {
    aNoise(X, t, 0.03, { type: 'bandpass', f: 1900, q: 1.6, a: 0.0003, peak: 0.8 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 260, f1: 150, ft: 0.04, d: 0.06, peak: 0.6 * g, a: 0.0005, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.09, 0.03, { type: 'bandpass', f: 1700, q: 1.6, a: 0.0005, peak: 0.18 * g, d: 0.04 }, X.sfx);
  },
  edtGong(X, t, g) { edtGongCore(X, t, g, 104, 2.4); },
  edtProclaim(X, t, g) {
    edtGongCore(X, t, 0.7 * g, 150, 1.1);
    // o tranco da corrente
    for (let i = 0; i < 4; i++) aNoise(X, t + 0.2 + i * 0.03, 0.02, { type: 'bandpass', f: 3000 + X.R() * 1500, q: 4, a: 0.0005, peak: 0.2 * g, d: 0.03 }, X.sfx);
    edtWoodClack(X, t + 0.22, 0.6 * g, 900, 140);
  },
  edtFine(X, t, g) {
    edtWoodClack(X, t, g, 1600, 260); edtWoodClack(X, t + 0.08, g, 1600, 240);
    aTone(X, t + 0.16, { f: 2400, d: 0.3, peak: 0.12 * g, a: 0.001 }, X.sfx); aTone(X, t + 0.16, { f: 3610, d: 0.22, peak: 0.07 * g, a: 0.001 }, X.sfx);
  },
  edtRevoke(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.025 + X.R() * 0.01, 0.04, { type: 'bandpass', f: 700 + X.R() * 900, q: 2, a: 0.001, peak: 0.36 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 120, f1: 60, ft: 0.2, d: 0.24, peak: 0.4 * g, a: 0.002 }, X.sfx);
  },
  edtExpire(X, t, g) {
    aTone(X, t, { f: 660, f1: 880, ft: 0.3, d: 0.4, peak: 0.1 * g, a: 0.05 }, X.sfx);
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.06, 0.02, { type: 'bandpass', f: 3200, q: 4, a: 0.0005, peak: 0.1 * g, d: 0.03 }, X.sfx);
  },
  edtNoAct(X, t, g) { edtWoodClack(X, t, 0.5 * g, 800, 120); aTone(X, t + 0.05, { f: 300, f1: 220, ft: 0.2, d: 0.22, peak: 0.12 * g, a: 0.01, type: 'triangle' }, X.sfx); },
  edtAuto(X, t, g) { edtWoodClack(X, t, 0.8 * g, 2800, 520); aNoise(X, t + 0.03, 0.08, { type: 'lowpass', f: 600, q: 0.7, a: 0.002, peak: 0.2 * g, d: 0.08 }, X.sfx); },
  edtSentence(X, t, g) {
    for (let i = 0; i < 3; i++) edtWoodClack(X, t + i * 0.05, 0.6 * g, 2600, 500);
    SFX.edtBlockHit(X, t + 0.2, g);
  },
  edtMax(X, t, g) {
    SFX.edtBlockHit(X, t, g);
    edtGongCore(X, t + 0.04, 0.5 * g, 82, 1.6);
  },
  edtHorn(X, t, g) {
    aTone(X, t, { f: 73, f1: 98, ft: 0.4, d: 0.5, hold: 0.4, peak: 0.3 * g, a: 0.08, type: 'sawtooth', lp: 520 }, X.sfx);
    aTone(X, t, { f: 110, f1: 147, ft: 0.4, d: 0.5, hold: 0.4, peak: 0.14 * g, a: 0.1, type: 'sawtooth', lp: 600 }, X.sfx);
  },
  // "wēi wǔ": duas notas graves sustentadas, a segunda mais baixa
  edtChant(X, t, g) { edtVoice(X, t, g, 98, 0.42); edtVoice(X, t, 0.7 * g, 147, 0.42); edtVoice(X, t + 0.46, g, 82, 0.6); edtVoice(X, t + 0.46, 0.7 * g, 123, 0.6); },
  edtGate(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 300, f1: 160, ft: 0.28, q: 2, a: 0.05, peak: 0.2 * g, d: 0.2 }, X.sfx);
    aTone(X, t + 0.22, { f: 70, f1: 40, ft: 0.2, d: 0.3, peak: 0.6 * g, a: 0.001 }, X.sfx);
    edtWoodClack(X, t + 0.22, g, 700, 110);
    aTone(X, t + 0.24, { f: 1800, d: 0.4, peak: 0.06 * g, a: 0.001 }, X.sfx);
  },
  edtCangue(X, t, g) { edtWoodClack(X, t, g, 900, 150); edtWoodClack(X, t + 0.05, 0.7 * g, 1200, 180); aNoise(X, t + 0.08, 0.05, { type: 'bandpass', f: 3500, q: 5, a: 0.0005, peak: 0.15 * g, d: 0.05 }, X.sfx); },
  edtScreen(X, t, g) { aNoise(X, t, 0.22, { type: 'highpass', f: 2200, f1: 5000, ft: 0.2, q: 0.7, a: 0.005, peak: 0.26 * g, d: 0.18 }, X.sfx); edtWoodClack(X, t, 0.4 * g, 1800, 300); },
  edtVerdict(X, t, g) {
    SFX.edtBlockHit(X, t, g);
    aTone(X, t, { f: 64, f1: 30, ft: 0.5, d: 0.7, peak: 0.8 * g, a: 0.001 }, X.sfx);
    edtGongCore(X, t + 0.02, 0.7 * g, 70, 2.6);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 900, f1: 200, ft: 0.5, q: 0.7, a: 0.002, peak: 0.4 * g, d: 0.5, brown: true }, X.sfx);
  },
  edtXBeast(X, t, g) {
    SFX.edtHorn(X, t, g);
    aNoise(X, t + 0.1, 0.8, { type: 'bandpass', f: 220, f1: 140, ft: 0.8, q: 1.4, a: 0.2, peak: 0.3 * g, d: 0.6, brown: true }, X.sfx);
  },
  edtXGore(X, t, g) {
    edtWhoosh(X, t, g, 200, 900, 0.2);
    aTone(X, t + 0.1, { f: 55, f1: 28, ft: 0.4, d: 0.6, peak: 0.9 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.1, 0.6, { type: 'lowpass', f: 1200, f1: 150, ft: 0.6, q: 0.7, a: 0.001, peak: 0.5 * g, d: 0.6 }, X.sfx);
  },
});
