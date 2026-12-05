// Ceifador de Sangue (motor 4.5): sons.
// AÇO LARGO E LENTO, MADEIRA, PANO PESADO, GOTA GROSSA, PALHA SECA. A lâmina é uma folha larga que passa devagar: o
// silvo é grave e comprido, o corte é um rasgo de pano com o anel frio do aço. A madeira é o freixo do cabo e o conto
// de ferro; a terra é surda. O sangue é gota grossa (o pingo que cai numa superfície e o borbulhar curto); o que ele bebe
// sobe em tom, o que derrama desce. Andar e correr não têm passo: só o pano.
'use strict';

const cefP = o => (o && o.pitch ? o.pitch : 1);
// o anel frio do aço: dois parciais desafinados que somem devagar
function cefAco(X, t, g, f = 1480, d = 0.5) {
  aTone(X, t, { f, d, peak: 0.08 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.414, d: d * 0.7, peak: 0.05 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.9, d: d * 0.3, peak: 0.03 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// o ar que a folha larga desloca: ruído de banda que desce
function cefSopro(X, t, g, f0 = 900, f1 = 300, d = 0.22) {
  aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d * 0.9, q: 0.9, a: d * 0.35, peak: 0.42 * g, d: d * 0.6 }, X.sfx);
}
// madeira: o freixo oco e a batida
function cefMadeira(X, t, g, f = 240, d = 0.1) {
  aTone(X, t, { f: f * 1.5, f1: f, ft: 0.02, d, peak: 0.45 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 5, q: 1.2, a: 0.0005, peak: 0.26 * g, d: 0.025 }, X.sfx);
}
// a gota grossa: o pingo e o pequeno estalo líquido
function cefGotaSom(X, t, g, f = 520) {
  aTone(X, t, { f, f1: f * 2.2, ft: 0.05, d: 0.07, peak: 0.22 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.02, { type: 'lowpass', f: 1400, q: 0.7, a: 0.0005, peak: 0.16 * g, d: 0.018 }, X.sfx);
}
// a terra surda
function cefSurdo(X, t, g, f = 90, d = 0.25) {
  aTone(X, t, { f, f1: f * 0.45, ft: d * 0.8, d, peak: 0.6 * g, a: 0.002 }, X.sfx);
  aNoise(X, t, d * 0.8, { brown: true, type: 'lowpass', f: 380, q: 0.7, a: 0.004, peak: 0.5 * g, d: d * 0.6 }, X.sfx);
}
// palha seca: estalinhos agudos espalhados
function cefPalhaSom(X, t, g, n = 6, d = 0.18) {
  for (let i = 0; i < n; i++) aNoise(X, t + i * d / n, 0.015, { type: 'highpass', f: 4200 + i * 300, q: 0.8, a: 0.0004, peak: 0.12 * g, d: 0.012 }, X.sfx);
}

Object.assign(SFX, {
  // o corte: o rasgo de pano e o anel do aço
  cefCorte(X, t, g, o) {
    const p = cefP(o);
    cefSopro(X, t, g * 0.8, 1300 * p, 520 * p, 0.14);
    aNoise(X, t + 0.04, 0.06, { type: 'bandpass', f: 2600 * p, q: 2, a: 0.001, peak: 0.36 * g, d: 0.05 }, X.sfx);
    cefAco(X, t + 0.04, 0.7 * g, 1480 * p, 0.35);
  },
  cefCorteGrande(X, t, g, o) {
    const p = cefP(o);
    cefSopro(X, t, g, 760 * p, 220 * p, 0.3);
    aNoise(X, t + 0.08, 0.1, { type: 'bandpass', f: 1900 * p, q: 1.6, a: 0.002, peak: 0.5 * g, d: 0.09 }, X.sfx);
    cefAco(X, t + 0.08, g, 1180 * p, 0.7);
    aTone(X, t + 0.08, { f: 110, f1: 55, ft: 0.15, d: 0.2, peak: 0.45 * g, a: 0.002 }, X.sfx);
  },
  // o silvo da folha larga passando (giros, rodas, moinho)
  cefSilvo(X, t, g, o) { cefSopro(X, t, g * 0.8, 700 * cefP(o), 360 * cefP(o), 0.26); },
  cefConto(X, t, g, o) { cefMadeira(X, t, g, 220 * cefP(o), 0.11); aTone(X, t, { f: 860, d: 0.12, peak: 0.08 * g, a: 0.001, type: 'square' }, X.sfx); },
  cefSola(X, t, g, o) { aTone(X, t, { f: 150 * cefP(o), f1: 70, ft: 0.06, d: 0.1, peak: 0.55 * g, a: 0.001 }, X.sfx); aNoise(X, t, 0.06, { type: 'lowpass', f: 900, q: 0.7, a: 0.001, peak: 0.3 * g, d: 0.05 }, X.sfx); },
  // ele só pisa para cortar: a planta do pé no chão, surda
  cefPisa(X, t, g, o) { cefSurdo(X, t, 0.6 * g, 120 * cefP(o), 0.14); },
  // a pá de chapa: ferro chato
  cefPa(X, t, g, o) {
    const p = cefP(o);
    aTone(X, t, { f: 420 * p, f1: 300 * p, ft: 0.08, d: 0.22, peak: 0.3 * g, a: 0.001, type: 'square' }, X.sfx);
    aTone(X, t, { f: 691 * p, d: 0.3, peak: 0.1 * g, a: 0.001, type: 'sine' }, X.sfx);
    cefSurdo(X, t, 0.5 * g, 100, 0.15);
  },
  cefCrava(X, t, g) { cefSurdo(X, t, 0.7 * g, 110, 0.2); cefAco(X, t + 0.01, 0.5 * g, 980, 0.4); },
  cefTerra(X, t, g) { cefSurdo(X, t, g, 80, 0.32); aNoise(X, t + 0.05, 0.25, { type: 'bandpass', f: 600, f1: 260, ft: 0.2, q: 0.7, a: 0.01, peak: 0.3 * g, d: 0.2 }, X.sfx); },
  cefCal(X, t, g) { aNoise(X, t, 0.4, { type: 'highpass', f: 2200, f1: 900, ft: 0.3, q: 0.6, a: 0.02, peak: 0.24 * g, d: 0.32 }, X.sfx); cefSurdo(X, t, 0.4 * g, 100, 0.12); },
  cefPalha(X, t, g) { cefPalhaSom(X, t, g, 9, 0.28); },
  cefPoda(X, t, g, o) { SFX.cefCorte(X, t, g, o); aTone(X, t + 0.06, { f: 300, f1: 180, ft: 0.12, d: 0.16, peak: 0.25 * g, a: 0.003, type: 'triangle' }, X.sfx); },
  // abrir a veia: a palma correndo o fio (um chiado fino que sobe) e o primeiro pingo grosso
  cefVeia(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 3200, f1: 6400, ft: 0.2, q: 3, a: 0.02, peak: 0.18 * g, d: 0.2 }, X.sfx);
    cefGotaSom(X, t + 0.2, g, 380);
    aTone(X, t + 0.22, { f: 70, f1: 50, ft: 0.3, d: 0.4, peak: 0.35 * g, a: 0.01 }, X.sfx);
  },
  // beber: o gole que sobe; derramar: as gotas que caem e o tom que desce
  cefBebe(X, t, g) { aTone(X, t, { f: 300, f1: 620, ft: 0.12, d: 0.14, peak: 0.16 * g, a: 0.004, type: 'sine' }, X.sfx); cefGotaSom(X, t + 0.05, 0.5 * g, 700); },
  cefDerrama(X, t, g) { for (let i = 0; i < 3; i++) cefGotaSom(X, t + i * 0.05, (0.7 - i * 0.15) * g, 620 - i * 90); aTone(X, t, { f: 420, f1: 180, ft: 0.25, d: 0.28, peak: 0.12 * g, a: 0.004, type: 'triangle' }, X.sfx); },
  // colher: os fios sobem pelo cabo (um gole longo) e o corpo bebe
  cefColhe(X, t, g) {
    SFX.cefCorte(X, t, g);
    aTone(X, t + 0.06, { f: 180, f1: 520, ft: 0.35, d: 0.4, peak: 0.22 * g, a: 0.04, type: 'sine' }, X.sfx);
    aTone(X, t + 0.06, { f: 270, f1: 780, ft: 0.35, d: 0.4, peak: 0.1 * g, a: 0.04, type: 'sine' }, X.sfx);
  },
  cefCoalha(X, t, g) { aTone(X, t, { f: 160, f1: 120, ft: 0.4, d: 0.5, peak: 0.12 * g, a: 0.05, type: 'triangle' }, X.sfx); },
  cefCrescente(X, t, g) {
    cefSopro(X, t, g, 1100, 380, 0.3);
    aNoise(X, t + 0.02, 0.25, { type: 'bandpass', f: 500, f1: 900, ft: 0.2, q: 1.2, a: 0.02, peak: 0.3 * g, d: 0.2 }, X.sfx);
    cefGotaSom(X, t + 0.04, 0.6 * g, 300);
  },
  cefAmolar(X, t, g) { aNoise(X, t, 0.16, { type: 'bandpass', f: 3800, f1: 2600, ft: 0.14, q: 4, a: 0.03, peak: 0.2 * g, d: 0.12 }, X.sfx); cefAco(X, t + 0.12, 0.25 * g, 2400, 0.25); },
  cefEstala(X, t, g) { aNoise(X, t, 0.02, { type: 'bandpass', f: 1800, q: 2, a: 0.0005, peak: 0.35 * g, d: 0.015 }, X.sfx); aNoise(X, t + 0.035, 0.02, { type: 'bandpass', f: 1500, q: 2, a: 0.0005, peak: 0.25 * g, d: 0.015 }, X.sfx); },
  cefExangue(X, t, g) { aTone(X, t, { f: 110, f1: 90, ft: 0.6, d: 0.7, peak: 0.25 * g, a: 0.08, type: 'sine' }, X.sfx); aTone(X, t + 0.3, { f: 82, d: 0.5, peak: 0.18 * g, a: 0.05 }, X.sfx); },
  cefPunho(X, t, g) { cefMadeira(X, t, 0.6 * g, 300, 0.06); aNoise(X, t, 0.08, { type: 'lowpass', f: 700, q: 0.7, a: 0.005, peak: 0.2 * g, d: 0.06 }, X.sfx); },
  // pano pesado (o andar dele: não há passo)
  cefPano(X, t, g) { aNoise(X, t, 0.3, { brown: true, type: 'bandpass', f: 320, f1: 180, ft: 0.25, q: 0.6, a: 0.08, peak: 0.16 * g, d: 0.2 }, X.sfx); },
  // a pedra de amolar batendo na coxa no pouso
  cefPedra(X, t, g) { aTone(X, t, { f: 700, f1: 520, ft: 0.03, d: 0.06, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx); },
  // ---- supremo: Safra Rubra ----
  cefXAbre(X, t, g) { SFX.cefCorteGrande(X, t, g, { pitch: 0.85 }); },
  cefXVeia(X, t, g) { SFX.cefVeia(X, t, g); SFX.cefVeia(X, t + 0.18, 0.8 * g); aTone(X, t + 0.3, { f: 55, d: 1.1, peak: 0.4 * g, a: 0.2 }, X.sfx); },
  cefXSeara(X, t, g) {
    aNoise(X, t, 1.2, { type: 'bandpass', f: 400, f1: 2400, ft: 1.0, q: 0.8, a: 0.4, peak: 0.3 * g, d: 0.6 }, X.sfx);
    cefPalhaSom(X, t + 0.3, g, 14, 0.9);
  },
  cefXEito(X, t, g) { SFX.cefCorteGrande(X, t, g); cefPalhaSom(X, t + 0.06, 0.8 * g, 8, 0.2); },
  cefXFeixe(X, t, g) { cefPalhaSom(X, t, g, 12, 0.3); aNoise(X, t + 0.25, 0.12, { type: 'bandpass', f: 900, q: 1, a: 0.003, peak: 0.35 * g, d: 0.1 }, X.sfx); cefSurdo(X, t + 0.3, 0.5 * g, 120, 0.15); },
  cefXCorte(X, t, g) {
    SFX.cefCorteGrande(X, t, 1.2 * g, { pitch: 0.75 });
    cefPalhaSom(X, t + 0.05, g, 16, 0.5);
    aTone(X, t, { f: 60, f1: 32, ft: 0.8, d: 1.2, peak: 0.7 * g, a: 0.004 }, X.sfx);
  },
});
