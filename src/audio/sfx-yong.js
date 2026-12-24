// Yǒng: sons. O barro é CERÂMICA COZIDA (o estalo seco e agudo, com o oco do corpo vazio ressoando grave), o pó é ruído
// marrom que rola, o bronze dos pinos TILINTA (parciais de sino curtas), o cordão de seda ASSOBIA (ruído passa-banda que
// sobe), a brasa CHIA, a cabeça rola OCA no chão. No supremo: os tambores de guerra (zhangu), o sino de bronze, as
// bestas, a falange e o carro.
'use strict';

const yngP = o => (o && o.pitch ? o.pitch : 1);
// o estalo da cerâmica: um clique agudo e as parciais curtas de louça
function yngClack(X, t, g, f = 2200) {
  aNoise(X, t, 0.025, { type: 'highpass', f: 2400, q: 1.2, a: 0.0005, peak: 0.5 * g, d: 0.022 }, X.sfx);
  for (const [m, a] of [[1, 0.07], [1.73, 0.05], [2.9, 0.03]]) aTone(X, t, { f: f * m, d: 0.09, peak: a * g, a: 0.0008, type: 'sine' }, X.sfx);
}
// o oco do corpo de barro: um tom grave que ressoa curto
function yngHollow(X, t, g, f = 160) {
  aTone(X, t, { f, f1: f * 0.7, ft: 0.12, d: 0.18, peak: 0.45 * g, a: 0.002, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.12, { type: 'bandpass', f: f * 3, q: 5, a: 0.003, peak: 0.12 * g, d: 0.1 }, X.sfx);
}
// o pino de bronze: o tilintar curto
function yngPing(X, t, g, f = 2600) {
  for (const [m, a, d] of [[1, 0.09, 0.4], [2.4, 0.04, 0.25], [4.1, 0.02, 0.15]]) aTone(X, t, { f: f * m, d, peak: a * g, a: 0.001, type: 'sine' }, X.sfx);
}
// o pó que rola
function yngGrit(X, t, g, dur = 0.25) {
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f: 1300, f1: 400, ft: dur * 0.8, q: 0.7, a: 0.008, peak: 0.36 * g, d: dur * 0.8 }, X.sfx);
}

Object.assign(SFX, {
  yngCeramic(X, t, g, o) { yngClack(X, t, 0.8 * g, 2200 * yngP(o)); yngHollow(X, t + 0.01, 0.5 * g, 180); },
  yngHeavy(X, t, g) {
    aTone(X, t, { f: 110, f1: 42, ft: 0.18, d: 0.3, peak: 0.85 * g, a: 0.001 }, X.sfx);
    yngClack(X, t, g, 1700); yngGrit(X, t + 0.02, 0.8 * g, 0.3); yngHollow(X, t + 0.03, 0.6 * g, 120);
  },
  yngBoot(X, t, g) { aTone(X, t, { f: 140, f1: 70, ft: 0.06, d: 0.1, peak: 0.6 * g, a: 0.001 }, X.sfx); yngGrit(X, t, 0.5 * g, 0.14); },
  yngSweep(X, t, g) { yngGrit(X, t, g, 0.3); aNoise(X, t + 0.02, 0.22, { type: 'bandpass', f: 700, f1: 1500, ft: 0.2, q: 0.8, a: 0.03, peak: 0.2 * g, d: 0.18 }, X.sfx); },
  // as placas de barro batendo umas nas outras
  yngPlates(X, t, g) {
    for (let i = 0; i < 6; i++) yngClack(X, t + i * 0.018 + (i % 2) * 0.006, (0.5 - i * 0.05) * g, 1500 + (i % 3) * 400);
    yngHollow(X, t, 0.5 * g, 140);
  },
  // a brasa que acende: o chiado
  yngEmber(X, t, g) { aNoise(X, t, 0.35, { type: 'highpass', f: 3500, f1: 5000, ft: 0.3, q: 0.6, a: 0.04, peak: 0.16 * g, d: 0.3 }, X.sfx); aTone(X, t, { f: 90, d: 0.25, peak: 0.12 * g, a: 0.05, type: 'sine' }, X.sfx); },
  // a peça que acerta voando: a louça que racha e o oco
  yngShatter(X, t, g) {
    yngClack(X, t, g, 2000); yngClack(X, t + 0.015, 0.7 * g, 2900);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 3000, f1: 1500, ft: 0.15, q: 1, a: 0.001, peak: 0.3 * g, d: 0.18 }, X.sfx);
    yngHollow(X, t + 0.02, 0.8 * g, 130);
  },
  // o morteiro: o assobio que desce e a pancada
  yngMortar(X, t, g) {
    aTone(X, t, { f: 1400, f1: 500, ft: 0.25, d: 0.26, peak: 0.12 * g, a: 0.02, type: 'sine' }, X.sfx);
    aTone(X, t + 0.22, { f: 120, f1: 40, ft: 0.2, d: 0.3, peak: 0.85 * g, a: 0.001 }, X.sfx);
    yngClack(X, t + 0.22, g, 1800);
  },
  // a cabeça rolando: batidas ocas em ritmo
  yngHeadRoll(X, t, g) { for (let i = 0; i < 4; i++) yngHollow(X, t + i * 0.07, (0.7 - i * 0.12) * g, 200 - i * 10); yngGrit(X, t, 0.4 * g, 0.3); },
  // o cordão de seda: o assobio que sobe (lança) ou que estica (chama)
  yngCord(X, t, g, o) {
    const p = yngP(o);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 900 * p, f1: 3200 * p, ft: 0.25, q: 4, a: 0.02, peak: 0.24 * g, d: 0.25 }, X.sfx);
    aTone(X, t, { f: 600 * p, f1: 1500 * p, ft: 0.22, d: 0.24, peak: 0.05 * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // o pisão: o baque grave e o chão que racha
  yngStomp(X, t, g) {
    aTone(X, t, { f: 90, f1: 34, ft: 0.25, d: 0.38, peak: 0.95 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.35, { brown: true, type: 'lowpass', f: 700, f1: 160, ft: 0.3, q: 0.7, a: 0.003, peak: 0.55 * g, d: 0.32 }, X.sfx);
    yngClack(X, t + 0.03, 0.4 * g, 1300);
  },
  // o tambor de guerra (zhangu): o couro grave com o estalo do bastão
  yngDrum(X, t, g) {
    aTone(X, t, { f: 120, f1: 74, ft: 0.12, d: 0.4, peak: 0.9 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 240, f1: 150, ft: 0.08, d: 0.18, peak: 0.25 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1800, q: 1.5, a: 0.0005, peak: 0.3 * g, d: 0.04 }, X.sfx);
  },
  // o sino de bronze do supremo
  yngBell(X, t, g) {
    for (const [m, a, d] of [[1, 0.16, 2.4], [2.76, 0.07, 1.4], [5.4, 0.035, 0.8], [8.9, 0.02, 0.4]]) aTone(X, t, { f: 330 * m, d, peak: a * g, a: 0.003, type: 'sine' }, X.sfx);
    aTone(X, t + 0.005, { f: 332, d: 2, peak: 0.06 * g, a: 0.004, type: 'sine' }, X.sfx);
  },
  // as bestas: o estalo da corda e o zunido dos virotes
  yngBolt(X, t, g, o) {
    const p = yngP(o);
    for (let i = 0; i < 5; i++) {
      aTone(X, t + i * 0.03, { f: 220 * p, f1: 120, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx);
      aNoise(X, t + i * 0.03 + 0.02, 0.15, { type: 'bandpass', f: 2600 * p, f1: 1600, ft: 0.12, q: 3, a: 0.005, peak: 0.12 * g, d: 0.12 }, X.sfx);
    }
  },
  // a falange: o bronze das alabardas que batem juntas
  yngSpear(X, t, g) { yngPing(X, t, g, 1800); yngPing(X, t + 0.02, 0.7 * g, 2300); yngGrit(X, t, 0.5 * g, 0.25); },
  // o carro: o tropel e a roda que rola
  yngChariot(X, t, g) {
    for (let i = 0; i < 10; i++) {
      const k = i / 9, dt = i * 0.09 - (i % 2) * 0.03;
      aTone(X, t + dt, { f: 120 + k * 30, f1: 60, ft: 0.05, d: 0.08, peak: (0.3 + 0.4 * k) * g, a: 0.001 }, X.sfx);
    }
    aNoise(X, t, 1, { brown: true, type: 'lowpass', f: 400, q: 0.7, a: 0.2, peak: 0.4 * g, d: 0.8 }, X.sfx);
  },
  yngXFinal(X, t, g) {
    aTone(X, t, { f: 100, f1: 26, ft: 0.4, d: 0.6, peak: 0.95 * g, a: 0.002 }, X.sfx);
    yngShatter(X, t, g);
    SFX.yngBell(X, t + 0.15, 0.7 * g);
  },
  yngCrack(X, t, g) { yngClack(X, t, g, 2600); aNoise(X, t, 0.06, { type: 'highpass', f: 4000, q: 1, a: 0.001, peak: 0.25 * g, d: 0.05 }, X.sfx); },
  yngTear(X, t, g) { yngShatter(X, t, g); yngPing(X, t + 0.03, 0.8 * g, 2400); aTone(X, t, { f: 80, f1: 40, ft: 0.2, d: 0.3, peak: 0.6 * g, a: 0.001 }, X.sfx); },
  yngJoin(X, t, g) { yngPing(X, t, g, 2800); yngClack(X, t, 0.5 * g, 1900); },
  // moldar: o barro molhado amassado
  yngMold(X, t, g) { for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.08, 0.07, { type: 'lowpass', f: 600, q: 2, a: 0.01, peak: 0.3 * g, d: 0.06 }, X.sfx); },
  yngRest(X, t, g, o) { yngHollow(X, t, g, 170 * yngP(o)); yngGrit(X, t, 0.4 * g, 0.12); },
  // o exército sobe do pó e desmorona
  yngRise(X, t, g) { aNoise(X, t, 1.4, { brown: true, type: 'lowpass', f: 300, f1: 900, ft: 1.2, q: 0.6, a: 0.4, peak: 0.45 * g, d: 1 }, X.sfx); for (let i = 0; i < 8; i++) yngClack(X, t + 0.2 + i * 0.12, 0.25 * g, 1400 + (i % 3) * 300); },
  yngCrumble(X, t, g) { aNoise(X, t, 1.2, { brown: true, type: 'lowpass', f: 900, f1: 200, ft: 1, q: 0.6, a: 0.05, peak: 0.5 * g, d: 1.1 }, X.sfx); for (let i = 0; i < 10; i++) yngClack(X, t + i * 0.09, (0.3 - i * 0.02) * g, 1200 + (i % 4) * 500); },
});
// o estalo da peça que acerta, usado dentro de outro som
function yngShatter(X, t, g) { SFX.yngShatter(X, t, g); }
