// Bento, o Barqueiro das Duas Margens (id bento, prefixo bnt) · Travessia · motor 5.0 — sons.
// A madeira do remo é GROSSA E SECA (o toque oco de tábua curtida, com o corpo grave do cabo), a pá bate MOLHADA (a
// pancada grave e o respingo que vem logo atrás), a argola de ferro da base TILINTA quando ele troca de mão, o casaco
// estala no giro, a corda range, as duas cabaças batem uma na outra (o toque oco de fruta seca). No supremo: as três
// remadas fundas, o remo cravado no fundo, o pulo na proa e a onda que chega depois da balsa parar.
'use strict';

const bntP = o => (o && o.pitch ? o.pitch : 1);
// o toque de madeira: o clique da tábua e o corpo grave que ressoa curto
function bntKnock(X, t, g, f = 520) {
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 4.2, q: 2.4, a: 0.0006, peak: 0.42 * g, d: 0.028 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.82, ft: 0.07, d: 0.09, peak: 0.36 * g, a: 0.0008, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2.71, d: 0.05, peak: 0.08 * g, a: 0.0006, type: 'sine' }, X.sfx);
}
// o respingo: ruído claro que abre e cai, e as gotas miúdas
function bntDrops(X, t, g, dur = 0.32) {
  aNoise(X, t, dur, { type: 'bandpass', f: 2600, f1: 900, ft: dur * 0.9, q: 0.9, a: 0.004, peak: 0.32 * g, d: dur * 0.85 }, X.sfx);
  for (let i = 0; i < 4; i++) aTone(X, t + 0.05 + i * 0.045, { f: 1700 + i * 380, f1: 2600 + i * 300, ft: 0.03, d: 0.04, peak: 0.05 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// a água que a pá empurra: o grave molhado
function bntGulp(X, t, g, f = 95) {
  aTone(X, t, { f, f1: f * 0.55, ft: 0.16, d: 0.22, peak: 0.7 * g, a: 0.002, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.2, { brown: true, type: 'lowpass', f: 900, f1: 260, ft: 0.18, q: 0.8, a: 0.006, peak: 0.34 * g, d: 0.18 }, X.sfx);
}
// o ar cortado pelo remo comprido (mais lento e mais grave que uma espada)
function bntAir(X, t, g, f0 = 420, f1 = 1500, dur = 0.2) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 1.6, a: dur * 0.35, peak: 0.24 * g, d: dur * 0.6 }, X.sfx);
}
// o tilintar da argola de ferro
function bntIron(X, t, g, f = 1850) {
  for (const [m, a, d] of [[1, 0.1, 0.32], [2.32, 0.05, 0.2], [3.9, 0.025, 0.12]]) aTone(X, t, { f: f * m, d, peak: a * g, a: 0.001, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // a pá acerta: o grave da água, o toque largo da madeira e o respingo
  bntWet(X, t, g, o) {
    const p = bntP(o);
    bntGulp(X, t, g, 95 * p); bntKnock(X, t + 0.004, 0.7 * g, 330 * p); bntDrops(X, t + 0.02, 0.7 * g, 0.3);
  },
  // o cabo acerta: dois toques secos de madeira, rápidos
  bntTap(X, t, g, o) {
    const p = bntP(o);
    bntKnock(X, t, 0.8 * g, 640 * p); bntKnock(X, t + 0.055, 0.55 * g, 720 * p);
  },
  // a troca de mão: o remo gira por cima, a argola tilinta e a mão pega do outro lado
  bntRingFlip(X, t, g) {
    bntAir(X, t, 0.6 * g, 380, 1100, 0.16);
    bntIron(X, t + 0.09, 0.8 * g, 1850);
    bntKnock(X, t + 0.15, 0.45 * g, 600);
  },
  bntSwish(X, t, g, o) { const p = bntP(o); bntAir(X, t, g, 360 * p, 1400 * p, 0.2); },
  bntSplash(X, t, g) {
    bntGulp(X, t, 0.8 * g, 80); bntDrops(X, t + 0.01, g, 0.45);
    aNoise(X, t + 0.03, 0.5, { type: 'highpass', f: 1800, f1: 3800, ft: 0.4, q: 0.6, a: 0.02, peak: 0.12 * g, d: 0.45 }, X.sfx);
  },
  // o pé descalço na tábua do convés: o oco da prancha
  bntStep(X, t, g) {
    aTone(X, t, { f: 150, f1: 92, ft: 0.06, d: 0.09, peak: 0.42 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 1100, q: 0.7, a: 0.001, peak: 0.16 * g, d: 0.045 }, X.sfx);
  },
  // a corda de cânhamo esticando: o rangido que sobe
  bntRope(X, t, g) {
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.04, 0.05, { type: 'bandpass', f: 700 + i * 160, q: 7, a: 0.005, peak: 0.13 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 210, f1: 300, ft: 0.12, d: 0.14, peak: 0.06 * g, a: 0.01, type: 'sawtooth', lp: 900 }, X.sfx);
  },
  // as duas cabaças batendo
  bntGourd(X, t, g) {
    aTone(X, t, { f: 410, f1: 360, ft: 0.05, d: 0.07, peak: 0.24 * g, a: 0.0008, type: 'sine' }, X.sfx);
    aTone(X, t + 0.06, { f: 470, f1: 420, ft: 0.05, d: 0.06, peak: 0.16 * g, a: 0.0008, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.03, { type: 'bandpass', f: 1900, q: 3, a: 0.0006, peak: 0.12 * g, d: 0.025 }, X.sfx);
  },
  // a mão (cotovelo, palma) no corpo: pano grosso e carne
  bntFist(X, t, g, o) {
    const p = bntP(o);
    aTone(X, t, { f: 170 * p, f1: 80, ft: 0.06, d: 0.09, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1300 * p, q: 1, a: 0.0008, peak: 0.3 * g, d: 0.05 }, X.sfx);
  },
  // o pé no corpo: a sola de couro de quem anda descalço no convés
  bntKick(X, t, g) {
    aTone(X, t, { f: 130, f1: 58, ft: 0.08, d: 0.12, peak: 0.7 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 900, q: 0.9, a: 0.001, peak: 0.32 * g, d: 0.07 }, X.sfx);
  },
  // o casaco que abre no giro: o pano estala
  bntCoat(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 1500, f1: 600, ft: 0.1, q: 1.2, a: 0.01, peak: 0.18 * g, d: 0.09 }, X.sfx);
    aNoise(X, t + 0.07, 0.05, { type: 'highpass', f: 2400, q: 0.8, a: 0.001, peak: 0.12 * g, d: 0.04 }, X.sfx);
  },
  // o remo assentado no fundo (Medir o Fundo, Soltar a Amarra): a pancada surda e o lodo
  bntPlant(X, t, g) {
    aTone(X, t, { f: 120, f1: 48, ft: 0.14, d: 0.24, peak: 0.78 * g, a: 0.001 }, X.sfx);
    bntKnock(X, t, 0.6 * g, 260);
    aNoise(X, t + 0.02, 0.28, { brown: true, type: 'lowpass', f: 700, f1: 200, ft: 0.24, q: 0.7, a: 0.01, peak: 0.3 * g, d: 0.24 }, X.sfx);
  },
  // ---------- supremo ----------
  // a remada funda: a pá entra, puxa a água e o tolete range
  bntXRow(X, t, g, o) {
    const p = bntP(o);
    bntAir(X, t, 0.5 * g, 300 * p, 800 * p, 0.14);
    bntGulp(X, t + 0.1, 0.9 * g, 70 * p);
    aNoise(X, t + 0.12, 0.42, { type: 'bandpass', f: 700, f1: 300, ft: 0.4, q: 0.7, a: 0.05, peak: 0.26 * g, d: 0.36 }, X.sfx);
    aTone(X, t + 0.2, { f: 180, f1: 240, ft: 0.18, d: 0.2, peak: 0.05 * g, a: 0.02, type: 'sawtooth', lp: 700 }, X.sfx);
    bntKnock(X, t + 0.12, 0.6 * g, 380);
  },
  // a onda que chega depois da balsa parar
  bntXWave(X, t, g) {
    aNoise(X, t, 1.4, { brown: true, type: 'lowpass', f: 300, f1: 1600, ft: 0.6, q: 0.6, a: 0.45, peak: 0.6 * g, d: 0.9 }, X.sfx);
    aNoise(X, t + 0.45, 1.1, { type: 'highpass', f: 900, f1: 3000, ft: 0.5, q: 0.5, a: 0.12, peak: 0.24 * g, d: 0.9 }, X.sfx);
    aTone(X, t + 0.5, { f: 58, f1: 34, ft: 0.6, d: 0.8, peak: 0.6 * g, a: 0.02 }, X.sfx);
  },
  // o remo cravado no fundo do rio
  bntXPlant(X, t, g) {
    bntKnock(X, t, g, 240); bntIron(X, t + 0.01, 0.7 * g, 1500);
    aTone(X, t, { f: 90, f1: 36, ft: 0.2, d: 0.3, peak: 0.85 * g, a: 0.001 }, X.sfx);
    bntDrops(X, t + 0.04, 0.8 * g, 0.4);
  },
  // o pulo na proa: a tábua inteira bate, a água sobe pelos dois lados
  bntXFinal(X, t, g) {
    aTone(X, t, { f: 72, f1: 28, ft: 0.4, d: 0.7, peak: 1.0 * g, a: 0.001 }, X.sfx);
    bntKnock(X, t, g, 200); bntKnock(X, t + 0.03, 0.7 * g, 300);
    bntGulp(X, t + 0.02, g, 60); bntDrops(X, t + 0.05, g, 0.7);
    aNoise(X, t + 0.1, 0.9, { brown: true, type: 'lowpass', f: 1200, f1: 200, ft: 0.8, q: 0.6, a: 0.02, peak: 0.4 * g, d: 0.8 }, X.sfx);
  },
});
