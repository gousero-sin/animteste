// Monge do Vento: sons. O vento é RUÍDO FILTRADO QUE VARRE (a rajada sobe e desce de tom), o tessen é FERRO (estalo
// metálico curto com o anel agudo das lâminas, nunca papel), as bandeiras TREMULAM (ruído picotado), o mastro RANGE na Vela
// (bambu: um tom grave que desliza) e o SINO DE VENTO de bronze toca no Vento Cruzado e na troca de faixa; o uivo sobe com
// a faixa. Sem som de chuva (é da Névoa). No supremo: o cordão que se multiplica, as quatro rajadas, o tropel do Cavalo do
// Vento e a passagem dele.
'use strict';

const vntP = o => (o && o.pitch ? o.pitch : 1);
// a rajada: ruído passa-banda que varre de f0 a f1 e volta
function vntWhoosh(X, t, g, dur = 0.3, f0 = 500, f1 = 2400, q = 1) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.45, q, a: dur * 0.25, peak: 0.34 * g, d: dur * 0.7 }, X.sfx);
  aNoise(X, t + dur * 0.1, dur * 0.8, { type: 'highpass', f: 3200, q: 0.5, a: 0.02, peak: 0.07 * g, d: dur * 0.6 }, X.sfx);
}
// o ferro: o estalo seco e o anel agudo das lâminas (parciais inarmônicas)
function vntIron(X, t, g, f = 1900) {
  aNoise(X, t, 0.03, { type: 'highpass', f: 2600, q: 1, a: 0.0005, peak: 0.42 * g, d: 0.03 }, X.sfx);
  for (const [m, a] of [[1, 0.09], [1.52, 0.06], [2.31, 0.04], [3.07, 0.025]]) aTone(X, t, { f: f * m, d: 0.32, peak: a * g, a: 0.001, type: 'sine' }, X.sfx);
}
// o sino de vento de bronze (fūrin): parciais de sino, decaimento longo
function vntChime(X, t, g, f = 1320, dur = 1.4) {
  for (const [m, a, d] of [[1, 0.12, 1], [2.76, 0.06, 0.6], [5.4, 0.03, 0.35], [8.9, 0.015, 0.2]]) aTone(X, t, { f: f * m, d: dur * d, peak: a * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t + 0.004, { f: f * 1.006, d: dur * 0.9, peak: 0.05 * g, a: 0.003, type: 'sine' }, X.sfx);
}
// o tremular das bandeiras: ruído picotado
function vntFlutter(X, t, g, n = 7, dur = 0.4) {
  for (let i = 0; i < n; i++) aNoise(X, t + i * dur / n, 0.03, { type: 'bandpass', f: 900 + (i % 3) * 300, q: 1.5, a: 0.002, peak: 0.14 * g, d: 0.025 }, X.sfx);
}
// o rangido do mastro de bambu
function vntCreak(X, t, g, f = 140) {
  aTone(X, t, { f, f1: f * 1.35, ft: 0.18, d: 0.22, peak: 0.12 * g, a: 0.02, type: 'sawtooth' }, X.sfx);
  aNoise(X, t, 0.2, { type: 'bandpass', f: f * 4, q: 6, a: 0.02, peak: 0.08 * g, d: 0.16 }, X.sfx);
}

Object.assign(SFX, {
  // o tessen abre num estalo de ferro
  vntFan(X, t, g, o) {
    vntIron(X, t, g, 1700 * vntP(o));
    for (let i = 1; i < 5; i++) aNoise(X, t + i * 0.012, 0.012, { type: 'highpass', f: 3000, q: 1, a: 0.0005, peak: 0.12 * g, d: 0.01 }, X.sfx);
  },
  // o toque de ponta: o ferro curto
  vntSnap(X, t, g, o) {
    vntIron(X, t, 0.75 * g, 2300 * vntP(o));
    aTone(X, t, { f: 240, f1: 120, ft: 0.04, d: 0.06, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // a lâmina de ar, a rajada de um chute
  vntGust(X, t, g, o) { const p = vntP(o); vntWhoosh(X, t, g, 0.28, 450 * p, 2600 * p, 1.2); },
  // a manga que enche como vela e o mastro que range
  vntSail(X, t, g, o) {
    aNoise(X, t, 0.14, { type: 'lowpass', f: 900 * vntP(o), q: 0.8, a: 0.004, peak: 0.3 * g, d: 0.1 }, X.sfx);
    vntFlutter(X, t + 0.02, 0.6 * g, 5, 0.18);
    vntCreak(X, t + 0.04, 0.7 * g);
  },
  // o pesado: o baque e o ar que estoura
  vntHeavy(X, t, g) {
    aTone(X, t, { f: 120, f1: 46, ft: 0.16, d: 0.26, peak: 0.8 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 900, f1: 220, ft: 0.25, q: 0.7, a: 0.003, peak: 0.5 * g, d: 0.28 }, X.sfx);
    vntWhoosh(X, t + 0.02, 0.7 * g, 0.3, 1800, 500, 0.9);
    vntIron(X, t, 0.4 * g, 1500);
  },
  // a varrida rente: o pó do convés
  vntSweep(X, t, g) {
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 1100, f1: 300, ft: 0.25, q: 0.7, a: 0.01, peak: 0.4 * g, d: 0.26 }, X.sfx);
    vntWhoosh(X, t + 0.03, 0.5 * g, 0.24, 700, 1600, 0.8);
  },
  // ancorar: o ferro que crava no chão e o corpo que firma
  vntAnchor(X, t, g, o) {
    aTone(X, t, { f: 96 * vntP(o), f1: 52, ft: 0.12, d: 0.3, peak: 0.8 * g, a: 0.001 }, X.sfx);
    vntIron(X, t, 0.8 * g, 1100 * vntP(o));
    aNoise(X, t, 0.18, { brown: true, type: 'lowpass', f: 600, q: 0.8, a: 0.002, peak: 0.4 * g, d: 0.16 }, X.sfx);
  },
  // a virada: a rajada que sobe e desce, e o tremular
  vntTurn(X, t, g) {
    vntWhoosh(X, t, g, 0.4, 2400, 500, 1.4);
    vntFlutter(X, t + 0.08, 0.8 * g, 8, 0.36);
  },
  // vento cruzado: o sino e o uivo curto
  vntCross(X, t, g) {
    vntChime(X, t, g, 1480, 1.6);
    vntChime(X, t + 0.09, 0.7 * g, 1976, 1.2);
    vntWhoosh(X, t, 0.9 * g, 0.5, 300, 3000, 2);
  },
  vntBell(X, t, g, o) { vntChime(X, t, g, 1320 * vntP(o), 1.4); },
  // a faixa sobe: o uivo (mais agudo quanto mais alta) e o sininho
  vntBand(X, t, g, o) {
    const p = vntP(o);
    aNoise(X, t, 0.7, { type: 'bandpass', f: 500 * p, f1: 900 * p, ft: 0.5, q: 6, a: 0.12, peak: 0.22 * g, d: 0.5 }, X.sfx);
    aTone(X, t, { f: 420 * p, f1: 560 * p, ft: 0.4, d: 0.6, peak: 0.05 * g, a: 0.12, type: 'sine' }, X.sfx);
    vntChime(X, t + 0.05, 0.4 * g, 1760 * p, 0.8);
  },
  // calmaria: o vento morre (o ruído cai e some)
  vntCalm(X, t, g) {
    aNoise(X, t, 0.9, { type: 'lowpass', f: 1400, f1: 200, ft: 0.8, q: 0.6, a: 0.05, peak: 0.24 * g, d: 0.8 }, X.sfx);
    vntChime(X, t + 0.3, 0.25 * g, 990, 0.9);
  },
  // ---- supremo ----
  // o cordão se solta e se multiplica: o sino alto, o tremular de muitas bandeiras e o vento que entra
  vntXFlags(X, t, g) {
    vntChime(X, t, g, 1568, 2);
    vntChime(X, t + 0.12, 0.7 * g, 2093, 1.6);
    vntFlutter(X, t + 0.1, g, 16, 1.2);
    aNoise(X, t, 2.4, { type: 'bandpass', f: 300, f1: 1200, ft: 1.6, q: 0.8, a: 0.6, peak: 0.3 * g, d: 2 }, X.sfx);
  },
  // cada rajada de um ponto cardeal: a varrida longa e o pano que estala
  vntXGust(X, t, g, o) {
    const p = vntP(o);
    vntWhoosh(X, t, g, 0.5, 300 * p, 2800 * p, 1.4);
    aNoise(X, t + 0.32, 0.06, { type: 'bandpass', f: 1200, q: 2, a: 0.001, peak: 0.4 * g, d: 0.05 }, X.sfx);
    aTone(X, t + 0.32, { f: 160, f1: 70, ft: 0.08, d: 0.14, peak: 0.45 * g, a: 0.001 }, X.sfx);
  },
  // o tropel do Cavalo do Vento: cascos em galope que vêm chegando e o vento grave
  vntXHorse(X, t, g) {
    for (let i = 0; i < 10; i++) {
      const k = i / 9, dt = i * 0.11 - (i % 2) * 0.03;
      aTone(X, t + dt, { f: 110 + k * 30, f1: 60, ft: 0.05, d: 0.08, peak: (0.25 + 0.5 * k) * g, a: 0.001 }, X.sfx);
      aNoise(X, t + dt, 0.04, { brown: true, type: 'lowpass', f: 700, q: 0.8, a: 0.001, peak: (0.15 + 0.3 * k) * g, d: 0.04 }, X.sfx);
    }
    aNoise(X, t, 1.2, { type: 'bandpass', f: 200, f1: 900, ft: 1, q: 0.9, a: 0.4, peak: 0.3 * g, d: 1 }, X.sfx);
  },
  // a passagem: o estouro grave, o ar rasgado e o sino
  vntXHit(X, t, g) {
    aTone(X, t, { f: 110, f1: 28, ft: 0.4, d: 0.6, peak: 0.95 * g, a: 0.002 }, X.sfx);
    vntWhoosh(X, t, g, 0.6, 3000, 300, 1);
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 1200, f1: 200, ft: 0.4, q: 0.7, a: 0.004, peak: 0.6 * g, d: 0.45 }, X.sfx);
    vntChime(X, t + 0.2, 0.6 * g, 1175, 1.8);
    vntFlutter(X, t + 0.1, g, 10, 0.6);
  },
});
