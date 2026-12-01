// Mestre da Ginga — sons. Na luta: PÉ DESCALÇO NA TERRA (baque abafado e grãos), PALMA SECA (o estalo das leituras: uma
// para a guarda, duas para o golpe), CAXIXI a cada troca de base (sementes) e a RESPIRAÇÃO curta nos golpes. O BERIMBAU
// (arame pinçado, cabaça que abre e fecha, baqueta) só toca nas cenas: entrada, chamada e supremo, com o atabaque e as
// palmas da roda.
'use strict';

const gngP = o => (o && o.pitch ? o.pitch : 1);
// grãos de terra: estalinhos agudos espalhados
function gngGraosSom(X, t, g, n = 6, dur = 0.14) {
  for (let i = 0; i < n; i++) aNoise(X, t + X.R() * dur, 0.012, { type: 'highpass', f: 3200 + X.R() * 2600, q: 0.8, a: 0.0005, peak: 0.1 * g, d: 0.01, pan: (X.R() - 0.5) * 0.6 }, X.sfx);
}
// uma palma: o estalo de duas mãos secas
function gngClap(X, t, g, f = 1700) {
  aNoise(X, t, 0.05, { type: 'bandpass', f, q: 1.2, a: 0.0006, peak: 0.42 * g, d: 0.045 }, X.sfx);
  aNoise(X, t, 0.02, { type: 'highpass', f: 4200, q: 0.7, a: 0.0004, peak: 0.2 * g, d: 0.018 }, X.sfx);
  aTone(X, t, { f: 420, f1: 240, ft: 0.03, d: 0.04, peak: 0.1 * g, a: 0.001 }, X.sfx);
}
// uma nota do berimbau: arame com parciais inarmônicas, a cabaça (grave abafado) e o chiado do caxixi junto
function gngNota(X, t, g, f, aberta = true) {
  [1, 2.1, 3.4, 5.2].forEach((m, k) => aTone(X, t, { f: f * m, d: (aberta ? 0.42 : 0.16) - k * 0.05, peak: 0.13 * g / (1 + k * 0.9), a: 0.001, pan: (X.R() - 0.5) * 0.3 }, X.sfx));
  aTone(X, t, { f: f * 0.5, f1: f * (aberta ? 0.47 : 0.5), ft: 0.3, d: aberta ? 0.46 : 0.14, peak: 0.1 * g, a: 0.004, lp: 500 }, X.sfx);
  aNoise(X, t + 0.01, 0.07, { type: 'highpass', f: 5200, q: 0.8, a: 0.002, peak: 0.08 * g, d: 0.06 }, X.sfx);
}

Object.assign(SFX, {
  // ---- acertos ----
  // a mão aberta: estalo de pele
  gngTapa(X, t, g) {
    aNoise(X, t, 0.04, { type: 'highpass', f: 2600, q: 0.8, a: 0.0005, peak: 0.44 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 260, f1: 150, ft: 0.04, d: 0.06, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // o pé: baque de carne e o sopro curto de quem chuta
  gngChute(X, t, g) {
    aTone(X, t, { f: 170, f1: 80, ft: 0.07, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 900, q: 0.9, a: 0.001, peak: 0.3 * g, d: 0.06 }, X.sfx);
    aNoise(X, t - 0.02, 0.06, { type: 'bandpass', f: 2400, f1: 1300, ft: 0.05, q: 2.2, a: 0.01, peak: 0.07 * g, d: 0.05 }, X.sfx);
  },
  gngForte(X, t, g) {
    aTone(X, t, { f: 130, f1: 46, ft: 0.14, d: 0.24, peak: 0.85 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.16, { brown: true, type: 'lowpass', f: 900, f1: 240, ft: 0.14, q: 0.7, a: 0.002, peak: 0.5 * g, d: 0.14 }, X.sfx);
    gngGraosSom(X, t + 0.03, 0.9 * g, 7, 0.16);
  },
  // derrubada: o corpo raspa a terra
  gngBanda(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 2200, f1: 800, ft: 0.16, q: 0.9, a: 0.004, peak: 0.34 * g, d: 0.18 }, X.sfx);
    aTone(X, t + 0.02, { f: 120, f1: 60, ft: 0.08, d: 0.14, peak: 0.5 * g, a: 0.001 }, X.sfx);
    gngGraosSom(X, t, g, 8, 0.18);
  },
  // ---- o corpo ----
  // pé descalço na terra batida: baque abafado e poucos grãos
  gngPe(X, t, g) {
    aTone(X, t, { f: 110, f1: 62, ft: 0.05, d: 0.08, peak: 0.42 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { brown: true, type: 'lowpass', f: 700, q: 0.7, a: 0.001, peak: 0.34 * g, d: 0.045 }, X.sfx);
    gngGraosSom(X, t + 0.01, 0.6 * g, 3, 0.06);
  },
  gngPalma(X, t, g, o) { gngClap(X, t, g, 1700 * gngP(o)); },
  // duas palmas (leu o golpe)
  gngPalma2(X, t, g) { gngClap(X, t, g, 1700); gngClap(X, t + 0.2, g, 2000); },
  // caxixi: um punhado de sementes que vai e volta
  gngCaxixi(X, t, g) {
    aNoise(X, t, 0.06, { type: 'highpass', f: 5600, q: 0.8, a: 0.004, peak: 0.2 * g, d: 0.05 }, X.sfx);
    aNoise(X, t + 0.07, 0.04, { type: 'highpass', f: 6400, q: 0.8, a: 0.002, peak: 0.12 * g, d: 0.035 }, X.sfx);
  },
  // respiração curta: o sopro de quem solta o golpe
  gngSopro(X, t, g, o) {
    const p = gngP(o);
    aNoise(X, t, 0.11, { type: 'bandpass', f: 1500 * p, f1: 2800 * p, ft: 0.08, q: 1.6, a: 0.01, peak: 0.2 * g, d: 0.09 }, X.sfx);
  },
  // a perna varrendo o chão
  gngVarre(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 2600, f1: 900, ft: 0.17, q: 0.9, a: 0.006, peak: 0.3 * g, d: 0.18 }, X.sfx);
    gngGraosSom(X, t + 0.04, 0.8 * g, 6, 0.14);
  },
  // o golpe do rival que passa no vazio: um sopro que corta e some
  gngVazio(X, t, g) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 900, f1: 3600, ft: 0.12, q: 1.8, a: 0.004, peak: 0.26 * g, d: 0.14 }, X.sfx);
    aTone(X, t + 0.1, { f: 1300, f1: 700, ft: 0.1, d: 0.1, peak: 0.04 * g, a: 0.01, type: 'triangle' }, X.sfx);
  },
  // um nó do cordão: a corda que estala apertada
  gngNo(X, t, g, o) {
    const p = gngP(o);
    aTone(X, t, { f: 520 * p, f1: 760 * p, ft: 0.04, d: 0.09, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.03, { type: 'bandpass', f: 2400 * p, q: 3, a: 0.0005, peak: 0.16 * g, d: 0.025 }, X.sfx);
  },
  // pego na mentira: a nota do arame abafada pela moeda, descendo
  gngMentira(X, t, g) {
    [1, 2.1, 3.4].forEach((m, k) => aTone(X, t, { f: 196 * m, f1: 150 * m, ft: 0.2, d: 0.22 - k * 0.05, peak: 0.14 * g / (1 + k), a: 0.001 }, X.sfx));
    aNoise(X, t, 0.05, { type: 'bandpass', f: 800, q: 1, a: 0.001, peak: 0.2 * g, d: 0.04 }, X.sfx);
  },
  // ---- as cenas: berimbau, atabaque e as palmas da roda ----
  gngBerimbau(X, t, g, o) { gngNota(X, t, g, 196 * gngP(o), true); },
  // as três notas do toque (dom, dim fechado, dom)
  gngXToque(X, t, g) { gngNota(X, t, g, 196, true); gngNota(X, t + 0.17, g * 0.8, 220, false); gngNota(X, t + 0.34, g, 196, true); },
  gngAtabaque(X, t, g) {
    for (const dt of [0, 0.19, 0.3]) {
      aTone(X, t + dt, { f: 150, f1: 62, ft: 0.09, d: 0.22, peak: (dt ? 0.3 : 0.5) * g, a: 0.002 }, X.sfx);
      aNoise(X, t + dt, 0.05, { type: 'bandpass', f: 1800, q: 1.2, a: 0.001, peak: 0.18 * g, d: 0.04 }, X.sfx);
    }
  },
  // a roda bate palma: várias mãos quase juntas
  gngRoda(X, t, g) {
    for (let i = 0; i < 6; i++) {
      const tt = t + i * 0.01 + X.R() * 0.018;
      aNoise(X, tt, 0.06, { type: 'bandpass', f: 1500 + X.R() * 900, q: 1.1, a: 0.001, peak: 0.24 * g, d: 0.05, pan: (X.R() - 0.5) * 0.9 }, X.sfx);
      aNoise(X, tt, 0.02, { type: 'highpass', f: 4000, q: 0.7, a: 0.0005, peak: 0.13 * g, d: 0.02 }, X.sfx);
    }
  },
  // o silêncio: a última nota fica soando sozinha
  gngXSilencio(X, t, g) { [1, 2.1].forEach((m, k) => aTone(X, t, { f: 147 * m, d: 0.9 - k * 0.3, peak: 0.1 * g / (1 + k), a: 0.004 }, X.sfx)); },
  // o fim do jogo: a roda inteira volta de uma vez (palmas, atabaque e a nota aguda)
  gngXFim(X, t, g) { SFX.gngRoda(X, t, g); SFX.gngAtabaque(X, t, g * 0.9); gngNota(X, t, g, 294, true); SFX.gngRoda(X, t + 0.22, g * 0.8); },
});

// ---- legado em uso por src/stages/necropole-sand.js (o som de areia do kit antigo; nada do Mestre da Ginga o toca) ----
Object.assign(SFX, {
  areia(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 2600, f1: 900, ft: 0.18, q: 0.9, a: 0.006, peak: 0.3 * g, d: 0.2 }, X.sfx);
    for (let i = 0; i < 7; i++) aNoise(X, t + X.R() * 0.16, 0.012, { type: 'highpass', f: 3500 + X.R() * 2500, q: 0.8, a: 0.0005, peak: 0.12 * g, d: 0.01, pan: (X.R() - 0.5) * 0.6 }, X.sfx);
  },
});
