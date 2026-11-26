// Monge da Gravidade: sons. Chumbo surdo e madeira de templo, nada de pedra: a palma é um baque curto de carne e
// assoalho, o pesado é um tambor de madeira abafado, o pisão é o grave com o estalo das tábuas, o ferro é um "clong"
// curto de metal maciço (sem cauda de sino: isso é do Kane), as contas são cliques de chumbo e o mala corta o ar com um
// sopro grave. O Prumo range ao passar de 40 e estica como corda ao passar de 70; o Tombo é um baque fundo de costas ou
// um tombo seco de cara. No supremo: o ferro cravado, a manivela, o deslizar de telha, o assobio longo de passagem, a
// queda que acelera, o pisão final e as contas assentando em três cliques.
'use strict';

const grvP = o => (o && o.pitch ? o.pitch : 1);
// o assoalho do templo: um estalo seco de madeira
function grvBoard(X, t, g, f = 900) {
  aNoise(X, t, 0.05, { type: 'bandpass', f, q: 3, a: 0.0006, peak: 0.32 * g, d: 0.045 }, X.sfx);
  aTone(X, t, { f: f * 0.22, f1: f * 0.14, ft: 0.04, d: 0.06, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
// o baque surdo do chumbo: grave curto com o ar abafado
function grvThud(X, t, g, f = 90, d = 0.22) {
  aTone(X, t, { f: f * 1.6, f1: f, ft: 0.05, d, peak: 0.85 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, d * 0.6, { brown: true, type: 'lowpass', f: 520, f1: 160, ft: d * 0.5, q: 0.7, a: 0.002, peak: 0.5 * g, d: d * 0.55 }, X.sfx);
}
// um clique de conta de chumbo: duas batidas de metal fosco quase juntas
function grvClick(X, t, g, f = 2300) {
  aNoise(X, t, 0.025, { type: 'bandpass', f, q: 6, a: 0.0003, peak: 0.22 * g, d: 0.02 }, X.sfx);
  aTone(X, t, { f: f * 0.52, d: 0.04, peak: 0.08 * g, a: 0.0005, type: 'square' }, X.sfx);
  aNoise(X, t + 0.018, 0.02, { type: 'bandpass', f: f * 0.85, q: 6, a: 0.0003, peak: 0.14 * g, d: 0.016 }, X.sfx);
}
// o ferro maciço: um clong curto (parciais inarmônicos que morrem rápido)
function grvClong(X, t, g, f = 330) {
  for (const [k, p, d] of [[1, 0.5, 0.32], [2.76, 0.22, 0.2], [5.4, 0.1, 0.12]]) aTone(X, t, { f: f * k, d, peak: p * g, a: 0.0008, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'highpass', f: 3000, q: 0.7, a: 0.0004, peak: 0.24 * g, d: 0.025 }, X.sfx);
}
// a corda do mala cortando o ar
function grvWhoosh(X, t, g, d = 0.22, f0 = 300, f1 = 900) {
  aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d * 0.7, q: 1.4, a: d * 0.35, peak: 0.28 * g, d: d * 0.5 }, X.sfx);
}

Object.assign(SFX, {
  // a palma: carne e assoalho
  grvPalm(X, t, g, o) {
    const p = grvP(o);
    aTone(X, t, { f: 220 * p, f1: 110 * p, ft: 0.05, d: 0.08, peak: 0.45 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'highpass', f: 1600, q: 0.8, a: 0.0006, peak: 0.3 * g, d: 0.045 }, X.sfx);
    grvBoard(X, t + 0.01, 0.5 * g, 800 * p);
  },
  // o pesado: tambor de madeira abafado e o chumbo
  grvHeavy(X, t, g) {
    grvThud(X, t, g, 80, 0.28);
    grvBoard(X, t + 0.015, 0.7 * g, 640);
    aNoise(X, t + 0.03, 0.18, { type: 'bandpass', f: 300, q: 1, a: 0.004, peak: 0.24 * g, d: 0.16 }, X.sfx);
  },
  // o pisão de zhenjiao: o grave com o estalo das tábuas
  grvStomp(X, t, g) {
    grvThud(X, t, g, 58, 0.4);
    grvBoard(X, t, g, 520); grvBoard(X, t + 0.04, 0.6 * g, 760); grvBoard(X, t + 0.09, 0.35 * g, 980);
  },
  // o ferro: clong curto de metal maciço
  grvIron(X, t, g, o) { grvClong(X, t, g, 330 * grvP(o)); grvThud(X, t, 0.5 * g, 110, 0.12); },
  // as contas grandes batendo
  grvBead(X, t, g, o) { const p = grvP(o); grvClick(X, t, g, 2300 * p); grvClick(X, t + 0.05, 0.6 * g, 2050 * p); },
  // o mala cortando o ar
  grvCord(X, t, g) { grvWhoosh(X, t, g, 0.24, 260, 1100); grvClick(X, t + 0.16, 0.3 * g, 1900); },
  // o Prumo passou de 40: um rangido que sobe (madeira cedendo)
  grvTilt(X, t, g) {
    for (let i = 0; i < 6; i++) aTone(X, t + i * 0.035, { f: 180 + i * 26, f1: 200 + i * 30, ft: 0.03, d: 0.04, peak: 0.12 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.24, { type: 'bandpass', f: 500, f1: 900, ft: 0.2, q: 4, a: 0.02, peak: 0.12 * g, d: 0.2 }, X.sfx);
  },
  // passou de 70: corda tensa (uma nota aguda que estica)
  grvEdge(X, t, g) {
    aTone(X, t, { f: 520, f1: 760, ft: 0.25, d: 0.36, peak: 0.16 * g, a: 0.01, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 1040, f1: 1520, ft: 0.25, d: 0.3, peak: 0.05 * g, a: 0.01, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 1800, q: 8, a: 0.03, peak: 0.08 * g, d: 0.26 }, X.sfx);
  },
  // o pouso preso: baque abafado, pesado demais
  grvHeavyLand(X, t, g) { grvThud(X, t, g, 64, 0.3); aNoise(X, t + 0.02, 0.2, { brown: true, type: 'lowpass', f: 300, q: 0.6, a: 0.003, peak: 0.3 * g, d: 0.18 }, X.sfx); },
  // o Calço: cunha de madeira batida
  grvShim(X, t, g) { grvBoard(X, t, g, 1300); grvBoard(X, t + 0.06, 0.7 * g, 1100); aTone(X, t, { f: 300, f1: 180, ft: 0.06, d: 0.08, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx); },
  // o Tombo de costas: baque fundo e a poeira
  grvTopBack(X, t, g) {
    grvThud(X, t, g, 48, 0.55);
    aNoise(X, t + 0.05, 0.6, { type: 'lowpass', f: 1400, f1: 300, ft: 0.5, q: 0.6, a: 0.02, peak: 0.24 * g, d: 0.5 }, X.sfx);
    grvBoard(X, t + 0.02, 0.8 * g, 420);
  },
  // o Tombo de cara: mais seco e curto
  grvTopFront(X, t, g) { grvThud(X, t, g, 70, 0.26); grvBoard(X, t, g, 700); grvBoard(X, t + 0.05, 0.5 * g, 900); },
  // o joão-bobo balançando: rangido que sobe e desce
  grvRock(X, t, g) {
    aTone(X, t, { f: 160, f1: 240, ft: 0.18, d: 0.2, peak: 0.12 * g, a: 0.01, type: 'sawtooth' }, X.sfx);
    aTone(X, t + 0.2, { f: 240, f1: 150, ft: 0.18, d: 0.2, peak: 0.1 * g, a: 0.01, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.4, { type: 'bandpass', f: 600, q: 5, a: 0.04, peak: 0.06 * g, d: 0.36 }, X.sfx);
  },
  // o agarrão e o arremesso por cima do quadril: o pano puxado e o corpo que passa
  grvThrow(X, t, g) { grvWhoosh(X, t, g, 0.3, 200, 700); aNoise(X, t, 0.06, { type: 'bandpass', f: 1200, q: 2, a: 0.001, peak: 0.24 * g, d: 0.05 }, X.sfx); },
  // ---- supremo ----
  grvXNail(X, t, g) { grvClong(X, t, g, 220); grvThud(X, t, g, 50, 0.6); grvBoard(X, t + 0.02, g, 480); },
  // a manivela: o mala girando grave e as contas em volta
  grvXTurn(X, t, g) {
    for (let i = 0; i < 4; i++) { grvWhoosh(X, t + i * 0.16, 0.7 * g, 0.18, 220 + i * 40, 700 + i * 80); grvClick(X, t + i * 0.16 + 0.1, 0.4 * g, 2100); }
    aTone(X, t, { f: 70, f1: 110, ft: 0.7, d: 0.8, peak: 0.3 * g, a: 0.1, type: 'triangle' }, X.sfx);
  },
  // o deslizar de telha: cerâmica que escorrega
  grvXDiag(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 1800, f1: 900, ft: 0.4, q: 3, a: 0.02, peak: 0.22 * g, d: 0.45 }, X.sfx);
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.08, 0.03, { type: 'bandpass', f: 2600 - i * 200, q: 6, a: 0.0005, peak: 0.12 * g, d: 0.025 }, X.sfx);
  },
  // o assobio longo de passagem
  grvXCross(X, t, g) { aTone(X, t, { f: 900, f1: 420, ft: 0.6, d: 0.7, peak: 0.12 * g, a: 0.05, type: 'sine' }, X.sfx); grvWhoosh(X, t, g, 0.6, 400, 1600); },
  // a queda que acelera
  grvXDrop(X, t, g) { aTone(X, t, { f: 300, f1: 70, ft: 0.5, d: 0.55, peak: 0.24 * g, a: 0.02, type: 'triangle' }, X.sfx); grvWhoosh(X, t, g, 0.5, 900, 200); },
  // o pisão final
  grvXCrash(X, t, g) { grvThud(X, t, g, 40, 0.9); grvClong(X, t, 0.6 * g, 180); grvBoard(X, t, g, 380); grvBoard(X, t + 0.05, 0.8 * g, 620); aNoise(X, t + 0.08, 0.9, { type: 'lowpass', f: 1200, f1: 200, ft: 0.8, q: 0.6, a: 0.02, peak: 0.3 * g, d: 0.8 }, X.sfx); },
  // a saia e as contas assentando: três cliques
  grvXSettle(X, t, g) { for (let i = 0; i < 3; i++) grvClick(X, t + i * 0.16, (0.9 - i * 0.2) * g, 2200 - i * 120); aNoise(X, t, 0.4, { type: 'bandpass', f: 400, q: 0.8, a: 0.05, peak: 0.08 * g, d: 0.3 }, X.sfx); },
});
