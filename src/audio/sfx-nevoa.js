// Monge da Névoa — sons. Gota em papel oleado (o pingo seco e agudo, com o "tum" do papel esticado), chiado de vapor
// (ruído agudo que abre), a chaleira de ferro (o assobio que sobe), chuva fina (ruído chiado em grãos), as contas da
// mala (cliques de madeira) e o gongo do templo no supremo. Nada de trovão: a tempestade é da Lança.
'use strict';

const nvoP = o => (o && o.pitch ? o.pitch : 1);
// gota em papel oleado: o estalo agudo e o "tum" curto do papel
function nvoPaperDrop(X, t, g, f0 = 1900) {
  aTone(X, t, { f: f0, f1: f0 * 0.5, ft: 0.035, d: 0.05, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t + 0.004, { f: 310, f1: 180, ft: 0.04, d: 0.07, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
// chiado de vapor: ruído passa-alto que abre e fecha
function nvoSteamNoise(X, t, g, dur = 0.4, f0 = 2600, f1 = 6200) {
  aNoise(X, t, dur, { type: 'highpass', f: f0, f1, ft: dur * 0.5, q: 0.7, a: 0.02, peak: 0.22 * g, d: dur * 0.8 }, X.sfx);
  aNoise(X, t, dur * 0.8, { type: 'bandpass', f: 4200, q: 3, a: 0.03, peak: 0.08 * g, d: dur * 0.6 }, X.sfx);
}
// chuva fina: grãos de ruído
function nvoRainGrain(X, t, g, dur = 0.6, n = 9) {
  for (let i = 0; i < n; i++) {
    const dt = (i / n) * dur + (i % 3) * 0.011;
    aNoise(X, t + dt, 0.03, { type: 'bandpass', f: 2800 + (i % 4) * 600, q: 2.5, a: 0.001, peak: 0.07 * g, d: 0.025 }, X.sfx);
  }
}
// gongo do templo: o grave longo com o batimento
function nvoGong(X, t, g, f = 96, dur = 2.2) {
  aTone(X, t, { f, d: dur, peak: 0.5 * g, a: 0.004, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: dur * 0.6, peak: 0.12 * g, a: 0.004, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.003, d: dur, peak: 0.3 * g, a: 0.004, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.06, { type: 'bandpass', f: 1400, q: 1.2, a: 0.001, peak: 0.12 * g, d: 0.05 }, X.sfx);
}

Object.assign(SFX, {
  // o pingo: a ponta da sombrinha como gota que bate
  nvoTap(X, t, g, o) { const p = nvoP(o); nvoPaperDrop(X, t, g, 2100 * p); aNoise(X, t, 0.04, { type: 'highpass', f: 3000, q: 0.8, a: 0.0006, peak: 0.25 * g, d: 0.035 }, X.sfx); },
  nvoDrip(X, t, g, o) { nvoPaperDrop(X, t, 0.8 * g, 1700 * nvoP(o)); },
  // a haste de laca: estalo seco de madeira e o corpo
  nvoStaff(X, t, g) {
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1300, q: 2, a: 0.0006, peak: 0.45 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 180, f1: 90, ft: 0.06, d: 0.12, peak: 0.55 * g, a: 0.001 }, X.sfx);
    nvoPaperDrop(X, t + 0.04, 0.6 * g, 1500);
  },
  nvoKickHit(X, t, g) {
    aTone(X, t, { f: 150, f1: 70, ft: 0.07, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'bandpass', f: 900, f1: 2200, ft: 0.06, q: 1, a: 0.002, peak: 0.24 * g, d: 0.1 }, X.sfx);
  },
  nvoSweep(X, t, g) { aNoise(X, t, 0.22, { type: 'bandpass', f: 500, f1: 1800, ft: 0.14, q: 0.9, a: 0.02, peak: 0.3 * g, d: 0.18 }, X.sfx); nvoPaperDrop(X, t + 0.1, 0.5 * g, 1300); },
  // o leque de gotas da borda
  nvoSpray(X, t, g) { for (let i = 0; i < 4; i++) nvoPaperDrop(X, t + i * 0.025, 0.55 * g, 1500 + i * 260); aNoise(X, t, 0.2, { type: 'highpass', f: 2600, q: 0.6, a: 0.005, peak: 0.12 * g, d: 0.16 }, X.sfx); },
  nvoMist(X, t, g, o) { aNoise(X, t, 0.35, { type: 'bandpass', f: 900 * nvoP(o), f1: 2200 * nvoP(o), ft: 0.2, q: 0.6, a: 0.06, peak: 0.16 * g, d: 0.28 }, X.sfx); },
  nvoHiss(X, t, g) { nvoSteamNoise(X, t, g, 0.32); },
  nvoGeyser(X, t, g) { nvoSteamNoise(X, t, g, 0.5, 1800, 5200); aTone(X, t, { f: 120, f1: 60, ft: 0.1, d: 0.16, peak: 0.45 * g, a: 0.002 }, X.sfx); },
  // ferver: o borbulhar grave e o chiado
  nvoBoil(X, t, g) {
    for (let i = 0; i < 7; i++) aTone(X, t + i * 0.045, { f: 180 + (i * 53) % 140, f1: 320 + (i * 37) % 180, ft: 0.03, d: 0.04, peak: 0.14 * g, a: 0.002, type: 'sine' }, X.sfx);
    nvoSteamNoise(X, t + 0.08, 0.8 * g, 0.5);
  },
  // o vapor: sopro longo que sobe
  nvoVapor(X, t, g) { aNoise(X, t, 0.7, { type: 'bandpass', f: 600, f1: 3400, ft: 0.5, q: 0.8, a: 0.1, peak: 0.24 * g, d: 0.6 }, X.sfx); },
  // condensar: o vapor se fecha numa gota (o sopro desce e o pingo grosso)
  nvoCondense(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 3200, f1: 700, ft: 0.25, q: 0.9, a: 0.02, peak: 0.22 * g, d: 0.26 }, X.sfx);
    nvoPaperDrop(X, t + 0.24, g, 1200);
  },
  // a gota grossa no chão
  nvoDrop(X, t, g) {
    aTone(X, t, { f: 900, f1: 260, ft: 0.05, d: 0.08, peak: 0.24 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t + 0.01, 0.18, { type: 'bandpass', f: 1200, f1: 3000, ft: 0.08, q: 1, a: 0.002, peak: 0.24 * g, d: 0.14 }, X.sfx);
    aTone(X, t, { f: 110, f1: 60, ft: 0.08, d: 0.14, peak: 0.4 * g, a: 0.001 }, X.sfx);
  },
  // a calha: a água que desce grossa
  nvoGutter(X, t, g) {
    aNoise(X, t, 0.45, { type: 'bandpass', f: 1400, f1: 500, ft: 0.35, q: 0.7, a: 0.01, peak: 0.34 * g, d: 0.4 }, X.sfx);
    aTone(X, t + 0.05, { f: 140, f1: 70, ft: 0.1, d: 0.2, peak: 0.5 * g, a: 0.002 }, X.sfx);
  },
  // abrir a copa: o papel estica num estalo e as varetas batem
  nvoOpen(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 700, f1: 2400, ft: 0.08, q: 1.2, a: 0.004, peak: 0.34 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.07, { f: 240, f1: 170, ft: 0.05, d: 0.12, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx);
    for (let i = 0; i < 3; i++) aNoise(X, t + 0.02 + i * 0.012, 0.02, { type: 'bandpass', f: 3600, q: 3, a: 0.0005, peak: 0.1 * g, d: 0.015 }, X.sfx);
  },
  nvoShut(X, t, g) {
    aNoise(X, t, 0.08, { type: 'bandpass', f: 2400, f1: 800, ft: 0.06, q: 1.2, a: 0.002, peak: 0.28 * g, d: 0.07 }, X.sfx);
    aTone(X, t + 0.05, { f: 420, f1: 300, ft: 0.03, d: 0.05, peak: 0.18 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // as contas: cliques de madeira
  nvoBeads(X, t, g) {
    for (let i = 0; i < 3; i++) aTone(X, t + i * 0.035, { f: 1400 + i * 120, f1: 1100, ft: 0.01, d: 0.025, peak: 0.12 * g, a: 0.0005, type: 'square' }, X.sfx);
  },
  // fogo interior: a respiração longa e o calor que volta (um zumbido quente que sobe)
  nvoTummo(X, t, g) {
    aNoise(X, t, 0.9, { type: 'bandpass', f: 400, f1: 900, ft: 0.8, q: 0.8, a: 0.3, peak: 0.16 * g, d: 0.5 }, X.sfx);
    aTone(X, t + 0.3, { f: 110, f1: 165, ft: 0.6, d: 0.8, peak: 0.22 * g, a: 0.2, type: 'triangle' }, X.sfx);
  },
  // a chaleira: o assobio que sobe
  nvoKettle(X, t, g) {
    aTone(X, t, { f: 1500, f1: 2600, ft: 0.4, d: 0.6, peak: 0.12 * g, a: 0.05, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 1510, f1: 2615, ft: 0.4, d: 0.6, peak: 0.08 * g, a: 0.05, type: 'sine' }, X.sfx);
    nvoSteamNoise(X, t, 0.6 * g, 0.6);
  },
  nvoCold(X, t, g) {
    aNoise(X, t, 0.3, { type: 'lowpass', f: 900, f1: 400, ft: 0.2, q: 0.6, a: 0.02, peak: 0.24 * g, d: 0.26 }, X.sfx);
    aTone(X, t, { f: 300, f1: 200, ft: 0.2, d: 0.25, peak: 0.1 * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // a nuvem engole o golpe: um sopro abafado
  nvoAbsorb(X, t, g) {
    aNoise(X, t, 0.25, { type: 'lowpass', f: 1600, f1: 500, ft: 0.18, q: 0.7, a: 0.004, peak: 0.3 * g, d: 0.2 }, X.sfx);
    nvoPaperDrop(X, t + 0.06, 0.4 * g, 900);
  },
  // anel d'água: o "plop" e a onda
  nvoRipple(X, t, g) {
    aTone(X, t, { f: 520, f1: 180, ft: 0.08, d: 0.1, peak: 0.26 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t + 0.03, 0.3, { type: 'bandpass', f: 800, f1: 1800, ft: 0.2, q: 0.8, a: 0.01, peak: 0.2 * g, d: 0.25 }, X.sfx);
  },
  // supremo: o corpo ferve; as nuvens; as cortinas; a coluna; a palma (o gongo do templo)
  nvoXBoil(X, t, g) { SFX.nvoBoil(X, t, g); nvoSteamNoise(X, t + 0.2, g, 0.9, 1800, 7000); },
  nvoXCloud(X, t, g) { aNoise(X, t, 1.6, { brown: true, type: 'lowpass', f: 300, f1: 700, ft: 1.2, q: 0.6, a: 0.6, peak: 0.4 * g, d: 0.9 }, X.sfx); nvoGong(X, t + 0.2, 0.6 * g, 82, 2.6); },
  nvoXRain(X, t, g) { nvoRainGrain(X, t, g, 0.5, 12); aNoise(X, t, 0.5, { type: 'bandpass', f: 2200, q: 0.6, a: 0.05, peak: 0.18 * g, d: 0.4 }, X.sfx); },
  nvoXFall(X, t, g) {
    aNoise(X, t, 0.9, { type: 'lowpass', f: 2200, f1: 400, ft: 0.6, q: 0.6, a: 0.02, peak: 0.6 * g, d: 0.8 }, X.sfx);
    aTone(X, t, { f: 90, f1: 40, ft: 0.4, d: 0.6, peak: 0.7 * g, a: 0.004 }, X.sfx);
  },
  nvoXPalm(X, t, g) { nvoGong(X, t, g, 98, 2.4); nvoSteamNoise(X, t, g, 1.1, 1500, 7400); aTone(X, t, { f: 70, f1: 34, ft: 0.4, d: 0.6, peak: 0.8 * g, a: 0.002 }, X.sfx); },
});
