// Sons da Iara das Marés: tapa molhado, chute na água, pingo, gole, jato, estalo do chicote, respingos pequenos e grandes, a onda
// que corre, o gêiser, a tromba, a Ressaca que escoa, bolhas, a parede d'água. No supremo: o canto dela (a Iara canta, e é o canto
// que atrai), o grave do rio, a água fechando em cima, o abafado de estar embaixo dela, a esfera rangendo e o tsunami.
'use strict';

// uma gota: seno que sobe depressa, como a boca da água fechando
function tdeBloop(X, t, g, f = 520, up = 2, d = 0.07, pan = 0) {
  aTone(X, t, { f, f1: f * up, ft: d * 0.7, d: d + 0.02, peak: 0.26 * g, a: 0.002, pan }, X.sfx);
}
// ruído de água corrente: dois filtros que escorregam
function tdeRush(X, t, g, dur, f0, f1, q = 0.9, a = 0.04) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur, q, a, peak: 0.34 * g, d: dur * 0.85 }, X.sfx);
}
// uma nota cantada: seno com vibrato, soprado por um ruído fino
function tdeVoice(X, t, g, f, dur) {
  const v = 1 + 0.012;
  aTone(X, t, { f: f * 0.99, f1: f * v, ft: dur * 0.5, d: dur, peak: 0.1 * g, a: dur * 0.3 }, X.sfx);
  aTone(X, t, { f: f * 2, f1: f * 2.02, ft: dur, d: dur * 0.8, peak: 0.03 * g, a: dur * 0.34 }, X.sfx);
  aNoise(X, t, dur, { type: 'bandpass', f: f * 3, q: 8, a: dur * 0.3, peak: 0.03 * g, d: dur * 0.7 }, X.sfx);
}

Object.assign(SFX, {
  // tapa molhado: curto, com a água espalhando
  tdeSlap(X, t, g) {
    aTone(X, t, { f: 210, f1: 90, ft: 0.05, d: 0.08, peak: 0.45 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'highpass', f: 1400, q: 0.7, a: 0.001, peak: 0.42 * g, d: 0.11 }, X.sfx);
    tdeBloop(X, t + 0.03, 0.6 * g, 700);
  },
  tdeKick(X, t, g) {
    aTone(X, t, { f: 150, f1: 62, ft: 0.08, d: 0.13, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1600, f1: 700, ft: 0.08, q: 1, a: 0.001, peak: 0.34 * g, d: 0.09 }, X.sfx);
    tdeBloop(X, t + 0.04, 0.5 * g, 420);
  },
  tdeDrip(X, t, g) { tdeBloop(X, t, g, 780 + X.R() * 500, 2.2, 0.05); },
  // gole: água sendo puxada para dentro
  tdeSip(X, t, g) {
    tdeBloop(X, t, 0.7 * g, 300, 3, 0.1);
    tdeBloop(X, t + 0.08, 0.6 * g, 380, 2.4, 0.08);
    tdeRush(X, t, 0.4 * g, 0.24, 700, 1500);
  },
  tdeGather(X, t, g) {
    tdeRush(X, t, 0.7 * g, 0.34, 500, 1700, 1.1);
    [0.04, 0.12, 0.2].forEach((d, i) => tdeBloop(X, t + d, 0.5 * g, 500 + i * 130));
  },
  tdeJet(X, t, g) {
    aNoise(X, t, 0.28, { type: 'bandpass', f: 2600, f1: 1200, ft: 0.26, q: 1.2, a: 0.004, peak: 0.5 * g, d: 0.26 }, X.sfx);
    aTone(X, t, { f: 300, f1: 120, ft: 0.12, d: 0.16, peak: 0.26 * g, a: 0.002 }, X.sfx);
  },
  tdeJetHit(X, t, g) {
    SFX.tdeSlap(X, t, g);
    aNoise(X, t + 0.01, 0.22, { type: 'highpass', f: 2400, q: 0.8, a: 0.002, peak: 0.3 * g, d: 0.2 }, X.sfx);
  },
  // estalo do chicote d'água: agudo seco, depois a água caindo
  tdeCrack(X, t, g) {
    aNoise(X, t, 0.03, { type: 'highpass', f: 3800, q: 1, a: 0.0004, peak: 0.7 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 2400, f1: 500, ft: 0.03, d: 0.04, peak: 0.22 * g, a: 0.0004 }, X.sfx);
    tdeRush(X, t + 0.02, 0.5 * g, 0.2, 2600, 900);
  },
  tdeWhip(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 700, f1: 2800, ft: 0.16, q: 1.6, a: 0.01, peak: 0.4 * g, d: 0.18 }, X.sfx);
    tdeBloop(X, t + 0.14, 0.6 * g, 620);
  },
  tdeSplash(X, t, g) {
    aNoise(X, t, 0.3, { type: 'highpass', f: 900, q: 0.6, a: 0.002, peak: 0.42 * g, d: 0.28 }, X.sfx);
    aTone(X, t, { f: 170, f1: 70, ft: 0.1, d: 0.16, peak: 0.36 * g, a: 0.002 }, X.sfx);
    for (let i = 0; i < 4; i++) tdeBloop(X, t + 0.04 + i * 0.05, 0.45 * g, 500 + X.R() * 700, 1.8, 0.05);
  },
  tdeSplashBig(X, t, g) {
    SFX.tdeSplash(X, t, g);
    aTone(X, t, { f: 110, f1: 38, ft: 0.22, d: 0.34, peak: 0.62 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.55, { type: 'lowpass', f: 2200, f1: 500, ft: 0.5, q: 0.8, a: 0.004, peak: 0.42 * g, d: 0.5 }, X.sfx);
    for (let i = 0; i < 6; i++) tdeBloop(X, t + 0.14 + i * 0.07, 0.4 * g, 300 + X.R() * 500, 1.6, 0.07);
  },
  // a crista correndo
  tdeWave(X, t, g) {
    tdeRush(X, t, 0.9 * g, 0.9, 500, 1400, 0.7, 0.14);
    aNoise(X, t + 0.3, 0.7, { type: 'highpass', f: 2400, q: 0.7, a: 0.1, peak: 0.16 * g, d: 0.6 }, X.sfx);
  },
  tdeWaveBig(X, t, g) {
    SFX.tdeWave(X, t, g);
    aTone(X, t, { f: 62, f1: 38, ft: 1, d: 1.3, peak: 0.42 * g, a: 0.2 }, X.sfx);
    tdeRush(X, t + 0.1, 0.9 * g, 1.2, 240, 900, 0.5, 0.3);
  },
  tdeGeyser(X, t, g) {
    aTone(X, t, { f: 90, f1: 300, ft: 0.2, d: 0.3, peak: 0.44 * g, a: 0.01 }, X.sfx);
    tdeRush(X, t, g, 0.55, 500, 2800, 0.7, 0.03);
    for (let i = 0; i < 5; i++) tdeBloop(X, t + 0.28 + i * 0.05, 0.4 * g, 500 + X.R() * 600, 1.8, 0.05);
  },
  tdeSpout(X, t, g) {
    tdeRush(X, t, 0.8 * g, 0.34, 700, 2600, 1, 0.01);
    aTone(X, t, { f: 180, f1: 420, ft: 0.18, d: 0.22, peak: 0.26 * g, a: 0.006 }, X.sfx);
  },
  // a Ressaca: ralo enorme
  tdeDrain(X, t, g) {
    tdeRush(X, t, g, 1.7, 1800, 240, 1.2, 0.1);
    aTone(X, t, { f: 240, f1: 62, ft: 1.5, d: 1.7, peak: 0.28 * g, a: 0.14 }, X.sfx);
    for (let i = 0; i < 9; i++) tdeBloop(X, t + 0.2 + i * 0.16, 0.34 * g, 240 + X.R() * 300, 2.4, 0.09);
  },
  tdeStream(X, t, g) { tdeRush(X, t, 0.7 * g, 0.45, 900, 1500, 0.8, 0.05); },
  tdeWall(X, t, g) {
    tdeRush(X, t, 0.9 * g, 0.5, 300, 1600, 0.7, 0.03);
    aTone(X, t, { f: 72, f1: 130, ft: 0.28, d: 0.36, peak: 0.42 * g, a: 0.02 }, X.sfx);
  },
  tdeWhirl(X, t, g) {
    aNoise(X, t, 0.8, { type: 'bandpass', f: 600, f1: 1800, ft: 0.7, q: 3, a: 0.12, peak: 0.4 * g, d: 0.66 }, X.sfx);
    aTone(X, t, { f: 120, f1: 240, ft: 0.7, d: 0.8, peak: 0.16 * g, a: 0.1 }, X.sfx);
  },
  tdeSurf(X, t, g) { tdeRush(X, t, 0.7 * g, 0.7, 1200, 800, 0.6, 0.08); },
  tdeBubble(X, t, g) {
    for (let i = 0; i < 8; i++) tdeBloop(X, t + i * 0.035, 0.5 * g, 260 + X.R() * 500 + i * 30, 2, 0.05);
  },
  tdeBubblePop(X, t, g) {
    aTone(X, t, { f: 1500, f1: 300, ft: 0.03, d: 0.05, peak: 0.5 * g, a: 0.0006 }, X.sfx);
    SFX.tdeSplashBig(X, t + 0.01, 0.8 * g);
  },
  tdeDive(X, t, g) {
    aTone(X, t, { f: 140, f1: 50, ft: 0.16, d: 0.22, peak: 0.5 * g, a: 0.002 }, X.sfx);
    tdeRush(X, t, 0.8 * g, 0.28, 2400, 400, 0.7, 0.004);
    for (let i = 0; i < 6; i++) tdeBloop(X, t + 0.1 + i * 0.05, 0.4 * g, 240 + X.R() * 400, 2.2, 0.07);
  },
  // especial sem água: um estalo de boca seca
  tdeDry(X, t, g) {
    aTone(X, t, { f: 420, f1: 170, ft: 0.08, d: 0.1, peak: 0.26 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.02, 0.08, { type: 'bandpass', f: 1300, q: 3, a: 0.002, peak: 0.16 * g, d: 0.07 }, X.sfx);
    tdeBloop(X, t + 0.14, 0.3 * g, 520);
  },
  // o canto da Iara: quatro notas descendo em modo menor, longas, sem acompanhamento
  tdeSing(X, t, g) {
    const notes = [[659, 0.58], [587, 0.42], [523, 0.5], [440, 1.0]];
    let at = t;
    for (const [f, d] of notes) { tdeVoice(X, at, g, f, d * 1.25); at += d; }
  },
  // o rio inteiro respirando
  tdeRumble(X, t, g) {
    aTone(X, t, { f: 46, f1: 36, ft: 2, d: 2.2, peak: 0.6 * g, a: 0.4 }, X.sfx);
    aTone(X, t, { f: 69, f1: 58, ft: 2, d: 2, peak: 0.3 * g, a: 0.5 }, X.sfx);
    aNoise(X, t, 2.2, { type: 'lowpass', f: 300, f1: 700, ft: 2, q: 0.6, a: 0.6, peak: 0.34 * g, d: 1.5 }, X.sfx);
  },
  // debaixo d'água: tudo abafado, um zumbido e bolhas longe
  tdeUnder(X, t, g) {
    aNoise(X, t, 2.6, { type: 'lowpass', f: 240, q: 1.8, a: 0.1, peak: 0.34 * g, d: 2.3 }, X.sfx);
    aTone(X, t, { f: 80, f1: 74, ft: 2.6, d: 2.6, peak: 0.2 * g, a: 0.3 }, X.sfx);
    for (let i = 0; i < 12; i++) tdeBloop(X, t + 0.2 + i * 0.2, 0.2 * g, 180 + X.R() * 260, 1.7, 0.1);
  },
  // os olhos da mãe abrem: um canto só, enorme, no grave
  tdeEyes(X, t, g) {
    tdeVoice(X, t, 2.2 * g, 110, 1.3);
    tdeVoice(X, t, 1.6 * g, 165, 1.3);
    aTone(X, t, { f: 58, d: 1.2, peak: 0.42 * g, a: 0.03 }, X.sfx);
  },
  // a esfera range: casco de navio no fundo
  tdeCreak(X, t, g) {
    aTone(X, t, { f: 90, f1: 170, ft: 0.22, d: 0.28, peak: 0.36 * g, a: 0.01 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 420, f1: 760, ft: 0.26, q: 6, a: 0.02, peak: 0.42 * g, d: 0.26 }, X.sfx);
    aTone(X, t, { f: 58, f1: 42, ft: 0.2, d: 0.3, peak: 0.5 * g, a: 0.004 }, X.sfx);
  },
  // implosão: um baque por dentro, depois o estouro
  tdeCrush(X, t, g) {
    aTone(X, t, { f: 180, f1: 26, ft: 0.34, d: 0.5, peak: 0.9 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.8, { type: 'lowpass', f: 3800, f1: 300, ft: 0.7, q: 0.7, a: 0.003, peak: 0.6 * g, d: 0.74 }, X.sfx);
    SFX.tdeSplashBig(X, t + 0.04, g);
  },
  tdeTsunami(X, t, g) {
    tdeRush(X, t, g, 2.4, 240, 1300, 0.45, 0.2);
    aNoise(X, t + 0.3, 2.2, { type: 'highpass', f: 1700, q: 0.6, a: 0.4, peak: 0.26 * g, d: 1.7 }, X.sfx);
    aTone(X, t, { f: 44, f1: 32, ft: 2, d: 2.4, peak: 0.62 * g, a: 0.15 }, X.sfx);
  },
});
