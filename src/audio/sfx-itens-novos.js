// Sons dos itens novos, dos eventos de palco e do clima da fase 4 (src/engine/itens-novos.js), sintetizados como os de
// src/audio/sfx-cordas.js. Tocados pelos eventos da simulação em src/fx/itens-novos.js.
'use strict';

Object.assign(SFX, {
  // corrente do gancho correndo pela mão: elos em rajada que acelera
  itnChain(X, t, g) {
    for (let i = 0; i < 8; i++) {
      const d = i * 0.028 * (1 - i * 0.05);
      aNoise(X, t + d, 0.035, { type: 'bandpass', f: 2800 + (i % 3) * 700, q: 8, a: 0.0005, peak: 0.16 * g, d: 0.03 }, X.sfx);
      if (i % 2) aTone(X, t + d, { f: 1700 + i * 90, d: 0.06, peak: 0.03 * g, a: 0.001 }, X.sfx);
    }
    aNoise(X, t, 0.25, { type: 'bandpass', f: 900, f1: 1600, ft: 0.2, q: 1.2, a: 0.02, peak: 0.12 * g, d: 0.2 }, X.sfx);
  },
  // gancho mordendo a roupa: baque abafado e o tranco metálico da corrente esticando
  itnHookBite(X, t, g) {
    aNoise(X, t, 0.08, { type: 'lowpass', f: 600, a: 0.001, peak: 0.45 * g, d: 0.07 }, X.sfx);
    aTone(X, t + 0.02, { f: 720, f1: 520, ft: 0.1, d: 0.18, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.05, 0.1, { type: 'bandpass', f: 3400, q: 6, a: 0.0005, peak: 0.2 * g, d: 0.08 }, X.sfx);
  },
  // guarda-chuva de papel abrindo: varetas estalando e o papel oleado enchendo de ar
  itnUmbrella(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.018, 0.02, { type: 'highpass', f: 3000, a: 0.0003, peak: 0.12 * g, d: 0.018 }, X.sfx);
    aNoise(X, t + 0.06, 0.3, { type: 'bandpass', f: 420, f1: 260, ft: 0.25, q: 1.1, a: 0.01, peak: 0.32 * g, d: 0.26 }, X.sfx);
  },
  // comendo: três mordidas macias e um suspiro (o bao é bom)
  itnEat(X, t, g) {
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.16, 0.07, { type: 'bandpass', f: 900 - i * 80, q: 2.5, a: 0.006, peak: 0.22 * g, d: 0.06 }, X.sfx);
    aTone(X, t + 0.5, { f: 330, f1: 440, ft: 0.22, d: 0.3, peak: 0.08 * g, a: 0.03, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.5, { f: 660, f1: 880, ft: 0.22, d: 0.3, peak: 0.04 * g, a: 0.03 }, X.sfx);
  },
  // bomba de fumaça: estouro surdo e o chiado longo da nuvem saindo
  itnSmoke(X, t, g) {
    aNoise(X, t, 0.12, { type: 'lowpass', f: 380, a: 0.001, peak: 0.6 * g, d: 0.1 }, X.sfx);
    aTone(X, t, { f: 90, f1: 46, ft: 0.25, d: 0.3, peak: 0.25 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.04, 1.4, { type: 'bandpass', f: 2400, f1: 900, ft: 1.3, q: 0.9, a: 0.06, peak: 0.22 * g, d: 1.2 }, X.sfx);
  },
  // rede caindo em cima: chicote das cordas e o peso das boias de cortiça batendo
  itnNet(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 1200, f1: 500, ft: 0.18, q: 1.4, a: 0.005, peak: 0.35 * g, d: 0.18 }, X.sfx);
    for (let i = 0; i < 4; i++) aTone(X, t + 0.08 + i * 0.04, { f: 260 - i * 18, d: 0.06, peak: 0.08 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // rede rasgando: fibras estourando em sequência
  itnNetTear(X, t, g) {
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.03 + (i % 2) * 0.01, 0.03, { type: 'bandpass', f: 1500 + i * 220, q: 5, a: 0.0004, peak: 0.2 * g, d: 0.025 }, X.sfx);
  },
  // bola (pedra-pomes, coco) quicando: toque oco e curto
  itnBounce(X, t, g) {
    aTone(X, t, { f: 210, f1: 140, ft: 0.08, d: 0.12, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 700, q: 2, a: 0.0005, peak: 0.25 * g, d: 0.04 }, X.sfx);
  },
  // caixa de carga: o cabo rangendo lá em cima (aviso)
  itnCrateCreak(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.07, 0.07, { type: 'bandpass', f: 380 + (i % 2) * 120, q: 8, a: 0.005, peak: 0.18 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 110, f1: 82, ft: 0.35, d: 0.4, peak: 0.06 * g, a: 0.02, type: 'sawtooth', lp: 500 }, X.sfx);
  },
  // caixa soltando: estalo do gancho e o assobio da queda
  itnCrateFall(X, t, g) {
    aNoise(X, t, 0.04, { type: 'highpass', f: 2200, a: 0.0003, peak: 0.4 * g, d: 0.035 }, X.sfx);
    aNoise(X, t + 0.03, 0.5, { type: 'bandpass', f: 500, f1: 1400, ft: 0.45, q: 2, a: 0.1, peak: 0.18 * g, d: 0.4 }, X.sfx);
  },
  // caixa no convés: madeira pesada rachando e as tábuas tremendo
  itnCrateLand(X, t, g) {
    aTone(X, t, { f: 70, f1: 38, ft: 0.3, d: 0.4, peak: 0.6 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.25, { type: 'lowpass', f: 900, a: 0.001, peak: 0.6 * g, d: 0.22 }, X.sfx);
    for (let i = 0; i < 4; i++) aNoise(X, t + 0.03 + i * 0.05, 0.05, { type: 'bandpass', f: 1300 + i * 250, q: 3, a: 0.0005, peak: 0.2 * g, d: 0.05 }, X.sfx);
  },
  // venezianas da janela batendo ao abrir
  itnShutter(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 900, q: 3, a: 0.0005, peak: 0.3 * g, d: 0.05 }, X.sfx);
    aNoise(X, t + 0.09, 0.05, { type: 'bandpass', f: 760, q: 3, a: 0.0005, peak: 0.25 * g, d: 0.05 }, X.sfx);
  },
  // vendedor do mercado: assobio de chamada (duas notas)
  itnVendor(X, t, g) {
    aTone(X, t, { f: 1400, f1: 1900, ft: 0.08, d: 0.12, peak: 0.07 * g, a: 0.01 }, X.sfx);
    aTone(X, t + 0.16, { f: 1900, f1: 1500, ft: 0.15, d: 0.18, peak: 0.07 * g, a: 0.01 }, X.sfx);
  },
  // chuva forte chegando: rumor largo que cresce e trovão distante
  itnRain(X, t, g) {
    aNoise(X, t, 2.5, { type: 'bandpass', f: 1800, q: 0.5, a: 0.8, peak: 0.2 * g, d: 1.6, hold: 0.4 }, X.sfx);
    aNoise(X, t + 0.3, 1.6, { type: 'lowpass', f: 180, a: 0.15, peak: 0.35 * g, d: 1.4 }, X.sfx);
  },
  // passo na neve funda: rangido curto e abafado
  itnSnowStep(X, t, g) {
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1100, f1: 700, ft: 0.08, q: 3, a: 0.01, peak: 0.25 * g, d: 0.08 }, X.sfx);
    aNoise(X, t + 0.02, 0.06, { type: 'lowpass', f: 400, a: 0.004, peak: 0.15 * g, d: 0.05 }, X.sfx);
  },
  // lampião quebrando: vidro estilhaçando e o chiado da chama apagando
  itnLampBreak(X, t, g) {
    for (let i = 0; i < 7; i++) aTone(X, t + i * 0.022, { f: 2600 + ((i * 1337) % 1800), d: 0.09, peak: 0.06 * g, a: 0.0005 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'highpass', f: 3500, a: 0.0005, peak: 0.35 * g, d: 0.25 }, X.sfx);
    aNoise(X, t + 0.12, 0.5, { type: 'bandpass', f: 1200, f1: 500, ft: 0.4, q: 1, a: 0.02, peak: 0.12 * g, d: 0.4 }, X.sfx);
  },
  // lampião aceso de novo: fósforo e o sopro da chama pegando
  itnLampLit(X, t, g) {
    aNoise(X, t, 0.06, { type: 'highpass', f: 2400, a: 0.001, peak: 0.25 * g, d: 0.05 }, X.sfx);
    aNoise(X, t + 0.05, 0.35, { type: 'lowpass', f: 700, a: 0.05, peak: 0.25 * g, d: 0.3 }, X.sfx);
  },
});
