// Sons da Nauta, a Astronauta à Deriva: tudo ABAFADO, como ouvido de dentro do traje (passa-baixas em quase tudo). A luva é
// um baque de borracha grossa; a bota travando é um estalo metálico seco com o zumbido do ímã; soltar as botas é o ímã
// desligando (um tom que cai) e o pino da âncora cravando. O gás dos jatos é um sopro curto e chiado; o cabo zune quando
// estica e chocalha quando recolhe. Por cima, a vida dentro do capacete: respiração, bipes de rádio, o toque do dedo no
// vidro. No supremo: a decolagem que ruge e some, o silêncio da órbita (só a respiração), o fogo da reentrada e a cratera.
'use strict';

// o filtro do traje: tudo o que entra passa por ele
function nauMuff(X, f = 1600, q = 0.7) {
  const lp = X.ac.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = f; lp.Q.value = q;
  lp.connect(X.sfx);
  return lp;
}
// sopro de gás: chiado curto, abafado
function nauHiss(X, t, g, dur = 0.18, f = 2400) {
  aNoise(X, t, dur, { type: 'bandpass', f, f1: f * 0.5, ft: dur, q: 0.9, a: 0.004, peak: 0.42 * g, d: dur }, nauMuff(X, 3200));
}
// o ímã: zumbido grave que liga (sobe) ou desliga (cai)
function nauHum(X, t, g, f0, f1, dur) {
  aTone(X, t, { type: 'sawtooth', f: f0, f1, ft: dur, d: dur, peak: 0.16 * g, a: 0.01 }, nauMuff(X, 700));
  aTone(X, t, { f: f0 * 0.5, f1: f1 * 0.5, ft: dur, d: dur, peak: 0.3 * g, a: 0.01 }, nauMuff(X, 500));
}

Object.assign(SFX, {
  // o dedo da luva batendo no vidro do capacete
  nauTap(X, t, g) {
    for (let i = 0; i < 2; i++) aNoise(X, t + i * 0.09, 0.03, { type: 'bandpass', f: 2600, q: 4, a: 0.0006, peak: 0.3 * g, d: 0.03 }, nauMuff(X, 3600, 2));
  },
  nauGlove(X, t, g) {
    aTone(X, t, { f: 190, f1: 80, ft: 0.06, d: 0.1, peak: 0.6 * g, a: 0.001 }, nauMuff(X, 900));
    aNoise(X, t, 0.08, { type: 'lowpass', f: 1200, f1: 400, ft: 0.07, q: 0.8, a: 0.001, peak: 0.34 * g, d: 0.08 }, nauMuff(X, 1400));
  },
  nauHeavy(X, t, g) {
    aTone(X, t, { f: 130, f1: 48, ft: 0.12, d: 0.2, peak: 0.75 * g, a: 0.001 }, nauMuff(X, 700));
    aNoise(X, t, 0.2, { brown: true, type: 'lowpass', f: 600, f1: 200, ft: 0.18, q: 0.8, a: 0.002, peak: 0.5 * g, d: 0.18 }, nauMuff(X, 900));
    aNoise(X, t + 0.01, 0.04, { type: 'bandpass', f: 1400, q: 2, a: 0.001, peak: 0.2 * g, d: 0.04 }, nauMuff(X, 1800));
  },
  // capacete contra cabeça: um "tonc" oco de vidro grosso
  nauHelmet(X, t, g) {
    aTone(X, t, { f: 420, f1: 300, ft: 0.12, d: 0.22, peak: 0.36 * g, a: 0.001 }, nauMuff(X, 2200));
    aTone(X, t, { f: 150, f1: 70, ft: 0.08, d: 0.12, peak: 0.6 * g, a: 0.001 }, nauMuff(X, 800));
  },
  nauBoot(X, t, g) {
    aTone(X, t, { f: 160, f1: 60, ft: 0.08, d: 0.13, peak: 0.62 * g, a: 0.001 }, nauMuff(X, 800));
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1000, f1: 500, ft: 0.06, q: 1, a: 0.001, peak: 0.3 * g, d: 0.07 }, nauMuff(X, 1600));
  },
  // a bota travando: estalo metálico seco e o zumbido do ímã que liga
  nauClunk(X, t, g) {
    aTone(X, t, { type: 'square', f: 880, f1: 520, ft: 0.03, d: 0.05, peak: 0.16 * g, a: 0.0005 }, nauMuff(X, 2400, 3));
    aTone(X, t, { f: 120, f1: 60, ft: 0.06, d: 0.1, peak: 0.6 * g, a: 0.0008 }, nauMuff(X, 700));
    nauHum(X, t + 0.02, 0.6 * g, 60, 90, 0.22);
  },
  // o ímã desliga: um tom que cai e um estalo de mola
  nauUnlock(X, t, g) {
    nauHum(X, t, g, 110, 40, 0.4);
    aNoise(X, t, 0.04, { type: 'bandpass', f: 1800, q: 3, a: 0.0006, peak: 0.24 * g, d: 0.04 }, nauMuff(X, 2600));
  },
  nauPuff(X, t, g) { nauHiss(X, t, g, 0.14, 2600); },
  nauJet(X, t, g) {
    nauHiss(X, t, 1.2 * g, 0.32, 1800);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 400, q: 0.7, a: 0.02, peak: 0.4 * g, d: 0.26 }, nauMuff(X, 600));
  },
  // o cabo zunindo no ar
  nauCable(X, t, g) {
    aTone(X, t, { type: 'triangle', f: 340, f1: 220, ft: 0.3, d: 0.32, peak: 0.22 * g, a: 0.02 }, nauMuff(X, 1400, 4));
    aNoise(X, t, 0.3, { type: 'bandpass', f: 900, f1: 1400, ft: 0.3, q: 5, a: 0.02, peak: 0.16 * g, d: 0.28 }, nauMuff(X, 1800));
  },
  // recolhendo: o carretel chocalha
  nauReel(X, t, g) {
    for (let i = 0; i < 7; i++) aNoise(X, t + i * 0.045, 0.02, { type: 'bandpass', f: 1500 + i * 60, q: 4, a: 0.0006, peak: 0.2 * g, d: 0.02 }, nauMuff(X, 2400));
    aTone(X, t, { type: 'sawtooth', f: 90, f1: 140, ft: 0.32, d: 0.34, peak: 0.12 * g, a: 0.01 }, nauMuff(X, 600));
  },
  // o cabo esticou: estalo de corda e a vibração que fica
  nauTaut(X, t, g) {
    aNoise(X, t, 0.03, { type: 'bandpass', f: 1200, q: 2, a: 0.0006, peak: 0.4 * g, d: 0.03 }, nauMuff(X, 2000));
    aTone(X, t, { type: 'triangle', f: 180, f1: 170, ft: 0.4, d: 0.42, peak: 0.26 * g, a: 0.002 }, nauMuff(X, 1200, 6));
  },
  // o pino da âncora cravando no chão
  nauAnchor(X, t, g) {
    aTone(X, t, { type: 'square', f: 640, f1: 220, ft: 0.05, d: 0.08, peak: 0.14 * g, a: 0.0006 }, nauMuff(X, 2000, 2));
    aNoise(X, t, 0.14, { brown: true, type: 'lowpass', f: 500, q: 0.8, a: 0.002, peak: 0.5 * g, d: 0.12 }, nauMuff(X, 700));
  },
  // sem combustível: o bipe duplo grave do painel
  nauDry(X, t, g) {
    for (let i = 0; i < 2; i++) aTone(X, t + i * 0.14, { type: 'square', f: 330, d: 0.09, peak: 0.12 * g, a: 0.004 }, nauMuff(X, 1600));
    nauHiss(X, t + 0.02, 0.25 * g, 0.12, 1200);
  },
  // bipe de rádio
  nauBeep(X, t, g) {
    aTone(X, t, { type: 'square', f: 1320, d: 0.05, peak: 0.08 * g, a: 0.002 }, nauMuff(X, 2600, 2));
    aTone(X, t + 0.07, { type: 'square', f: 1760, d: 0.05, peak: 0.07 * g, a: 0.002 }, nauMuff(X, 2600, 2));
  },
  // a respiração dentro do capacete: entra, segura, sai
  nauBreath(X, t, g) {
    aNoise(X, t, 0.7, { type: 'bandpass', f: 700, f1: 1100, ft: 0.6, q: 0.8, a: 0.3, peak: 0.16 * g, d: 0.4 }, nauMuff(X, 1300));
    aNoise(X, t + 0.9, 0.8, { type: 'bandpass', f: 900, f1: 500, ft: 0.7, q: 0.8, a: 0.08, peak: 0.14 * g, d: 0.7 }, nauMuff(X, 1100));
  },
  // ---- supremo ----
  nauXLaunch(X, t, g) {
    aNoise(X, t, 1.4, { brown: true, type: 'lowpass', f: 300, f1: 900, ft: 1.2, q: 0.7, a: 0.15, peak: 0.8 * g, d: 1.2 }, nauMuff(X, 1200));
    nauHiss(X, t, g, 1.1, 1400);
  },
  // a órbita: o silêncio, o rádio e um zumbido longe
  nauXOrbit(X, t, g) {
    aTone(X, t, { f: 55, f1: 52, ft: 2, d: 2.2, peak: 0.16 * g, a: 0.6 }, nauMuff(X, 300));
    SFX.nauBeep(X, t + 0.5, 0.6 * g);
  },
  nauXBurn(X, t, g) {
    aNoise(X, t, 1.6, { brown: true, type: 'lowpass', f: 500, f1: 1600, ft: 1.4, q: 0.7, a: 0.4, peak: 0.9 * g, d: 1 }, nauMuff(X, 2000));
    aNoise(X, t + 0.2, 1.2, { type: 'bandpass', f: 600, f1: 2000, ft: 1.1, q: 0.6, a: 0.3, peak: 0.3 * g, d: 0.8 }, nauMuff(X, 2400));
  },
  nauXCrater(X, t, g) {
    aTone(X, t, { f: 90, f1: 28, ft: 0.5, d: 0.8, peak: 0.9 * g, a: 0.002 }, nauMuff(X, 500));
    aNoise(X, t, 1, { brown: true, type: 'lowpass', f: 700, f1: 120, ft: 0.9, q: 0.8, a: 0.004, peak: 0.9 * g, d: 0.9 }, nauMuff(X, 900));
    aNoise(X, t + 0.05, 0.5, { type: 'bandpass', f: 1200, f1: 400, ft: 0.4, q: 1, a: 0.002, peak: 0.3 * g, d: 0.45 }, nauMuff(X, 1600));
  },
});
