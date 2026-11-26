// Sons da Crown: o estalo seco da telecinese, o tentáculo que laça, o punho de sombra (baque grave e o ar puxado), a asa, o chute abafado
// pela capa, o grito curto da ave, a pedra arrancada e batendo, o sopro do recolher e o estouro de quando a alma escapa. Nada de
// brilho: é tudo grave, contido e com ar.
'use strict';

Object.assign(SFX, {
  // estalo seco, quase sem corpo
  crwFlick(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 2400, f1: 700, ft: 0.04, q: 2, a: 0.001, peak: 0.42 * g, d: 0.045 }, X.sfx);
    aTone(X, t, { f: 170, f1: 70, ft: 0.07, d: 0.09, peak: 0.34 * g, a: 0.001 }, X.sfx);
  },
  // o fio que pega: um chicote mole e o aperto
  crwSnare(X, t, g) {
    aNoise(X, t, 0.11, { type: 'bandpass', f: 900, f1: 3400, ft: 0.08, q: 1.4, a: 0.003, peak: 0.36 * g, d: 0.08 }, X.sfx);
    aTone(X, t + 0.06, { f: 220, f1: 92, ft: 0.1, d: 0.16, peak: 0.38 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.06, 0.12, { type: 'lowpass', f: 700, f1: 200, ft: 0.1, q: 3, a: 0.004, peak: 0.26 * g, d: 0.1 }, X.sfx);
  },
  // a mão de sombra caindo: ar puxado e baque
  crwFist(X, t, g) {
    aTone(X, t, { f: 110, f1: 36, ft: 0.18, d: 0.28, peak: 0.66 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.22, { type: 'lowpass', f: 1300, f1: 180, ft: 0.2, q: 1.4, a: 0.002, peak: 0.46 * g, d: 0.2 }, X.sfx);
    aTone(X, t + 0.01, { f: 320, f1: 130, ft: 0.08, d: 0.12, peak: 0.16 * g, a: 0.001 }, X.sfx);
  },
  // asa cortando: um sopro com penas
  crwWingS(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 800, f1: 2600, ft: 0.1, q: 0.9, a: 0.004, peak: 0.4 * g, d: 0.12 }, X.sfx);
    aNoise(X, t + 0.05, 0.08, { type: 'highpass', f: 3000, q: 0.7, a: 0.002, peak: 0.16 * g, d: 0.07 }, X.sfx);
  },
  crwWingB(X, t, g) {
    SFX.crwWingS(X, t, g);
    aTone(X, t + 0.02, { f: 150, f1: 48, ft: 0.16, d: 0.22, peak: 0.46 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.02, 0.24, { type: 'lowpass', f: 900, f1: 240, ft: 0.2, q: 1, a: 0.004, peak: 0.34 * g, d: 0.2 }, X.sfx);
  },
  // chute abafado pelo pano
  crwKickS(X, t, g) {
    aTone(X, t, { f: 160, f1: 60, ft: 0.08, d: 0.12, peak: 0.56 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'lowpass', f: 1400, f1: 400, ft: 0.06, q: 0.8, a: 0.001, peak: 0.34 * g, d: 0.06 }, X.sfx);
  },
  // a ave bica: curto e rasgado
  crwPeck(X, t, g) {
    aTone(X, t, { f: 920, f1: 460, ft: 0.05, d: 0.07, peak: 0.16 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 2200, f1: 900, ft: 0.05, q: 2, a: 0.001, peak: 0.42 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 180, f1: 70, ft: 0.06, d: 0.09, peak: 0.34 * g, a: 0.001 }, X.sfx);
  },
  // o grito da ave: dois arranhões descendo
  crwCaw(X, t, g) {
    [0, 0.13].forEach((d, i) => {
      aTone(X, t + d, { type: 'sawtooth', f: 720 - i * 90, f1: 410 - i * 60, ft: 0.13, d: 0.16, peak: 0.13 * g, a: 0.008 }, X.sfx);
      aTone(X, t + d, { type: 'square', f: 1080 - i * 130, f1: 620 - i * 90, ft: 0.13, d: 0.14, peak: 0.05 * g, a: 0.008 }, X.sfx);
      aNoise(X, t + d, 0.15, { type: 'bandpass', f: 1500, f1: 800, ft: 0.13, q: 2.4, a: 0.006, peak: 0.2 * g, d: 0.13 }, X.sfx);
    });
    aNoise(X, t, 0.3, { type: 'lowpass', f: 700, f1: 240, ft: 0.28, q: 1, a: 0.01, peak: 0.2 * g, d: 0.26 }, X.sfx);
  },
  // pedra arrancada do chão
  crwRip(X, t, g) {
    aNoise(X, t, 0.3, { type: 'lowpass', f: 500, f1: 1400, ft: 0.28, q: 1.2, a: 0.02, peak: 0.34 * g, d: 0.26 }, X.sfx);
    aTone(X, t, { f: 60, f1: 92, ft: 0.28, d: 0.3, peak: 0.34 * g, a: 0.02 }, X.sfx);
    SFX.rock(X, t + 0.02, 0.4 * g);
  },
  // pedra batendo
  crwRockHit(X, t, g) {
    aTone(X, t, { f: 130, f1: 44, ft: 0.12, d: 0.18, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 1300, f1: 420, ft: 0.12, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.12 }, X.sfx);
    SFX.rock(X, t + 0.02, 0.6 * g);
  },
  // zunido que sobe: energia juntando
  crwHum(X, t, g) {
    aTone(X, t, { f: 58, f1: 118, ft: 0.34, d: 0.4, peak: 0.28 * g, a: 0.1 }, X.sfx);
    aTone(X, t, { f: 116, f1: 236, ft: 0.34, d: 0.36, peak: 0.08 * g, a: 0.1 }, X.sfx);
    aNoise(X, t, 0.38, { type: 'bandpass', f: 400, f1: 1300, ft: 0.34, q: 2, a: 0.12, peak: 0.12 * g, d: 0.1 }, X.sfx);
  },
  // o sopro de recolher: ar entrando e um pulso baixo
  crwBreath(X, t, g) {
    aNoise(X, t, 0.7, { type: 'bandpass', f: 1500, f1: 420, ft: 0.66, q: 1.1, a: 0.3, peak: 0.16 * g, d: 0.3 }, X.sfx);
    aTone(X, t + 0.1, { f: 74, f1: 54, ft: 0.6, d: 0.7, peak: 0.24 * g, a: 0.2 }, X.sfx);
  },
  // a capa bate: pano grande no ar
  crwCape(X, t, g) {
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1000, f1: 340, ft: 0.18, q: 0.8, a: 0.006, peak: 0.46 * g, d: 0.18 }, X.sfx);
    aNoise(X, t + 0.03, 0.08, { type: 'bandpass', f: 2200, q: 1, a: 0.002, peak: 0.14 * g, d: 0.07 }, X.sfx);
  },
  // sobe de faixa: batida surda e um sopro nervoso
  crwLevelUp(X, t, g) {
    aTone(X, t, { f: 82, f1: 54, ft: 0.2, d: 0.26, peak: 0.42 * g, a: 0.003 }, X.sfx);
    aTone(X, t + 0.1, { f: 82, f1: 50, ft: 0.2, d: 0.26, peak: 0.3 * g, a: 0.003 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 500, f1: 1600, ft: 0.28, q: 2.2, a: 0.04, peak: 0.1 * g, d: 0.2 }, X.sfx);
  },
  // o transbordar: pressão, estouro e a ave gritando
  crwBurst(X, t, g) {
    aTone(X, t, { f: 90, f1: 26, ft: 0.4, d: 0.6, peak: 0.8 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 2800, f1: 200, ft: 0.46, q: 0.9, a: 0.002, peak: 0.62 * g, d: 0.44 }, X.sfx);
    aNoise(X, t, 0.08, { type: 'highpass', f: 2600, q: 0.7, a: 0.001, peak: 0.32 * g, d: 0.07 }, X.sfx);
  },
  // a ave volta para o peito: ar sugado e um baque leve
  crwSoulBack(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 2400, f1: 500, ft: 0.28, q: 1.4, a: 0.08, peak: 0.22 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.28, { f: 110, f1: 60, ft: 0.1, d: 0.16, peak: 0.4 * g, a: 0.002 }, X.sfx);
  },
  // o afundar na sombra e o sair dela
  crwSink(X, t, g) {
    aNoise(X, t, 0.34, { type: 'lowpass', f: 1200, f1: 180, ft: 0.32, q: 3, a: 0.02, peak: 0.34 * g, d: 0.3 }, X.sfx);
    aTone(X, t, { f: 180, f1: 44, ft: 0.32, d: 0.36, peak: 0.24 * g, a: 0.01 }, X.sfx);
  },
  crwRiseOut(X, t, g) {
    aNoise(X, t, 0.2, { type: 'lowpass', f: 240, f1: 2200, ft: 0.16, q: 2.4, a: 0.01, peak: 0.34 * g, d: 0.18 }, X.sfx);
    aTone(X, t, { f: 60, f1: 180, ft: 0.16, d: 0.2, peak: 0.26 * g, a: 0.01 }, X.sfx);
  },
  // supremo: o céu que cai
  crwNightDrone(X, t, g) {
    [41, 55, 82].forEach((f, i) => aTone(X, t, { f, f1: f * 0.94, ft: 2.8, d: 3, peak: (0.26 - i * 0.05) * g, a: 0.4 }, X.sfx));
    aNoise(X, t, 3, { type: 'lowpass', f: 300, f1: 900, ft: 2.8, q: 1.4, a: 0.5, peak: 0.14 * g, d: 0.5 }, X.sfx);
  },
  // o silêncio antes da asa fechar: um fôlego
  crwHush(X, t, g) { aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 2400, ft: 0.48, q: 3, a: 0.34, peak: 0.2 * g, d: 0.1 }, X.sfx); },
});
