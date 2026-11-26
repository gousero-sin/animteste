// Arcanos — Mestre dos Portais: sons (tudo novo). O mundo dele é FERRO, LATÃO E MADEIRA: chaves tilintando (blips
// metálicos inarmônicos), o ferrolho estalando (clique duplo seco), o rangido de dobradiça (tom que arrasta e treme), a
// batida grave de madeira (porta que fecha), o sopro com eco pela fresta (a travessia) e o SININHO DE PORTA DE LOJA a cada
// travessia, mais agudo quanto maior o Momento (o tom vem do efeito, em o.pitch). No supremo: a fechadura de luz, o
// corredor sem fim (zumbido grave que sobe), as portas batendo em cascata e o CLAC final da chave.
'use strict';

const prtP = o => (o && o.pitch ? o.pitch : 1);
// um tilintar metálico: duas parciais inarmônicas curtas (latão)
function prtTink(X, t, g, f) {
  aTone(X, t, { f, d: 0.09, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: 0.05, peak: 0.04 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 5.4, d: 0.03, peak: 0.02 * g, a: 0.0005, type: 'sine' }, X.sfx);
}
// o clique do ferrolho: dois estalos secos
function prtClick(X, t, g, f = 2600) {
  aNoise(X, t, 0.02, { type: 'bandpass', f, q: 3, a: 0.0004, peak: 0.42 * g, d: 0.018 }, X.sfx);
  aNoise(X, t + 0.045, 0.025, { type: 'bandpass', f: f * 0.7, q: 2.5, a: 0.0004, peak: 0.5 * g, d: 0.022 }, X.sfx);
  aTone(X, t + 0.045, { f: 420, f1: 220, ft: 0.02, d: 0.04, peak: 0.16 * g, a: 0.001 }, X.sfx);
}
// madeira: o baque grave e o corpo oco da porta
function prtWood(X, t, g, f = 110) {
  aTone(X, t, { f: f * 1.6, f1: f, ft: 0.04, d: 0.22, peak: 0.7 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.12, { brown: true, type: 'lowpass', f: 700, f1: 200, ft: 0.1, q: 0.8, a: 0.001, peak: 0.55 * g, d: 0.1 }, X.sfx);
  aNoise(X, t, 0.04, { type: 'bandpass', f: 1400, q: 1.4, a: 0.0005, peak: 0.2 * g, d: 0.03 }, X.sfx);
}
// a dobradiça: um tom que arrasta e treme (rangido)
function prtHinge(X, t, g, f = 520, dur = 0.5) {
  for (let i = 0; i < 6; i++) {
    const u = i / 6, ff = f * (1 + 0.25 * Math.sin(i * 1.7)) * (1 - u * 0.2);
    aTone(X, t + u * dur, { f: ff, f1: ff * 0.92, ft: dur / 6, d: dur / 5, peak: 0.06 * g, a: 0.01, type: 'sawtooth' }, X.sfx);
  }
  aNoise(X, t, dur, { type: 'bandpass', f: f * 2, q: 6, a: 0.04, peak: 0.07 * g, d: dur * 0.9 }, X.sfx);
}

Object.assign(SFX, {
  // o molho de chaves sacudido
  prtJingle(X, t, g, o) {
    const p = prtP(o);
    for (let i = 0; i < 5; i++) prtTink(X, t + i * 0.028 + (i % 2) * 0.011, g * (1 - i * 0.12), (2900 + i * 430) * p);
  },
  // a chave arremessada: o sopro girando
  prtThrow(X, t, g) {
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.06, 0.06, { type: 'bandpass', f: 900 + i * 300, f1: 1800, ft: 0.05, q: 1.2, a: 0.005, peak: 0.26 * g, d: 0.05 }, X.sfx);
    prtTink(X, t, 0.8 * g, 3400);
  },
  // a chave cravando: o golpe de ferro na pedra e o tremor
  prtKeyStick(X, t, g) {
    aNoise(X, t, 0.05, { type: 'highpass', f: 2200, q: 0.8, a: 0.0005, peak: 0.45 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 640, f1: 300, ft: 0.06, d: 0.18, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
    prtTink(X, t + 0.02, g, 2300);
  },
  // a chave girando na fechadura: o ferrolho corre
  prtUnlock(X, t, g, o) {
    const p = prtP(o);
    aNoise(X, t, 0.12, { type: 'bandpass', f: 1600 * p, f1: 900 * p, ft: 0.1, q: 2, a: 0.01, peak: 0.16 * g, d: 0.1 }, X.sfx);
    prtClick(X, t + 0.08, g, 2600 * p);
  },
  // o rangido de dobradiça
  prtCreak(X, t, g, o) { prtHinge(X, t, g, 480 * prtP(o), 0.45); },
  // as duas folhas abrindo: rangido e o sopro do outro lado
  prtOpen(X, t, g, o) {
    prtHinge(X, t, 0.7 * g, 560 * prtP(o), 0.35);
    aNoise(X, t + 0.1, 0.5, { type: 'bandpass', f: 400, f1: 1200, ft: 0.4, q: 0.8, a: 0.1, peak: 0.16 * g, d: 0.4 }, X.sfx);
  },
  // porta batendo
  prtSlam(X, t, g, o) { prtWood(X, t, g, 100 * prtP(o)); prtClick(X, t + 0.01, 0.4 * g, 1800); },
  // o sopro com eco pela fresta (a travessia)
  prtWhoosh(X, t, g, o) {
    const p = prtP(o);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 500 * p, f1: 1600 * p, ft: 0.16, q: 1.1, a: 0.03, peak: 0.3 * g, d: 0.18 }, X.sfx);
    aNoise(X, t + 0.12, 0.2, { type: 'bandpass', f: 1000 * p, f1: 600 * p, ft: 0.15, q: 1.4, a: 0.03, peak: 0.12 * g, d: 0.16 }, X.sfx);
  },
  // o sininho de porta de loja (duas batidas de sino, a segunda mais baixa)
  prtBell(X, t, g, o) {
    const f = 1750 * prtP(o);
    for (const [dt, k] of [[0, 1], [0.09, 0.7]]) {
      aTone(X, t + dt, { f, d: 0.6, peak: 0.12 * g * k, a: 0.001, type: 'sine' }, X.sfx);
      aTone(X, t + dt, { f: f * 2.41, d: 0.3, peak: 0.05 * g * k, a: 0.001, type: 'sine' }, X.sfx);
      aTone(X, t + dt, { f: f * 3.9, d: 0.15, peak: 0.025 * g * k, a: 0.001, type: 'sine' }, X.sfx);
    }
  },
  // a Rebatida: estalo de taco (madeira e ferro) com o grave
  prtBat(X, t, g, o) {
    const p = prtP(o);
    aNoise(X, t, 0.03, { type: 'highpass', f: 1800, q: 0.8, a: 0.0003, peak: 0.6 * g, d: 0.025 }, X.sfx);
    aTone(X, t, { f: 900 * p, f1: 380 * p, ft: 0.03, d: 0.07, peak: 0.3 * g, a: 0.0005, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.01, { f: 110 * p, f1: 50, ft: 0.15, d: 0.3, peak: 0.7 * g, a: 0.001 }, X.sfx);
  },
  // o arrombo: aríete na madeira
  prtRam(X, t, g) { prtWood(X, t, 1.1 * g, 80); aNoise(X, t, 0.2, { type: 'lowpass', f: 1500, f1: 300, ft: 0.15, q: 0.7, a: 0.002, peak: 0.3 * g, d: 0.18 }, X.sfx); },
  // a porta de pé batida no chão
  prtStand(X, t, g) { prtWood(X, t, g, 70); prtHinge(X, t + 0.05, 0.4 * g, 700, 0.18); },
  // trancou: o cadeado e a faísca
  prtLocked(X, t, g) {
    prtClick(X, t, g, 3200);
    aNoise(X, t + 0.06, 0.12, { type: 'highpass', f: 5000, q: 0.6, a: 0.002, peak: 0.12 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.06, { f: 180, d: 0.08, peak: 0.12 * g, a: 0.001, type: 'square' }, X.sfx);
  },
  // arrombaram: madeira estalando e lascando
  prtPick(X, t, g) {
    prtWood(X, t, 0.8 * g, 140);
    for (let i = 0; i < 4; i++) aNoise(X, t + 0.02 + i * 0.03, 0.03, { type: 'bandpass', f: 2200 + i * 500, q: 2, a: 0.0005, peak: 0.25 * g, d: 0.025 }, X.sfx);
  },
  // golpes de corpo: o toque, o ferrolho, a sola, a varrida
  prtTap(X, t, g, o) { aNoise(X, t, 0.04, { type: 'bandpass', f: 2400, q: 1.2, a: 0.0005, peak: 0.3 * g, d: 0.035 }, X.sfx); prtTink(X, t, 0.9 * g, 2100 * prtP(o)); },
  prtBolt(X, t, g) { prtClick(X, t, g, 2000); aTone(X, t, { f: 260, f1: 120, ft: 0.06, d: 0.12, peak: 0.45 * g, a: 0.001 }, X.sfx); },
  prtSole(X, t, g) { aTone(X, t, { f: 160, f1: 70, ft: 0.06, d: 0.12, peak: 0.55 * g, a: 0.001 }, X.sfx); aNoise(X, t, 0.06, { type: 'lowpass', f: 1200, q: 0.7, a: 0.001, peak: 0.3 * g, d: 0.05 }, X.sfx); },
  prtSweep(X, t, g) { aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 1000, f1: 300, ft: 0.2, q: 0.7, a: 0.01, peak: 0.4 * g, d: 0.2 }, X.sfx); },
  // supremo: a fechadura de luz (o ferrolho grande e o zumbido)
  prtXLock(X, t, g) {
    prtClick(X, t, g, 1400);
    aTone(X, t + 0.05, { f: 55, f1: 110, ft: 0.4, d: 0.6, peak: 0.4 * g, a: 0.02 }, X.sfx);
    SFX.prtJingle(X, t + 0.1, 0.6 * g);
  },
  // o corredor sem fim: o vento do poço e o grave que sobe
  prtXHall(X, t, g) {
    aNoise(X, t, 1.6, { type: 'bandpass', f: 200, f1: 900, ft: 1.4, q: 0.7, a: 0.2, peak: 0.3 * g, d: 1.4 }, X.sfx);
    aTone(X, t, { f: 45, f1: 90, ft: 1.4, d: 1.5, peak: 0.3 * g, a: 0.2, type: 'sine' }, X.sfx);
  },
  // as portas batendo em cascata, de longe para perto
  prtXSlams(X, t, g) { for (let i = 0; i < 7; i++) prtWood(X, t + i * 0.07, g * (0.35 + i * 0.1), 90 + (6 - i) * 14); },
  // o CLAC: a chave gira na fechadura gigante
  prtXTurn(X, t, g) {
    prtClick(X, t, 1.3 * g, 1200);
    prtWood(X, t + 0.05, 1.2 * g, 60);
    aTone(X, t + 0.05, { f: 880, d: 0.9, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
});
