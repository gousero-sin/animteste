// Sons dos obstáculos e das paredes com efeito (src/engine/obstaculos.js), sintetizados no molde de
// src/audio/sfx-fixos-novos.js. Tocados pelos eventos da simulação em src/fx/obstaculos.js.
'use strict';

Object.assign(SFX, {
  // madeira estalando: um golpe na barricada (fibra que range e um toc oco)
  obsWoodCrack(X, t, g) {
    aTone(X, t, { f: 190, f1: 120, ft: 0.08, d: 0.14, peak: 0.42 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.09, { type: 'bandpass', f: 1700, f1: 900, ft: 0.08, q: 2.2, a: 0.0005, peak: 0.42 * g, d: 0.07 }, X.sfx);
    for (let i = 0; i < 3; i++) aNoise(X, t + 0.03 + i * 0.022, 0.018, { type: 'highpass', f: 3200, a: 0.0005, peak: 0.16 * g, d: 0.014 }, X.sfx);
  },
  // barricada desmontando: tábuas partindo em série, caixotes rolando e um baque grave
  obsWoodBreak(X, t, g) {
    aTone(X, t, { f: 120, f1: 55, ft: 0.25, d: 0.35, peak: 0.7 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.32, { brown: true, type: 'lowpass', f: 1800, f1: 300, ft: 0.3, q: 0.7, a: 0.001, peak: 0.6 * g, d: 0.28 }, X.sfx);
    for (let i = 0; i < 6; i++) {
      const u = t + 0.02 + i * 0.045 + (i % 2) * 0.012;
      aNoise(X, u, 0.05, { type: 'bandpass', f: 2200 - i * 180, q: 2.6, a: 0.0005, peak: (0.34 - i * 0.03) * g, d: 0.04 }, X.sfx);
      aTone(X, u, { f: 260 - i * 22, d: 0.09, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    }
    aNoise(X, t + 0.3, 0.5, { brown: true, type: 'lowpass', f: 700, a: 0.03, peak: 0.18 * g, d: 0.45 }, X.sfx);
  },
  // pedra rachando: estalo seco agudo e um rangido mineral curto
  obsStoneCrack(X, t, g) {
    aNoise(X, t, 0.05, { type: 'highpass', f: 2800, a: 0.0003, peak: 0.5 * g, d: 0.04 }, X.sfx);
    aNoise(X, t + 0.01, 0.22, { type: 'bandpass', f: 900, f1: 420, ft: 0.2, q: 3.5, a: 0.002, peak: 0.3 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 95, f1: 70, ft: 0.15, d: 0.22, peak: 0.35 * g, a: 0.001 }, X.sfx);
  },
  // coluna tombando: rangido longo que acelera (a pedra cedendo)
  obsColumnCreak(X, t, g) {
    aNoise(X, t, 0.6, { type: 'bandpass', f: 260, f1: 520, ft: 0.55, q: 5, a: 0.08, peak: 0.28 * g, d: 0.5 }, X.sfx);
    for (let i = 0; i < 5; i++) aNoise(X, t + 0.1 + i * 0.09 - i * i * 0.006, 0.03, { type: 'highpass', f: 2600, a: 0.0005, peak: 0.18 * g, d: 0.025 }, X.sfx);
  },
  // coluna no chão: estrondo pesado, pedra estilhaçando e poeira assentando
  obsColumnLand(X, t, g) {
    aTone(X, t, { f: 62, f1: 28, ft: 0.6, d: 0.9, peak: 1.0 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 2400, f1: 160, ft: 0.55, q: 0.6, a: 0.0005, peak: 0.95 * g, d: 0.55 }, X.sfx);
    for (let i = 0; i < 7; i++) aNoise(X, t + 0.06 + i * 0.05, 0.04, { type: 'bandpass', f: 1800 + (i % 3) * 700, q: 3, a: 0.0005, peak: 0.16 * g, d: 0.03 }, X.sfx);
    aNoise(X, t + 0.4, 1.1, { type: 'lowpass', f: 900, f1: 300, ft: 1, a: 0.1, peak: 0.12 * g, d: 0.9 }, X.sfx);
  },
  // coluna reerguida / barricada remontada: pedra arrastando ou tábuas batendo no lugar
  obsRebuild(X, t, g) {
    aNoise(X, t, 0.4, { brown: true, type: 'bandpass', f: 500, q: 1.2, a: 0.05, peak: 0.2 * g, d: 0.3 }, X.sfx);
    aTone(X, t + 0.32, { f: 140, f1: 100, ft: 0.1, d: 0.2, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // quique elástico: "boing" de bambu (tom que sobe e oscila) com chiado de folha
  obsSpring(X, t, g) {
    aTone(X, t, { f: 150, f1: 420, ft: 0.12, d: 0.35, peak: 0.42 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.02, { f: 300, f1: 210, ft: 0.25, d: 0.3, peak: 0.14 * g, a: 0.004, detune: 18 }, X.sfx);
    aNoise(X, t, 0.35, { type: 'bandpass', f: 3200, f1: 1800, ft: 0.3, q: 1.5, a: 0.01, peak: 0.12 * g, d: 0.3 }, X.sfx);
  },
  // papel rasgando: ruído agudo serrilhado em rajadas
  obsTear(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.035, 0.05, { type: 'bandpass', f: 4200 - i * 300, q: 1.8, a: 0.002, peak: (0.26 - i * 0.03) * g, d: 0.04 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'highpass', f: 2000, a: 0.01, peak: 0.08 * g, d: 0.18 }, X.sfx);
  },
  // choque na cerca: estalo elétrico com zumbido de 60 ciclos
  obsShock(X, t, g) {
    aTone(X, t, { f: 60, d: 0.35, peak: 0.22 * g, a: 0.003, type: 'sawtooth', lp: 1800 }, X.sfx);
    aTone(X, t, { f: 120, f1: 90, ft: 0.3, d: 0.3, peak: 0.12 * g, a: 0.003, type: 'square', lp: 2400 }, X.sfx);
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.03, 0.025, { type: 'highpass', f: 4200, a: 0.0003, peak: 0.26 * g, d: 0.02 }, X.sfx);
  },
  // queimadura na brasa: chiado de carne na chapa com estalo de carvão
  obsSear(X, t, g) {
    aNoise(X, t, 0.55, { type: 'highpass', f: 2600, f1: 5200, ft: 0.4, a: 0.005, peak: 0.3 * g, d: 0.5 }, X.sfx);
    aNoise(X, t, 0.2, { brown: true, type: 'lowpass', f: 600, a: 0.002, peak: 0.25 * g, d: 0.18 }, X.sfx);
    aNoise(X, t + 0.08, 0.03, { type: 'bandpass', f: 1500, q: 3, a: 0.0005, peak: 0.2 * g, d: 0.02 }, X.sfx);
  },
  // parapeito ou beiral rachando: telha/pedra que solta e cai
  obsRailCrack(X, t, g) {
    aNoise(X, t, 0.06, { type: 'bandpass', f: 2400, q: 2.5, a: 0.0005, peak: 0.36 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 520, f1: 380, ft: 0.1, d: 0.14, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.35, 0.08, { type: 'bandpass', f: 1900, q: 2, a: 0.0005, peak: 0.12 * g, d: 0.06 }, X.sfx);
  },
  // queda para fora: assobio que desce (o corpo caindo) e o baque longe ou o mergulho
  obsFall(X, t, g, splash) {
    aTone(X, t, { f: 900, f1: 260, ft: 0.55, d: 0.6, peak: 0.12 * g, a: 0.02, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.6, { type: 'bandpass', f: 1200, f1: 400, ft: 0.55, q: 1.4, a: 0.05, peak: 0.16 * g, d: 0.5 }, X.sfx);
    if (splash) {
      aNoise(X, t + 0.6, 0.8, { type: 'lowpass', f: 3000, f1: 600, ft: 0.7, q: 0.7, a: 0.005, peak: 0.6 * g, d: 0.7 }, X.sfx);
      aTone(X, t + 0.6, { f: 110, f1: 50, ft: 0.3, d: 0.35, peak: 0.35 * g, a: 0.002 }, X.sfx);
    } else {
      aTone(X, t + 0.62, { f: 80, f1: 40, ft: 0.2, d: 0.3, peak: 0.35 * g, a: 0.001 }, X.sfx);
      aNoise(X, t + 0.62, 0.25, { brown: true, type: 'lowpass', f: 900, a: 0.001, peak: 0.35 * g, d: 0.2 }, X.sfx);
    }
  },
  obsFallSea(X, t, g) { SFX.obsFall(X, t, g, true); },
  obsFallRoof(X, t, g) { SFX.obsFall(X, t, g, false); },
  // projétil batendo no obstáculo: toc abafado
  obsThud(X, t, g) {
    aTone(X, t, { f: 150, f1: 90, ft: 0.08, d: 0.14, peak: 0.36 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.08, { brown: true, type: 'lowpass', f: 1400, a: 0.0005, peak: 0.3 * g, d: 0.07 }, X.sfx);
  },
});
