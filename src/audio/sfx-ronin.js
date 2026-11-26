// Rōnin da Lâmina Guiada — sons. Assinatura: o ZUMBIDO DO AÇO guiado, um tom fino de lâmina vibrando cuja altura sobe com
// o Ímpeto e que some no Silêncio (o jogador ouve a lâmina embalar). O iai é um estalo seco e um corte curto; o Fluxo,
// sopros encadeados (cada um meio tom acima: quem chama passa o pitch); o Freio, metal raspado e faísca; a Bainha
// Fechada, o clique de madeira e latão; o Mudra, uma nota de arco grave; o corte de projétil, um chiado partido em dois.
// No supremo: a abertura, as oito travessias, o clique e o silêncio (um sopro de ar quase inaudível, para o silêncio
// ter corpo).
'use strict';

const rlnP = o => (o && o.pitch ? o.pitch : 1);
// o aço que vibra: duas parciais finas e inarmônicas (lâmina, não sino), batendo de leve
function rlnRing(X, t, g, f, dur) {
  aTone(X, t, { f, d: dur, peak: 0.07 * g, a: 0.004, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: dur * 0.6, peak: 0.03 * g, a: 0.003, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.004, d: dur * 0.9, peak: 0.04 * g, a: 0.006, type: 'triangle' }, X.sfx);
}
// o ar cortado: ruído passa-banda que varre rápido (o sopro do fio)
function rlnSwish(X, t, g, f0, f1, dur = 0.12) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.7, q: 2.2, a: 0.004, peak: 0.34 * g, d: dur * 0.8 }, X.sfx);
}
// madeira laqueada e latão: o clique
function rlnClack(X, t, g, p = 1) {
  aNoise(X, t, 0.03, { type: 'bandpass', f: 2600 * p, q: 3, a: 0.0004, peak: 0.5 * g, d: 0.025 }, X.sfx);
  aTone(X, t, { f: 980 * p, f1: 620 * p, ft: 0.02, d: 0.05, peak: 0.22 * g, a: 0.0005, type: 'triangle' }, X.sfx);
  aTone(X, t + 0.012, { f: 3150 * p, d: 0.09, peak: 0.05 * g, a: 0.001, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // o zumbido contínuo: o frame toca curto e sempre de novo; o volume e a altura vêm do Ímpeto (gain e pitch)
  rlnZumbido(X, t, g, o) {
    const p = rlnP(o);
    rlnRing(X, t, 0.9 * g, 620 * p, 0.32);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 4200 * p, q: 6, a: 0.04, peak: 0.03 * g, d: 0.16 }, X.sfx);
  },
  // o fio: o sopro do corte e o aço que fica vibrando um instante
  rlnFio(X, t, g, o) {
    const p = rlnP(o);
    rlnSwish(X, t, g, 900 * p, 4200 * p, 0.11);
    rlnRing(X, t + 0.03, 0.6 * g, 880 * p, 0.18);
  },
  // o saque: a lâmina sai da boca (o raspado curto) e voa (o assobio que se afasta)
  rlnSaque(X, t, g) {
    aNoise(X, t, 0.06, { type: 'highpass', f: 3000, q: 0.8, a: 0.001, peak: 0.3 * g, d: 0.05 }, X.sfx);
    rlnSwish(X, t + 0.03, g, 3000, 900, 0.3);
    aTone(X, t + 0.03, { f: 1300, f1: 700, ft: 0.28, d: 0.3, peak: 0.06 * g, a: 0.01, type: 'sine' }, X.sfx);
  },
  // iai: o estalo seco da tsuba e o corte curto, quase sem cauda
  rlnIai(X, t, g) {
    rlnClack(X, t, 0.9 * g, 1.2);
    aNoise(X, t + 0.02, 0.07, { type: 'highpass', f: 5200, q: 0.8, a: 0.0005, peak: 0.42 * g, d: 0.05 }, X.sfx);
    rlnRing(X, t + 0.03, 0.8 * g, 1240, 0.5);
    aTone(X, t + 0.02, { f: 160, f1: 70, ft: 0.06, d: 0.1, peak: 0.36 * g, a: 0.001 }, X.sfx);
  },
  // Fluxo: o sopro encadeado (quem chama sobe meio tom a cada um)
  rlnFluxo(X, t, g, o) {
    const p = rlnP(o);
    rlnSwish(X, t, 0.9 * g, 700 * p, 2600 * p, 0.16);
    aTone(X, t, { f: 523 * p, d: 0.22, peak: 0.05 * g, a: 0.01, type: 'triangle' }, X.sfx);
  },
  // Freio: o metal raspado e as faíscas
  rlnFreio(X, t, g) {
    aNoise(X, t, 0.24, { type: 'bandpass', f: 2400, f1: 1300, ft: 0.2, q: 4, a: 0.003, peak: 0.36 * g, d: 0.22 }, X.sfx);
    for (let i = 0; i < 4; i++) aTone(X, t + 0.02 + i * 0.035, { f: 3800 + i * 400, d: 0.03, peak: 0.05 * g, a: 0.001, type: 'square' }, X.sfx);
    rlnRing(X, t, 0.5 * g, 410, 0.3);
  },
  // Bainha Fechada: o clique de madeira e latão
  rlnFecha(X, t, g, o) {
    rlnClack(X, t, g, rlnP(o));
    aTone(X, t + 0.01, { f: 190, f1: 120, ft: 0.05, d: 0.08, peak: 0.2 * g, a: 0.001 }, X.sfx);
  },
  // Mudra: uma nota de arco grave (fricção que cresce e o corpo da nota)
  rlnMudra(X, t, g, o) {
    const p = rlnP(o);
    aTone(X, t, { f: 110 * p, d: 0.8, peak: 0.16 * g, a: 0.12, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 220 * p, d: 0.7, peak: 0.05 * g, a: 0.14, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.7, { type: 'bandpass', f: 900 * p, q: 5, a: 0.1, peak: 0.05 * g, d: 0.6 }, X.sfx);
  },
  // o projétil cortado no ar: um chiado partido em dois
  rlnCorta(X, t, g) {
    aNoise(X, t, 0.1, { type: 'bandpass', f: 3200, f1: 5200, ft: 0.06, q: 2.4, a: 0.002, peak: 0.36 * g, d: 0.08 }, X.sfx);
    aNoise(X, t + 0.09, 0.12, { type: 'bandpass', f: 2600, f1: 1200, ft: 0.1, q: 2.4, a: 0.002, peak: 0.3 * g, d: 0.1 }, X.sfx);
    rlnRing(X, t + 0.04, 0.6 * g, 980, 0.3);
  },
  // a lâmina volta (o sopro que se aproxima) e o puxão dos cortes de volta
  rlnVolta(X, t, g, o) {
    const p = rlnP(o);
    rlnSwish(X, t, 0.8 * g, 600 * p, 2400 * p, 0.2);
    aTone(X, t, { f: 300 * p, f1: 520 * p, ft: 0.18, d: 0.2, peak: 0.05 * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // a bainha batendo como aríete: a laca oca e o latão
  rlnBainha(X, t, g, o) {
    const p = rlnP(o);
    aTone(X, t, { f: 260 * p, f1: 140 * p, ft: 0.05, d: 0.1, peak: 0.4 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1400 * p, q: 2.2, a: 0.0005, peak: 0.3 * g, d: 0.05 }, X.sfx);
    aTone(X, t + 0.01, { f: 2100 * p, d: 0.06, peak: 0.04 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  // o corpo: a sandália no chão e no rival (o baque abafado de pano)
  rlnPasso(X, t, g, o) {
    const p = rlnP(o);
    aTone(X, t, { f: 130 * p, f1: 60 * p, ft: 0.06, d: 0.1, peak: 0.42 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.08, { brown: true, type: 'lowpass', f: 900, q: 0.7, a: 0.001, peak: 0.3 * g, d: 0.07 }, X.sfx);
    aNoise(X, t + 0.01, 0.06, { type: 'bandpass', f: 1800, q: 1, a: 0.002, peak: 0.08 * g, d: 0.05 }, X.sfx);
  },
  // ---- supremo ----
  // a abertura: o saque com o aço cantando longo
  rlnXAbre(X, t, g) {
    rlnSwish(X, t, g, 4000, 700, 0.35);
    rlnRing(X, t + 0.05, g, 660, 1.1);
    aTone(X, t, { f: 90, f1: 46, ft: 0.3, d: 0.5, peak: 0.6 * g, a: 0.002 }, X.sfx);
  },
  // cada travessia: o fio que passa e o tremor do rival
  rlnXCorte(X, t, g, o) {
    const p = rlnP(o);
    rlnSwish(X, t, g, 1200 * p, 5200 * p, 0.09);
    aTone(X, t + 0.02, { f: 140, f1: 80, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // o clique da bainha no fim da volta
  rlnXClique(X, t, g) { rlnClack(X, t, g, 0.9); rlnClack(X, t + 0.03, 0.4 * g, 1.3); },
  // o silêncio: um sopro de ar quase inaudível
  rlnXSilencio(X, t, g) {
    aNoise(X, t, 0.18, { type: 'highpass', f: 7000, q: 0.5, a: 0.05, peak: 0.015 * g, d: 0.15 }, X.sfx);
  },
});
