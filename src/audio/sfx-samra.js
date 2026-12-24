// Samra: sons. A linguagem é AREIA e COURO: o grão que corre (ruído em grãos curtos, espalhados no tempo), o CANTO da duna
// (o zumbido grave e afinado que dunas de verdade fazem antes de escorregar), o COURO do odre (baque oco e abafado), o PANO
// pesado do manto e o OURO dos braceletes no estalo do golpe. O supremo guarda o silêncio: só o vento.
'use strict';

const smrP = o => (o && o.pitch ? o.pitch : 1);
// areia correndo: n grãos de ruído alto sobre um leito macio
function smrGrain(X, t, g, dur, n, f = 4200) {
  aNoise(X, t, dur, { type: 'bandpass', f, f1: f * 0.55, ft: dur, q: 0.8, a: dur * 0.18, peak: 0.16 * g, d: dur * 0.8 }, X.sfx);
  for (let i = 0; i < n; i++) { const u = (i + ((i * 7919) % 13) / 13) / n; aNoise(X, t + u * dur, 0.018, { type: 'highpass', f: f * (0.8 + ((i * 31) % 17) / 22), q: 1, a: 0.001, peak: (0.09 + ((i * 53) % 11) / 110) * g, d: 0.014 }, X.sfx); }
}
// o baque fofo: corpo grave com areia por cima
function smrBody(X, t, g, f, d = 0.16) {
  aTone(X, t, { f, f1: f * 0.45, ft: d * 0.8, d, peak: 0.55 * g, a: 0.002, type: 'sine' }, X.sfx);
  aNoise(X, t, d * 0.7, { type: 'lowpass', f: f * 9, f1: f * 3, q: 0.7, a: 0.001, peak: 0.42 * g, d: d * 0.6 }, X.sfx);
}
// o couro do odre: oco, com a segunda batida da boca
function smrHide(X, t, g, f = 150) {
  aTone(X, t, { f, f1: f * 0.7, ft: 0.08, d: 0.13, peak: 0.34 * g, a: 0.003, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.07, { type: 'bandpass', f: f * 4.2, q: 2.4, a: 0.002, peak: 0.24 * g, d: 0.06 }, X.sfx);
}
// o ouro: três parciais curtas
function smrGold(X, t, g, f = 1850) { for (const [m, a] of [[1, 0.1], [2.71, 0.05], [4.4, 0.025]]) aTone(X, t, { f: f * m, d: 0.2 / m + 0.05, peak: a * g, a: 0.001, type: 'sine' }, X.sfx); }
// o canto: duas vozes graves quase iguais (batem entre si), com o ar da areia
function smrHum(X, t, g, f, d) {
  for (const [m, a] of [[1, 0.36], [1.018, 0.3], [2.01, 0.12], [3.02, 0.05]]) aTone(X, t, { f: f * m, f1: f * m * 1.09, ft: d, d, peak: a * g, a: d * 0.25, type: 'sine' }, X.sfx);
  aNoise(X, t, d, { type: 'bandpass', f: f * 6, q: 3, a: d * 0.3, peak: 0.1 * g, d: d * 0.65 }, X.sfx);
}
function smrAir(X, t, g, dur, f0, f1) { aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 1.3, a: dur * 0.25, peak: 0.28 * g, d: dur * 0.7 }, X.sfx); }

Object.assign(SFX, {
  // ---------- gestos ----------
  smrStep(X, t, g, o) { smrBody(X, t, 0.35 * g, 110 * smrP(o), 0.07); smrGrain(X, t + 0.01, 0.7 * g, 0.08, 4); },
  smrSwish(X, t, g, o) { smrAir(X, t, 0.9 * g, 0.16, 500 * smrP(o), 1500); },
  smrStrain(X, t, g) { smrHide(X, t, 0.7 * g, 120); smrAir(X, t, 0.5 * g, 0.2, 300, 700); },
  smrRush(X, t, g) { smrAir(X, t, 1.1 * g, 0.26, 320, 1300); smrGrain(X, t + 0.04, 0.7 * g, 0.2, 8); },
  smrCloth(X, t, g, o) { smrAir(X, t, 1.2 * g, 0.18, 700 * smrP(o), 2100); aNoise(X, t + 0.09, 0.03, { type: 'highpass', f: 2600, q: 1, a: 0.001, peak: 0.26 * g, d: 0.025 }, X.sfx); },
  smrScoop(X, t, g) { smrGrain(X, t, 1.1 * g, 0.2, 10, 3400); smrAir(X, t, 0.5 * g, 0.14, 400, 900); },
  smrThud(X, t, g, o) { smrBody(X, t, 1.2 * g, 74 * smrP(o), 0.26); smrGrain(X, t + 0.04, 0.9 * g, 0.28, 12); },
  smrDrum(X, t, g) { smrHide(X, t, 1.3 * g, 96); smrBody(X, t, 0.6 * g, 70, 0.16); },
  smrWhirl(X, t, g) { smrAir(X, t, 1.1 * g, 0.5, 380, 1700); smrGrain(X, t, 0.9 * g, 0.5, 20, 5000); },
  // ---------- odre e duna ----------
  smrOdre(X, t, g) { smrHide(X, t, g, 160); smrHide(X, t + 0.07, 0.5 * g, 210); },
  smrPour(X, t, g, o) { smrHide(X, t, 0.6 * g, 170); smrGrain(X, t + 0.02, 1.4 * g, 0.36, 22, 4400 * smrP(o)); },
  smrDry(X, t, g) { smrHide(X, t, 0.8 * g, 230); smrGrain(X, t + 0.05, 0.4 * g, 0.12, 4, 6000); },
  smrFillUp(X, t, g, o) { smrGrain(X, t, g, 0.3, 14, 2600 * smrP(o)); aTone(X, t, { f: 110 * smrP(o), f1: 220 * smrP(o), ft: 0.3, d: 0.32, peak: 0.16 * g, a: 0.06, type: 'triangle' }, X.sfx); },
  smrSift(X, t, g) { smrGrain(X, t, 0.9 * g, 0.24, 11, 5200); },
  smrPlough(X, t, g) { smrAir(X, t, 0.9 * g, 0.24, 240, 620); smrGrain(X, t, 1.1 * g, 0.26, 14, 2800); },
  smrSink(X, t, g) { aTone(X, t, { f: 180, f1: 56, ft: 0.34, d: 0.4, peak: 0.36 * g, a: 0.02, type: 'sine' }, X.sfx); smrGrain(X, t, 1.2 * g, 0.42, 20, 2400); },
  smrGeyser(X, t, g) { aNoise(X, t, 0.34, { type: 'bandpass', f: 400, f1: 2600, ft: 0.28, q: 0.9, a: 0.03, peak: 0.42 * g, d: 0.28 }, X.sfx); smrGrain(X, t + 0.1, 1 * g, 0.3, 14); },
  smrSong(X, t, g, o) { smrHum(X, t, 1.1 * g, 92 * smrP(o), 0.62); smrGrain(X, t + 0.1, 0.5 * g, 0.4, 14, 5600); },
  smrFall(X, t, g, o) { const p = smrP(o); aNoise(X, t, 0.9, { type: 'lowpass', f: 900 * p, f1: 220, ft: 0.8, q: 0.7, a: 0.05, peak: 0.62 * g, d: 0.8, brown: true }, X.sfx); aTone(X, t, { f: 66 * p, f1: 38, ft: 0.6, d: 0.7, peak: 0.42 * g, a: 0.03, type: 'sine' }, X.sfx); smrGrain(X, t + 0.03, 1.5 * g, 0.7, 34, 3600 * p); },
  smrWind(X, t, g) { aNoise(X, t, 1.8, { type: 'bandpass', f: 420, f1: 900, ft: 1, q: 5, a: 0.5, peak: 0.42 * g, d: 1.2 }, X.sfx); aNoise(X, t + 0.3, 1.4, { type: 'bandpass', f: 1300, f1: 700, ft: 1.1, q: 7, a: 0.4, peak: 0.2 * g, d: 0.9 }, X.sfx); },
  // ---------- golpes que entram ----------
  smrPalmHit(X, t, g, o) { smrBody(X, t, 0.85 * g, 170 * smrP(o), 0.11); aNoise(X, t, 0.035, { type: 'bandpass', f: 1500, q: 1.2, a: 0.0008, peak: 0.5 * g, d: 0.03 }, X.sfx); },
  smrBangle(X, t, g) { smrBody(X, t, 0.85 * g, 190, 0.1); smrGold(X, t, 1.5 * g); },
  smrHeavy(X, t, g) { smrBody(X, t, 1.35 * g, 96, 0.24); smrGold(X, t, 0.7 * g, 1200); smrGrain(X, t + 0.03, 0.9 * g, 0.24, 12); },
  smrShoulder(X, t, g) { smrBody(X, t, 1.25 * g, 120, 0.2); smrHide(X, t + 0.03, 0.9 * g, 140); smrAir(X, t, 0.6 * g, 0.14, 500, 1200); },
  smrUp(X, t, g) { smrBody(X, t, g, 150, 0.14); aTone(X, t, { f: 180, f1: 420, ft: 0.14, d: 0.16, peak: 0.2 * g, a: 0.002, type: 'triangle' }, X.sfx); smrGold(X, t, 0.6 * g, 1500); },
  smrSole(X, t, g) { smrBody(X, t, 1.05 * g, 140, 0.13); aNoise(X, t, 0.03, { type: 'bandpass', f: 900, q: 1.4, a: 0.0008, peak: 0.5 * g, d: 0.026 }, X.sfx); },
  smrSweep(X, t, g) { smrBody(X, t, 0.8 * g, 125, 0.12); smrGrain(X, t, 1.2 * g, 0.18, 10, 3000); },
  smrKnee(X, t, g) { smrBody(X, t, 1.15 * g, 160, 0.13); smrHide(X, t, 0.6 * g, 200); },
  smrLash(X, t, g) { aNoise(X, t, 0.035, { type: 'highpass', f: 2800, q: 1.1, a: 0.0006, peak: 0.6 * g, d: 0.03 }, X.sfx); smrBody(X, t, 0.6 * g, 210, 0.08); smrGold(X, t + 0.01, 0.4 * g, 2300); },
  smrSandHit(X, t, g, o) { smrBody(X, t, 0.9 * g, 130 * smrP(o), 0.15); smrGrain(X, t, 1.4 * g, 0.24, 14, 3800); },
  smrBurst(X, t, g) { smrBody(X, t, 1.5 * g, 82, 0.34); aNoise(X, t, 0.3, { type: 'lowpass', f: 2600, f1: 400, q: 0.7, a: 0.002, peak: 0.55 * g, d: 0.26 }, X.sfx); smrGrain(X, t + 0.05, 1.4 * g, 0.5, 24); },
  smrStamp(X, t, g) { smrBody(X, t, 1.5 * g, 68, 0.3); smrHide(X, t, 0.7 * g, 90); smrGrain(X, t + 0.05, g, 0.3, 14); },
  smrGrab(X, t, g) { smrHide(X, t, 1.1 * g, 150); smrAir(X, t, 0.8 * g, 0.12, 900, 500); smrGold(X, t + 0.04, 0.5 * g, 1700); },
  smrHeave(X, t, g) { smrAir(X, t, 1.1 * g, 0.28, 300, 1100); smrBody(X, t + 0.02, g, 110, 0.18); },
  smrWaveHit(X, t, g) { smrBody(X, t, 1.4 * g, 78, 0.32); aNoise(X, t, 0.45, { type: 'lowpass', f: 1500, f1: 300, q: 0.7, a: 0.004, peak: 0.6 * g, d: 0.4, brown: true }, X.sfx); smrGrain(X, t, 1.5 * g, 0.4, 22, 3200); },
  smrMarch(X, t, g) { smrHide(X, t, 1.1 * g, 104); smrBody(X, t, 0.8 * g, 130, 0.12); },
  // ---------- supremo ----------
  smrXRise(X, t, g) { smrHum(X, t, 0.9 * g, 46, 1.7); aNoise(X, t, 1.8, { type: 'lowpass', f: 160, f1: 900, ft: 1.4, q: 0.7, a: 0.8, peak: 0.5 * g, d: 1, brown: true }, X.sfx); smrGrain(X, t + 0.3, 0.8 * g, 1.2, 30, 4000); },
  smrXFinal(X, t, g) { smrBody(X, t, 2 * g, 58, 0.6); aNoise(X, t, 1, { type: 'lowpass', f: 3600, f1: 240, ft: 0.9, q: 0.7, a: 0.002, peak: 0.75 * g, d: 0.9, brown: true }, X.sfx); smrGold(X, t + 0.02, 1.2 * g, 880); smrGrain(X, t + 0.1, 1.8 * g, 1.3, 50, 3600); },
});
