// Monge Feiticeiro da Névoa — sons. O TURÍBULO (o tilintar das correntinhas de bronze, a corrente que corre na mão, o
// sopro pesado do pêndulo), a NÉVOA (sopro grave e abafado que se espalha; o chiado baixo do incenso), o FEITIÇO (o selo:
// um sino de mão agudo e o zumbido grave que sobe), as CRIATURAS (a mão que agarra: um baque abafado; a serpente: um
// sibilo ondulado; a garça: o bater de asas) e o gongo do templo no supremo. Nada de água pingando (é do Monge da Névoa).
'use strict';

const crrP = o => (o && o.pitch ? o.pitch : 1);
// tilintar de bronze: dois parciais inarmônicos curtos
function crrBronze(X, t, g, f0 = 2300) {
  aTone(X, t, { f: f0, d: 0.12, peak: 0.12 * g, a: 0.0008, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f0 * 2.71, d: 0.07, peak: 0.06 * g, a: 0.0008, type: 'sine' }, X.sfx);
  aTone(X, t + 0.002, { f: f0 * 0.53, d: 0.09, peak: 0.05 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
// sopro de névoa: ruído grave filtrado que abre e fecha
function crrBreath(X, t, g, dur = 0.5, f0 = 350, f1 = 1300) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.6, q: 0.6, a: dur * 0.25, peak: 0.22 * g, d: dur * 0.7 }, X.sfx);
  aNoise(X, t, dur * 0.8, { type: 'lowpass', f: 600, q: 0.5, a: dur * 0.3, peak: 0.12 * g, d: dur * 0.5 }, X.sfx);
}
// sino de mão do selo
function crrBell(X, t, g, f = 1320) {
  aTone(X, t, { f, d: 0.7, peak: 0.1 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.02, d: 0.4, peak: 0.04 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.003, d: 0.7, peak: 0.06 * g, a: 0.002, type: 'sine' }, X.sfx);
}
// gongo do templo
function crrGong(X, t, g, f = 88, dur = 2.4) {
  aTone(X, t, { f, d: dur, peak: 0.5 * g, a: 0.004, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: dur * 0.6, peak: 0.12 * g, a: 0.004, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.004, d: dur, peak: 0.3 * g, a: 0.004, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.06, { type: 'bandpass', f: 1400, q: 1.2, a: 0.001, peak: 0.12 * g, d: 0.05 }, X.sfx);
}

Object.assign(SFX, {
  // o turíbulo bate: o bronze e o estalo
  crrClink(X, t, g, o) {
    crrBronze(X, t, g, 2300 * crrP(o));
    aNoise(X, t, 0.04, { type: 'highpass', f: 2800, q: 0.8, a: 0.0006, peak: 0.24 * g, d: 0.035 }, X.sfx);
    aTone(X, t, { f: 170, f1: 90, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // a corrente correndo na mão: cliques de elo em sequência
  crrChain(X, t, g) {
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.022, 0.018, { type: 'bandpass', f: 3200 + (i % 3) * 500, q: 3, a: 0.0004, peak: 0.14 * g, d: 0.015 }, X.sfx);
    crrBronze(X, t + 0.13, 0.6 * g, 1900);
  },
  // o pêndulo: o sopro pesado do turíbulo e o baque
  crrSwing(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 300, f1: 1600, ft: 0.15, q: 1, a: 0.02, peak: 0.3 * g, d: 0.18 }, X.sfx);
    aTone(X, t + 0.04, { f: 140, f1: 60, ft: 0.1, d: 0.16, peak: 0.6 * g, a: 0.002 }, X.sfx);
    crrBronze(X, t + 0.05, 0.8 * g, 1700);
  },
  crrKickHit(X, t, g) {
    aTone(X, t, { f: 150, f1: 70, ft: 0.07, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 600, f1: 1600, ft: 0.06, q: 0.9, a: 0.002, peak: 0.22 * g, d: 0.12 }, X.sfx);
  },
  crrSweep(X, t, g) { aNoise(X, t, 0.24, { type: 'bandpass', f: 400, f1: 1400, ft: 0.14, q: 0.9, a: 0.02, peak: 0.3 * g, d: 0.2 }, X.sfx); },
  crrMist(X, t, g, o) { crrBreath(X, t, 0.7 * g, 0.35, 400 * crrP(o), 1500 * crrP(o)); },
  // a coluna de incenso que sobe
  crrColumn(X, t, g) { crrBreath(X, t, g, 0.6, 250, 2200); aTone(X, t, { f: 90, f1: 140, ft: 0.4, d: 0.5, peak: 0.25 * g, a: 0.05, type: 'triangle' }, X.sfx); },
  // exalar: o turíbulo despeja a névoa (sopro longo e grave)
  crrExhale(X, t, g) { crrBreath(X, t, g, 0.8, 200, 900); aNoise(X, t + 0.05, 0.6, { type: 'highpass', f: 2400, q: 0.5, a: 0.1, peak: 0.05 * g, d: 0.4 }, X.sfx); },
  // o selo: o sino de mão
  crrSigil(X, t, g) { crrBell(X, t, g, 1320); },
  // chamar a criatura: o sino e o zumbido grave que sobe da névoa
  crrCall(X, t, g) {
    crrBell(X, t, 0.7 * g, 990);
    aTone(X, t, { f: 70, f1: 120, ft: 0.4, d: 0.55, peak: 0.3 * g, a: 0.06, type: 'triangle' }, X.sfx);
    crrBreath(X, t + 0.08, 0.6 * g, 0.5, 300, 1200);
  },
  // desfazer: o corpo vira sopro (sobe e some)
  crrVanish(X, t, g, o) { aNoise(X, t, 0.45, { type: 'bandpass', f: 600 * crrP(o), f1: 3000 * crrP(o), ft: 0.35, q: 0.8, a: 0.03, peak: 0.24 * g, d: 0.4 }, X.sfx); },
  // condensar: o sopro desce e fecha num baque abafado
  crrCondense(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 2600, f1: 500, ft: 0.25, q: 0.9, a: 0.02, peak: 0.22 * g, d: 0.26 }, X.sfx);
    aTone(X, t + 0.22, { f: 120, f1: 70, ft: 0.08, d: 0.14, peak: 0.4 * g, a: 0.002 }, X.sfx);
  },
  crrThud(X, t, g) {
    aTone(X, t, { f: 110, f1: 45, ft: 0.12, d: 0.2, peak: 0.7 * g, a: 0.002 }, X.sfx);
    crrBronze(X, t, 0.8 * g, 1500);
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1400, f1: 300, q: 0.7, a: 0.002, peak: 0.3 * g, d: 0.16 }, X.sfx);
  },
  // a serpente: o sibilo ondulado
  crrHiss(X, t, g, o) {
    const p = crrP(o);
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.07, 0.12, { type: 'bandpass', f: 4200 * p, f1: 5600 * p, ft: 0.06, q: 2.2, a: 0.01, peak: 0.12 * g, d: 0.09 }, X.sfx);
  },
  crrSqueeze(X, t, g) { SFX.crrHiss(X, t, g, { pitch: 0.8 }); aTone(X, t + 0.1, { f: 90, f1: 50, ft: 0.15, d: 0.25, peak: 0.6 * g, a: 0.003 }, X.sfx); },
  // a mão de névoa que agarra: o baque abafado e o sopro
  crrGrasp(X, t, g, o) {
    aTone(X, t, { f: 130 * crrP(o), f1: 60, ft: 0.08, d: 0.14, peak: 0.55 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1200, f1: 400, ft: 0.12, q: 0.7, a: 0.003, peak: 0.3 * g, d: 0.16 }, X.sfx);
  },
  // a garça: o bater de asas (rajadas curtas)
  crrWing(X, t, g) { for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.09, 0.08, { type: 'bandpass', f: 500 + i * 120, f1: 1400, ft: 0.05, q: 1, a: 0.008, peak: 0.24 * g, d: 0.07 }, X.sfx); },
  // banco novo: a névoa se espalha no chão
  crrFogIn(X, t, g) { crrBreath(X, t, g, 0.7, 180, 700); },
  // o rival perdido: o sino baixo e distante
  crrLost(X, t, g) { crrBell(X, t, 0.6 * g, 660); crrBreath(X, t, 0.4 * g, 0.6, 300, 600); },
  // supremo: a névoa inunda; a serpente de incenso desce; o desabamento (o gongo)
  crrXFlood(X, t, g) { aNoise(X, t, 1.8, { brown: true, type: 'lowpass', f: 260, f1: 700, ft: 1.3, q: 0.6, a: 0.7, peak: 0.45 * g, d: 1 }, X.sfx); crrGong(X, t + 0.2, 0.6 * g, 78, 2.8); },
  crrXDragon(X, t, g) {
    SFX.crrHiss(X, t, g, { pitch: 0.6 });
    aNoise(X, t, 0.9, { type: 'bandpass', f: 1600, f1: 300, ft: 0.7, q: 0.6, a: 0.05, peak: 0.4 * g, d: 0.8 }, X.sfx);
  },
  crrXCrash(X, t, g) {
    crrGong(X, t, g, 92, 2.6);
    aNoise(X, t, 1, { type: 'lowpass', f: 2000, f1: 300, ft: 0.7, q: 0.6, a: 0.02, peak: 0.6 * g, d: 0.9 }, X.sfx);
    aTone(X, t, { f: 66, f1: 32, ft: 0.4, d: 0.6, peak: 0.8 * g, a: 0.002 }, X.sfx);
  },
});
