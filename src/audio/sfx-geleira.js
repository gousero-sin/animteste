// Geleira, o Monge Feiticeiro do Gelo: sons. O feitiço do gelo, não o trabalho do pátio: VIDRO DE GELO (o espelho que
// soa como taça: parciais inarmônicos longos), o FEIXE DE FRIO (um zumbido que desce com um brilho agudo por cima), a
// GEADA que estala (grãos secos e agudos), o GELO QUE RACHA e ESTILHAÇA (estalo grave e a chuva de cacos) e o vento da
// NEVASCA. O sino do templo, longe, no supremo. Tudo é tom e ruído filtrado: nada de amostra.
'use strict';

const glrP = o => (o && o.pitch ? o.pitch : 1);
// a taça de gelo: parciais inarmônicos com cauda longa (o espelho)
function glrTaca(X, t, g, f = 1800, d = 0.7) {
  for (const [m, k] of [[1, 1], [2.76, 0.55], [5.4, 0.3], [8.93, 0.16]]) aTone(X, t, { f: f * m, d: d / (1 + m * 0.25), peak: 0.07 * g * k, a: 0.002, type: 'sine' }, X.sfx);
}
// a geada que estala: grãos agudos, secos, irregulares
function glrEstalo(X, t, g, n = 6, f0 = 3200, dur = 0.12) {
  for (let i = 0; i < n; i++) {
    const dt = (i / n) * dur + ((i * 7) % 3) * 0.004, f = f0 * (0.8 + ((i * 41) % 11) / 22);
    aNoise(X, t + dt, 0.02, { type: 'bandpass', f, q: 8, a: 0.0005, peak: 0.2 * g, d: 0.015 }, X.sfx);
  }
}
// o estalo grave do gelo que racha
function glrRachado(X, t, g, f = 180) {
  aTone(X, t, { f: f * 1.6, f1: f * 0.6, ft: 0.06, d: 0.12, peak: 0.45 * g, a: 0.0006, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.08, { type: 'highpass', f: 2600, q: 0.8, a: 0.0004, peak: 0.34 * g, d: 0.06 }, X.sfx);
}

Object.assign(SFX, {
  // o toque do disco: um tique de vidro e a geada
  glrToque(X, t, g, o) { const p = glrP(o); glrTaca(X, t, 0.6 * g, 2400 * p, 0.25); glrEstalo(X, t, 0.6 * g, 4, 3600 * p, 0.05); aNoise(X, t, 0.04, { type: 'bandpass', f: 900 * p, q: 2, a: 0.0006, peak: 0.3 * g, d: 0.03 }, X.sfx); },
  // o tilintar das lascas
  glrTilin(X, t, g, o) { const p = glrP(o); glrTaca(X, t, 0.8 * g, 2900 * p, 0.35); glrTaca(X, t + 0.03, 0.5 * g, 3700 * p, 0.25); },
  // a meia-lua de gelo que corta o ar
  glrLamina(X, t, g, o) {
    const p = glrP(o);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 1800 * p, f1: 5200 * p, ft: 0.18, q: 2.4, a: 0.02, peak: 0.36 * g, d: 0.18 }, X.sfx);
    glrTaca(X, t + 0.06, 0.6 * g, 2100 * p, 0.4);
  },
  // a lança que nasce: o gelo que sobe rápido (estalo grave e o brilho)
  glrLanca(X, t, g, o) {
    const p = glrP(o);
    glrRachado(X, t, g, 160 * p);
    aNoise(X, t, 0.16, { type: 'bandpass', f: 600 * p, f1: 3400 * p, ft: 0.1, q: 3, a: 0.004, peak: 0.3 * g, d: 0.12 }, X.sfx);
    glrTaca(X, t + 0.05, 0.5 * g, 1600 * p, 0.5);
  },
  // a sandália de palha (chute): baque abafado e a geada
  glrSandalia(X, t, g) {
    aTone(X, t, { f: 150, f1: 80, ft: 0.06, d: 0.1, peak: 0.45 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { brown: true, type: 'lowpass', f: 1400, q: 0.7, a: 0.001, peak: 0.3 * g, d: 0.06 }, X.sfx);
    glrEstalo(X, t + 0.02, 0.4 * g, 3, 3000, 0.04);
  },
  // a geada que corre no chão
  glrRaspa(X, t, g, o) { const p = glrP(o); glrEstalo(X, t, g, 10, 2600 * p, 0.28); aNoise(X, t, 0.3, { type: 'highpass', f: 3800 * p, q: 0.6, a: 0.02, peak: 0.12 * g, d: 0.26 }, X.sfx); },
  glrRacha(X, t, g, o) { const p = glrP(o); glrRachado(X, t, g, 200 * p); glrEstalo(X, t + 0.01, 0.7 * g, 5, 3000 * p, 0.08); },
  // o raio de frio: o zumbido que desce e o brilho agudo
  glrRaio(X, t, g, o) {
    const p = glrP(o);
    aTone(X, t, { f: 1500 * p, f1: 420 * p, ft: 0.22, d: 0.28, peak: 0.16 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 3100 * p, f1: 2600 * p, ft: 0.2, d: 0.24, peak: 0.08 * g, a: 0.003, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 4200 * p, q: 3, a: 0.004, peak: 0.16 * g, d: 0.18 }, X.sfx);
  },
  // a reflexão: um ping de vidro claro (o tom sobe com o Frio, pelo pitch)
  glrReflexo(X, t, g, o) { const p = glrP(o); glrTaca(X, t, 1.1 * g, 2200 * p, 0.6); aTone(X, t, { f: 4400 * p, d: 0.08, peak: 0.08 * g, a: 0.001, type: 'triangle' }, X.sfx); },
  // o espelho que se ergue do chão: o gelo que cresce e a taça
  glrEspelho(X, t, g, o) {
    const p = glrP(o);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 400 * p, f1: 2600 * p, ft: 0.26, q: 2.6, a: 0.02, peak: 0.28 * g, d: 0.24 }, X.sfx);
    glrEstalo(X, t, 0.6 * g, 8, 2400 * p, 0.22);
    glrTaca(X, t + 0.2, 0.9 * g, 1400 * p, 0.9);
  },
  // o espelho segura o tiro: o baque surdo dentro do gelo
  glrSegura(X, t, g) { aTone(X, t, { f: 240, f1: 110, ft: 0.1, d: 0.18, peak: 0.4 * g, a: 0.001 }, X.sfx); glrTaca(X, t + 0.02, 0.6 * g, 1300, 0.5); },
  // juntar o feitiço: o ar que esfria (um sopro que sobe)
  glrCarrega(X, t, g, o) {
    const p = glrP(o);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 500 * p, f1: 2200 * p, ft: 0.28, q: 4, a: 0.12, peak: 0.16 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.05, { f: 900 * p, f1: 1800 * p, ft: 0.25, d: 0.28, peak: 0.04 * g, a: 0.1, type: 'sine' }, X.sfx);
  },
  // a nevasca: o vento que gira
  glrNevasca(X, t, g, o) {
    const p = glrP(o);
    aNoise(X, t, 0.7, { type: 'bandpass', f: 700 * p, f1: 1500 * p, ft: 0.5, q: 3, a: 0.08, peak: 0.3 * g, d: 0.5 }, X.sfx);
    aNoise(X, t + 0.1, 0.5, { type: 'bandpass', f: 1600 * p, f1: 800 * p, ft: 0.4, q: 4, a: 0.05, peak: 0.18 * g, d: 0.4 }, X.sfx);
  },
  // a estalactite que cai: o assobio e o estouro
  glrEstalactite(X, t, g) {
    aTone(X, t, { f: 2600, f1: 1200, ft: 0.12, d: 0.14, peak: 0.06 * g, a: 0.004, type: 'sine' }, X.sfx);
    glrRachado(X, t + 0.08, g, 220);
    glrEstalo(X, t + 0.09, 0.8 * g, 6, 3400, 0.1);
  },
  // o gelo que estilhaça: o estalo e a chuva de cacos
  glrEstilhaca(X, t, g, o) {
    const p = glrP(o);
    glrRachado(X, t, g, 150 * p);
    for (let i = 0; i < 6; i++) glrTaca(X, t + 0.03 + i * 0.035, 0.35 * g, (2600 + ((i * 577) % 1600)) * p, 0.3);
    aNoise(X, t, 0.3, { type: 'highpass', f: 3000, q: 0.7, a: 0.002, peak: 0.24 * g, d: 0.28 }, X.sfx);
  },
  // o cristal fecha no rival: o gelo que se cristaliza de uma vez (subida brilhante e a taça grave)
  glrCristal(X, t, g, o) {
    const p = glrP(o);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 1200 * p, f1: 6000 * p, ft: 0.18, q: 3, a: 0.01, peak: 0.3 * g, d: 0.16 }, X.sfx);
    glrTaca(X, t + 0.12, 1.2 * g, 900 * p, 1.1);
    glrEstalo(X, t + 0.04, 0.8 * g, 10, 3600 * p, 0.16);
  },
  // o degelo: gotas e o gelo amolecendo
  glrDegelo(X, t, g) {
    for (let i = 0; i < 4; i++) aTone(X, t + i * 0.07, { f: 1300 + i * 140, f1: 2200 + i * 160, ft: 0.03, d: 0.05, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.3, { type: 'lowpass', f: 900, q: 0.7, a: 0.03, peak: 0.12 * g, d: 0.25 }, X.sfx);
  },
  // os pingentes do gorro tilintam
  glrTinkle(X, t, g) { for (let i = 0; i < 3; i++) glrTaca(X, t + i * 0.045, 0.45 * g, 3000 + i * 470, 0.35); },
  // o bafo de vapor
  glrBreath(X, t, g) { aNoise(X, t, 0.45, { type: 'bandpass', f: 900, f1: 600, ft: 0.4, q: 1.2, a: 0.08, peak: 0.14 * g, d: 0.3 }, X.sfx); },
  // supremo: os seis espelhos sobem, as pétalas fecham, o sino longe e o estouro
  glrXSobe(X, t, g) { for (let i = 0; i < 6; i++) { glrEstalo(X, t + i * 0.05, 0.5 * g, 4, 2200 + i * 200, 0.06); glrTaca(X, t + i * 0.05 + 0.04, 0.5 * g, 1100 + i * 180, 0.6); } },
  glrXFlor(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 2400, ft: 0.5, q: 2, a: 0.1, peak: 0.24 * g, d: 0.3 }, X.sfx);
    for (let i = 0; i < 5; i++) glrTaca(X, t + 0.1 + i * 0.06, 0.4 * g, 1500 + i * 300, 0.5);
  },
  glrXSino(X, t, g) {
    for (const [m, k] of [[1, 1], [2, 0.5], [2.4, 0.35], [3.01, 0.25], [4.16, 0.15]]) aTone(X, t, { f: 196 * m, d: 3.2 / (1 + m * 0.4), peak: 0.2 * g * k, a: 0.004, type: 'sine' }, X.sfx);
    glrTaca(X, t + 0.02, 0.6 * g, 2400, 1.4);
  },
  glrXEstouro(X, t, g) {
    aTone(X, t, { f: 110, f1: 38, ft: 0.4, d: 0.6, peak: 0.85 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 2200, f1: 300, ft: 0.5, q: 0.7, a: 0.003, peak: 0.6 * g, d: 0.5 }, X.sfx);
    for (let i = 0; i < 10; i++) glrTaca(X, t + 0.02 + i * 0.04, 0.4 * g, 1800 + ((i * 733) % 2600), 0.5);
  },
});
