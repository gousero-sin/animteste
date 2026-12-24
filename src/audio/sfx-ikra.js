// Ikra: sons. A PRATA TINE (parciais de sino cristalino, limpas e longas), o VIDRO DE ÁGUA ressoa (harmônicos que
// oscilam devagar, como dedo molhado na borda da taça), o MERCÚRIO desliza (ruído passa-banda que desce, sem grão), o
// espelho ESTILHAÇA num arpejo agudo e musical. A Travessia é um sussurro metálico INVERTIDO (cresce e corta seco). O
// supremo fecha com o acorde duplo: a prata lunar (menor, aguda) e o ouro solar da Flux (maior, quente) juntos.
'use strict';

const ikrP = o => (o && o.pitch ? o.pitch : 1);
// o sino de prata: parciais inarmônicas curtas e limpas
function ikrBell(X, t, g, f = 2400, d = 0.5) {
  for (const [m, a, k] of [[1, 0.1, 1], [2.76, 0.045, 0.6], [5.4, 0.022, 0.35], [8.9, 0.01, 0.2]]) aTone(X, t, { f: f * m, d: d * k, peak: a * g, a: 0.0008, type: 'sine' }, X.sfx);
}
// a taça de vidro com água: dois senos vizinhos que batem devagar (o "canto" da borda molhada)
function ikrGlassSing(X, t, g, f = 1320, d = 0.9) {
  aTone(X, t, { f, d, peak: 0.07 * g, a: 0.06, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.006, d: d * 0.9, peak: 0.06 * g, a: 0.08, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.01, d: d * 0.6, peak: 0.025 * g, a: 0.05, type: 'sine' }, X.sfx);
}
// o risco da lâmina de luz: o ar que corta (passa-banda que sobe) e o fio agudo
function ikrSwish(X, t, g, f0 = 1400, f1 = 4200, d = 0.14) {
  aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d * 0.8, q: 1.6, a: 0.01, peak: 0.32 * g, d: d * 0.85 }, X.sfx);
}
// o mercúrio que desliza: ruído liso que desce
function ikrSlide(X, t, g, d = 0.22) {
  aNoise(X, t, d, { type: 'bandpass', f: 2600, f1: 700, ft: d * 0.9, q: 2.4, a: 0.02, peak: 0.22 * g, d: d * 0.85 }, X.sfx);
}
// o estilhaço musical: cacos tinindo em arpejo agudo, e o estalo do vidro
function ikrShards(X, t, g, n = 6, f = 2900) {
  aNoise(X, t, 0.05, { type: 'highpass', f: 3200, q: 1, a: 0.0005, peak: 0.5 * g, d: 0.045 }, X.sfx);
  const steps = [1, 1.19, 1.5, 1.78, 2, 2.38, 2.67, 3];
  for (let i = 0; i < n; i++) ikrBell(X, t + 0.012 + i * 0.028, (0.7 - i * 0.07) * g, f * steps[i % steps.length], 0.32);
}
// o baque surdo do golpe (o corpo leve dela: pouco grave)
function ikrThud(X, t, g, f = 150) { aTone(X, t, { f, f1: f * 0.45, ft: 0.08, d: 0.13, peak: 0.5 * g, a: 0.001 }, X.sfx); }

Object.assign(SFX, {
  // golpes de base: a palma que tine, a lâmina, o chute, a rasteira
  ikrChime(X, t, g, o) { ikrSwish(X, t, 0.6 * g, 1800, 3600, 0.08); ikrBell(X, t + 0.01, 0.6 * g, 2600 * ikrP(o), 0.28); ikrThud(X, t, 0.4 * g, 170); },
  ikrBlade(X, t, g, o) { ikrSwish(X, t, g, 1200, 4800, 0.16); ikrBell(X, t + 0.02, 0.75 * g, 1900 * ikrP(o), 0.5); ikrThud(X, t + 0.01, 0.6 * g, 120); },
  ikrKick(X, t, g, o) { ikrThud(X, t, 0.9 * g, 140 * ikrP(o)); ikrSwish(X, t, 0.5 * g, 900, 2400, 0.1); ikrBell(X, t + 0.015, 0.35 * g, 3100, 0.2); },
  ikrSweep(X, t, g) { ikrSlide(X, t, 0.9 * g, 0.24); ikrThud(X, t + 0.02, 0.5 * g, 110); },
  ikrShard(X, t, g, o) { ikrBell(X, t, 0.55 * g, 3400 * ikrP(o), 0.22); aNoise(X, t, 0.03, { type: 'highpass', f: 4000, q: 1, a: 0.0005, peak: 0.25 * g, d: 0.025 }, X.sfx); },
  // o Reflexo: o mesmo golpe, mais fino e com eco
  ikrReflex(X, t, g) { ikrBell(X, t, 0.55 * g, 2200, 0.5); ikrBell(X, t + 0.07, 0.3 * g, 2200 * 1.005, 0.4); ikrSwish(X, t, 0.4 * g, 2600, 1200, 0.12); },
  // a Pinça de Prata: as duas metades fecham — dois sinos em quinta e o estalo do vidro
  ikrPinca(X, t, g) {
    ikrThud(X, t, 0.8 * g, 130); ikrBell(X, t, 0.8 * g, 1760, 0.8); ikrBell(X, t + 0.03, 0.7 * g, 2640, 0.8);
    aNoise(X, t, 0.06, { type: 'highpass', f: 3000, q: 1, a: 0.0005, peak: 0.4 * g, d: 0.05 }, X.sfx);
    ikrGlassSing(X, t + 0.05, 0.8 * g, 1760, 0.7);
  },
  // o espelho estilhaça (Estilhaçar, a quebra pelo rival, a Queda Espelhada)
  ikrShatter(X, t, g) { ikrThud(X, t, 0.7 * g, 120); ikrShards(X, t, g, 7, 2600); },
  // um caco que corta ao voar
  ikrCaco(X, t, g, o) { ikrSwish(X, t, 0.6 * g, 2400, 5200, 0.09); ikrBell(X, t + 0.005, 0.5 * g, 3600 * ikrP(o), 0.18); },
  // o caco que bate no chão e tine
  ikrCacoTink(X, t, g, o) { ikrBell(X, t, 0.45 * g, 4200 * ikrP(o), 0.14); },
  // a Travessia pelo vidro: sussurro metálico invertido (cresce e corta seco) e a taça
  ikrSwap(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 900, f1: 5200, ft: 0.2, q: 3, a: 0.19, peak: 0.3 * g, d: 0.02 }, X.sfx);
    aTone(X, t, { f: 600, f1: 2400, ft: 0.2, d: 0.21, peak: 0.08 * g, a: 0.18, type: 'sine' }, X.sfx);
    ikrBell(X, t + 0.21, 0.6 * g, 2100, 0.4);
  },
  // abrir o Eixo: o tinido cristalino e os harmônicos de vidro de água
  ikrAxis(X, t, g) { ikrBell(X, t, 0.7 * g, 2093, 0.7); ikrGlassSing(X, t + 0.04, g, 1046, 1.4); ikrGlassSing(X, t + 0.08, 0.6 * g, 1568, 1.1); },
  // o espelho trinca (o primeiro impacto do rival no plano)
  ikrCrack(X, t, g) { aNoise(X, t, 0.07, { type: 'highpass', f: 2200, q: 1.4, a: 0.0005, peak: 0.6 * g, d: 0.06 }, X.sfx); ikrBell(X, t + 0.01, 0.4 * g, 1500, 0.3); },
  // o chamado: os cacos voltam assobiando
  ikrCall(X, t, g) { ikrSwish(X, t, 0.8 * g, 900, 3800, 0.34); ikrGlassSing(X, t, 0.5 * g, 1318, 0.5); },
  // o espelho oval de mercúrio que sobe; o golpe que some nele
  ikrGlass(X, t, g) { ikrSlide(X, t, 0.6 * g, 0.18); ikrGlassSing(X, t, 0.8 * g, 1174, 0.6); },
  ikrAbsorb(X, t, g) { aTone(X, t, { f: 520, f1: 180, ft: 0.2, d: 0.24, peak: 0.3 * g, a: 0.002, type: 'sine' }, X.sfx); ikrGlassSing(X, t + 0.02, 0.6 * g, 880, 0.5); ikrSlide(X, t + 0.04, 0.6 * g, 0.2); },
  // passos e pousos: o calcanhar de prata que tine baixinho
  ikrStep(X, t, g) { ikrBell(X, t, 0.25 * g, 3800, 0.1); aNoise(X, t, 0.04, { type: 'highpass', f: 2000, q: 0.8, a: 0.001, peak: 0.08 * g, d: 0.03 }, X.sfx); },
  ikrLand(X, t, g) { ikrThud(X, t, 0.5 * g, 110); ikrBell(X, t + 0.01, 0.25 * g, 3200, 0.16); },
  ikrWhoosh(X, t, g) { ikrSwish(X, t, 0.7 * g, 600, 2200, 0.2); },
  // supremo: o lago que se abre, a gêmea dourada que acende, o corte de ouro, o par e o fecho
  ikrLake(X, t, g) {
    aTone(X, t, { f: 65, d: 1.6, peak: 0.4 * g, a: 0.3, type: 'sine' }, X.sfx);
    ikrGlassSing(X, t + 0.1, g, 523, 2.2); ikrGlassSing(X, t + 0.3, 0.8 * g, 784, 2); ikrBell(X, t, 0.6 * g, 1046, 1.2);
  },
  ikrSun(X, t, g) {
    // o ouro: tríade maior quente (dente de serra filtrado) e o sopro da chama
    for (const [f, a] of [[392, 0.09], [494, 0.07], [587, 0.06], [784, 0.04]]) aTone(X, t, { f, d: 1.1, peak: a * g, a: 0.12, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 1400, f1: 500, ft: 0.5, q: 0.7, a: 0.1, peak: 0.2 * g, d: 0.4 }, X.sfx);
  },
  ikrSunBlade(X, t, g) { ikrSwish(X, t, 0.9 * g, 700, 3000, 0.16); for (const [f, a] of [[784, 0.08], [988, 0.06]]) aTone(X, t, { f, d: 0.35, peak: a * g, a: 0.002, type: 'triangle' }, X.sfx); ikrThud(X, t, 0.6 * g, 110); },
  ikrDuo(X, t, g) {
    ikrThud(X, t, g, 100);
    ikrBell(X, t, 0.8 * g, 1760, 0.9);
    for (const [f, a] of [[880, 0.09], [1108, 0.07], [1318, 0.06]]) aTone(X, t, { f, d: 0.9, peak: a * g, a: 0.003, type: 'triangle' }, X.sfx);
    ikrShards(X, t + 0.04, 0.7 * g, 5, 3000);
  },
  // o acorde duplo lunar-solar e a galeria que desaba em mil estilhaços
  ikrXFinal(X, t, g) {
    aTone(X, t, { f: 80, f1: 34, ft: 0.4, d: 0.7, peak: g, a: 0.002 }, X.sfx);
    for (const [f, a] of [[440, 0.1], [523, 0.09], [659, 0.08], [880, 0.06]]) aTone(X, t + 0.02, { f, d: 2, peak: a * g, a: 0.01, type: 'sine' }, X.sfx);
    for (const [f, a] of [[392, 0.08], [494, 0.07], [587, 0.06]]) aTone(X, t + 0.02, { f, d: 1.8, peak: a * g, a: 0.01, type: 'triangle' }, X.sfx);
    ikrShards(X, t + 0.03, g, 8, 2400); ikrShards(X, t + 0.25, 0.7 * g, 8, 3100);
  },
});
