// Ninja da Sombra (motor 4.5): sons.
// A assinatura é a FALTA DE SOM: passo, pulo e pouso dele não tocam nada (os chutes do Passos sem Som tocam só o pano).
// A lâmina é SECA E CURTA: um sopro fino e o toque do aço, sem reverberação. A SOMBRA é GRAVE E MOLHADA: pano encharcado,
// um gole, a bolha que ferve; o Breu cheio tem um zumbido baixo. O supremo é quase silêncio, com o corte no fim.
'use strict';

const kgeP = o => (o && o.pitch ? o.pitch : 1);
// lâmina: o ar fino que ela corta e o toque curto do aço
function kgeAco(X, t, g, f = 3400, d = 0.06) {
  aNoise(X, t, d, { type: 'bandpass', f: f * 0.8, f1: f * 1.7, ft: d * 0.8, q: 2.2, a: 0.001, peak: 0.32 * g, d: d * 0.9 }, X.sfx);
  aTone(X, t + 0.005, { f: f * 1.1, d: d * 1.2, peak: 0.045 * g, a: 0.0008, type: 'triangle' }, X.sfx);
}
// a sombra: pano encharcado (ruído grave abafado) e o gole (um tom que desce e afunda)
function kgeMolhado(X, t, g, f = 320, d = 0.22) {
  aNoise(X, t, d, { brown: true, type: 'lowpass', f: f * 2.2, f1: f * 0.7, ft: d * 0.8, q: 1.1, a: 0.006, peak: 0.42 * g, d: d * 0.9 }, X.sfx);
  aTone(X, t + 0.02, { f: f * 0.55, f1: f * 0.28, ft: d * 0.7, d: d * 0.8, peak: 0.22 * g, a: 0.004, type: 'sine' }, X.sfx);
}
// a bolha: três estalos graves que sobem
function kgeBolhas(X, t, g, n = 3) {
  for (let i = 0; i < n; i++) aTone(X, t + i * 0.045, { f: 140 + i * 40, f1: 320 + i * 60, ft: 0.03, d: 0.05, peak: 0.12 * g, a: 0.002, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // o fio curto (e os cortes leves)
  kgeFio(X, t, g, o) { kgeAco(X, t, g, 3600 * kgeP(o), 0.055); },
  // o revés no pulso: o aço vira (dois toques)
  kgeReves(X, t, g, o) { const p = kgeP(o); kgeAco(X, t, g, 3000 * p, 0.05); kgeAco(X, t + 0.035, g * 0.7, 4200 * p, 0.04); },
  // a sola surda: uma batida abafada, sem estalo
  kgeSola(X, t, g, o) {
    aNoise(X, t, 0.07, { type: 'lowpass', f: 700 * kgeP(o), q: 0.8, a: 0.002, peak: 0.5 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 120, f1: 70, ft: 0.06, d: 0.08, peak: 0.28 * g, a: 0.002 }, X.sfx);
  },
  // o pano: um farfalhar curto (os chutes mudos e o zukin)
  kgePano(X, t, g, o) { aNoise(X, t, 0.12, { type: 'bandpass', f: 1600 * kgeP(o), f1: 900, ft: 0.1, q: 0.9, a: 0.01, peak: 0.1 * g, d: 0.1 }, X.sfx); },
  // o selo: dois dedos que estalam e um sopro baixo
  kgeSelo(X, t, g) {
    aNoise(X, t, 0.025, { type: 'highpass', f: 3000, q: 0.7, a: 0.0004, peak: 0.25 * g, d: 0.02 }, X.sfx);
    aNoise(X, t + 0.02, 0.3, { brown: true, type: 'lowpass', f: 380, f1: 180, ft: 0.25, q: 0.8, a: 0.04, peak: 0.22 * g, d: 0.26 }, X.sfx);
  },
  // o ponto ferve
  kgeFerve(X, t, g) { kgeBolhas(X, t, g, 3); kgeMolhado(X, t, g * 0.4, 260, 0.12); },
  // a lâmina de breu sobe do piso
  kgeLamina(X, t, g, o) {
    kgeMolhado(X, t, g, 300 * kgeP(o), 0.18);
    aNoise(X, t + 0.01, 0.12, { type: 'bandpass', f: 900, f1: 2600, ft: 0.08, q: 1.6, a: 0.003, peak: 0.3 * g, d: 0.1 }, X.sfx);
  },
  // as duas mãos: dois puxões molhados
  kgeMaos(X, t, g) { kgeMolhado(X, t, g, 240, 0.16); kgeMolhado(X, t + 0.07, g * 0.8, 200, 0.18); },
  // afundar: o gole grande
  kgeAfunda(X, t, g) {
    kgeMolhado(X, t, g, 220, 0.34);
    aTone(X, t + 0.05, { f: 90, f1: 46, ft: 0.3, d: 0.36, peak: 0.3 * g, a: 0.01 }, X.sfx);
  },
  // sair: o pano que se solta do piso e o aço
  kgeSai(X, t, g) {
    aNoise(X, t, 0.16, { brown: true, type: 'bandpass', f: 260, f1: 900, ft: 0.12, q: 1.2, a: 0.005, peak: 0.36 * g, d: 0.14 }, X.sfx);
    kgeAco(X, t + 0.07, g * 0.9, 3200, 0.07);
  },
  // a kunai crava no piso: toque seco de madeira e aço
  kgePrega(X, t, g) {
    kgeAco(X, t, g * 0.6, 4600, 0.04);
    aTone(X, t + 0.01, { f: 900, f1: 520, ft: 0.03, d: 0.05, peak: 0.25 * g, a: 0.0006, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.01, 0.04, { type: 'lowpass', f: 1200, q: 0.7, a: 0.0006, peak: 0.3 * g, d: 0.035 }, X.sfx);
  },
  // o prego sai
  kgeSolta(X, t, g) { aTone(X, t, { f: 700, f1: 1200, ft: 0.04, d: 0.05, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx); },
  // pisaram nela: um esmagar molhado e o ar que sai
  kgePisada(X, t, g) {
    aNoise(X, t, 0.1, { brown: true, type: 'lowpass', f: 600, q: 1, a: 0.002, peak: 0.6 * g, d: 0.09 }, X.sfx);
    kgeMolhado(X, t + 0.03, g * 0.7, 180, 0.22);
    aNoise(X, t + 0.08, 0.3, { type: 'bandpass', f: 1200, f1: 400, ft: 0.25, q: 0.8, a: 0.02, peak: 0.14 * g, d: 0.26 }, X.sfx);
  },
  // sem Breu: o selo falha (um sopro sem corpo)
  kgeVazio(X, t, g) { aNoise(X, t, 0.18, { type: 'bandpass', f: 500, f1: 260, ft: 0.15, q: 0.9, a: 0.01, peak: 0.12 * g, d: 0.16 }, X.sfx); },
  // cair na sombra: o mergulho de cima (o ar e o gole)
  kgeCai(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 1800, f1: 400, ft: 0.12, q: 1, a: 0.004, peak: 0.25 * g, d: 0.12 }, X.sfx);
    kgeMolhado(X, t + 0.08, g, 200, 0.26);
  },
  // Sombra Cheia: o zumbido baixo do breu (contínuo enquanto Breu ≥ 70: o efeito o repete)
  kgeBreu(X, t, g) {
    aTone(X, t, { f: 58, d: 0.9, peak: 0.07 * g, a: 0.2, type: 'sine', lp: 180 }, X.sfx);
    aTone(X, t, { f: 87, d: 0.9, peak: 0.04 * g, a: 0.25, type: 'triangle', lp: 220 }, X.sfx);
  },
  // ---------- supremo: Noite Fechada ----------
  kgeXSelo(X, t, g) { SFX.kgeSelo(X, t, g); aTone(X, t + 0.05, { f: 70, f1: 40, ft: 0.8, d: 1, peak: 0.32 * g, a: 0.08 }, X.sfx); },
  kgeXAfunda(X, t, g) { kgeMolhado(X, t, g, 160, 0.5); kgeMolhado(X, t + 0.12, g * 0.8, 120, 0.5); },
  kgeXCorte(X, t, g) { kgeMolhado(X, t, g * 0.7, 300, 0.12); kgeAco(X, t + 0.02, g * 0.6, 2600, 0.06); },
  // o silêncio: um tom grave que some
  kgeXSilencio(X, t, g) { aTone(X, t, { f: 46, f1: 30, ft: 1.4, d: 1.6, peak: 0.16 * g, a: 0.05 }, X.sfx); },
  // o corte só: aço longo e limpo
  kgeXFio(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 2600, f1: 7200, ft: 0.16, q: 2, a: 0.002, peak: 0.5 * g, d: 0.18 }, X.sfx);
    [1, 2.4, 3.9].forEach((m, i) => aTone(X, t + 0.04, { f: 1700 * m, d: 0.6 / (1 + i), peak: 0.08 * g / (1 + i), a: 0.001 }, X.sfx));
  },
  // a luz volta: o breu escorre e a sombra do rival cai em cima dele
  kgeXVolta(X, t, g) { kgeMolhado(X, t, g * 0.8, 260, 0.4); aNoise(X, t + 0.2, 0.5, { type: 'highpass', f: 2200, q: 0.6, a: 0.2, peak: 0.06 * g, d: 0.4 }, X.sfx); },
});
