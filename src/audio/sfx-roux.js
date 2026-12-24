// Roux: sons. Quatro famílias: PORCELANA (tinido de louça, trinca, cacos), CHAVE DE VITRINE (clique de fechadura e aro),
// SUSPIRO (coro curto que muda de altura com o dono roubado) e SALÃO (luva, sapato de verniz, casaca, martelo de leilão).
'use strict';

const ruxSP = o => (o && o.pitch ? o.pitch : 1);
// a louça: parciais inarmônicas e breves
function ruxSPorc(X, t, g, f = 1500, d = 0.28) { for (const [m, a, k] of [[1, 0.16, 1], [2.32, 0.1, 0.62], [3.87, 0.06, 0.4], [5.6, 0.03, 0.24]]) aTone(X, t, { f: f * m, d: d * k, peak: a * g, a: 0.0006, type: 'sine' }, X.sfx); }
function ruxSShards(X, t, g, n = 7, f = 1700) { for (let i = 0; i < n; i++) ruxSPorc(X, t + 0.02 + i * 0.026 + (i % 3) * 0.011, g * (0.6 - i * 0.05), f * (1 + ((i * 7) % 5) * 0.24), 0.11); aNoise(X, t, 0.1, { type: 'highpass', f: 3400, q: 0.8, a: 0.0006, peak: 0.36 * g, d: 0.08 }, X.sfx); }
function ruxSThud(X, t, g, f = 130, d = 0.17) { aTone(X, t, { f, f1: f * 0.42, ft: d * 0.7, d, peak: 0.75 * g, a: 0.001 }, X.sfx); }
function ruxSClick(X, t, g, f = 2300) { aNoise(X, t, 0.014, { type: 'bandpass', f, q: 3, a: 0.0005, peak: 0.42 * g, d: 0.012 }, X.sfx); aTone(X, t, { f: f * 0.6, d: 0.03, peak: 0.12 * g, a: 0.0006, type: 'triangle' }, X.sfx); }
function ruxSRip(X, t, g, f = 4200, d = 0.13) { aNoise(X, t, d, { type: 'bandpass', f, f1: f * 0.36, ft: d, q: 1.5, a: 0.003, peak: 0.42 * g, d }, X.sfx); }
function ruxSAir(X, t, g, f, f1, d) { aNoise(X, t, d, { type: 'bandpass', f, f1, ft: d * 0.8, q: 1.1, a: d * 0.3, peak: 0.34 * g, d: d * 0.65 }, X.sfx); }
// o suspiro: três vozes com sopro
function ruxSSigh(X, t, g, f, d, up = 1) { for (const [m, a] of [[1, 0.13], [1.5, 0.08], [2.01, 0.05]]) aTone(X, t, { f: f * m, f1: f * m * up, ft: d * 0.8, d, peak: a * g, a: d * 0.3, type: 'triangle' }, X.sfx); aNoise(X, t, d, { type: 'bandpass', f: f * 4, f1: f * 5 * up, ft: d, q: 2.4, a: d * 0.35, peak: 0.12 * g, d: d * 0.6 }, X.sfx); }

Object.assign(SFX, {
  // ---- salão ----
  ruxStep(X, t, g, o) { ruxSClick(X, t, 0.9 * g, 1500 * ruxSP(o)); ruxSThud(X, t, 0.3 * g, 180, 0.06); },
  ruxSwish(X, t, g, o) { ruxSAir(X, t, g, 1500 * ruxSP(o), 3900 * ruxSP(o), 0.11); },
  ruxWhoosh(X, t, g, o) { ruxSAir(X, t, 1.1 * g, 480 * ruxSP(o), 1700 * ruxSP(o), 0.18); },
  ruxCape(X, t, g, o) { ruxSAir(X, t, g, 300 * ruxSP(o), 900 * ruxSP(o), 0.24); for (let i = 0; i < 3; i++) aNoise(X, t + 0.05 + i * 0.04, 0.03, { type: 'lowpass', f: 900, q: 0.8, a: 0.004, peak: 0.16 * g, d: 0.026 }, X.sfx); },
  ruxClap(X, t, g, o) { for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.007, 0.05, { type: 'bandpass', f: 1050 * ruxSP(o), q: 0.9, a: 0.0006, peak: 0.42 * g, d: 0.045 }, X.sfx); ruxSThud(X, t, 0.28 * g, 260, 0.05); },
  // ---- acertos ----
  ruxSlap(X, t, g) { aNoise(X, t, 0.07, { type: 'bandpass', f: 1500, f1: 700, ft: 0.06, q: 0.8, a: 0.0006, peak: 0.6 * g, d: 0.06 }, X.sfx); ruxSThud(X, t, 0.5 * g, 190, 0.09); },
  ruxClaw(X, t, g, o) { for (let i = 0; i < 3; i++) ruxSRip(X, t + i * 0.017, (0.9 - i * 0.15) * g, (4300 - i * 600) * ruxSP(o), 0.1); ruxSPorc(X, t, 0.35 * g, 2900, 0.08); ruxSThud(X, t, 0.55 * g, 150, 0.12); },
  ruxTear(X, t, g) { ruxSRip(X, t, g, 3600, 0.16); },
  ruxCane(X, t, g, o) { aTone(X, t, { f: 640 * ruxSP(o), d: 0.07, peak: 0.34 * g, a: 0.0006, type: 'triangle' }, X.sfx); ruxSClick(X, t, 1.1 * g, 1800); ruxSThud(X, t, 0.75 * g, 165, 0.14); },
  ruxShoe(X, t, g, o) { ruxSClick(X, t, g, 1300 * ruxSP(o)); ruxSThud(X, t, 0.8 * g, 150); aNoise(X, t, 0.09, { type: 'lowpass', f: 1500, f1: 500, ft: 0.08, q: 0.8, a: 0.001, peak: 0.36 * g, d: 0.08 }, X.sfx); },
  ruxShoeBig(X, t, g) { ruxSClick(X, t, 1.1 * g, 1000); ruxSThud(X, t, 1.05 * g, 112, 0.25); aNoise(X, t, 0.16, { type: 'lowpass', f: 1200, f1: 300, ft: 0.14, q: 0.8, a: 0.001, peak: 0.46 * g, d: 0.14 }, X.sfx); },
  ruxGrab(X, t, g) { ruxSClick(X, t, g, 900); ruxSAir(X, t, 0.8 * g, 700, 300, 0.12); },
  ruxBite(X, t, g) { ruxSClick(X, t, 1.2 * g, 2600); ruxSClick(X, t + 0.03, g, 2100); ruxSThud(X, t, 0.8 * g, 140); ruxSSigh(X, t + 0.05, 1.1 * g, 330, 0.34, 0.72); },
  ruxFrame(X, t, g, o) { ruxSPorc(X, t, 1.3 * g, 780 * ruxSP(o), 0.36); ruxSThud(X, t, 0.95 * g, 128, 0.2); ruxSShards(X, t + 0.03, 0.7 * g, 5, 1500); },
  ruxChain(X, t, g) { for (let i = 0; i < 4; i++) ruxSPorc(X, t + i * 0.024, (0.9 - i * 0.16) * g, 1150 + i * 330, 0.12); ruxSThud(X, t, 0.6 * g, 170, 0.12); },
  ruxLinks(X, t, g) { for (let i = 0; i < 9; i++) ruxSPorc(X, t + i * 0.022, (0.32 + (i % 3) * 0.1) * g, 1300 + ((i * 5) % 7) * 170, 0.05); ruxSAir(X, t, 0.7 * g, 900, 2400, 0.2); },
  ruxRug(X, t, g) { ruxSAir(X, t, 1.2 * g, 420, 1200, 0.16); ruxSThud(X, t, 0.7 * g, 120); },
  ruxGavel(X, t, g, o) { aTone(X, t, { f: 420 * ruxSP(o), f1: 300, ft: 0.05, d: 0.12, peak: 0.6 * g, a: 0.0006, type: 'triangle' }, X.sfx); aTone(X, t, { f: 960 * ruxSP(o), d: 0.05, peak: 0.24 * g, a: 0.0006, type: 'sine' }, X.sfx); ruxSThud(X, t, 1.15 * g, 98, 0.32); ruxSClick(X, t, 1.2 * g, 1500); },
  // ---- porcelana e vitrine ----
  ruxPorc(X, t, g, o) { ruxSPorc(X, t, 1.1 * g, 1450 * ruxSP(o)); ruxSClick(X, t, 0.6 * g, 2600); },
  ruxCrack(X, t, g, o) { ruxSPorc(X, t, 1.1 * g, 1150 * ruxSP(o), 0.16); ruxSShards(X, t + 0.02, 1.1 * g, 9, 1650 * ruxSP(o)); ruxSThud(X, t, 0.35 * g, 210, 0.07); },
  ruxGlass(X, t, g, o) { for (let i = 0; i < 4; i++) ruxSPorc(X, t + i * 0.03, (0.5 - i * 0.08) * g, [2093, 2637, 3136, 3951][i] * ruxSP(o), 0.18); },
  ruxKey(X, t, g, o) { ruxSClick(X, t, g, 2600 * ruxSP(o)); ruxSClick(X, t + 0.045, 0.8 * g, 1900 * ruxSP(o)); ruxSPorc(X, t + 0.06, 0.6 * g, 2300 * ruxSP(o), 0.2); },
  // ---- suspiro ----
  ruxSigh(X, t, g, o) { ruxSSigh(X, t, g, 392 * ruxSP(o), 0.3, 1.12); },
  ruxSteal(X, t, g, o) { ruxSSigh(X, t, 1.5 * g, 440 * ruxSP(o), 0.5, 1.5); ruxSPorc(X, t + 0.3, 1.2 * g, 1320 * ruxSP(o), 0.5); },
  ruxSwallow(X, t, g) { ruxSSigh(X, t, 1.3 * g, 520, 0.26, 0.5); ruxSClick(X, t + 0.16, 1.1 * g, 1700); ruxSPorc(X, t + 0.18, g, 1050, 0.3); },
  ruxWear(X, t, g, o) { ruxSClick(X, t, 1.1 * g, 2100); ruxSPorc(X, t, 1.1 * g, 980 * ruxSP(o), 0.24); ruxSSigh(X, t, g, 294 * ruxSP(o), 0.28, 1.5); },
  ruxFuse(X, t, g) { ruxSAir(X, t, 1.1 * g, 300, 2600, 0.24); ruxSPorc(X, t + 0.21, 1.6 * g, 740, 0.6); ruxSPorc(X, t + 0.215, 1.3 * g, 988, 0.5); ruxSThud(X, t + 0.21, g, 110, 0.28); },
  ruxChoir(X, t, g) { for (const [f, d] of [[220, 0], [277, 0.05], [330, 0.1], [440, 0.15]]) ruxSSigh(X, t + d, 0.9 * g, f, 0.7, 1); },
  ruxPan(X, t, g) { ruxSThud(X, t, 1.1 * g, 82, 0.5); for (const f of [523, 659, 784, 1047]) ruxSPorc(X, t, 0.8 * g, f, 0.9); ruxSSigh(X, t, 1.2 * g, 262, 0.9, 1.5); },
  // ---- a Galeria ----
  ruxHall(X, t, g) { for (const [f, d] of [[110, 0], [165, 0.1], [220, 0.2], [262, 0.35], [330, 0.5]]) ruxSSigh(X, t + d, 1.1 * g, f, 1.7, 1.01); for (let i = 0; i < 8; i++) ruxSClick(X, t + 0.1 + i * 0.09, (0.8 - i * 0.07) * g, 1900 - i * 110); ruxSThud(X, t, g, 70, 0.6); },
  ruxGod(X, t, g) { ruxSThud(X, t, 1.1 * g, 104, 0.28); ruxSPorc(X, t, 1.1 * g, 660, 0.4); aNoise(X, t, 0.18, { type: 'lowpass', f: 1900, f1: 400, ft: 0.16, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.16 }, X.sfx); },
  ruxXFinal(X, t, g) { ruxSThud(X, t, 1.3 * g, 68, 0.7); ruxSShards(X, t, 1.5 * g, 16, 1200); ruxSShards(X, t + 0.16, g, 12, 1900); for (const f of [392, 587, 784]) ruxSPorc(X, t, g, f, 1); aNoise(X, t, 0.5, { type: 'lowpass', f: 2600, f1: 200, ft: 0.45, q: 0.8, a: 0.001, peak: 0.6 * g, d: 0.45 }, X.sfx); },
});
