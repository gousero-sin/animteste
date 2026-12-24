// Lentera, o Mestre das Sombras (id lentera, prefixo ltr) · Fenômenos · motor 5.0 — os sons do teatro de couro.
// Quatro matérias: o COURO seco que estala, as VARETAS de chifre que batem em madeira, a CHAMA (sopro de ar filtrado) e
// o METALOFONE de bronze, curto e abafado na mão, que é a voz da sombra. A sombra grande soa grave, a pequena, aguda.
'use strict';

const ltrPt = o => (o && o.pitch ? o.pitch : 1);
// uma lâmina de bronze: o par desafinado que bate, e a mão que abafa logo depois
function ltrBar(X, t, g, f, dur = 0.3) {
  for (const [m, a, d] of [[1, 0.3, 1], [1.012, 0.2, 0.9], [2.76, 0.1, 0.35], [5.4, 0.04, 0.16]]) aTone(X, t, { f: f * m, d: dur * d, peak: a * g, a: 0.0012, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.016, { type: 'bandpass', f: f * 6, q: 2, a: 0.0006, peak: 0.16 * g, d: 0.014 }, X.sfx);
}
function ltrWood(X, t, g, f = 1150) {
  aNoise(X, t, 0.02, { type: 'bandpass', f: f * 3, q: 3.2, a: 0.0005, peak: 0.4 * g, d: 0.017 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.88, ft: 0.03, d: 0.045, peak: 0.26 * g, a: 0.0006, type: 'triangle' }, X.sfx);
}
function ltrLeather(X, t, g, f = 1300) {
  aNoise(X, t, 0.05, { type: 'bandpass', f, f1: f * 0.55, ft: 0.04, q: 0.9, a: 0.0008, peak: 0.5 * g, d: 0.045 }, X.sfx);
  aTone(X, t, { f: f * 0.2, f1: f * 0.13, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
function ltrWind(X, t, g, f0, f1, dur) { aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.7, q: 0.9, a: dur * 0.35, peak: 0.24 * g, d: dur * 0.62 }, X.sfx); }

Object.assign(SFX, {
  // golpes
  ltrTap(X, t, g, o) { ltrLeather(X, t, 0.8 * g, 1900 * ltrPt(o)); },
  ltrHide(X, t, g, o) { const p = ltrPt(o); ltrLeather(X, t, g, 1250 * p); ltrWood(X, t + 0.018, 0.4 * g, 1500 * p); },
  ltrHorn(X, t, g, o) { const p = ltrPt(o); ltrWood(X, t, g, 1350 * p); ltrWood(X, t + 0.026, 0.5 * g, 1700 * p); },
  ltrFoot(X, t, g, o) { const p = ltrPt(o); ltrLeather(X, t, 0.8 * g, 760 * p); aTone(X, t, { f: 120 * p, f1: 62 * p, ft: 0.08, d: 0.13, peak: 0.5 * g, a: 0.001, type: 'sine' }, X.sfx); },
  // o pesado: caixa de madeira com couro esticado
  ltrThud(X, t, g, o) {
    const p = ltrPt(o);
    aTone(X, t, { f: 150 * p, f1: 48 * p, ft: 0.12, d: 0.24, peak: 0.75 * g, a: 0.001, type: 'sine' }, X.sfx);
    ltrLeather(X, t, 0.9 * g, 620 * p); ltrWood(X, t + 0.01, 0.6 * g, 520 * p);
  },
  // a sombra acerta: o bronze abafado sobre um golpe oco
  ltrGong(X, t, g, o) { const p = ltrPt(o); ltrBar(X, t, 1.1 * g, 294 * p, 0.34); ltrBar(X, t + 0.012, 0.6 * g, 440 * p, 0.2); aTone(X, t, { f: 92 * p, f1: 44 * p, ft: 0.14, d: 0.24, peak: 0.6 * g, a: 0.001, type: 'sine' }, X.sfx); },
  // a sombra sai: uma lâmina só, puxada para baixo
  ltrShadeGo(X, t, g, o) { const p = ltrPt(o); ltrBar(X, t, 0.8 * g, 392 * p, 0.16); ltrWind(X, t, 0.5 * g, 320 * p, 140 * p, 0.2); },
  ltrFlame(X, t, g, o) { const p = ltrPt(o); aNoise(X, t, 0.2, { type: 'highpass', f: 2600 * p, q: 0.6, a: 0.004, peak: 0.24 * g, d: 0.17 }, X.sfx); ltrWind(X, t, g, 500 * p, 1500 * p, 0.2); },
  // gestos e aparelhos
  ltrAir(X, t, g, o) { const p = ltrPt(o); ltrWind(X, t, g, 700 * p, 2100 * p, 0.16); },
  ltrSticks(X, t, g, o) { const p = ltrPt(o); for (let i = 0; i < 3; i++) ltrWood(X, t + i * 0.034, (0.55 - i * 0.12) * g, (1500 + i * 210) * p); },
  ltrClothUp(X, t, g, o) { const p = ltrPt(o); ltrWind(X, t, 1.1 * g, 380 * p, 1300 * p, 0.26); aNoise(X, t + 0.05, 0.05, { type: 'lowpass', f: 900 * p, a: 0.004, peak: 0.24 * g, d: 0.045, brown: true }, X.sfx); },
  ltrStep(X, t, g, o) { const p = ltrPt(o); aNoise(X, t, 0.07, { type: 'lowpass', f: 620 * p, a: 0.002, peak: 0.5 * g, d: 0.06, brown: true }, X.sfx); aTone(X, t, { f: 98 * p, f1: 60 * p, ft: 0.05, d: 0.08, peak: 0.4 * g, a: 0.001, type: 'sine' }, X.sfx); },
  ltrChain(X, t, g, o) { const p = ltrPt(o); for (let i = 0; i < 5; i++) aTone(X, t + i * 0.028, { f: (2300 + (i % 3) * 430) * p, d: 0.05, peak: 0.1 * g, a: 0.0008, type: 'triangle' }, X.sfx); ltrWind(X, t, 0.6 * g, 420 * p, 900 * p, 0.24); },
  // a chama
  ltrFlameUp(X, t, g, o) { const p = ltrPt(o); ltrWind(X, t, 1.6 * g, 240 * p, 1200 * p, 0.42); for (let i = 0; i < 5; i++) aNoise(X, t + 0.05 + i * 0.045, 0.012, { type: 'highpass', f: 3200 * p, a: 0.0006, peak: (0.2 - i * 0.03) * g, d: 0.01 }, X.sfx); ltrBar(X, t + 0.1, 0.5 * g, 587 * p, 0.3); },
  ltrSnuff(X, t, g, o) { const p = ltrPt(o); aNoise(X, t, 0.3, { type: 'bandpass', f: 3400 * p, f1: 500 * p, ft: 0.22, q: 0.8, a: 0.003, peak: 0.34 * g, d: 0.27 }, X.sfx); aTone(X, t, { f: 210 * p, f1: 80 * p, ft: 0.16, d: 0.2, peak: 0.24 * g, a: 0.003, type: 'sine' }, X.sfx); },
  ltrBreath(X, t, g) { aNoise(X, t, 0.7, { type: 'bandpass', f: 900, f1: 2100, ft: 0.3, q: 0.7, a: 0.09, peak: 0.42 * g, d: 0.55 }, X.sfx); },
  ltrMute(X, t, g, o) { const p = ltrPt(o); ltrBar(X, t, 0.7 * g, 196 * p, 0.09); ltrLeather(X, t, 0.6 * g, 420 * p); },
  // o motivo dele: cinco lâminas numa escala de cinco notas desiguais, a última mais grave
  ltrMotif(X, t, g, o) { const p = ltrPt(o); [294, 330, 415, 440, 294, 147].forEach((f, i) => ltrBar(X, t + i * 0.13 + (i === 5 ? 0.05 : 0), (0.7 + (i === 5 ? 0.5 : 0)) * g, f * p, i === 5 ? 1.1 : 0.26)); },
  // o golpe final: a lâmina grave, o couro inteiro e a chama que explode
  ltrFinal(X, t, g) {
    ltrBar(X, t, 1.5 * g, 110, 1.6); ltrBar(X, t, g, 165, 1.1);
    aTone(X, t, { f: 120, f1: 32, ft: 0.3, d: 0.6, peak: 0.95 * g, a: 0.001, type: 'sine' }, X.sfx);
    ltrLeather(X, t, 1.2 * g, 520); ltrWind(X, t, 2 * g, 300, 1800, 0.6);
  },
});
