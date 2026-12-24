// Sibila, o Oráculo dos Hábitos: sons. PAPEL (a carta que estala é um ruído agudo e curtíssimo com um "tic" de fibra; a
// página que vira é um sopro que sobe e desce; o baralho é uma fileira de estalos), LATÃO (o dente da engrenagem das
// lentes: dois tiques metálicos secos; o fecho: um golpe de metal com corpo), LÁPIS (grafite raspando em passa-banda) e
// MADEIRA (o carimbo: um baque grave com a batida seca da almofada). O CADERNO fala por um acorde: selar deixa ré, sol e
// lá suspensos; acertar resolve o sol em fá sustenido; errar mantém a suspensão, desafina e apaga. No supremo cada
// tentativa acrescenta uma nota ao acorde e só o golpe final o resolve inteiro.
'use strict';

const sblSP = o => (o && o.pitch ? o.pitch : 1);
const SBL_D4 = 293.66, SBL_FS4 = 369.99, SBL_G4 = 392, SBL_A4 = 440;
// o estalo de papel duro
function sblSnapS(X, t, g, f = 4200, d = 0.022) {
  aNoise(X, t, d + 0.01, { type: 'highpass', f, q: 0.8, a: 0.0004, peak: 0.42 * g, d }, X.sfx);
  aTone(X, t, { f: f * 0.42, f1: f * 0.2, ft: 0.015, d: 0.02, peak: 0.12 * g, a: 0.0004, type: 'triangle' }, X.sfx);
}
// o sopro de uma folha grande
function sblSheet(X, t, g, dur = 0.18, f0 = 900, f1 = 3400) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.6, q: 0.7, a: dur * 0.35, peak: 0.24 * g, d: dur * 0.6 }, X.sfx);
}
function sblThump(X, t, g, f = 130, d = 0.14) { aTone(X, t, { f, f1: f * 0.45, ft: d * 0.7, d, peak: 0.62 * g, a: 0.001 }, X.sfx); }
// o dente de engrenagem
function sblCog(X, t, g, f = 2600) {
  aTone(X, t, { f, d: 0.03, peak: 0.16 * g, a: 0.0004, type: 'square' }, X.sfx); aTone(X, t + 0.018, { f: f * 0.72, d: 0.04, peak: 0.12 * g, a: 0.0004, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.012, { type: 'bandpass', f: f * 1.6, q: 3, a: 0.0004, peak: 0.2 * g, d: 0.01 }, X.sfx);
}
// o metal com corpo
function sblBrassS(X, t, g, f = 620, len = 0.35) { for (const [m, a, d] of [[1, 0.16, 1], [2.41, 0.08, 0.6], [3.9, 0.05, 0.4]]) aTone(X, t, { f: f * m, d: len * d, peak: a * g, a: 0.001, type: 'triangle' }, X.sfx); }
function sblGraphite(X, t, g, dur = 0.12, f = 2600) {
  for (let i = 0; i < 3; i++) aNoise(X, t + i * dur * 0.32, dur * 0.34, { type: 'bandpass', f: f + (i % 2) * 700, f1: f * 1.35, ft: dur * 0.3, q: 2.2, a: 0.006, peak: 0.24 * g, d: dur * 0.24 }, X.sfx);
}
// uma nota de celesta: seno com a oitava, ataque macio
function sblNoteS(X, t, f, g, len = 0.6, f1) {
  aTone(X, t, { f, f1: f1 || f, ft: len * 0.8, d: len, peak: 0.13 * g, a: 0.004, type: 'sine' }, X.sfx); aTone(X, t, { f: f * 2, f1: (f1 || f) * 2, ft: len * 0.8, d: len * 0.55, peak: 0.05 * g, a: 0.003, type: 'triangle' }, X.sfx);
}

Object.assign(SFX, {
  // ---------- golpes ----------
  sblCard(X, t, g, o) { sblSnapS(X, t, g, 4200 * sblSP(o)); sblThump(X, t, 0.5 * g, 180, 0.07); },
  sblStamp(X, t, g) { sblThump(X, t, 1.05 * g, 120, 0.16); aNoise(X, t, 0.05, { type: 'lowpass', f: 1500, q: 0.8, a: 0.0006, peak: 0.5 * g, d: 0.045 }, X.sfx); sblSnapS(X, t + 0.012, 0.5 * g, 3000); },
  sblStampBig(X, t, g) { sblThump(X, t, 1.35 * g, 92, 0.26); aNoise(X, t, 0.08, { type: 'lowpass', f: 1200, q: 0.8, a: 0.0006, peak: 0.66 * g, d: 0.07 }, X.sfx); sblSnapS(X, t + 0.012, 0.7 * g, 2800); sblBrassS(X, t + 0.01, 0.5 * g, 340, 0.3); },
  sblRuler(X, t, g) { sblSnapS(X, t, 1.1 * g, 2500, 0.035); aTone(X, t, { f: 700, f1: 420, ft: 0.05, d: 0.09, peak: 0.26 * g, a: 0.0006, type: 'triangle' }, X.sfx); sblThump(X, t, 0.75 * g, 140, 0.1); },
  sblRulerBig(X, t, g) { sblSnapS(X, t, 1.3 * g, 2100, 0.05); aTone(X, t, { f: 560, f1: 300, ft: 0.08, d: 0.16, peak: 0.34 * g, a: 0.0006, type: 'triangle' }, X.sfx); sblThump(X, t, 1.25 * g, 100, 0.22); sblSheet(X, t + 0.02, 0.9 * g, 0.25); },
  sblSlash(X, t, g, o) { sblSheet(X, t, 0.8 * g, 0.09, 1800, 5200); sblSnapS(X, t + 0.01, g, 5000 * sblSP(o)); sblThump(X, t, 0.45 * g, 170, 0.07); },
  sblSlashBig(X, t, g) { sblSheet(X, t, 1.2 * g, 0.16, 1200, 5600); sblSnapS(X, t + 0.01, 1.2 * g, 4200, 0.04); sblThump(X, t, 1.1 * g, 110, 0.2); },
  sblHeel(X, t, g, o) { sblThump(X, t, 0.85 * g, 150 * sblSP(o), 0.11); aNoise(X, t, 0.03, { type: 'bandpass', f: 1900, q: 2, a: 0.0005, peak: 0.42 * g, d: 0.026 }, X.sfx); },
  sblHeelBig(X, t, g) { sblThump(X, t, 1.3 * g, 96, 0.24); aNoise(X, t, 0.05, { type: 'bandpass', f: 1500, q: 1.4, a: 0.0005, peak: 0.6 * g, d: 0.045 }, X.sfx); sblCog(X, t + 0.01, 0.6 * g, 1500); },
  sblPencil(X, t, g) { sblGraphite(X, t, 1.2 * g, 0.16); sblThump(X, t + 0.01, 0.35 * g, 160, 0.06); },
  sblPencilUp(X, t, g) { sblGraphite(X, t, g, 0.1, 3300); },
  sblPageHit(X, t, g) { sblSheet(X, t, 1.1 * g, 0.12, 1400, 3800); sblThump(X, t, 0.9 * g, 130, 0.14); sblSnapS(X, t, 0.7 * g, 3200); },
  sblLensHit(X, t, g) { sblBrassS(X, t, 0.8 * g, 1180, 0.4); sblThump(X, t, 0.8 * g, 140, 0.14); aNoise(X, t, 0.05, { type: 'highpass', f: 6000, q: 0.8, a: 0.001, peak: 0.24 * g, d: 0.045 }, X.sfx); },
  sblBook(X, t, g) { sblThump(X, t, 1.2 * g, 105, 0.2); aNoise(X, t, 0.09, { type: 'lowpass', f: 2200, q: 0.7, a: 0.0008, peak: 0.6 * g, d: 0.08 }, X.sfx); sblSheet(X, t + 0.03, 0.6 * g, 0.2, 700, 2000); },
  sblCollapse(X, t, g) { for (let i = 0; i < 8; i++) sblSnapS(X, t + i * 0.022 + (i % 3) * 0.006, (1 - i * 0.08) * g, 3000 + ((i * 5) % 7) * 420); sblThump(X, t, 1.15 * g, 95, 0.24); },
  sblShuffle(X, t, g) { for (let i = 0; i < 7; i++) sblSnapS(X, t + i * 0.017, (0.45 + (i % 3) * 0.12) * g, 3600 + i * 260, 0.012); },
  sblClasp(X, t, g) { sblBrassS(X, t, 1.2 * g, 430, 0.45); sblCog(X, t, 1.2 * g, 1700); sblThump(X, t, 1.1 * g, 105, 0.2); },
  // ---------- o corpo ----------
  sblStep(X, t, g) { aNoise(X, t, 0.025, { type: 'bandpass', f: 2100, q: 2.4, a: 0.0005, peak: 0.4 * g, d: 0.02 }, X.sfx); sblThump(X, t, 0.4 * g, 190, 0.05); },
  sblSwish(X, t, g, o) { sblSheet(X, t, 0.9 * g, 0.12, 1100 * sblSP(o), 3600 * sblSP(o)); },
  sblCloth(X, t, g) { aNoise(X, t, 0.22, { type: 'bandpass', f: 420, f1: 1300, ft: 0.16, q: 0.8, a: 0.07, peak: 0.3 * g, d: 0.13 }, X.sfx); sblSheet(X, t + 0.05, 0.5 * g, 0.16, 1600, 2800); },
  sblFlick(X, t, g) { sblSnapS(X, t, 0.9 * g, 5200, 0.016); aNoise(X, t, 0.22, { type: 'bandpass', f: 3800, f1: 1500, ft: 0.2, q: 3, a: 0.01, peak: 0.18 * g, d: 0.19 }, X.sfx); },
  sblTurn(X, t, g) { sblSheet(X, t, g, 0.2, 700, 3000); sblSnapS(X, t + 0.13, 0.4 * g, 2600); },
  sblGear(X, t, g) { for (let i = 0; i < 4; i++) sblCog(X, t + i * 0.034, (0.7 - i * 0.1) * g, 2300 + i * 210); },
  sblGlass(X, t, g) { sblBrassS(X, t, 0.6 * g, 1560, 0.5); aNoise(X, t, 0.25, { type: 'highpass', f: 5200, f1: 8000, ft: 0.2, q: 0.6, a: 0.06, peak: 0.12 * g, d: 0.18 }, X.sfx); },
  // ---------- o Caderno ----------
  sblTick(X, t, g) { sblCog(X, t, 0.8 * g, 3000); sblGraphite(X, t + 0.01, 0.6 * g, 0.07, 3100); },
  sblRead(X, t, g) { sblNoteS(X, t, SBL_A4 * 2, 0.9 * g, 0.4); sblNoteS(X, t + 0.03, SBL_D4 * 4, 0.6 * g, 0.4); sblSheet(X, t, 0.5 * g, 0.14, 1800, 4600); },
  // selar: as cantoneiras fecham e o acorde fica suspenso
  sblSealClose(X, t, g) { sblCog(X, t, g, 1900); sblCog(X, t + 0.05, g, 2300); sblThump(X, t + 0.05, 0.5 * g, 150, 0.08); for (const [i, f] of [SBL_D4, SBL_G4, SBL_A4].entries()) sblNoteS(X, t + 0.05 + i * 0.012, f, 0.9 * g, 0.75); },
  // acertar: o sol desce para fá sustenido
  sblResolve(X, t, g) { sblThump(X, t, 0.6 * g, 130, 0.1); sblSnapS(X, t, 0.6 * g, 3000); sblNoteS(X, t, SBL_G4, 0.8 * g, 0.14); for (const [i, f] of [SBL_D4, SBL_FS4, SBL_A4, SBL_D4 * 2, SBL_FS4 * 2].entries()) sblNoteS(X, t + 0.1 + i * 0.03, f, (1.1 - i * 0.12) * g, 1.1); },
  // errar: o papel rasga; o acorde continua suspenso, desafina e apaga
  sblSuspend(X, t, g) { aNoise(X, t, 0.2, { type: 'bandpass', f: 1700, f1: 4600, ft: 0.18, q: 1.2, a: 0.01, peak: 0.5 * g, d: 0.17 }, X.sfx); for (const [i, f] of [SBL_D4, SBL_G4, SBL_A4 * 1.02].entries()) sblNoteS(X, t + 0.04 + i * 0.01, f, 0.9 * g, 0.8, f * 0.93); },
  sblEmpty(X, t, g) { sblSheet(X, t, 0.7 * g, 0.24, 1500, 600); sblNoteS(X, t + 0.03, SBL_D4, 0.4 * g, 0.35); },
  // ---------- supremo ----------
  sblXTouch(X, t, g) { sblSnapS(X, t, 1.2 * g, 3600, 0.03); sblThump(X, t, 1.1 * g, 105, 0.22); sblBrassS(X, t, 0.7 * g, 880, 0.6); },
  // o tempo para: tudo desce e some, fica o tique
  sblXStop(X, t, g) { aTone(X, t, { f: 420, f1: 38, ft: 0.5, d: 0.6, peak: 0.3 * g, a: 0.01, type: 'sawtooth' }, X.sfx); aNoise(X, t, 0.5, { type: 'lowpass', f: 5000, f1: 200, ft: 0.45, q: 0.8, a: 0.02, peak: 0.32 * g, d: 0.45 }, X.sfx); for (let i = 0; i < 3; i++) sblCog(X, t + 0.45 + i * 0.22, 0.8 * g, 2400); },
  sblXDeal(X, t, g) { for (let i = 0; i < 8; i++) { sblSnapS(X, t + i * 0.05, 0.9 * g, 3400 + i * 220); sblSheet(X, t + i * 0.05, 0.3 * g, 0.08, 1600, 3600); } },
  sblXMark0(X, t, g) { sblStampS(X, t, g); sblNoteS(X, t, SBL_D4, 1.2 * g, 1.4); },
  sblXMark1(X, t, g) { sblStampS(X, t, g); sblNoteS(X, t, SBL_D4, 0.7 * g, 1.2); sblNoteS(X, t, SBL_A4, 1.2 * g, 1.4); },
  sblXMark2(X, t, g) { sblStampS(X, t, g); sblNoteS(X, t, SBL_A4, 0.7 * g, 1.2); sblNoteS(X, t, SBL_D4 * 2, 1.2 * g, 1.4); },
  sblXMark3(X, t, g) { sblStampS(X, t, 1.2 * g); for (const f of [SBL_D4, SBL_G4, SBL_A4, SBL_D4 * 2]) sblNoteS(X, t, f, 0.95 * g, 1.8); },
  sblXFinal(X, t, g) {
    sblThump(X, t, 1.7 * g, 70, 0.5); aNoise(X, t, 0.35, { type: 'bandpass', f: 1200, f1: 4800, ft: 0.3, q: 0.8, a: 0.004, peak: 0.7 * g, d: 0.32 }, X.sfx); sblBrassS(X, t, g, 294, 0.8);
    for (const [i, f] of [SBL_D4 / 2, SBL_D4, SBL_FS4, SBL_A4, SBL_D4 * 2, SBL_FS4 * 2].entries()) sblNoteS(X, t + 0.02 + i * 0.012, f, 1.2 * g, 2);
  },
});
// o carimbo pequeno do supremo
function sblStampS(X, t, g) { sblThump(X, t, 0.8 * g, 140, 0.12); aNoise(X, t, 0.04, { type: 'lowpass', f: 1700, q: 0.8, a: 0.0006, peak: 0.42 * g, d: 0.035 }, X.sfx); }
