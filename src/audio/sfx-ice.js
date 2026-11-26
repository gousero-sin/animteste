// Monge do Gelo (versão final): sons. O pátio do Templo Nevado no inverno: MADEIRA RASPANDO NEVE (o chiado áspero da
// borda de ferro no chão), BAMBU OCO (o toque seco do cabo e do T), NEVE SOCADA (o rangido grave do monte que aperta),
// GELO RANGENDO e VIDRO (o Bloco que racha e estoura) e o SINO GRAVE do templo, longe. Nada de sintetizador brilhante:
// tudo é ruído filtrado com um corpo de madeira ou de vidro por baixo.
'use strict';

const mglP = o => (o && o.pitch ? o.pitch : 1);
// o rangido da neve apertada: grãos curtos, graves, irregulares (passo na neve funda)
function mglSqueak(X, t, g, n = 5, f0 = 420, dur = 0.16) {
  for (let i = 0; i < n; i++) {
    const dt = (i / n) * dur + (i % 2) * 0.008, f = f0 * (0.8 + ((i * 37) % 9) / 18);
    aNoise(X, t + dt, 0.03, { type: 'bandpass', f, q: 6, a: 0.001, peak: 0.24 * g, d: 0.025 }, X.sfx);
  }
}
// o chiado da borda de ferro no chão: ruído passa-banda que corre e um assobio fino de metal
function mglScrapeNoise(X, t, g, dur = 0.26, f0 = 1400, f1 = 3200) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 1.6, a: 0.01, peak: 0.34 * g, d: dur * 0.9 }, X.sfx);
  aNoise(X, t, dur * 0.8, { type: 'highpass', f: 4200, q: 0.7, a: 0.02, peak: 0.12 * g, d: dur * 0.7 }, X.sfx);
  aTone(X, t + 0.02, { f: 2900, f1: 3300, ft: dur, d: dur * 0.6, peak: 0.025 * g, a: 0.02, type: 'triangle' }, X.sfx);
}
// bambu oco: o toque seco com a ressonância do tubo
function mglBamboo(X, t, g, f = 520) {
  aTone(X, t, { f: f * 1.3, f1: f, ft: 0.02, d: 0.09, peak: 0.42 * g, a: 0.0008, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2.7, d: 0.05, peak: 0.12 * g, a: 0.0008, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 4, q: 3, a: 0.0005, peak: 0.24 * g, d: 0.025 }, X.sfx);
}
// vidro: tilintar curto e agudo (parciais inarmônicos)
function mglGlass(X, t, g, f = 2600, d = 0.35) {
  for (const [m, k] of [[1, 1], [2.32, 0.5], [3.71, 0.32], [5.1, 0.2]]) aTone(X, t, { f: f * m, d: d / (1 + m * 0.3), peak: 0.06 * g * k, a: 0.0006, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // a borda raspando a neve do pátio
  mglScrape(X, t, g, o) { const p = mglP(o); mglScrapeNoise(X, t, g, 0.24, 1300 * p, 3000 * p); mglSqueak(X, t + 0.04, 0.5 * g, 3, 380 * p); },
  // o toque do cabo e do T: bambu oco
  mglTok(X, t, g, o) { mglBamboo(X, t, g, 520 * mglP(o)); },
  // a pá cheia que bate: o monte que estoura com o corpo grave
  mglCrunch(X, t, g, o) {
    const p = mglP(o);
    aTone(X, t, { f: 140 * p, f1: 60 * p, ft: 0.12, d: 0.2, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 1200 * p, f1: 300, ft: 0.18, q: 0.8, a: 0.002, peak: 0.5 * g, d: 0.2 }, X.sfx);
    mglSqueak(X, t + 0.01, 0.9 * g, 6, 500 * p, 0.14);
  },
  // a neve socada na mão ou na pá: o aperto grave que range
  mglPack(X, t, g, o) {
    const p = mglP(o);
    mglSqueak(X, t, g, 7, 340 * p, 0.2);
    aNoise(X, t, 0.1, { brown: true, type: 'lowpass', f: 600 * p, q: 0.8, a: 0.004, peak: 0.36 * g, d: 0.09 }, X.sfx);
  },
  // a pedra que acerta o pé: o baque surdo e o estalo do gelo
  mglStone(X, t, g) {
    aTone(X, t, { f: 110, f1: 52, ft: 0.1, d: 0.18, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 2400, q: 1.4, a: 0.0006, peak: 0.3 * g, d: 0.05 }, X.sfx);
    mglGlass(X, t + 0.02, 0.6 * g, 2200, 0.2);
  },
  // o deslize no gelo: o rumor longo e liso
  mglGlide(X, t, g, o) {
    const p = mglP(o), d = 0.5 + 0.3 * g;
    aNoise(X, t, d, { type: 'bandpass', f: 600 * p, f1: 300 * p, ft: d, q: 2.2, a: 0.03, peak: 0.26 * g, d: d * 0.9 }, X.sfx);
    aNoise(X, t, d, { type: 'highpass', f: 5200, q: 0.5, a: 0.04, peak: 0.06 * g, d: d * 0.8 }, X.sfx);
    aTone(X, t, { f: 90 * p, f1: 70 * p, ft: d, d, peak: 0.12 * g, a: 0.05, type: 'sine' }, X.sfx);
  },
  // o Bloco fecha: a neve rangendo em volta e o gelo que vidra num estalo
  mglFreeze(X, t, g, o) {
    const p = mglP(o);
    mglSqueak(X, t, g, 9, 300 * p, 0.24);
    aNoise(X, t + 0.16, 0.3, { type: 'bandpass', f: 3000 * p, f1: 7000 * p, ft: 0.2, q: 1.8, a: 0.004, peak: 0.24 * g, d: 0.26 }, X.sfx);
    mglGlass(X, t + 0.2, g, 1800 * p, 0.6);
    aTone(X, t, { f: 70 * p, d: 0.4, peak: 0.3 * g, a: 0.01 }, X.sfx);
  },
  // uma racha: o gelo que trinca (estalo seco e o eco de vidro)
  mglCrack(X, t, g, o) {
    const p = mglP(o);
    aNoise(X, t, 0.025, { type: 'highpass', f: 2000 * p, q: 0.8, a: 0.0004, peak: 0.5 * g, d: 0.02 }, X.sfx);
    aNoise(X, t + 0.02, 0.08, { type: 'bandpass', f: 1800 * p, f1: 900 * p, ft: 0.08, q: 4, a: 0.001, peak: 0.24 * g, d: 0.07 }, X.sfx);
    mglGlass(X, t + 0.01, 0.8 * g, 2400 * p, 0.3);
  },
  // a batida do fardo na parede: madeira e neve
  mglKnock(X, t, g) {
    aTone(X, t, { f: 180, f1: 70, ft: 0.08, d: 0.22, peak: 0.75 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.16, { brown: true, type: 'lowpass', f: 900, q: 0.9, a: 0.001, peak: 0.55 * g, d: 0.14 }, X.sfx);
    mglBamboo(X, t + 0.01, 0.5 * g, 260);
    mglSqueak(X, t + 0.04, 0.6 * g, 4, 420, 0.1);
  },
  // o estilhaço: o vidro que estoura em muitos pedaços que caem
  mglShatter(X, t, g) {
    aNoise(X, t, 0.4, { type: 'highpass', f: 1800, q: 0.7, a: 0.001, peak: 0.6 * g, d: 0.36 }, X.sfx);
    aTone(X, t, { f: 120, f1: 40, ft: 0.2, d: 0.3, peak: 0.6 * g, a: 0.001 }, X.sfx);
    for (let i = 0; i < 7; i++) mglGlass(X, t + 0.03 + i * 0.045 + (i % 3) * 0.012, (0.8 - i * 0.08) * g, 1700 + ((i * 613) % 1900), 0.25);
  },
  // o degelo: a neve que esfarela e a água pingando
  mglThaw(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 900, f1: 500, ft: 0.3, q: 1.2, a: 0.02, peak: 0.24 * g, d: 0.28 }, X.sfx);
    for (let i = 0; i < 4; i++) aTone(X, t + 0.12 + i * 0.09, { f: 1500 - i * 120, f1: 700, ft: 0.04, d: 0.05, peak: 0.07 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  // os pingentes do gorro batendo um no outro
  mglTinkle(X, t, g) {
    mglGlass(X, t, 0.7 * g, 3200, 0.3);
    mglGlass(X, t + 0.05, 0.5 * g, 3900, 0.25);
    mglGlass(X, t + 0.11, 0.35 * g, 2800, 0.2);
  },
  // a baforada de vapor do velho
  mglBreath(X, t, g) {
    aNoise(X, t, 0.6, { type: 'bandpass', f: 700, f1: 1200, ft: 0.3, q: 0.8, a: 0.12, peak: 0.12 * g, d: 0.45 }, X.sfx);
  },
  // a sandália de palha que acerta: o tapa seco da palha trançada
  mglStraw(X, t, g, o) {
    const p = mglP(o);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1600 * p, q: 1, a: 0.0008, peak: 0.42 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 200 * p, f1: 110 * p, ft: 0.05, d: 0.09, peak: 0.42 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.01, 0.04, { type: 'highpass', f: 4800, q: 0.6, a: 0.001, peak: 0.12 * g, d: 0.03 }, X.sfx);
  },
  // ---------- supremo ----------
  // o sino do templo, grave e longe
  mglXBell(X, t, g, o) { gong(X, t, 0.9 * g, X.sfx, 74 * mglP(o)); },
  // o deslize longo da pedra na folha de gelo
  mglXGlide(X, t, g, o) {
    const p = mglP(o);
    aNoise(X, t, 1.4, { type: 'bandpass', f: 380 * p, f1: 240 * p, ft: 1.4, q: 3, a: 0.08, peak: 0.3 * g, d: 1.3 }, X.sfx);
    aTone(X, t, { f: 62 * p, f1: 50 * p, ft: 1.4, d: 1.4, peak: 0.22 * g, a: 0.1 }, X.sfx);
  },
  // as raspadas ritmadas à frente da pedra
  mglXScrape(X, t, g) { mglScrapeNoise(X, t, g, 0.3, 1100, 3600); mglSqueak(X, t + 0.06, 0.6 * g, 4, 360, 0.12); },
  // o toque do canto da lâmina na pedra: um tic de ferro no vidro, e o silêncio
  mglXTap(X, t, g) {
    aNoise(X, t, 0.015, { type: 'highpass', f: 3000, q: 0.7, a: 0.0003, peak: 0.4 * g, d: 0.012 }, X.sfx);
    mglGlass(X, t, 1.2 * g, 3400, 1.2);
  },
  // o estouro no centro da mandala: o baque grave, o vidro inteiro e o sino de novo
  mglXBurst(X, t, g) {
    aTone(X, t, { f: 90, f1: 32, ft: 0.4, d: 0.7, peak: 0.95 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.9, { type: 'highpass', f: 1400, q: 0.6, a: 0.001, peak: 0.55 * g, d: 0.8 }, X.sfx);
    for (let i = 0; i < 9; i++) mglGlass(X, t + 0.02 + i * 0.05, (0.9 - i * 0.07) * g, 1500 + ((i * 727) % 2400), 0.35);
    gong(X, t + 0.08, 0.6 * g, X.sfx, 74);
  },
});
