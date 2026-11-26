// Sons do Smeu: papel (o farfalhar, o rasgo da lanterna, o papel-moeda que voa), moedas de papel que tilintam, sinos de vento,
// a vela que tremula, a respiração dele (inspira longa, solta o ar), o engolir e o mastigar, a lama do rio, as asas de papel, a
// madeira da ponte, da porta de correr e da ficha da casa de banhos, o vapor, e a flauta xiao (soprada, com vibrato lento) no
// supremo. Escala pentatônica menor de ré, mais grave e mais triste que a da Raposa.
'use strict';

const SMU_PENTA = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99];
// sino de vento (tubo pendurado): parciais de barra livre, longos e claros
function smuBell(X, t, g, f, d = 1.6, pan = 0) {
  aTone(X, t, { f, d, peak: 0.12 * g, a: 0.002, pan }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: d * 0.6, peak: 0.06 * g, a: 0.002, pan }, X.sfx);
  aTone(X, t, { f: f * 5.4, d: d * 0.3, peak: 0.03 * g, a: 0.001, pan }, X.sfx);
}
// papel: estalos curtos de ruído agudo, irregulares
function smuRustle(X, t, g, dur = 0.3, n = 6, f = 3400) {
  for (let i = 0; i < n; i++) {
    const at = t + X.R() * dur;
    aNoise(X, at, 0.05, { type: 'bandpass', f: f * (0.7 + X.R() * 0.7), q: 2.2, a: 0.001, peak: (0.1 + X.R() * 0.12) * g, d: 0.03 + X.R() * 0.04 }, X.sfx);
  }
}
// sopro de fumaça: ruído grave e macio que sobe ou desce
function smuAir(X, t, g, dur = 0.3, f0 = 400, f1 = 1400) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 0.9, a: dur * 0.25, peak: 0.34 * g, d: dur * 0.75, brown: true }, X.sfx);
}
// moedas de papel: tilintar seco (moedas de papel não soam como metal: um tique agudo de bambu e um brilho curto)
function smuClink(X, t, g, n = 4, spread = 0.18) {
  for (let i = 0; i < n; i++) {
    const at = t + X.R() * spread, f = 2600 + X.R() * 2200;
    aTone(X, at, { f, d: 0.07 + X.R() * 0.05, peak: 0.07 * g, a: 0.0008 }, X.sfx);
    aTone(X, at, { f: f * 1.5, d: 0.04, peak: 0.035 * g, a: 0.0006 }, X.sfx);
    aNoise(X, at, 0.02, { type: 'highpass', f: 5000, q: 0.8, a: 0.0005, peak: 0.08 * g, d: 0.02 }, X.sfx);
  }
}
// pancada surda (madeira, corpo de sombra)
function smuThud(X, t, g, f0 = 150, f1 = 50, d = 0.18) {
  aTone(X, t, { f: f0, f1, ft: d * 0.6, d, peak: 0.6 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.08, { type: 'lowpass', f: 900, f1: 300, ft: 0.06, q: 0.7, a: 0.001, peak: 0.3 * g, d: 0.07 }, X.sfx);
}
// a flauta xiao: tom senoidal com vibrato que entra devagar e o sopro por cima
function smuFlute(X, t, f, dur, g, pan = 0) {
  const ac = X.ac, o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), gg = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f * 0.985, t); o.frequency.linearRampToValueAtTime(f, t + 0.08);
  lfo.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + dur * 0.6);
  lfo.connect(lg); lg.connect(o.frequency);
  o.connect(gg); aEnv(gg, t, 0.09, 0.13 * g, dur * 0.7, dur * 0.3);
  aOut(X, gg, pan, X.sfx);
  o.start(t); lfo.start(t); o.stop(t + dur * 1.1 + 0.3); lfo.stop(t + dur * 1.1 + 0.3);
  aNoise(X, t, dur, { type: 'bandpass', f: f * 2, q: 7, a: 0.06, peak: 0.07 * g, d: dur * 0.9, pan }, X.sfx);
  aTone(X, t, { f: f * 2, d: dur * 0.8, peak: 0.018 * g, a: 0.1, pan }, X.sfx);
}

Object.assign(SFX, {
  // ---------- golpes de mão e de fumaça ----------
  smuPoke(X, t, g) { smuThud(X, t, 0.6 * g, 240, 90, 0.08); aNoise(X, t, 0.04, { type: 'bandpass', f: 2200, q: 1.6, a: 0.0006, peak: 0.22 * g, d: 0.04 }, X.sfx); },
  smuSlap(X, t, g) {
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1700, f1: 900, ft: 0.05, q: 1.1, a: 0.0005, peak: 0.5 * g, d: 0.06 }, X.sfx);
    smuThud(X, t, 0.6 * g, 190, 70, 0.12);
  },
  smuClap(X, t, g) {
    for (const d of [0, 0.03]) aNoise(X, t + d, 0.08, { type: 'bandpass', f: 1400, f1: 700, ft: 0.07, q: 0.9, a: 0.0005, peak: 0.55 * g, d: 0.08 }, X.sfx);
    smuThud(X, t + 0.02, g, 120, 40, 0.3);
    smuRustle(X, t + 0.04, 0.8 * g, 0.4, 8);
  },
  smuPalm(X, t, g) { smuAir(X, t, 0.8 * g, 0.18, 700, 2200); smuThud(X, t + 0.06, 1.1 * g, 140, 44, 0.32); },
  smuKick(X, t, g) { smuAir(X, t, 0.7 * g, 0.16, 600, 1800); smuThud(X, t + 0.04, 0.8 * g, 170, 60, 0.14); },
  smuVeilSweep(X, t, g) { smuAir(X, t, g, 0.3, 300, 900); smuThud(X, t + 0.14, 0.5 * g, 110, 50, 0.16); },
  smuSmokeWhoosh(X, t, g) { smuAir(X, t, g, 0.26, 500, 1500); },
  smuPaperSweep(X, t, g) { smuAir(X, t, 0.8 * g, 0.32, 700, 2600); smuRustle(X, t, g, 0.4, 10); },
  smuPaper(X, t, g) { smuRustle(X, t, g, 0.36, 9); },
  // ---------- a boca ----------
  smuTear(X, t, g) {
    // papel de lanterna rasgando ao longo das costelas: uma série de estalos que sobe
    for (let i = 0; i < 9; i++) aNoise(X, t + i * 0.022, 0.04, { type: 'bandpass', f: 1800 + i * 260, q: 2.6, a: 0.0006, peak: (0.18 + i * 0.02) * g, d: 0.03 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'highpass', f: 2600, q: 0.8, a: 0.02, peak: 0.12 * g, d: 0.16 }, X.sfx);
  },
  smuBite(X, t, g) {
    aNoise(X, t, 0.03, { type: 'highpass', f: 2600, q: 1, a: 0.0004, peak: 0.42 * g, d: 0.03 }, X.sfx);
    smuThud(X, t, 0.8 * g, 170, 60, 0.12);
    smuRustle(X, t + 0.01, 0.6 * g, 0.08, 4, 2600);
  },
  smuBiteBig(X, t, g) { SFX.smuBite(X, t, 1.3 * g); smuThud(X, t + 0.02, g, 90, 32, 0.4); smuClink(X, t + 0.04, g, 5); },
  smuInhale(X, t, g) {
    aNoise(X, t, 0.55, { type: 'bandpass', f: 300, f1: 2000, ft: 0.5, q: 1.2, a: 0.35, peak: 0.36 * g, d: 0.2, brown: true }, X.sfx);
    aNoise(X, t, 0.5, { type: 'highpass', f: 2400, q: 0.7, a: 0.3, peak: 0.08 * g, d: 0.2 }, X.sfx);
  },
  smuInhaleBig(X, t, g) {
    SFX.smuInhale(X, t, 1.2 * g);
    aTone(X, t, { f: 55, f1: 82, ft: 0.6, d: 0.7, peak: 0.4 * g, a: 0.3 }, X.sfx);
  },
  smuGulp(X, t, g) {
    // o gole: o tom que afunda, o estalo molhado e o baque lá dentro
    aTone(X, t, { f: 260, f1: 80, ft: 0.16, d: 0.22, peak: 0.42 * g, a: 0.004 }, X.sfx);
    aNoise(X, t + 0.03, 0.06, { type: 'bandpass', f: 700, f1: 300, ft: 0.05, q: 3, a: 0.001, peak: 0.36 * g, d: 0.06 }, X.sfx);
    smuThud(X, t + 0.12, 0.7 * g, 90, 34, 0.3);
  },
  smuChew(X, t, g) {
    smuThud(X, t, 0.7 * g, 110, 40, 0.18);
    aNoise(X, t, 0.12, { type: 'lowpass', f: 1200, f1: 400, ft: 0.1, q: 0.8, a: 0.003, peak: 0.34 * g, d: 0.1, brown: true }, X.sfx);
    smuRustle(X, t, 0.6 * g, 0.12, 5, 2200);
  },
  smuChewBig(X, t, g) { SFX.smuChew(X, t, 1.4 * g); smuThud(X, t + 0.02, 1.1 * g, 70, 28, 0.5); smuClink(X, t + 0.06, 0.8 * g, 4); },
  smuSpit(X, t, g) {
    aNoise(X, t, 0.14, { type: 'bandpass', f: 900, f1: 2400, ft: 0.1, q: 1.2, a: 0.002, peak: 0.5 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 140, f1: 300, ft: 0.08, d: 0.12, peak: 0.3 * g, a: 0.002 }, X.sfx);
    smuClink(X, t + 0.05, g, 6, 0.3);
  },
  smuSpitBig(X, t, g) {
    aNoise(X, t, 0.6, { type: 'lowpass', f: 4200, f1: 500, ft: 0.5, q: 0.7, a: 0.004, peak: 0.6 * g, d: 0.55 }, X.sfx);
    aTone(X, t, { f: 120, f1: 36, ft: 0.4, d: 0.7, peak: 0.8 * g, a: 0.002 }, X.sfx);
    smuClink(X, t + 0.05, 1.4 * g, 16, 0.7);
    SFX.smuBirdsBig(X, t + 0.1, 0.8 * g);
  },
  // ---------- comida e ouro ----------
  smuCoins(X, t, g) { smuClink(X, t, g, 5, 0.22); },
  smuGreed(X, t, g) { [7, 5, 4, 2].forEach((k, i) => smuBell(X, t + i * 0.06, 0.8 * g, SMU_PENTA[k] * 2, 1)); smuClink(X, t, g, 6, 0.3); },
  smuDeny(X, t, g) { smuThud(X, t, 0.7 * g, 200, 120, 0.12); aTone(X, t + 0.04, { f: 220, f1: 160, ft: 0.16, d: 0.2, peak: 0.14 * g, a: 0.004, type: 'triangle' }, X.sfx); },
  smuPurge(X, t, g) {
    // o vômito do Expurgo: rugido de lama, bolhas e moedas por dentro
    aNoise(X, t, 0.9, { type: 'lowpass', f: 700, f1: 2400, ft: 0.3, q: 0.8, a: 0.04, peak: 0.6 * g, d: 0.8, brown: true }, X.sfx);
    aTone(X, t, { f: 70, f1: 46, ft: 0.8, d: 0.9, peak: 0.5 * g, a: 0.02 }, X.sfx);
    for (let i = 0; i < 7; i++) aTone(X, t + 0.1 + X.R() * 0.6, { f: 300 + X.R() * 300, f1: 700 + X.R() * 400, ft: 0.05, d: 0.06, peak: 0.12 * g, a: 0.002 }, X.sfx);
    smuClink(X, t + 0.1, g, 10, 0.6);
  },
  smuMudHit(X, t, g) {
    aNoise(X, t, 0.16, { type: 'lowpass', f: 900, f1: 260, ft: 0.12, q: 1.2, a: 0.002, peak: 0.5 * g, d: 0.14, brown: true }, X.sfx);
    for (let i = 0; i < 3; i++) aTone(X, t + 0.03 + i * 0.04, { f: 380 + i * 90, f1: 700, ft: 0.04, d: 0.05, peak: 0.1 * g, a: 0.002 }, X.sfx);
  },
  smuMudBig(X, t, g) { SFX.smuMudHit(X, t, 1.4 * g); smuThud(X, t, g, 90, 30, 0.4); },
  smuRiver(X, t, g) {
    // água rasa correndo, bolhas e um sino pequeno
    aNoise(X, t, 0.8, { type: 'bandpass', f: 600, f1: 1400, ft: 0.6, q: 0.8, a: 0.12, peak: 0.26 * g, d: 0.6 }, X.sfx);
    for (let i = 0; i < 5; i++) aTone(X, t + 0.05 + i * 0.09, { f: 500 + X.R() * 400, f1: 900 + X.R() * 500, ft: 0.05, d: 0.06, peak: 0.08 * g, a: 0.002 }, X.sfx);
    smuBell(X, t + 0.1, 0.5 * g, SMU_PENTA[5] * 2, 1.2);
  },
  // ---------- pássaros de papel ----------
  smuBirds(X, t, g) {
    // asas de papel: rajadas curtas e rápidas, um bater irregular
    for (let i = 0; i < 14; i++) aNoise(X, t + i * 0.028 + X.R() * 0.01, 0.03, { type: 'bandpass', f: 1800 + X.R() * 1600, q: 1.4, a: 0.002, peak: (0.1 + X.R() * 0.1) * g, d: 0.025 }, X.sfx);
    aTone(X, t + 0.05, { f: 2400, f1: 3200, ft: 0.08, d: 0.1, peak: 0.03 * g, a: 0.01 }, X.sfx);
  },
  smuBirdsBig(X, t, g) { SFX.smuBirds(X, t, 1.3 * g); SFX.smuBirds(X, t + 0.2, g); smuAir(X, t, 0.6 * g, 0.6, 400, 2000); },
  smuDust(X, t, g) { aNoise(X, t, 0.4, { type: 'highpass', f: 5200, q: 0.7, a: 0.05, peak: 0.12 * g, d: 0.32 }, X.sfx); smuClink(X, t, 0.6 * g, 6, 0.36); },
  smuChime(X, t, g) { [3, 5, 2, 6].forEach((k, i) => smuBell(X, t + i * 0.08 + X.R() * 0.03, g, SMU_PENTA[k] * 2, 1.5, (i - 1.5) * 0.3)); },
  smuFlicker(X, t, g) {
    // vela que tremula: três sopros macios
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.06 + X.R() * 0.02, 0.08, { type: 'lowpass', f: 700, q: 0.8, a: 0.01, peak: 0.24 * g, d: 0.07, brown: true }, X.sfx);
  },
  smuBreath(X, t, g) {
    // a respiração dele: inspira comprida e solta o ar
    aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 900, ft: 0.45, q: 1, a: 0.3, peak: 0.2 * g, d: 0.2, brown: true }, X.sfx);
    aNoise(X, t + 0.5, 0.5, { type: 'bandpass', f: 800, f1: 350, ft: 0.45, q: 0.9, a: 0.05, peak: 0.16 * g, d: 0.45, brown: true }, X.sfx);
  },
  smuVanish(X, t, g) { smuAir(X, t, g, 0.32, 1600, 300); aTone(X, t, { f: 700, f1: 240, ft: 0.25, d: 0.3, peak: 0.06 * g, a: 0.02 }, X.sfx); },
  smuSwell(X, t, g) { aTone(X, t, { f: 110, f1: 196, ft: 0.4, d: 0.5, peak: 0.34 * g, a: 0.04 }, X.sfx); smuRustle(X, t, 0.7 * g, 0.4, 7); smuBell(X, t + 0.2, 0.5 * g, SMU_PENTA[4], 1.2); },
  smuShrink(X, t, g) { smuAir(X, t, 0.8 * g, 0.5, 1400, 260); aTone(X, t, { f: 220, f1: 98, ft: 0.4, d: 0.5, peak: 0.24 * g, a: 0.02, type: 'triangle' }, X.sfx); },
  // ---------- peças dos combos (madeira, porta, ponte, ficha, vapor) ----------
  smuBridge(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 380, f1: 260, ft: 0.35, q: 6, a: 0.04, peak: 0.2 * g, d: 0.32 }, X.sfx);
    smuThud(X, t + 0.16, g, 120, 46, 0.3);
    smuBell(X, t + 0.2, 0.6 * g, SMU_PENTA[2] * 2, 1);
  },
  smuDoor(X, t, g) {
    // porta de papel correndo no trilho e a batida da madeira
    aNoise(X, t, 0.2, { type: 'bandpass', f: 900, f1: 1300, ft: 0.18, q: 3, a: 0.01, peak: 0.24 * g, d: 0.18 }, X.sfx);
    aTone(X, t + 0.18, { f: 420, f1: 300, ft: 0.04, d: 0.08, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  smuDoorSlam(X, t, g) { aTone(X, t, { f: 360, f1: 220, ft: 0.05, d: 0.12, peak: 0.5 * g, a: 0.001, type: 'triangle' }, X.sfx); smuThud(X, t, g, 140, 50, 0.3); smuRustle(X, t, 0.8 * g, 0.3, 8); },
  smuWhirlBurst(X, t, g) { smuAir(X, t, g, 0.4, 500, 2800); smuRustle(X, t + 0.05, g, 0.5, 12); },
  smuRaftRam(X, t, g) { smuThud(X, t, 1.1 * g, 120, 40, 0.34); aNoise(X, t + 0.02, 0.3, { type: 'bandpass', f: 1400, f1: 500, ft: 0.25, q: 0.9, a: 0.004, peak: 0.36 * g, d: 0.26 }, X.sfx); },
  smuToken(X, t, g) {
    // a ficha de madeira girando: toques ocos
    for (let i = 0; i < 4; i++) aTone(X, t + i * 0.07, { f: 640 - i * 30, d: 0.06, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  smuTokenSlam(X, t, g) { aTone(X, t, { f: 520, f1: 380, ft: 0.06, d: 0.18, peak: 0.5 * g, a: 0.001, type: 'triangle' }, X.sfx); smuThud(X, t, 1.2 * g, 110, 36, 0.4); },
  smuSteam(X, t, g) { aNoise(X, t, 0.7, { type: 'highpass', f: 3000, q: 0.6, a: 0.2, peak: 0.2 * g, d: 0.45 }, X.sfx); },
  smuSteamBurst(X, t, g) { aNoise(X, t, 0.4, { type: 'highpass', f: 2200, f1: 4200, ft: 0.3, q: 0.6, a: 0.004, peak: 0.36 * g, d: 0.36 }, X.sfx); smuThud(X, t, 0.6 * g, 120, 50, 0.2); },
  // ---------- supremo ----------
  smuXDark(X, t, g) {
    // as velas apagam uma a uma e entra o grave do rio escuro
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.09, 0.08, { type: 'lowpass', f: 900, q: 0.8, a: 0.004, peak: 0.24 * g, d: 0.07, brown: true }, X.sfx);
    aTone(X, t + 0.3, { f: 49, d: 3.2, peak: 0.32 * g, a: 0.8, hold: 0.6 }, X.sfx);
    aTone(X, t + 0.3, { f: 73.4, d: 3, peak: 0.12 * g, a: 1, hold: 0.4 }, X.sfx);
  },
  smuXSea(X, t, g) { aNoise(X, t, 1.6, { type: 'bandpass', f: 300, f1: 900, ft: 1.2, q: 0.7, a: 0.5, peak: 0.24 * g, d: 1, brown: true }, X.sfx); },
  smuXiao(X, t, g, o) {
    // a frase da flauta: quatro notas descendo; o.n escolhe o ponto da frase
    const phrase = (o && o.n) === 1 ? [[5, 0.5], [4, 0.3], [3, 0.9]] : (o && o.n) === 2 ? [[3, 0.4], [1, 0.4], [0, 1.4]] : [[2, 0.5], [3, 0.3], [5, 0.4], [4, 1.1]];
    let at = t;
    for (const [k, d] of phrase) { smuFlute(X, at, SMU_PENTA[k], d + 0.15, g, -0.2); at += d; }
  },
  smuXLantern(X, t, g, o) { smuBell(X, t, 0.5 * g, SMU_PENTA[(o && o.i || 0) % SMU_PENTA.length] * 2, 1.4, ((o && o.i || 0) % 3 - 1) * 0.5); },
  smuXTrain(X, t, g) {
    // ao longe: as rodas no trilho, abafadas, e um apito baixo
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.16, 0.05, { type: 'bandpass', f: 500, q: 2, a: 0.002, peak: 0.06 * g, d: 0.04 }, X.sfx);
    aTone(X, t + 0.3, { f: 330, d: 0.8, peak: 0.03 * g, a: 0.2, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.3, { f: 415, d: 0.8, peak: 0.02 * g, a: 0.2, type: 'triangle' }, X.sfx);
  },
  smuXGrow(X, t, g) {
    aTone(X, t, { f: 36, f1: 55, ft: 1.4, d: 1.8, peak: 0.6 * g, a: 0.6 }, X.sfx);
    aNoise(X, t, 1.8, { type: 'lowpass', f: 200, f1: 900, ft: 1.4, q: 0.6, a: 0.8, peak: 0.36 * g, d: 1, brown: true }, X.sfx);
    [0, 2, 4].forEach((k, i) => aTone(X, t + 0.4 + i * 0.2, { f: SMU_PENTA[k] / 2, d: 1.6, peak: 0.08 * g, a: 0.4, type: 'triangle' }, X.sfx));
  },
  smuXTear(X, t, g) { SFX.smuTear(X, t, 1.6 * g); SFX.smuTear(X, t + 0.12, 1.3 * g); smuThud(X, t + 0.2, g, 80, 30, 0.5); },
  smuXSwallow(X, t, g) { SFX.smuGulp(X, t, 1.6 * g); aTone(X, t + 0.1, { f: 60, f1: 30, ft: 0.5, d: 0.8, peak: 0.6 * g, a: 0.01 }, X.sfx); },
  smuXRise(X, t, g) { aNoise(X, t, 0.7, { type: 'bandpass', f: 200, f1: 1800, ft: 0.6, q: 0.9, a: 0.4, peak: 0.4 * g, d: 0.3, brown: true }, X.sfx); aTone(X, t, { f: 55, f1: 110, ft: 0.6, d: 0.7, peak: 0.4 * g, a: 0.3 }, X.sfx); },
  smuXShrink(X, t, g) { SFX.smuShrink(X, t, 1.4 * g); smuAir(X, t + 0.2, g, 0.8, 1200, 200); },
  smuXEbb(X, t, g) { aNoise(X, t, 1.4, { type: 'bandpass', f: 900, f1: 300, ft: 1.2, q: 0.7, a: 0.2, peak: 0.2 * g, d: 1.1, brown: true }, X.sfx); smuBell(X, t + 0.3, 0.6 * g, SMU_PENTA[0] * 2, 2.2); },
});
