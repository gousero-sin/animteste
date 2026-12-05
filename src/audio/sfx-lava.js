// Punhos de Lava (motor 4.5): sons.
// PEDRA E LÍQUIDO GROSSO, sem crepitar: o nó de basalto que bate seco e grave, a crosta que fecha como louça esfriando
// (um tique agudo e o estalo fino que se espalha), a quebra em três tamanhos (uma, duas, três camadas ou mais), a lasca
// da armadura, o magma que borbulha e estala devagar (bolhas graves, nunca fogo), a poça que derrama e o jorro que
// sobe, o chiado curto da queimadura. O peso de sumô tem o pisão grave no chão e o clique das lascas de obsidiana.
// (Os sons antigos fire, fireHit, sizzle, eruption e grab ficam em sfx-chars.js, arquivo comum; nada daqui os usa.)
'use strict';

const brsP = o => (o && o.pitch ? o.pitch : 1);
// pedra que bate: o baque grave e o estalo seco curto
function brsPedra(X, t, g, f = 120, d = 0.12) {
  aTone(X, t, { f: f * 1.6, f1: f * 0.7, ft: 0.05, d, peak: 0.55 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.05, { type: 'bandpass', f: 1800, q: 1.2, a: 0.0005, peak: 0.32 * g, d: 0.04 }, X.sfx);
  aNoise(X, t, d, { brown: true, type: 'lowpass', f: 600, q: 0.7, a: 0.001, peak: 0.36 * g, d: d * 0.8 }, X.sfx);
}
// bolha de líquido grosso: um tom que cai rápido, abafado
function brsBolha(X, t, g, f = 180) {
  aTone(X, t, { f, f1: f * 0.45, ft: 0.06, d: 0.09, peak: 0.24 * g, a: 0.004, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 900, q: 2, a: 0.004, peak: 0.12 * g, d: 0.05 }, X.sfx);
}
// louça esfriando: o tique agudo e o estalo fino que se espalha
function brsLouca(X, t, g, f = 2400) {
  aTone(X, t, { f, d: 0.08, peak: 0.08 * g, a: 0.0005, type: 'sine' }, X.sfx);
  aTone(X, t + 0.01, { f: f * 1.42, d: 0.06, peak: 0.05 * g, a: 0.0005, type: 'sine' }, X.sfx);
  for (let i = 0; i < 3; i++) aNoise(X, t + 0.02 + i * 0.025, 0.02, { type: 'highpass', f: 5200 + i * 600, q: 0.8, a: 0.0003, peak: 0.12 * g * (1 - i * 0.25), d: 0.015 }, X.sfx);
}

Object.assign(SFX, {
  // o nó de basalto no corpo
  brsKnuckle(X, t, g, o) { brsPedra(X, t, g, 130 * brsP(o), 0.11); },
  // magma vivo: duas ou três bolhas graves
  brsMolten(X, t, g, o) { const p = brsP(o); brsBolha(X, t, g, 170 * p); brsBolha(X, t + 0.07, 0.8 * g, 130 * p); brsBolha(X, t + 0.15, 0.6 * g, 210 * p); },
  // uma placa nova fecha
  brsCrust(X, t, g, o) { brsLouca(X, t, g, 2300 * brsP(o)); aTone(X, t, { f: 320 * brsP(o), f1: 240, ft: 0.04, d: 0.05, peak: 0.14 * g, a: 0.001, type: 'triangle' }, X.sfx); },
  // a quebra em três tamanhos: a casca racha (estalos) e o miolo derrama (bolhas)
  brsBreak1(X, t, g) { brsPedra(X, t, g, 150, 0.12); brsLouca(X, t, 0.7 * g, 1800); brsBolha(X, t + 0.05, 0.6 * g, 160); },
  brsBreak2(X, t, g) { brsPedra(X, t, 1.1 * g, 120, 0.16); brsLouca(X, t, 0.9 * g, 1500); for (let i = 0; i < 2; i++) brsBolha(X, t + 0.05 + i * 0.06, 0.7 * g, 150 - i * 20); },
  brsBreak3(X, t, g) {
    brsPedra(X, t, 1.25 * g, 95, 0.24);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 500, f1: 160, ft: 0.25, q: 0.7, a: 0.004, peak: 0.6 * g, d: 0.28 }, X.sfx);
    brsLouca(X, t, g, 1300); for (let i = 0; i < 3; i++) brsBolha(X, t + 0.06 + i * 0.07, 0.8 * g, 140 - i * 15);
  },
  // a armadura aguentou: uma lasca salta
  brsChip(X, t, g) { brsLouca(X, t, g, 3000); brsPedra(X, t, 0.6 * g, 220, 0.06); },
  // a poça derrama: o líquido grosso no chão
  brsPool(X, t, g) {
    aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 700, f1: 300, ft: 0.18, q: 1.1, a: 0.01, peak: 0.42 * g, d: 0.2 }, X.sfx);
    brsBolha(X, t + 0.06, 0.7 * g, 140); brsBolha(X, t + 0.14, 0.5 * g, 110);
  },
  // a queimadura: chiado curto, abafado (sem crepitar)
  brsBurn(X, t, g) { aNoise(X, t, 0.14, { type: 'bandpass', f: 3200, f1: 2200, ft: 0.12, q: 1.4, a: 0.006, peak: 0.24 * g, d: 0.12 }, X.sfx); brsBolha(X, t, 0.4 * g, 200); },
  brsSizzle(X, t, g) { aNoise(X, t, 0.26, { type: 'bandpass', f: 3800, f1: 2400, ft: 0.22, q: 1.2, a: 0.01, peak: 0.3 * g, d: 0.24 }, X.sfx); brsBolha(X, t + 0.05, 0.5 * g, 180); },
  // o jorro: o borbotão que sobe
  brsGush(X, t, g) {
    aNoise(X, t, 0.4, { brown: true, type: 'bandpass', f: 300, f1: 900, ft: 0.2, q: 0.9, a: 0.01, peak: 0.6 * g, d: 0.36 }, X.sfx);
    aTone(X, t, { f: 70, f1: 140, ft: 0.18, d: 0.3, peak: 0.4 * g, a: 0.01 }, X.sfx);
    for (let i = 0; i < 3; i++) brsBolha(X, t + 0.1 + i * 0.06, 0.7 * g, 160 + i * 30);
  },
  // assentar: o cascalho que sobe e gruda (pedrinhas e o ronco baixo)
  brsSettle(X, t, g, o) {
    const p = brsP(o);
    aTone(X, t, { f: 60 * p, f1: 90 * p, ft: 0.3, d: 0.36, peak: 0.28 * g, a: 0.04 }, X.sfx);
    for (let i = 0; i < 4; i++) brsPedra(X, t + 0.04 + i * 0.05, 0.3 * g, 260 + i * 40, 0.04);
  },
  // um punho no outro
  brsClap(X, t, g) { brsPedra(X, t, 1.1 * g, 110, 0.14); brsLouca(X, t + 0.01, 0.5 * g, 2000); },
  // guarda mole: o braço em brasa cede e chia
  brsSoft(X, t, g, o) { aNoise(X, t, 0.12, { type: 'lowpass', f: 1200 * brsP(o), q: 1.4, a: 0.004, peak: 0.3 * g, d: 0.1 }, X.sfx); brsBolha(X, t, 0.5 * g, 150 * brsP(o)); },
  // o pé descalço de sumô
  brsStep(X, t, g, o) { aTone(X, t, { f: 110 * brsP(o), f1: 60, ft: 0.05, d: 0.08, peak: 0.36 * g, a: 0.002 }, X.sfx); aNoise(X, t, 0.05, { brown: true, type: 'lowpass', f: 500, q: 0.8, a: 0.002, peak: 0.24 * g, d: 0.04 }, X.sfx); },
  brsStomp(X, t, g) {
    aTone(X, t, { f: 90, f1: 36, ft: 0.16, d: 0.3, peak: 0.7 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.26, { brown: true, type: 'lowpass', f: 420, f1: 140, ft: 0.2, q: 0.7, a: 0.003, peak: 0.6 * g, d: 0.24 }, X.sfx);
    brsPedra(X, t + 0.02, 0.4 * g, 180, 0.06);
  },
  // as lascas de obsidiana batendo umas nas outras
  brsClack(X, t, g) { for (let i = 0; i < 3; i++) aTone(X, t + i * 0.035, { f: 3200 + i * 420, d: 0.04, peak: 0.07 * g, a: 0.0005, type: 'triangle' }, X.sfx); },
  // o tranco do ombro e das palmas
  brsTranco(X, t, g) { brsPedra(X, t, g, 100, 0.16); aNoise(X, t, 0.1, { type: 'bandpass', f: 600, q: 0.9, a: 0.002, peak: 0.26 * g, d: 0.08 }, X.sfx); },
  brsGrab(X, t, g) { aNoise(X, t, 0.08, { type: 'bandpass', f: 900, q: 1, a: 0.002, peak: 0.3 * g, d: 0.07 }, X.sfx); brsBolha(X, t + 0.02, 0.6 * g, 160); },
  brsCrunch(X, t, g) { brsPedra(X, t, 1.2 * g, 100, 0.2); brsLouca(X, t, 0.8 * g, 1600); aNoise(X, t + 0.02, 0.12, { type: 'bandpass', f: 1400, q: 0.8, a: 0.002, peak: 0.3 * g, d: 0.1 }, X.sfx); },
  brsThrow(X, t, g) { aNoise(X, t, 0.3, { type: 'bandpass', f: 500, f1: 1400, ft: 0.2, q: 0.9, a: 0.04, peak: 0.34 * g, d: 0.24 }, X.sfx); },
  brsBlob(X, t, g) { aNoise(X, t, 0.16, { type: 'bandpass', f: 1200, f1: 500, ft: 0.14, q: 1, a: 0.01, peak: 0.24 * g, d: 0.14 }, X.sfx); brsBolha(X, t + 0.04, 0.5 * g, 180); },
  // o supremo: a mão que fecha, o piso que racha em anel, o mergulho na lava e o gancho do punho novo
  brsXGrip(X, t, g) { brsPedra(X, t, g, 110, 0.18); SFX.brsMolten(X, t + 0.06, 0.8 * g); },
  brsXCrack(X, t, g) {
    aNoise(X, t, 0.7, { brown: true, type: 'lowpass', f: 380, f1: 90, ft: 0.6, q: 0.7, a: 0.01, peak: 0.8 * g, d: 0.66 }, X.sfx);
    for (let i = 0; i < 5; i++) brsLouca(X, t + i * 0.06, 0.7 * g, 1200 + i * 200);
    aTone(X, t, { f: 55, f1: 30, ft: 0.5, d: 0.6, peak: 0.6 * g, a: 0.004 }, X.sfx);
  },
  brsXDip(X, t, g) { for (let i = 0; i < 6; i++) brsBolha(X, t + i * 0.08, 0.9 * g, 120 + (i % 3) * 30); aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 300, q: 0.7, a: 0.06, peak: 0.4 * g, d: 0.5 }, X.sfx); },
  brsXRise(X, t, g) {
    brsPedra(X, t, 1.4 * g, 80, 0.3); brsLouca(X, t, g, 1100);
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 600, f1: 120, ft: 0.4, q: 0.7, a: 0.004, peak: 0.8 * g, d: 0.46 }, X.sfx);
    for (let i = 0; i < 4; i++) brsBolha(X, t + 0.08 + i * 0.07, 0.7 * g, 150 - i * 15);
  },
});
