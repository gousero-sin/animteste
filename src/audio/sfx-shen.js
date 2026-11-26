// Sons de ShenHuan, o Guerreiro de Jade: as pedras de sino de jade (bianqing, 编磬: a pedra em L batida, com parciais
// desarmônicas e o ataque seco), o gongo de bronze, o guandao cortando o ar (ruído grave que varre), o conto de bronze
// batendo, o jade que racha (estalos agudos e tinidos), o pilar que sobe da terra (ronco e pedra raspando), o disco bi que
// zune girando e o rugido do dragão de jade. Escala pentatônica em ré (gong, shang, jue, zhi, yu).
'use strict';

const SHN_PENTA = [294, 330, 392, 440, 494, 587, 659, 784, 880];
// a pedra de sino: parciais de placa de pedra (não harmônicas), ataque de martelo de madeira, decaimento curto
function shnChime(X, t, g, f, d = 1.2, pan = 0) {
  aTone(X, t, { f, d, peak: 0.2 * g, a: 0.001, pan }, X.sfx);
  aTone(X, t, { f: f * 2.32, d: d * 0.55, peak: 0.1 * g, a: 0.001, pan }, X.sfx);
  aTone(X, t, { f: f * 3.86, d: d * 0.3, peak: 0.06 * g, a: 0.001, pan }, X.sfx);
  aTone(X, t, { f: f * 5.6, d: d * 0.16, peak: 0.04 * g, a: 0.0005, pan }, X.sfx);
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 4, q: 2, a: 0.0005, peak: 0.12 * g, d: 0.03, pan }, X.sfx);
}
// o guandao pesado cortando o ar: ruído grave que varre e um assobio curto da lâmina
function shnAir(X, t, g, dur = 0.26, f0 = 260, f1 = 1300) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.75, q: 1.2, a: dur * 0.25, peak: 0.42 * g, d: dur * 0.75, brown: true }, X.sfx);
  aNoise(X, t + dur * 0.3, dur * 0.5, { type: 'highpass', f: 2600, q: 0.8, a: 0.01, peak: 0.08 * g, d: dur * 0.4 }, X.sfx);
}
// jade rachando: três estalos agudos e um tinido que some
function shnCrackle(X, t, g, n = 3) {
  for (let i = 0; i < n; i++) aNoise(X, t + i * 0.022 + X.R() * 0.01, 0.04, { type: 'highpass', f: 2400 + X.R() * 1600, q: 1.4, a: 0.0004, peak: 0.36 * g, d: 0.035 }, X.sfx);
  aTone(X, t + 0.01, { f: 2200 + X.R() * 600, f1: 1800, ft: 0.2, d: 0.28, peak: 0.05 * g, a: 0.001 }, X.sfx);
}
// a terra e a pedra: ronco grave e raspado
function shnRumble(X, t, g, dur = 0.6) {
  aTone(X, t, { f: 62, f1: 44, ft: dur, d: dur, peak: 0.6 * g, a: 0.02 }, X.sfx);
  aNoise(X, t, dur, { type: 'lowpass', f: 300, f1: 900, ft: dur * 0.6, q: 0.7, a: 0.04, peak: 0.4 * g, d: dur * 0.85, brown: true }, X.sfx);
}

Object.assign(SFX, {
  // ---- o guandao ----
  shnSwing(X, t, g) { shnAir(X, t, g, 0.22, 360, 1600); },
  shnSwingHeavy(X, t, g) { shnAir(X, t, 1.2 * g, 0.36, 180, 1100); },
  // a lâmina de jade acerta: corte seco com o tinido da pedra
  shnCut(X, t, g) {
    aNoise(X, t, 0.08, { type: 'highpass', f: 2600, q: 1.1, a: 0.001, peak: 0.36 * g, d: 0.07 }, X.sfx);
    aTone(X, t, { f: 240, f1: 96, ft: 0.06, d: 0.1, peak: 0.42 * g, a: 0.001 }, X.sfx);
    shnChime(X, t + 0.005, 0.45 * g, SHN_PENTA[5 + ((X.R() * 3) | 0)], 0.5);
  },
  shnHeavy(X, t, g) {
    aTone(X, t, { f: 150, f1: 44, ft: 0.16, d: 0.28, peak: 0.85 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.24, { type: 'lowpass', f: 3200, f1: 500, ft: 0.2, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.2 }, X.sfx);
    shnChime(X, t + 0.01, 0.55 * g, SHN_PENTA[3], 0.9);
  },
  shnThrust(X, t, g) { shnAir(X, t, 0.7 * g, 0.14, 900, 2600); SFX.shnCut(X, t + 0.04, 0.9 * g); },
  // o conto de bronze: pancada surda com o anel do metal
  shnBronze(X, t, g) {
    aTone(X, t, { f: 180, f1: 90, ft: 0.05, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aTone(X, t, { f: 820, d: 0.36, peak: 0.08 * g, a: 0.001 }, X.sfx);
    aTone(X, t, { f: 1340, d: 0.24, peak: 0.05 * g, a: 0.001 }, X.sfx);
  },
  shnBoot(X, t, g) {
    aTone(X, t, { f: 150, f1: 60, ft: 0.08, d: 0.13, peak: 0.66 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1300, f1: 600, ft: 0.06, q: 1, a: 0.001, peak: 0.3 * g, d: 0.07 }, X.sfx);
  },
  shnSweep(X, t, g) { shnAir(X, t, 0.8 * g, 0.2, 200, 900); SFX.shnBoot(X, t + 0.08, 0.8 * g); },
  // o crescente que engancha e puxa: metal raspando
  shnHook(X, t, g) {
    aNoise(X, t, 0.18, { type: 'bandpass', f: 3200, f1: 1400, ft: 0.16, q: 4, a: 0.002, peak: 0.24 * g, d: 0.16 }, X.sfx);
    shnChime(X, t, 0.4 * g, SHN_PENTA[6], 0.4);
  },
  // ---- a magia de jade ----
  shnJadeHum(X, t, g) {
    aTone(X, t, { f: 147, d: 0.5, peak: 0.12 * g, a: 0.12 }, X.sfx);
    aTone(X, t, { f: 294, f1: 296, ft: 0.5, d: 0.5, peak: 0.08 * g, a: 0.15 }, X.sfx);
    shnChime(X, t + 0.12, 0.4 * g, SHN_PENTA[4], 0.8);
  },
  // a pedra de sino: três notas da pentatônica que descem (o pilar soando, a ressonância)
  shnStoneChime(X, t, g) { [6, 4, 2].forEach((k, i) => shnChime(X, t + i * 0.09, g, SHN_PENTA[k], 1.4, (i - 1) * 0.3)); },
  shnGong(X, t, g) { gong(X, t, 1.1 * g, X.sfx, 78); shnChime(X, t + 0.02, 0.4 * g, SHN_PENTA[2], 1.6); },
  shnCrescent(X, t, g) { shnAir(X, t, g, 0.3, 500, 2200); shnChime(X, t + 0.02, 0.5 * g, SHN_PENTA[7], 0.6); },
  shnCrescentHit(X, t, g) { SFX.shnCut(X, t, g); shnCrackle(X, t + 0.02, 0.6 * g, 2); },
  // o disco bi: zune girando, bate com o tinido do jade
  shnDiscThrow(X, t, g) {
    for (let i = 0; i < 4; i++) aTone(X, t + i * 0.06, { f: 520 + i * 40, f1: 700 + i * 40, ft: 0.08, d: 0.12, peak: 0.06 * g, a: 0.01 }, X.sfx);
    shnAir(X, t, 0.7 * g, 0.3, 700, 1800);
  },
  shnDiscHit(X, t, g) { aTone(X, t, { f: 260, f1: 110, ft: 0.06, d: 0.1, peak: 0.5 * g, a: 0.001 }, X.sfx); shnChime(X, t, 0.6 * g, SHN_PENTA[5], 0.7); },
  shnDiscCatch(X, t, g) { shnChime(X, t, 0.6 * g, SHN_PENTA[3], 0.5); },
  // o pilar: o aviso (pedra rangendo), a subida (a terra se abre) e a descida
  shnPillarWarn(X, t, g) { aNoise(X, t, 0.3, { type: 'bandpass', f: 500, f1: 260, ft: 0.28, q: 2, a: 0.02, peak: 0.24 * g, d: 0.26, brown: true }, X.sfx); },
  shnPillarRise(X, t, g) {
    shnRumble(X, t, 1.1 * g, 0.5);
    aTone(X, t, { f: 110, f1: 220, ft: 0.12, d: 0.2, peak: 0.5 * g, a: 0.002 }, X.sfx);
    shnChime(X, t + 0.1, 0.6 * g, SHN_PENTA[1], 1.3);
  },
  shnPillarSink(X, t, g) { shnRumble(X, t, 0.6 * g, 0.4); },
  shnPillarCrack(X, t, g) { shnCrackle(X, t, g, 4); aTone(X, t, { f: 130, f1: 70, ft: 0.08, d: 0.14, peak: 0.45 * g, a: 0.001 }, X.sfx); },
  shnStoneCrack(X, t, g) { shnCrackle(X, t, g, 5); aTone(X, t, { f: 110, f1: 40, ft: 0.18, d: 0.3, peak: 0.7 * g, a: 0.002 }, X.sfx); },
  // o jade estilhaçando: a nuvem de estalos e os tinidos que caem
  shnShatter(X, t, g) {
    shnCrackle(X, t, 1.1 * g, 7);
    aNoise(X, t, 0.5, { type: 'highpass', f: 1800, f1: 4200, ft: 0.4, q: 0.7, a: 0.002, peak: 0.3 * g, d: 0.45 }, X.sfx);
    [8, 6, 5, 3].forEach((k, i) => shnChime(X, t + 0.04 + i * 0.05, 0.35 * g, SHN_PENTA[k], 0.7, (i - 1.5) * 0.3));
    aTone(X, t, { f: 90, f1: 36, ft: 0.3, d: 0.4, peak: 0.6 * g, a: 0.002 }, X.sfx);
  },
  shnShatterHit(X, t, g) { shnCrackle(X, t, 0.8 * g, 3); aTone(X, t, { f: 200, f1: 80, ft: 0.06, d: 0.1, peak: 0.4 * g, a: 0.001 }, X.sfx); },
  shnSpike(X, t, g) { shnRumble(X, t, 0.5 * g, 0.24); shnCrackle(X, t + 0.03, 0.7 * g, 3); },
  shnStomp(X, t, g) { aTone(X, t, { f: 80, f1: 40, ft: 0.12, d: 0.22, peak: 0.8 * g, a: 0.002 }, X.sfx); aNoise(X, t, 0.2, { type: 'lowpass', f: 700, q: 0.7, a: 0.002, peak: 0.4 * g, d: 0.18, brown: true }, X.sfx); },
  // as placas do traje: voam com o fio de ouro tilintando; batem como pedra
  shnPlateThrow(X, t, g) { for (let i = 0; i < 3; i++) shnChime(X, t + i * 0.04, 0.3 * g, SHN_PENTA[4 + i], 0.3); shnAir(X, t, 0.5 * g, 0.2, 800, 2400); },
  shnPlateHit(X, t, g) { aTone(X, t, { f: 300, f1: 140, ft: 0.05, d: 0.08, peak: 0.45 * g, a: 0.001 }, X.sfx); shnChime(X, t, 0.4 * g, SHN_PENTA[6], 0.4); },
  shnPlateBash(X, t, g) { SFX.shnHeavy(X, t, 0.8 * g); for (let i = 0; i < 4; i++) shnChime(X, t + i * 0.03, 0.25 * g, SHN_PENTA[3 + i], 0.4); },
  shnShroud(X, t, g) { for (let i = 0; i < 6; i++) shnChime(X, t + i * 0.035, 0.22 * g, SHN_PENTA[i % 5 + 2], 0.5); aNoise(X, t, 0.3, { type: 'bandpass', f: 2000, q: 3, a: 0.02, peak: 0.12 * g, d: 0.26 }, X.sfx); },
  // o selo de jade: carimbo pesado de pedra
  shnSeal(X, t, g) { aTone(X, t, { f: 120, f1: 60, ft: 0.08, d: 0.18, peak: 0.8 * g, a: 0.001 }, X.sfx); shnChime(X, t, 0.5 * g, SHN_PENTA[0], 1.2); },
  shnMoonClose(X, t, g) { SFX.shnHeavy(X, t, g); [2, 4, 6].forEach((k, i) => shnChime(X, t + 0.02 + i * 0.04, 0.4 * g, SHN_PENTA[k], 1)); },
  // o dragão de jade: a mordida e o rugido (voz grave que sobe, formante de pedra)
  shnDragonBite(X, t, g) { aTone(X, t, { f: 140, f1: 50, ft: 0.12, d: 0.2, peak: 0.7 * g, a: 0.001 }, X.sfx); shnCrackle(X, t, 0.5 * g, 2); },
  shnRoar(X, t, g) {
    aTone(X, t, { type: 'sawtooth', f: 70, f1: 120, ft: 0.4, d: 0.9, peak: 0.16 * g, a: 0.06, lp: 900 }, X.sfx);
    aTone(X, t, { type: 'sawtooth', f: 105, f1: 170, ft: 0.4, d: 0.8, peak: 0.08 * g, a: 0.06, lp: 1400 }, X.sfx);
    aNoise(X, t, 0.9, { type: 'bandpass', f: 380, f1: 700, ft: 0.5, q: 3, a: 0.06, peak: 0.22 * g, d: 0.8, brown: true }, X.sfx);
    shnChime(X, t + 0.3, 0.3 * g, SHN_PENTA[1], 1.4);
  },
  // a recusa: a pedra que não soa (surda) e um tinido baixo
  shnDeny(X, t, g) { aTone(X, t, { f: 170, f1: 130, ft: 0.1, d: 0.14, peak: 0.5 * g, a: 0.002 }, X.sfx); shnChime(X, t + 0.04, 0.25 * g, 220, 0.3); },
  // o supremo: a noite de jade cai (o gongo grave e as pedras longe)
  shnXNight(X, t, g) { gong(X, t, 1.3 * g, X.sfx, 58); [0, 2, 4, 6].forEach((k, i) => shnChime(X, t + 0.4 + i * 0.22, 0.4 * g, SHN_PENTA[k], 2, (i - 1.5) * 0.4)); },
});
