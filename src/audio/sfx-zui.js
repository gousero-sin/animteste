// Sons do Velho do Jarro: a cabaça oca (toc de madeira seca com o líquido balançando dentro), o cordão zunindo, o gole (glug glug),
// a rolha, o arroto, o soluço (uma vogal curta que sobe), a risada de velho, o cuspe de aguardente (sopro e chiado), a ponta que
// acende, a taça (tilintar de porcelana), a sandália de palha, a queda de corpo mole, as castanholas de jade de Cao Guojiu e o ronco.
// No supremo: o banquete — cítara dedilhada na escala pentatônica, a flauta de Han Xiangzi, o gongo e o brinde "gān bēi".
'use strict';

// vogal curta: dois formantes num pulso de dente-de-serra filtrado (o "hic", o "ha")
function jarVowel(X, t, g, f0, f1, d, F1 = 700, F2 = 1200, pan = 0) {
  aTone(X, t, { type: 'sawtooth', f: f0, f1, ft: d, d, peak: 0.12 * g, a: 0.006, lp: F2, pan }, X.sfx);
  aNoise(X, t, d, { type: 'bandpass', f: F1, q: 6, a: 0.004, peak: 0.12 * g, d: d * 0.9, pan }, X.sfx);
  aNoise(X, t, d, { type: 'bandpass', f: F2, q: 8, a: 0.004, peak: 0.07 * g, d: d * 0.8, pan }, X.sfx);
}
// madeira oca: um corpo grave curto e o líquido que bate dentro
function jarHollow(X, t, g, f = 240) {
  aTone(X, t, { f, f1: f * 0.82, ft: 0.08, d: 0.16, peak: 0.5 * g, a: 0.001 }, X.sfx);
  aTone(X, t, { f: f * 2.7, f1: f * 2.4, ft: 0.06, d: 0.07, peak: 0.18 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.05, { type: 'bandpass', f: 1800, q: 2, a: 0.0006, peak: 0.3 * g, d: 0.045 }, X.sfx);
  aNoise(X, t + 0.05, 0.18, { type: 'bandpass', f: 600, f1: 900, ft: 0.16, q: 3, a: 0.02, peak: 0.12 * g, d: 0.14 }, X.sfx);
}
// um gole: o ar entra na cabaça, bolha grave
function jarGlugOne(X, t, g, f = 180) {
  aTone(X, t, { f, f1: f * 1.9, ft: 0.07, d: 0.1, peak: 0.36 * g, a: 0.004 }, X.sfx);
  aNoise(X, t, 0.08, { type: 'lowpass', f: 500, q: 1.2, a: 0.004, peak: 0.16 * g, d: 0.07 }, X.sfx);
}

Object.assign(SFX, {
  // a taça (o punho do bêbado): tapa seco com um tilintar fino
  jarSlap(X, t, g) {
    aTone(X, t, { f: 220, f1: 96, ft: 0.05, d: 0.08, peak: 0.45 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.09, { type: 'highpass', f: 1600, q: 0.7, a: 0.001, peak: 0.4 * g, d: 0.08 }, X.sfx);
  },
  jarClink(X, t, g) {
    SFX.jarSlap(X, t, 0.8 * g);
    aTone(X, t + 0.005, { f: 2630, d: 0.22, peak: 0.08 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.005, { f: 3950, d: 0.16, peak: 0.05 * g, a: 0.001 }, X.sfx);
  },
  jarThud(X, t, g) {
    aTone(X, t, { f: 130, f1: 52, ft: 0.1, d: 0.16, peak: 0.66 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.14, { type: 'lowpass', f: 1100, f1: 300, ft: 0.12, q: 0.8, a: 0.001, peak: 0.42 * g, d: 0.12 }, X.sfx);
  },
  jarHeadbutt(X, t, g) {
    SFX.jarThud(X, t, g);
    jarHollow(X, t + 0.01, 0.8 * g, 200);
    aTone(X, t + 0.12, { f: 1400, f1: 1900, ft: 0.4, d: 0.5, peak: 0.05 * g, a: 0.02 }, X.sfx);   // o zumbido de quem levou a cabeçada
  },
  jarSandal(X, t, g) {
    aTone(X, t, { f: 170, f1: 70, ft: 0.07, d: 0.12, peak: 0.55 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 2600, q: 1.2, a: 0.0006, peak: 0.4 * g, d: 0.05 }, X.sfx);   // a palha estala
    aNoise(X, t + 0.01, 0.12, { type: 'highpass', f: 3400, q: 0.6, a: 0.002, peak: 0.12 * g, d: 0.1 }, X.sfx);
  },
  jarSandalBonk(X, t, g) { SFX.jarSandal(X, t, g); jarHollow(X, t + 0.03, 0.4 * g, 420); },
  // a cabaça bate: madeira oca e o resto de aguardente chacoalhando dentro
  jarGourdBonk(X, t, g) {
    jarHollow(X, t, g, 230);
    aTone(X, t, { f: 110, f1: 60, ft: 0.1, d: 0.14, peak: 0.42 * g, a: 0.001 }, X.sfx);
  },
  jarGourdHuge(X, t, g) {
    jarHollow(X, t, 1.2 * g, 160);
    aTone(X, t, { f: 90, f1: 34, ft: 0.3, d: 0.5, peak: 0.8 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.6, { type: 'lowpass', f: 2400, f1: 300, ft: 0.5, q: 0.8, a: 0.003, peak: 0.42 * g, d: 0.5 }, X.sfx);
    for (let i = 0; i < 3; i++) jarHollow(X, t + 0.18 + i * 0.09, 0.25 * g / (i + 1), 300 + i * 60);   // quicando
  },
  // o cordão zunindo em volta
  jarWhirl(X, t, g) {
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.09, 0.1, { type: 'bandpass', f: 500 + i * 140, f1: 1500 + i * 200, ft: 0.08, q: 2.2, a: 0.02, peak: 0.28 * g, d: 0.08 }, X.sfx);
  },
  jarCord(X, t, g) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 900, f1: 2600, ft: 0.12, q: 2, a: 0.006, peak: 0.36 * g, d: 0.14 }, X.sfx);
    aTone(X, t + 0.1, { f: 520, f1: 260, ft: 0.06, d: 0.08, peak: 0.12 * g, a: 0.002 }, X.sfx);   // o cordão estica
  },
  // a queda: corpo mole no chão
  jarFlop(X, t, g) {
    aTone(X, t, { f: 96, f1: 40, ft: 0.16, d: 0.24, peak: 0.7 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'lowpass', f: 900, f1: 200, ft: 0.25, q: 0.7, a: 0.003, peak: 0.4 * g, d: 0.26 }, X.sfx);
    jarVowel(X, t + 0.05, 0.6 * g, 150, 110, 0.18, 600, 1000);   // "uff"
  },
  jarTrip(X, t, g) {
    jarVowel(X, t, 0.8 * g, 260, 420, 0.16, 800, 1400);          // "opa"
    aNoise(X, t + 0.02, 0.14, { type: 'bandpass', f: 1200, q: 1.4, a: 0.004, peak: 0.24 * g, d: 0.12 }, X.sfx);
  },
  // o gole: glug glug glug
  jarGlug(X, t, g) { for (let i = 0; i < 4; i++) jarGlugOne(X, t + i * 0.13, g * (1 - i * 0.12), 170 + (i % 2) * 40); },
  jarUncork(X, t, g) {
    aTone(X, t, { f: 600, f1: 1400, ft: 0.03, d: 0.05, peak: 0.42 * g, a: 0.0005 }, X.sfx);
    aNoise(X, t, 0.04, { type: 'bandpass', f: 1800, q: 2, a: 0.0005, peak: 0.3 * g, d: 0.03 }, X.sfx);
  },
  jarBurp(X, t, g) {
    aTone(X, t, { type: 'sawtooth', f: 92, f1: 70, ft: 0.4, d: 0.42, peak: 0.16 * g, a: 0.02, lp: 520 }, X.sfx);
    aNoise(X, t, 0.4, { type: 'bandpass', f: 280, q: 2.4, a: 0.02, peak: 0.24 * g, d: 0.36 }, X.sfx);
  },
  jarHic(X, t, g) { jarVowel(X, t, g, 330, 560, 0.09, 900, 2100); },
  jarLaugh(X, t, g) { for (let i = 0; i < 4; i++) jarVowel(X, t + i * 0.13, g * (1 - i * 0.15), 210 - i * 10, 180 - i * 10, 0.1, 750, 1150); },
  // cuspe de aguardente: o sopro, o chiado da névoa
  jarSpit(X, t, g) {
    aNoise(X, t, 0.06, { type: 'bandpass', f: 900, q: 1.5, a: 0.001, peak: 0.4 * g, d: 0.05 }, X.sfx);   // "pff"
    aNoise(X, t + 0.03, 0.5, { type: 'highpass', f: 2400, f1: 5200, ft: 0.4, q: 0.6, a: 0.01, peak: 0.34 * g, d: 0.45 }, X.sfx);
  },
  jarHiss(X, t, g) { aNoise(X, t, 0.3, { type: 'highpass', f: 3000, q: 0.6, a: 0.004, peak: 0.3 * g, d: 0.28 }, X.sfx); SFX.jarSlap(X, t, 0.5 * g); },
  jarFlare(X, t, g) {
    aNoise(X, t, 0.4, { type: 'lowpass', f: 900, f1: 2600, ft: 0.08, q: 0.8, a: 0.004, peak: 0.5 * g, d: 0.36 }, X.sfx);   // "fuum"
    aTone(X, t, { f: 70, f1: 110, ft: 0.2, d: 0.3, peak: 0.36 * g, a: 0.006 }, X.sfx);
  },
  // o cambaleio: o golpe passa por cima com um assobio, e ele ri baixinho
  jarSwayDodge(X, t, g) {
    aNoise(X, t, 0.18, { type: 'bandpass', f: 1800, f1: 600, ft: 0.16, q: 1.6, a: 0.004, peak: 0.3 * g, d: 0.16 }, X.sfx);
    jarVowel(X, t + 0.12, 0.5 * g, 240, 200, 0.08, 760, 1200);
  },
  jarSplash(X, t, g) {
    aNoise(X, t, 0.24, { type: 'highpass', f: 1100, q: 0.6, a: 0.002, peak: 0.38 * g, d: 0.22 }, X.sfx);
    for (let i = 0; i < 3; i++) jarGlugOne(X, t + 0.03 + i * 0.05, 0.3 * g, 520 + i * 90);
  },
  // as castanholas de jade de Cao Guojiu: duas placas batendo
  jarCastanets(X, t, g) {
    for (let i = 0; i < 3; i++) {
      aTone(X, t + i * 0.07, { f: 1850, f1: 1700, ft: 0.05, d: 0.09, peak: 0.24 * g, a: 0.0005 }, X.sfx);
      aNoise(X, t + i * 0.07, 0.03, { type: 'bandpass', f: 3600, q: 3, a: 0.0004, peak: 0.24 * g, d: 0.025 }, X.sfx);
    }
  },
  jarDonkey(X, t, g) { SFX.jarThud(X, t, g); jarVowel(X, t + 0.06, 0.5 * g, 440, 260, 0.22, 900, 1500); },   // "hi-ó" de leve
  jarSnore(X, t, g) {
    aNoise(X, t, 0.9, { type: 'bandpass', f: 180, f1: 320, ft: 0.8, q: 3, a: 0.3, peak: 0.3 * g, d: 0.5 }, X.sfx);
    aTone(X, t, { type: 'sawtooth', f: 60, f1: 74, ft: 0.8, d: 0.9, peak: 0.08 * g, a: 0.3, lp: 300 }, X.sfx);
  },
  // ---- o banquete ----
  // cítara dedilhada: arpejo pentatônico (dó ré mi sol lá)
  jarZither(X, t, g) {
    const notes = [261.63, 293.66, 329.63, 392, 440, 523.25];
    notes.forEach((f, i) => pluck(X, t + i * 0.07, f, 0.24 * g, { dest: X.sfx, bright: 0.6, pan: (i - 2.5) * 0.12 }));
  },
  // a flauta: sopro com vibrato
  jarFlute(X, t, g) {
    aTone(X, t, { f: 784, f1: 800, ft: 0.4, d: 0.7, peak: 0.1 * g, a: 0.08 }, X.sfx);
    aTone(X, t, { f: 1568, d: 0.6, peak: 0.02 * g, a: 0.1 }, X.sfx);
    aNoise(X, t, 0.7, { type: 'bandpass', f: 2400, q: 6, a: 0.08, peak: 0.04 * g, d: 0.6 }, X.sfx);
  },
  jarGong(X, t, g) { gong(X, t, 0.7 * g, X.sfx, 110); },
  // cada imortal: uma nota da cítara e o golpe
  jarImmortal(X, t, g) {
    const f = [392, 440, 523.25, 587.33, 659.26, 783.99, 880, 1046.5][Math.floor(X.R() * 8)];
    pluck(X, t, f, 0.3 * g, { dest: X.sfx, bright: 0.7 });
    SFX.jarThud(X, t, 0.8 * g);
  },
  jarCheers(X, t, g) {
    for (let i = 0; i < 8; i++) aTone(X, t + i * 0.012, { f: 2400 + i * 180, d: 0.3, peak: 0.04 * g, a: 0.001, pan: (i - 3.5) * 0.15 }, X.sfx);
    jarVowel(X, t + 0.2, 0.8 * g, 220, 200, 0.18, 700, 1100);
    jarVowel(X, t + 0.42, 0.8 * g, 260, 280, 0.24, 800, 1300);
  },
});
