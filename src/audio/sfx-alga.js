// The Ocean Dawn — Sargaça, a Floresta que Anda: sons.
// Tudo nela é molhado e elástico: o CHICOTE MOLHADO (estalo seco dentro de um borrifo), a BORRACHA ESTICANDO (a fita que
// enrola: um rangido que sobe), o ESTALO DE BOLSA DE AR (clique curto e um "blup") e o FARFALHAR GRAVE DEBAIXO D'ÁGUA (ruído
// marrom abafado, lento). As bolhas sobem em fila. No supremo: a floresta que brota (farfalhar que cresce), o céu que fecha
// (tudo fica abafado), os apertos de borracha e a onda de fundo que vem e volta.
'use strict';

const algP = o => (o && o.pitch ? o.pitch : 1);
// o chicote molhado: o estalo e o borrifo em volta
function algWetCrack(X, t, g, p = 1) {
  aNoise(X, t, 0.025, { type: 'highpass', f: 3200 * p, q: 0.8, a: 0.0005, peak: 0.42 * g, d: 0.025 }, X.sfx);
  aNoise(X, t + 0.01, 0.16, { type: 'bandpass', f: 2400 * p, f1: 700 * p, ft: 0.14, q: 1.1, a: 0.003, peak: 0.26 * g, d: 0.14 }, X.sfx);
  aTone(X, t, { f: 210 * p, f1: 110 * p, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001 }, X.sfx);
}
// borracha esticando: um rangido que sobe e treme
function algStretch(X, t, g, dur = 0.22, f0 = 160, f1 = 420) {
  aTone(X, t, { f: f0, f1, ft: dur, d: dur * 1.05, peak: 0.12 * g, a: dur * 0.3, type: 'sawtooth', lp: 900 }, X.sfx);
  aTone(X, t + 0.01, { f: f0 * 1.5, f1: f1 * 1.48, ft: dur, d: dur, peak: 0.05 * g, a: dur * 0.3, type: 'triangle' }, X.sfx);
}
// a bolsa de ar estourando: clique, um tom que cai e o "blup"
function algPop(X, t, g, p = 1) {
  aNoise(X, t, 0.018, { type: 'highpass', f: 2600 * p, q: 0.7, a: 0.0004, peak: 0.36 * g, d: 0.018 }, X.sfx);
  aTone(X, t, { f: 900 * p, f1: 280 * p, ft: 0.05, d: 0.07, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t + 0.04, { f: 260 * p, f1: 620 * p, ft: 0.05, d: 0.07, peak: 0.1 * g, a: 0.004, type: 'sine' }, X.sfx);
}
// farfalhar grave debaixo d'água
function algRustle(X, t, g, dur = 0.4, f = 420) {
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f, f1: f * 0.55, ft: dur, q: 0.8, a: dur * 0.3, peak: 0.34 * g, d: dur * 0.6 }, X.sfx);
  aNoise(X, t + dur * 0.1, dur * 0.8, { type: 'bandpass', f: 900, f1: 500, ft: dur * 0.8, q: 1.4, a: dur * 0.3, peak: 0.07 * g, d: dur * 0.5 }, X.sfx);
}
// bolhas subindo em fila
function algBubbles(X, t, g, n = 4, gap = 0.05, base = 320) {
  for (let i = 0; i < n; i++) aTone(X, t + i * gap, { f: base * (1 + (i % 3) * 0.22), f1: base * 2.1 * (1 + (i % 3) * 0.22), ft: 0.045, d: 0.06, peak: 0.08 * g, a: 0.003, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // chicotada da fita
  algWhip(X, t, g, o) { algWetCrack(X, t, g, algP(o)); },
  // folha e manto: um tapa largo, molhado e abafado
  algLeaf(X, t, g, o) {
    const p = algP(o);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 1100 * p, f1: 500 * p, ft: 0.12, q: 0.9, a: 0.004, peak: 0.36 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 170 * p, f1: 90 * p, ft: 0.07, d: 0.1, peak: 0.34 * g, a: 0.001 }, X.sfx);
  },
  // haste pesada: o estalo grande e o baque grave da água
  algHeavy(X, t, g) {
    algWetCrack(X, t, g, 0.8);
    aTone(X, t + 0.01, { f: 120, f1: 44, ft: 0.16, d: 0.24, peak: 0.7 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.02, 0.3, { brown: true, type: 'lowpass', f: 700, f1: 180, ft: 0.26, q: 0.7, a: 0.003, peak: 0.42 * g, d: 0.26 }, X.sfx);
  },
  // uma volta enrola: a borracha estica e aperta
  algWrap(X, t, g) { algStretch(X, t, g, 0.2, 170, 380); algWetCrack(X, t, 0.4 * g, 1.2); },
  // uma volta arrancada: a fita rasga e solta
  algShed(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 1800, f1: 3600, ft: 0.1, q: 1.6, a: 0.003, peak: 0.3 * g, d: 0.1 }, X.sfx);
    algStretch(X, t, 0.6 * g, 0.12, 420, 180);
  },
  // emaranhado: as três presas, um rangido longo e as bolhas
  algTangle(X, t, g) { algStretch(X, t, g, 0.42, 140, 520); algBubbles(X, t + 0.18, 0.8 * g, 5, 0.05, 360); },
  // a colheita: as voltas arrancadas de uma vez, o estalo e o farfalhar grave
  algHarvest(X, t, g) {
    algWetCrack(X, t, g, 0.7);
    aTone(X, t, { f: 90, f1: 36, ft: 0.3, d: 0.36, peak: 0.6 * g, a: 0.002 }, X.sfx);
    algRustle(X, t + 0.04, 0.9 * g, 0.5, 520);
    algBubbles(X, t + 0.1, 0.9 * g, 7, 0.04, 300);
  },
  // recolher: a fita volta enrolando, devagar, e a bolsa acende
  algGather(X, t, g) { algStretch(X, t, 0.8 * g, 0.36, 380, 150); algBubbles(X, t + 0.2, 0.7 * g, 4, 0.07, 420); },
  // o tapete deslizando: farfalhar grave e longo
  algMat(X, t, g) { algRustle(X, t, g, 0.6, 360); aTone(X, t, { f: 80, f1: 60, ft: 0.4, d: 0.5, peak: 0.2 * g, a: 0.04 }, X.sfx); },
  // bolsas de ar: o estalo e o "blup" (o.pitch muda o tamanho da bolsa)
  algFloat(X, t, g, o) { const p = algP(o); algPop(X, t, g, p); algBubbles(X, t + 0.05, 0.6 * g, 3, 0.04, 380 * p); },
  // esporos: três estalinhos secos e o chiado que cai
  algSpore(X, t, g) {
    for (let i = 0; i < 3; i++) algPop(X, t + i * 0.035, 0.5 * g, 1.6 - i * 0.2);
    aNoise(X, t, 0.3, { type: 'highpass', f: 4000, q: 0.6, a: 0.02, peak: 0.08 * g, d: 0.26 }, X.sfx);
  },
  // o rival tenta pular e a alga pesa: um rangido que puxa para baixo
  algDrag(X, t, g) { algStretch(X, t, 0.7 * g, 0.24, 360, 120); },
  // os braços presos seguram o golpe: a borracha absorve (um "tum" elástico)
  algShield(X, t, g) { aTone(X, t, { f: 140, f1: 220, ft: 0.06, d: 0.12, peak: 0.24 * g, a: 0.002, type: 'triangle' }, X.sfx); },
  // recusa: nada para recolher, uma bolha só que estoura no vazio
  algEmpty(X, t, g) { algBubbles(X, t, 0.6 * g, 2, 0.09, 260); aTone(X, t + 0.12, { f: 330, f1: 220, ft: 0.12, d: 0.14, peak: 0.06 * g, a: 0.005, type: 'sine' }, X.sfx); },
  // ---- supremo ----
  // a floresta brota: o farfalhar grave cresce, muitas bolhas
  algXRise(X, t, g) {
    aNoise(X, t, 1.4, { brown: true, type: 'lowpass', f: 260, f1: 900, ft: 1.2, q: 0.7, a: 0.9, peak: 0.42 * g, d: 0.4 }, X.sfx);
    for (let k = 0; k < 4; k++) algBubbles(X, t + 0.25 * k, 0.6 * g, 4, 0.05, 260 + k * 60);
    aTone(X, t, { f: 55, f1: 82, ft: 1.2, d: 1.4, peak: 0.3 * g, a: 0.5 }, X.sfx);
  },
  // o céu fecha: tudo fica abafado, um acorde grave e verde
  algXClose(X, t, g) {
    [110, 138.6, 164.8].forEach((f, i) => aTone(X, t + i * 0.04, { f, d: 1.6, peak: 0.12 * g, a: 0.4, type: 'triangle', lp: 700 }, X.sfx));
    aNoise(X, t, 1, { type: 'lowpass', f: 300, q: 0.6, a: 0.3, peak: 0.2 * g, d: 0.7 }, X.sfx);
  },
  // um aperto: a borracha range e o corpo estala
  algXSqueeze(X, t, g) { algStretch(X, t, g, 0.3, 120, 300); algWetCrack(X, t + 0.22, 0.8 * g, 0.9); aTone(X, t + 0.22, { f: 100, f1: 50, ft: 0.12, d: 0.16, peak: 0.5 * g, a: 0.001 }, X.sfx); },
  // a onda de fundo: vem (o grave que sobe) e volta chicoteando
  algXWave(X, t, g) {
    aNoise(X, t, 1.1, { brown: true, type: 'lowpass', f: 200, f1: 1400, ft: 0.8, q: 0.8, a: 0.6, peak: 0.6 * g, d: 0.5 }, X.sfx);
    aTone(X, t, { f: 46, f1: 92, ft: 0.8, d: 1.0, peak: 0.5 * g, a: 0.5 }, X.sfx);
    algWetCrack(X, t + 0.8, g, 0.6);
  },
});
