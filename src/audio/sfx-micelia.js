// Micélia: sons. O ESTALO ÚMIDO do cogumelo que brota é um tom curto que sobe com um clique molhado; o SOPRO DE ESPOROS é
// ruído macio em passa-banda que desce; a ORELHA-DE-PAU é madeira oca (triângulo grave e o ressoar do vão); o FIO é um
// pizzicato grave e esticado; a TERRA é ruído marrom; o VÉU é um roçar leve; o ZUMBIDO da biomassa são três senos quase
// iguais que batem entre si e descem quando a colônia cresce. Nada metálico, nada mágico: tudo é mole, oco ou molhado.
'use strict';

const mclPitch = o => (o && o.pitch ? o.pitch : 1);
const mclPan = o => (o && o.pan ? clamp(o.pan, -0.8, 0.8) : 0);
// o ploc molhado: o seno que sobe e o clique de água
function mclPloc(X, t, g, f = 260) {
  aTone(X, t, { f, f1: f * 2.3, ft: 0.05, d: 0.07, peak: 0.34 * g, a: 0.002, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 7, q: 5, a: 0.0006, peak: 0.14 * g, d: 0.026 }, X.sfx);
}
// o sopro de esporos: ar macio que desce
function mclBreath(X, t, g, dur = 0.26, f0 = 1500, f1 = 420) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.9, q: 0.7, a: dur * 0.08, peak: 0.42 * g, d: dur * 0.9 }, X.sfx);
}
// a madeira oca
function mclHollow(X, t, g, f = 300) {
  aTone(X, t, { f, f1: f * 0.86, ft: 0.06, d: 0.12, peak: 0.42 * g, a: 0.0008, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2.4, d: 0.05, peak: 0.12 * g, a: 0.0005, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.035, { type: 'bandpass', f: f * 3.2, q: 3, a: 0.0005, peak: 0.2 * g, d: 0.03 }, X.sfx);
}
// o baque de corpo e o de terra
function mclThud(X, t, g, f = 140) {
  aTone(X, t, { f, f1: f * 0.45, ft: 0.09, d: 0.13, peak: 0.62 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 1200, q: 0.8, a: 0.001, peak: 0.24 * g, d: 0.05 }, X.sfx);
}
function mclSoil(X, t, g, dur = 0.2, f = 700) { aNoise(X, t, dur, { brown: true, type: 'lowpass', f, f1: f * 0.4, ft: dur, q: 0.8, a: 0.004, peak: 0.5 * g, d: dur * 0.9 }, X.sfx); }
// o fio esticado: pizzicato grave com um arranhão
function mclString(X, t, g, f = 190) {
  aTone(X, t, { f, f1: f * 0.97, ft: 0.12, d: 0.2, peak: 0.24 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 3.01, d: 0.08, peak: 0.06 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.05, { type: 'highpass', f: 3200, q: 0.8, a: 0.0006, peak: 0.12 * g, d: 0.045 }, X.sfx);
}
// o roçar do véu e da barra
function mclLaceNoise(X, t, g, dur = 0.2, n = 4) { for (let i = 0; i < n; i++) aNoise(X, t + i * dur / n, dur / n * 1.5, { type: 'bandpass', f: 2100 + (i % 3) * 500, q: 1.1, a: 0.004, peak: (0.13 - i * 0.012) * g, d: dur / n }, X.sfx); }

Object.assign(SFX, {
  // ---- mãos e corpo ----
  mclPalm(X, t, g, o) { mclThud(X, t, 0.7 * g, 180 * mclPitch(o)); mclPloc(X, t, 0.4 * g, 240 * mclPitch(o)); },
  mclPalmHeavy(X, t, g) { mclThud(X, t, 1.1 * g, 130); mclHollow(X, t, 0.5 * g, 220); mclPloc(X, t + 0.01, 0.4 * g, 200); },
  mclSkirt(X, t, g, o) { mclLaceNoise(X, t, 1.1 * g, 0.14, 3); mclThud(X, t, 0.6 * g, 170 * mclPitch(o)); },
  mclKick(X, t, g, o) { mclThud(X, t, 0.9 * g, 160 * mclPitch(o)); mclLaceNoise(X, t, 0.6 * g, 0.08, 2); },
  mclSweep(X, t, g) { mclSoil(X, t, 0.7 * g, 0.16, 1100); mclThud(X, t + 0.02, 0.6 * g, 150); },
  mclSweepHeavy(X, t, g) { mclSoil(X, t, 1 * g, 0.24, 1000); mclThud(X, t + 0.01, 0.9 * g, 120); mclString(X, t + 0.02, 0.5 * g, 150); },
  mclStomp(X, t, g) { mclThud(X, t, 1.1 * g, 105); mclSoil(X, t, 0.7 * g, 0.18, 600); },
  mclStep(X, t, g) { mclThud(X, t, 0.35 * g, 180); mclSoil(X, t, 0.25 * g, 0.07, 900); },
  mclAir(X, t, g) { mclBreath(X, t, 0.6 * g, 0.16, 700, 1700); },
  mclRustle(X, t, g) { mclLaceNoise(X, t, 1 * g, 0.24, 5); },
  // ---- madeira e chapéu ----
  mclWood(X, t, g, o) { mclHollow(X, t, 1 * g, 290 * mclPitch(o)); mclThud(X, t, 0.5 * g, 170); },
  mclWoodHeavy(X, t, g) { mclHollow(X, t, 1.2 * g, 200); mclHollow(X, t + 0.014, 0.6 * g, 310); mclThud(X, t, 0.9 * g, 110); },
  mclCapHeavy(X, t, g) { mclHollow(X, t, 0.9 * g, 160); mclThud(X, t, 1.1 * g, 100); mclBreath(X, t + 0.01, 0.8 * g, 0.24, 1300, 380); },
  mclShut(X, t, g) { mclPloc(X, t, 0.7 * g, 340); mclHollow(X, t + 0.02, 0.4 * g, 380); },
  mclSpin(X, t, g) { for (let i = 0; i < 3; i++) mclBreath(X, t + i * 0.07, (0.7 - i * 0.14) * g, 0.12, 600 + i * 160, 1500); },
  // ---- esporos ----
  mclPuff(X, t, g, o) { mclBreath(X, t, 1 * g, 0.24, 1600 * mclPitch(o), 440); mclPloc(X, t, 0.5 * g, 210); },
  mclFanBlast(X, t, g) { mclBreath(X, t, 1.3 * g, 0.38, 1900, 340); mclThud(X, t, 0.8 * g, 130); },
  mclSproutIn(X, t, g, o) { mclPloc(X, t, 0.9 * g, 230 * mclPitch(o)); mclPloc(X, t + 0.05, 0.6 * g, 310 * mclPitch(o)); mclPloc(X, t + 0.09, 0.4 * g, 390 * mclPitch(o)); },
  mclSprout(X, t, g) { mclPloc(X, t, 1.1 * g, 170); mclSoil(X, t, 0.7 * g, 0.2, 800); mclHollow(X, t + 0.02, 0.6 * g, 230); mclThud(X, t, 0.8 * g, 120); },
  mclGrow(X, t, g) {
    mclSoil(X, t, 0.8 * g, 0.26, 800);
    aTone(X, t, { f: 90, f1: 320, ft: 0.2, d: 0.26, peak: 0.36 * g, a: 0.01, type: 'triangle' }, X.sfx);
    mclPloc(X, t + 0.12, 0.9 * g, 260);
  },
  mclPop(X, t, g) { mclPloc(X, t, 1 * g, 300); mclThud(X, t, 0.5 * g, 160); },
  mclPluck(X, t, g) { mclPloc(X, t, 0.7 * g, 420); mclString(X, t + 0.01, 0.3 * g, 380); },
  // ---- o Estouro ----
  mclSwell(X, t, g, o) { // o foco incha: o tom que sobe e treme até a hora
    const p = mclPitch(o);
    aTone(X, t, { f: 70 * p, f1: 210 * p, ft: 0.32, d: 0.34, peak: 0.34 * g, a: 0.05, type: 'triangle' }, X.sfx);
    for (let i = 0; i < 5; i++) mclPloc(X, t + 0.3 * (1 - Math.pow(0.62, i)), (0.2 + i * 0.09) * g, (200 + i * 50) * p);
  },
  mclBoom(X, t, g) { mclBreath(X, t, 1.4 * g, 0.42, 2000, 260); mclThud(X, t, 1.1 * g, 110); mclPloc(X, t, 0.9 * g, 160); },
  mclBoomBig(X, t, g) {
    mclBreath(X, t, 1.7 * g, 0.62, 2200, 180); mclThud(X, t, 1.4 * g, 85); mclSoil(X, t, 1 * g, 0.4, 600);
    aTone(X, t, { f: 58, f1: 32, ft: 0.28, d: 0.42, peak: 0.55 * g, a: 0.003 }, X.sfx);
    for (let i = 0; i < 4; i++) mclPloc(X, t + 0.03 + i * 0.045, (0.8 - i * 0.14) * g, 180 + i * 70);
  },
  mclHarvest(X, t, g) { for (const [i, f] of [196, 247, 294, 392].entries()) aTone(X, t + i * 0.05, { f, d: 0.3, peak: 0.13 * g, a: 0.006, type: 'sine' }, X.sfx); },
  mclFizzle(X, t, g) { mclBreath(X, t, 0.5 * g, 0.3, 700, 260); mclPloc(X, t, 0.3 * g, 150); },
  // ---- fios, rede, terra ----
  mclThread(X, t, g, o) { mclString(X, t, 1 * g, 200 * mclPitch(o)); mclString(X, t + 0.035, 0.6 * g, 252 * mclPitch(o)); },
  mclNetHit(X, t, g) { mclString(X, t, 1.1 * g, 130); mclString(X, t + 0.02, 0.8 * g, 164); mclThud(X, t, 0.9 * g, 130); mclLaceNoise(X, t, 0.8 * g, 0.16, 3); },
  mclDig(X, t, g) { mclSoil(X, t, 1 * g, 0.28, 900); mclThud(X, t, 0.4 * g, 120); },
  mclUproot(X, t, g) { mclSoil(X, t, 1.2 * g, 0.34, 1000); for (let i = 0; i < 4; i++) mclString(X, t + i * 0.03, (0.8 - i * 0.12) * g, 140 + i * 36); mclThud(X, t, 1 * g, 110); },
  // ---- véu ----
  mclVeil(X, t, g) { mclLaceNoise(X, t, 1.4 * g, 0.18, 4); mclThud(X, t, 0.55 * g, 190); },
  mclVeilBig(X, t, g) { mclLaceNoise(X, t, 1.7 * g, 0.34, 6); mclBreath(X, t, 0.9 * g, 0.3, 900, 2200); mclThud(X, t, 0.9 * g, 130); },
  // ---- a mecânica ----
  mclCut(X, t, g, o) { const p = mclPitch(o); aNoise(X, t, 0.06, { type: 'highpass', f: 2400 * p, q: 1, a: 0.0006, peak: 0.34 * g, d: 0.05 }, X.sfx); mclHollow(X, t + 0.01, 0.6 * g, 340 * p); mclPloc(X, t + 0.03, 0.4 * g, 180 * p); },
  mclMarkIn(X, t, g, o) { mclPloc(X, t, 0.8 * g, 330 * mclPitch(o)); aTone(X, t + 0.03, { f: 620 * mclPitch(o), d: 0.16, peak: 0.08 * g, a: 0.004, type: 'sine' }, X.sfx); },
  mclFeed(X, t, g) { for (let i = 0; i < 6; i++) mclPloc(X, t + i * 0.055, (0.4 + i * 0.05) * g, 190 + i * 34); SFX.mclHum(X, t, 0.8 * g, { pitch: 1.4 }); },
  // o zumbido da biomassa: três senos que batem entre si
  mclHum(X, t, g, o) { const p = mclPitch(o), pan = mclPan(o); for (const [f, q] of [[98, 0.3], [99.3, 0.26], [147.6, 0.12]]) aTone(X, t, { f: f * p, f1: f * p * 1.01, ft: 1, d: 1.2, peak: q * g, a: 0.35, type: 'sine', pan }, X.sfx); },
  // ---- o supremo ----
  mclGrab(X, t, g) { SFX.mclUproot(X, t, 1.1 * g); mclThud(X, t, 1.1 * g, 90); },
  mclXDown(X, t, g) { mclSoil(X, t, 1.1 * g, 0.7, 500); aTone(X, t, { f: 160, f1: 46, ft: 0.7, d: 0.9, peak: 0.42 * g, a: 0.02, type: 'triangle' }, X.sfx); },
  mclXThreads(X, t, g) { for (let i = 0; i < 9; i++) mclString(X, t + i * 0.06, (0.35 + i * 0.05) * g, 120 * Math.pow(1.122, i)); },
  mclXGrow(X, t, g) { mclSoil(X, t, 1.2 * g, 0.5, 700); aTone(X, t, { f: 44, f1: 170, ft: 0.42, d: 0.5, peak: 0.5 * g, a: 0.03, type: 'triangle' }, X.sfx); for (let i = 0; i < 5; i++) mclHollow(X, t + i * 0.08, 0.4 * g, 130 + i * 24); },
  mclXFinal(X, t, g) { SFX.mclBoomBig(X, t, 1.3 * g); mclHollow(X, t, 1.1 * g, 110); mclBreath(X, t + 0.06, 1.1 * g, 1, 1400, 160); aTone(X, t, { f: 48, f1: 27, ft: 0.5, d: 0.8, peak: 0.6 * g, a: 0.004 }, X.sfx); },
});
