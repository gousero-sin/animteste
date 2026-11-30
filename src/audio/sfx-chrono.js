// Mestre das Horas (porte 4.5): sons. RELOJOARIA FINA — tudo é pequeno, seco e exato: o TIQUE (estalo agudo de escape),
// o TAQUE (o mesmo, mais grave e com corpo), a CATRACA (estalos em fila, cada vez mais juntos), a MOLA (o "boing" curto
// de aço que desenrola), o estalo da TAMPA e o aço fino do ponteiro cortando. O passado toca AO CONTRÁRIO: o Rebobinar é
// um tique-taque de envelope invertido (cresce e corta). A Hora Parada são 2 quadros de silêncio e o GONGO DE MOLA (a
// espiral de aço dos relógios de parede: parciais desafinados que caem de tom e morrem logo). Sem sino (é do Kane).
'use strict';

const hrsSfxP = o => (o && o.pitch ? o.pitch : 1);
// estalo de escape: um grão de ruído muito curto e agudo com um fio de tom
function hrsSfxClick(X, t, g, f = 3200, body = 0) {
  aNoise(X, t, 0.02, { type: 'bandpass', f, q: 5, a: 0.0004, peak: 0.5 * g, d: 0.014 }, X.sfx);
  aTone(X, t, { f: f * 0.62, f1: f * 0.5, ft: 0.02, d: 0.022, peak: 0.1 * g, a: 0.0004, type: 'triangle' }, X.sfx);
  if (body) aTone(X, t, { f: body, f1: body * 0.72, ft: 0.05, d: 0.06, peak: 0.26 * g, a: 0.0008 }, X.sfx);
}
// o mesmo estalo com o envelope invertido (o passado): cresce devagar e corta de uma vez
function hrsSfxBack(X, t, g, f = 2600, len = 0.07) {
  aNoise(X, t, len, { type: 'bandpass', f, q: 5, a: len, peak: 0.42 * g, d: 0.004 }, X.sfx);
  aTone(X, t, { f: f * 0.5, f1: f * 0.62, ft: len, d: 0.004, peak: 0.12 * g, a: len, type: 'triangle' }, X.sfx);
}
// mola de aço: o tom cai aos soquinhos (o "boing") com um chiado metálico estreito por cima
function hrsSfxBoing(X, t, g, f0 = 620, n = 5, step = 0.028) {
  for (let i = 0; i < n; i++) {
    const f = f0 * Math.pow(0.84, i) * (i % 2 ? 1.12 : 1);
    aTone(X, t + i * step, { f, f1: f * 0.8, ft: step, d: step * 1.5, peak: 0.2 * g * (1 - i / (n + 2)), a: 0.001, type: 'triangle' }, X.sfx);
  }
  aNoise(X, t, n * step, { type: 'bandpass', f: 2900, f1: 1700, ft: n * step, q: 7, a: 0.002, peak: 0.12 * g, d: n * step }, X.sfx);
}
// gongo de mola: três parciais desafinados que caem de tom e morrem logo (nada de sustentação de sino)
function hrsSfxGong(X, t, g, f = 174, dur = 0.5) {
  for (const [k, p, d] of [[1, 0.5, 1], [1.53, 0.26, 0.7], [2.31, 0.14, 0.45], [3.86, 0.05, 0.25]]) {
    aTone(X, t, { f: f * k, f1: f * k * 0.93, ft: dur * d, d: dur * d, peak: p * g, a: 0.002, type: 'triangle', lp: 2400 }, X.sfx);
  }
  aNoise(X, t, 0.06, { type: 'bandpass', f: f * 9, q: 3, a: 0.0006, peak: 0.26 * g, d: 0.05 }, X.sfx);
  // a espiral que treme depois da batida
  for (let i = 1; i <= 3; i++) aTone(X, t + i * 0.045, { f: f * 4.7, f1: f * 4.2, ft: 0.03, d: 0.035, peak: 0.05 * g / i, a: 0.001, type: 'triangle' }, X.sfx);
}
// aço fino cortando o ar
function hrsSfxSwish(X, t, g, f0 = 2400, f1 = 5200, dur = 0.11) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 2.2, a: 0.012, peak: 0.26 * g, d: dur * 0.8 }, X.sfx);
}

Object.assign(SFX, {
  // o tique: o escape solta um dente
  hrsTick(X, t, g, o) { hrsSfxClick(X, t, g, 3400 * hrsSfxP(o)); },
  // o taque: mais grave, com corpo (a bota, o contrapeso, o relógio batendo)
  hrsTock(X, t, g, o) {
    const p = hrsSfxP(o);
    hrsSfxClick(X, t, g, 1750 * p, 300 * p);
    aTone(X, t, { f: 150 * p, f1: 84 * p, ft: 0.06, d: 0.09, peak: 0.42 * g, a: 0.001 }, X.sfx);
  },
  // o ponteiro passando (sem acerto)
  hrsWhoosh(X, t, g, o) { hrsSfxSwish(X, t, g, 2200 * hrsSfxP(o), 5000 * hrsSfxP(o), 0.12); },
  // o corte: aço fino que entra e pára — um "tim" seco, sem cauda
  hrsCut(X, t, g) {
    hrsSfxSwish(X, t, 0.8 * g, 2800, 5600, 0.07);
    aTone(X, t + 0.01, { f: 1480, f1: 1300, ft: 0.06, d: 0.08, peak: 0.13 * g, a: 0.0008, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.01, { f: 2217, d: 0.045, peak: 0.05 * g, a: 0.0008 }, X.sfx);
    aTone(X, t, { f: 240, f1: 130, ft: 0.05, d: 0.07, peak: 0.34 * g, a: 0.001 }, X.sfx);
    hrsSfxClick(X, t + 0.012, 0.7 * g, 3600);
  },
  // o corte pesado: a haste inteira chega; aço grosso, baque e um parcial desafinado curto
  hrsCutBig(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 900, f1: 2800, ft: 0.09, q: 1.3, a: 0.004, peak: 0.36 * g, d: 0.16 }, X.sfx);
    aTone(X, t, { f: 176, f1: 68, ft: 0.14, d: 0.22, peak: 0.7 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.008, { f: 880, f1: 810, ft: 0.12, d: 0.15, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.008, { f: 1345, f1: 1290, ft: 0.08, d: 0.1, peak: 0.06 * g, a: 0.001, type: 'triangle' }, X.sfx);
    hrsSfxClick(X, t + 0.02, 0.8 * g, 2900);
  },
  // a mola que solta
  hrsSpring(X, t, g, o) { hrsSfxBoing(X, t, g, 640 * hrsSfxP(o), 5, 0.026); hrsSfxClick(X, t, 0.6 * g, 2500); },
  // a catraca: estalos em fila, cada vez mais juntos (dar corda)
  hrsRatchet(X, t, g, o) {
    const p = hrsSfxP(o);
    let dt = 0;
    for (let i = 0; i < 6; i++) { hrsSfxClick(X, t + dt, g * (0.6 + i * 0.07), (2300 + i * 130) * p); dt += 0.034 - i * 0.004; }
    aTone(X, t, { f: 360 * p, f1: 520 * p, ft: 0.16, d: 0.16, peak: 0.05 * g, a: 0.02, type: 'triangle' }, X.sfx);
  },
  // a tampa do relógio: clique duplo e um fio de metal
  hrsLid(X, t, g) {
    hrsSfxClick(X, t, 0.7 * g, 2700);
    hrsSfxClick(X, t + 0.04, g, 3500);
    aTone(X, t + 0.04, { f: 2480, d: 0.05, peak: 0.05 * g, a: 0.0006 }, X.sfx);
  },
  // a tampa fecha de estalo (Hora Parada): seco, com um baque pequeno
  hrsLidSnap(X, t, g) {
    hrsSfxClick(X, t, 1.2 * g, 3900, 420);
    aTone(X, t, { f: 240, f1: 120, ft: 0.04, d: 0.06, peak: 0.36 * g, a: 0.0008 }, X.sfx);
    aTone(X, t + 0.004, { f: 3120, d: 0.04, peak: 0.06 * g, a: 0.0006 }, X.sfx);
  },
  // rebobinar: tique-taque ao contrário (cada batida cresce e corta) e o mecanismo girando para trás, subindo de tom
  hrsRewind(X, t, g) {
    const seq = [[0, 1500], [0.085, 2900], [0.17, 1700], [0.245, 3300], [0.31, 1900], [0.365, 3700]];
    for (const [dt, f] of seq) hrsSfxBack(X, t + dt, g, f, 0.07);
    aNoise(X, t, 0.44, { type: 'bandpass', f: 500, f1: 2600, ft: 0.42, q: 3, a: 0.4, peak: 0.16 * g, d: 0.006 }, X.sfx);
    aTone(X, t, { f: 196, f1: 392, ft: 0.42, d: 0.01, peak: 0.07 * g, a: 0.42, type: 'triangle' }, X.sfx);
  },
  // a Hora Parada pega: 2 quadros de silêncio e o gongo de mola
  hrsStop(X, t, g) {
    hrsSfxGong(X, t + 2 / 60, g, 174, 0.5);
    hrsSfxClick(X, t + 2 / 60, 0.6 * g, 2100);
  },
  // quadro saltado (Passo Adiantado, Passo no Ar, Segundo Perdido): o som também pula — dois grãos e o corte seco
  hrsSkip(X, t, g) {
    hrsSfxBack(X, t, 0.7 * g, 2200, 0.035);
    hrsSfxSwish(X, t + 0.035, g, 3200, 6200, 0.05);
    hrsSfxClick(X, t + 0.09, g, 4100);
  },
  // sem corda: a mola frouxa chocalha e cai de tom
  hrsDry(X, t, g) {
    for (let i = 0; i < 3; i++) hrsSfxClick(X, t + i * 0.06, g * (0.7 - i * 0.15), 1500 - i * 260, 210 - i * 30);
    aTone(X, t, { f: 300, f1: 140, ft: 0.22, d: 0.22, peak: 0.1 * g, a: 0.01, type: 'triangle' }, X.sfx);
  },
  // o Relógio Pára (Fora de Hora): a mola estala e os tiques vão ficando lentos até parar
  hrsBroken(X, t, g) {
    aTone(X, t, { f: 520, f1: 1500, ft: 0.05, d: 0.06, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
    hrsSfxBoing(X, t + 0.03, 0.9 * g, 880, 7, 0.03);
    let dt = 0.3;
    for (let i = 0; i < 5; i++) { hrsSfxClick(X, t + dt, g * (0.8 - i * 0.13), 2900 - i * 380, 0); dt += 0.1 + i * 0.07; }
  },
  // Meia-Noite: doze tiques corridos subindo e o gongo de mola, baixinho
  hrsMidnight(X, t, g) {
    for (let i = 0; i < 12; i++) hrsSfxClick(X, t + i * 0.03, g * (0.5 + i * 0.04), 2600 + i * 120);
    hrsSfxGong(X, t + 0.38, 0.6 * g, 220, 0.4);
  },
  // ---------- supremo: Hora Final ----------
  // chama: dá corda no relógio com vontade
  hrsXCall(X, t, g) {
    let dt = 0;
    for (let i = 0; i < 10; i++) { hrsSfxClick(X, t + dt, g * (0.55 + i * 0.05), 2100 + i * 150); dt += 0.04 - i * 0.002; }
    aTone(X, t, { f: 220, f1: 520, ft: 0.4, d: 0.42, peak: 0.1 * g, a: 0.03, type: 'triangle' }, X.sfx);
  },
  // pára o mundo: o ar some (ruído que cresce e corta), 2 quadros de silêncio e o gongo de mola grande
  hrsXStop(X, t, g) {
    aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 2400, f1: 200, ft: 0.2, q: 0.7, a: 0.2, peak: 0.4 * g, d: 0.006 }, X.sfx);
    hrsSfxGong(X, t + 0.22 + 2 / 60, 1.1 * g, 110, 0.9);
    hrsSfxGong(X, t + 0.22 + 2 / 60, 0.4 * g, 165, 0.6);
  },
  // abre a tampa e o mostrador cresce: o clique e o mecanismo acordando
  hrsXOpen(X, t, g) {
    hrsSfxClick(X, t, g, 2700); hrsSfxClick(X, t + 0.05, 1.1 * g, 3600);
    aNoise(X, t + 0.06, 0.6, { type: 'bandpass', f: 380, f1: 1900, ft: 0.55, q: 3.5, a: 0.05, peak: 0.18 * g, d: 0.5 }, X.sfx);
    for (let i = 0; i < 9; i++) hrsSfxClick(X, t + 0.1 + i * 0.055, 0.45 * g, 1900 + i * 160);
  },
  // cada hora que volta: o taque grande ao contrário e o dente do escape
  hrsXTick(X, t, g) {
    hrsSfxBack(X, t, 1.1 * g, 1500, 0.09);
    aTone(X, t, { f: 70, f1: 150, ft: 0.09, d: 0.006, peak: 0.5 * g, a: 0.09 }, X.sfx);
    hrsSfxClick(X, t + 0.09, g, 3300, 260);
  },
  // meia-noite: os tiques correm para trás e a corda chega ao fim
  hrsXNoon(X, t, g) {
    let dt = 0;
    for (let i = 0; i < 12; i++) { hrsSfxBack(X, t + dt, g * (0.5 + i * 0.04), 1800 + i * 170, 0.03); dt += 0.034 - i * 0.0012; }
    aTone(X, t, { f: 220, f1: 660, ft: 0.4, d: 0.01, peak: 0.12 * g, a: 0.4, type: 'triangle' }, X.sfx);
  },
  // o Ponteiro cai a prumo: o aço descendo, o baque e o vidro do mostrador rachando
  hrsXFall(X, t, g) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 4200, f1: 600, ft: 0.14, q: 1.6, a: 0.01, peak: 0.4 * g, d: 0.12 }, X.sfx);
    aTone(X, t + 0.02, { f: 96, f1: 40, ft: 0.22, d: 0.34, peak: 0.9 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.02, { f: 660, f1: 590, ft: 0.18, d: 0.2, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    hrsSfxGong(X, t + 0.03, 0.7 * g, 130, 0.6);
    SFX.hrsXGlass(X, t + 0.04, 0.9 * g);
  },
  // o vidro racha: três estalos secos e os caquinhos
  hrsXGlass(X, t, g) {
    for (const [dt, f, p] of [[0, 5200, 0.4], [0.05, 6800, 0.3], [0.13, 4400, 0.24]]) aNoise(X, t + dt, 0.05, { type: 'highpass', f, q: 0.8, a: 0.0005, peak: p * g, d: 0.04 }, X.sfx);
    for (let i = 0; i < 6; i++) aTone(X, t + 0.08 + i * 0.045, { f: 3200 + ((i * 937) % 2600), d: 0.05, peak: 0.04 * g, a: 0.0006 }, X.sfx);
  },
});
