// The Ocean Dawn — Ipupiara, o Afogador da Costa: sons.
// Tudo nele é MOLHADO e GRANDE: o tapa da mão espalmada (estalo de pele molhada com a água espirrando), o grave do
// corpo enorme que chega (baque surdo, terra), o GORGOLEJO (bolhas que sobem, uma atrás da outra) e, enquanto a bolha
// dura na cabeça do rival, o som ABAFADO de debaixo d'água. No supremo: o abraço, o afundar (um grave que desce e não
// para), as quatro golfadas de ar saindo, vinte quadros de quase silêncio e o rompimento da superfície.
'use strict';

// bolha: um "blup" curto que sobe de tom
function ipuBloop(X, t, g, f = 420, d = 0.07) {
  aTone(X, t, { f, f1: f * 2.1, ft: d, d: d * 1.2, peak: 0.16 * g, a: 0.004, type: 'sine' }, X.sfx);
}
// gorgolejo: várias bolhas em sequência, de tons e tempos tortos
function ipuGurgle(X, t, g, n = 6, f0 = 260, spread = 0.05) {
  for (let i = 0; i < n; i++) ipuBloop(X, t + i * spread + (i % 3) * 0.012, g * (1 - i * 0.06), f0 * (1 + ((i * 7) % 5) * 0.22), 0.05 + (i % 2) * 0.02);
}
// pele molhada: o estalo seco e a água que espirra
function ipuWetSlap(X, t, g, bright = 1) {
  aNoise(X, t, 0.05, { type: 'highpass', f: 2600 * bright, q: 0.8, a: 0.0006, peak: 0.42 * g, d: 0.05 }, X.sfx);
  aNoise(X, t + 0.015, 0.22, { type: 'bandpass', f: 3400 * bright, f1: 1200, ft: 0.2, q: 0.9, a: 0.004, peak: 0.18 * g, d: 0.2 }, X.sfx);
}
// o grave do corpo grande
function ipuThud(X, t, g, f = 90, d = 0.22) {
  aTone(X, t, { f, f1: f * 0.42, ft: d * 0.8, d, peak: 0.7 * g, a: 0.002 }, X.sfx);
  aNoise(X, t, d * 1.2, { brown: true, type: 'lowpass', f: 520, f1: 140, ft: d, q: 0.7, a: 0.003, peak: 0.42 * g, d: d * 1.1 }, X.sfx);
}
// debaixo d'água: tudo abafado, um grave que treme e o chiado longe
function ipuMuffle(X, t, g, dur) {
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f: 380, f1: 180, ft: dur, q: 1.6, a: dur * 0.3, peak: 0.3 * g, d: dur * 0.7 }, X.sfx);
  aTone(X, t, { f: 58, f1: 46, ft: dur, d: dur, peak: 0.16 * g, a: dur * 0.25, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // a mão espalmada: o tapa molhado
  ipuSlap(X, t, g) {
    ipuWetSlap(X, t, g, 1);
    aTone(X, t, { f: 220, f1: 120, ft: 0.05, d: 0.08, peak: 0.36 * g, a: 0.001 }, X.sfx);
  },
  // o corpo enorme: baque surdo, com a água sacudindo
  ipuHeavy(X, t, g) {
    ipuThud(X, t, g, 96, 0.26);
    ipuWetSlap(X, t + 0.01, 0.6 * g, 0.8);
  },
  // agarrou: as mãos fecham molhadas e o corpo dele ronca
  ipuGrab(X, t, g) {
    ipuWetSlap(X, t, 0.8 * g, 0.7);
    aTone(X, t, { f: 120, f1: 74, ft: 0.2, d: 0.28, peak: 0.34 * g, a: 0.01, type: 'sawtooth', lp: 420 }, X.sfx);
    ipuThud(X, t + 0.02, 0.5 * g, 80, 0.18);
  },
  // o aperto: um gemido grave, couro rangendo, a água escorrendo do abraço
  ipuSqueeze(X, t, g) {
    aTone(X, t, { f: 82, f1: 64, ft: 0.3, d: 0.34, peak: 0.36 * g, a: 0.03, type: 'sawtooth', lp: 300 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 900, f1: 500, ft: 0.28, q: 3, a: 0.02, peak: 0.16 * g, d: 0.28 }, X.sfx);
    ipuGurgle(X, t + 0.08, 0.5 * g, 3, 340);
    ipuThud(X, t, 0.5 * g, 70, 0.2);
  },
  // a golfada: o papo enche e cospe o globo
  ipuGlob(X, t, g) {
    ipuGurgle(X, t, 0.7 * g, 4, 200, 0.04);
    aNoise(X, t + 0.12, 0.2, { type: 'bandpass', f: 700, f1: 1800, ft: 0.12, q: 1.2, a: 0.006, peak: 0.3 * g, d: 0.18 }, X.sfx);
    aTone(X, t + 0.12, { f: 160, f1: 260, ft: 0.1, d: 0.16, peak: 0.3 * g, a: 0.004 }, X.sfx);
  },
  // a bolha se forma na cabeça do rival: um "blup" grande e o som que fica abafado
  ipuBubbleOn(X, t, g) {
    aTone(X, t, { f: 240, f1: 760, ft: 0.16, d: 0.22, peak: 0.24 * g, a: 0.01, type: 'sine' }, X.sfx);
    ipuGurgle(X, t + 0.06, 0.6 * g, 4, 420, 0.035);
    ipuMuffle(X, t, 0.6 * g, 0.5);
  },
  // estoura: o estalo e o ar que volta
  ipuBubblePop(X, t, g) {
    aTone(X, t, { f: 1100, f1: 260, ft: 0.06, d: 0.08, peak: 0.28 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.04, { type: 'highpass', f: 3000, q: 0.8, a: 0.0005, peak: 0.3 * g, d: 0.04 }, X.sfx);
    aNoise(X, t + 0.03, 0.3, { type: 'bandpass', f: 2200, f1: 800, ft: 0.25, q: 0.9, a: 0.01, peak: 0.12 * g, d: 0.26 }, X.sfx);
  },
  // falta de ar: o coração que bate abafado, duas vezes
  ipuAirLow(X, t, g) {
    for (const d of [0, 0.22]) aTone(X, t + d, { f: 62, f1: 44, ft: 0.12, d: 0.16, peak: 0.42 * g, a: 0.004, type: 'sine' }, X.sfx);
    ipuMuffle(X, t, 0.5 * g, 0.6);
  },
  // afogado: o gorgolejo que desce e a tosse
  ipuDrown(X, t, g) {
    ipuGurgle(X, t, g, 8, 520, 0.045);
    aTone(X, t, { f: 700, f1: 140, ft: 0.5, d: 0.55, peak: 0.12 * g, a: 0.02, type: 'triangle' }, X.sfx);
    for (const d of [0.42, 0.62]) aNoise(X, t + d, 0.12, { type: 'bandpass', f: 900, f1: 500, ft: 0.1, q: 1.4, a: 0.004, peak: 0.34 * g, d: 0.1 }, X.sfx);
  },
  // fôlego fundo: o ar entra longo, subindo
  ipuInhale(X, t, g) {
    aNoise(X, t, 0.75, { type: 'bandpass', f: 500, f1: 1900, ft: 0.7, q: 1.1, a: 0.3, peak: 0.24 * g, d: 0.4 }, X.sfx);
    aTone(X, t + 0.1, { f: 90, f1: 120, ft: 0.6, d: 0.7, peak: 0.12 * g, a: 0.2, type: 'sine' }, X.sfx);
  },
  // o caldo: a cabeça entra na água
  ipuDunk(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 2200, f1: 600, ft: 0.25, q: 0.8, a: 0.002, peak: 0.42 * g, d: 0.28 }, X.sfx);
    aTone(X, t + 0.02, { f: 200, f1: 58, ft: 0.18, d: 0.24, peak: 0.6 * g, a: 0.002, type: 'sine' }, X.sfx);
    ipuGurgle(X, t + 0.14, 0.6 * g, 4, 300, 0.04);
  },
  // a barrigada: o baque grande e o tapa de barriga
  ipuBelly(X, t, g) {
    ipuThud(X, t, g, 72, 0.3);
    ipuWetSlap(X, t, 0.9 * g, 0.55);
  },
  // ---- supremo ----
  // o abraço do fundo: as mãos fecham e o mundo fica abafado
  ipuXHug(X, t, g) {
    SFX.ipuGrab(X, t, g);
    ipuMuffle(X, t + 0.1, g, 1.2);
  },
  // afundam: um grave que desce e não para, a pressão aumentando
  ipuXSink(X, t, g) {
    aTone(X, t, { f: 110, f1: 32, ft: 2.2, d: 2.4, peak: 0.42 * g, a: 0.3, type: 'sine' }, X.sfx);
    aNoise(X, t, 2.4, { brown: true, type: 'lowpass', f: 420, f1: 120, ft: 2.2, q: 2, a: 0.4, peak: 0.36 * g, d: 1.8 }, X.sfx);
    ipuGurgle(X, t + 0.3, 0.4 * g, 5, 180, 0.18);
  },
  // uma golfada: o ar sai do rival numa bolha grande e algumas pequenas
  ipuXGulp(X, t, g) {
    aTone(X, t, { f: 140, f1: 420, ft: 0.18, d: 0.26, peak: 0.5 * g, a: 0.006, type: 'sine' }, X.sfx);
    ipuGurgle(X, t + 0.05, 0.8 * g, 6, 260, 0.04);
    ipuMuffle(X, t, 0.6 * g, 0.4);
  },
  // o silêncio: só um zumbido fino e longe
  ipuXSilence(X, t, g) {
    aTone(X, t, { f: 1760, d: 0.4, peak: 0.025 * g, a: 0.1, type: 'sine' }, X.sfx);
  },
  // rompe a superfície: o estouro de água e o ar
  ipuXSurface(X, t, g) {
    aNoise(X, t, 0.6, { type: 'bandpass', f: 600, f1: 4200, ft: 0.18, q: 0.8, a: 0.004, peak: 0.6 * g, d: 0.55 }, X.sfx);
    aTone(X, t, { f: 90, f1: 34, ft: 0.4, d: 0.5, peak: 0.8 * g, a: 0.002 }, X.sfx);
    ipuWetSlap(X, t + 0.05, g, 0.6);
  },
});
