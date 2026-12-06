// Constantino (motor 4.5): sons. Cada palavra é um sussurro em formantes com as sílabas dela (IG-nis, VA-de...); na frase,
// as duas com eco. Latão da tampa, pedra do isqueiro, chama, giz, grãos de sal, vidro e chiado, anel de fumaça, o braço do
// demônio, os fantasmas (vento frio em acorde), a tosse e a briga de bar.
'use strict';

const trqP = o => (o && o.pitch ? o.pitch : 1);
// as vogais do sussurro: dois formantes (Hz)
const TRQ_VOGAL = { a: [760, 1250], e: [470, 1900], i: [310, 2300], o: [520, 920], u: [360, 820] };
// sílabas: [consoante, vogal, consoante final]
const TRQ_SILABAS = {
  IGNIS: [['', 'i', 'g'], ['n', 'i', 's']], SAL: [['s', 'a', 'l']], FUMUS: [['f', 'u', ''], ['m', 'u', 's']], AQUA: [['', 'a', ''], ['k', 'u', 'a']],
  VADE: [['v', 'a', ''], ['d', 'e', '']], SURGE: [['s', 'u', 'r'], ['j', 'e', '']], RETRO: [['r', 'e', ''], ['t', 'r', 'o']],
};
function trqConsoante(X, t, c, g) {
  if (!c) return 0;
  if (c === 's' || c === 'j') { aNoise(X, t, 0.09, { type: 'highpass', f: c === 's' ? 5200 : 3200, q: 0.8, a: 0.01, peak: 0.16 * g, d: 0.08 }, X.sfx); return 0.07; }
  if (c === 'f' || c === 'v') { aNoise(X, t, 0.07, { type: 'bandpass', f: 2600, q: 0.7, a: 0.01, peak: 0.1 * g, d: 0.06 }, X.sfx); return 0.05; }
  if (c === 'r') { for (let k = 0; k < 3; k++) aNoise(X, t + k * 0.018, 0.015, { type: 'bandpass', f: 1400, q: 1.2, a: 0.002, peak: 0.12 * g, d: 0.012 }, X.sfx); return 0.05; }
  if (c === 'l' || c === 'm' || c === 'n') { aNoise(X, t, 0.06, { type: 'lowpass', f: 700, q: 0.8, a: 0.01, peak: 0.1 * g, d: 0.05 }, X.sfx); return 0.04; }
  aNoise(X, t, 0.025, { type: 'bandpass', f: c === 'k' || c === 'g' ? 1800 : 3600, q: 1.4, a: 0.001, peak: 0.22 * g, d: 0.02 }, X.sfx); return 0.03;
}
function trqSilaba(X, t, sil, g, p, tonica) {
  const [c0, v, c1] = sil, dt = trqConsoante(X, t, c0, g), F = TRQ_VOGAL[v] || TRQ_VOGAL.a, d = tonica ? 0.15 : 0.1;
  aNoise(X, t + dt, d, { type: 'bandpass', f: F[0] * p, f1: F[0] * p * 0.94, ft: d, q: 6, a: 0.02, peak: 0.36 * g, d }, X.sfx);
  aNoise(X, t + dt, d, { type: 'bandpass', f: F[1] * p, f1: F[1] * p * 0.92, ft: d, q: 8, a: 0.02, peak: 0.22 * g, d }, X.sfx);
  trqConsoante(X, t + dt + d * 0.8, c1, g * 0.8);
  return dt + d + 0.03;
}
function trqDiz(X, t, word, g, o) {
  const sil = TRQ_SILABAS[word] || TRQ_SILABAS.SAL, p = trqP(o) * 0.96;
  let tt = t + (o && o.delay ? o.delay : 0);
  sil.forEach((s, i) => { tt += trqSilaba(X, tt, s, g, p * (i === 0 ? 1.04 : 0.96), i === 0); });
  return tt;
}
// madeira, metal e pano da briga
function trqSeco(X, t, g, f = 900, d = 0.08) {
  aNoise(X, t, d, { type: 'bandpass', f, f1: f * 0.45, ft: d * 0.8, q: 1, a: 0.001, peak: 0.42 * g, d: d * 0.9 }, X.sfx);
  aTone(X, t, { f: 120, f1: 70, ft: d, d: d * 1.2, peak: 0.24 * g, a: 0.001 }, X.sfx);
}
function trqLatao(X, t, g, f = 2400) {
  aTone(X, t, { f, d: 0.05, peak: 0.12 * g, a: 0.0005, type: 'square', lp: 5000 }, X.sfx);
  aTone(X, t, { f: f * 1.47, d: 0.08, peak: 0.07 * g, a: 0.0005, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.02, { type: 'highpass', f: 6000, q: 0.7, a: 0.0004, peak: 0.16 * g, d: 0.018 }, X.sfx);
}
function trqSopro(X, t, g, f = 600, d = 0.3, f1) { aNoise(X, t, d, { type: 'bandpass', f, f1: f1 || f * 0.6, ft: d, q: 2.2, a: 0.04, peak: 0.3 * g, d }, X.sfx); }
function trqGraos(X, t, g, n = 10, d = 0.22) { for (let k = 0; k < n; k++) aNoise(X, t + k * d / n + (k % 3) * 0.004, 0.012, { type: 'highpass', f: 5200 + (k % 4) * 600, q: 1, a: 0.0005, peak: 0.12 * g, d: 0.01 }, X.sfx); }
function trqFogo(X, t, g, d = 0.4, f = 500) { aNoise(X, t, d, { brown: true, type: 'lowpass', f, f1: f * 1.8, ft: d, q: 0.7, a: 0.03, peak: 0.36 * g, d }, X.sfx); aNoise(X, t, d * 0.7, { type: 'bandpass', f: 2400, q: 0.6, a: 0.02, peak: 0.08 * g, d: d * 0.6 }, X.sfx); }

Object.assign(SFX, {
  // ---- as palavras ----
  trqVoz(X, t, g, o) { const end = trqDiz(X, t, (o && o.word) || 'SAL', g, o); if (o && o.echo) trqDiz(X, end + 0.04, o.word, g * 0.35, Object.assign({}, o, { delay: 0 })); },
  trqVozB(X, t, g, o) { SFX.trqVoz(X, t, g, o); },
  trqGiz(X, t, g) { for (let k = 0; k < 7; k++) aNoise(X, t + k * 0.018, 0.016, { type: 'bandpass', f: 3800 + (k % 3) * 900, q: 2.2, a: 0.0005, peak: 0.13 * g, d: 0.014 }, X.sfx); },
  trqGizHit(X, t, g) { trqSeco(X, t, g, 1400, 0.07); SFX.trqGiz(X, t + 0.01, g * 0.8); },
  trqMarca(X, t, g) { SFX.trqGiz(X, t, g); trqSopro(X, t + 0.05, g * 0.5, 900, 0.18); },
  trqVolta(X, t, g) { trqSeco(X, t, g * 1.2, 700, 0.14); SFX.trqGiz(X, t + 0.02, g); aTone(X, t, { f: 220, f1: 110, ft: 0.3, d: 0.34, peak: 0.18 * g, a: 0.005, type: 'triangle' }, X.sfx); },
  // ---- o cigarro e o isqueiro ----
  trqTampa(X, t, g, o) { trqLatao(X, t, g, 2400 * trqP(o)); trqLatao(X, t + 0.045, g * 0.6, 2900 * trqP(o)); },
  trqTampaForte(X, t, g) { trqLatao(X, t, g * 1.3, 2100); trqSeco(X, t, g, 900, 0.1); },
  trqPedra(X, t, g) { aNoise(X, t, 0.06, { type: 'bandpass', f: 3000, f1: 1500, ft: 0.05, q: 1.6, a: 0.002, peak: 0.24 * g, d: 0.05 }, X.sfx); trqGraos(X, t + 0.03, g * 0.6, 5, 0.06); },
  trqAcende(X, t, g) { SFX.trqPedra(X, t, g * 0.8); trqFogo(X, t + 0.05, g * 0.7, 0.35, 600); },
  trqChama(X, t, g) { trqFogo(X, t, g, 0.3, 700); },
  trqChamaLambe(X, t, g) { trqFogo(X, t, g * 0.6, 0.18, 900); },
  trqMacarico(X, t, g) { trqFogo(X, t, g, 0.5, 400); aNoise(X, t, 0.4, { type: 'bandpass', f: 1200, f1: 2600, ft: 0.4, q: 1.4, a: 0.05, peak: 0.12 * g, d: 0.38 }, X.sfx); },
  trqEstalo(X, t, g) { trqFogo(X, t, g * 0.6, 0.2, 700); trqSeco(X, t + 0.02, g * 0.6, 2400, 0.04); },
  trqTraga(X, t, g) { trqSopro(X, t, g * 0.5, 1800, 0.22, 2400); aNoise(X, t + 0.08, 0.1, { type: 'highpass', f: 4000, q: 0.7, a: 0.01, peak: 0.05 * g, d: 0.09 }, X.sfx); },
  trqTosse(X, t, g) { for (let k = 0; k < 2; k++) { aNoise(X, t + k * 0.2, 0.12, { type: 'bandpass', f: 520, f1: 380, ft: 0.1, q: 2, a: 0.006, peak: 0.3 * g, d: 0.11 }, X.sfx); aTone(X, t + k * 0.2, { f: 150, f1: 110, ft: 0.1, d: 0.1, peak: 0.08 * g, a: 0.004 }, X.sfx); } },
  trqBituca(X, t, g) { trqSopro(X, t, g * 0.4, 1600, 0.12); trqGraos(X, t + 0.05, g * 0.4, 4, 0.05); },
  trqCinza(X, t, g) { trqGraos(X, t, g * 0.5, 6, 0.2); },
  trqBolsos(X, t, g) { for (let k = 0; k < 4; k++) aNoise(X, t + k * 0.09, 0.06, { type: 'bandpass', f: 900 + k * 200, q: 0.9, a: 0.01, peak: 0.16 * g, d: 0.05 }, X.sfx); },
  trqCaneta(X, t, g) { for (let k = 0; k < 5; k++) aNoise(X, t + k * 0.05, 0.04, { type: 'bandpass', f: 4200, f1: 3000, ft: 0.04, q: 3, a: 0.004, peak: 0.08 * g, d: 0.035 }, X.sfx); },
  // ---- sal, água, fumaça ----
  trqSalPitada(X, t, g) { trqGraos(X, t, g, 9, 0.18); },
  trqSalGraos(X, t, g) { trqGraos(X, t, g * 1.2, 16, 0.4); },
  trqSalChia(X, t, g) { trqGraos(X, t, g, 8, 0.2); trqFogo(X, t + 0.04, g * 0.4, 0.2, 1500); },
  trqCristal(X, t, g) { aTone(X, t, { f: 2800, d: 0.18, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx); aTone(X, t + 0.02, { f: 4100, d: 0.14, peak: 0.06 * g, a: 0.001 }, X.sfx); trqSeco(X, t, g * 0.8, 2200, 0.05); },
  trqVidro(X, t, g) { for (let k = 0; k < 4; k++) aTone(X, t + k * 0.015, { f: 3200 + k * 700, d: 0.12, peak: 0.06 * g, a: 0.0005, type: 'sine' }, X.sfx); aNoise(X, t, 0.1, { type: 'highpass', f: 4800, q: 0.8, a: 0.001, peak: 0.2 * g, d: 0.09 }, X.sfx); },
  trqChiado(X, t, g) { aNoise(X, t, 0.35, { type: 'highpass', f: 3800, f1: 6000, ft: 0.3, q: 0.8, a: 0.02, peak: 0.16 * g, d: 0.33 }, X.sfx); },
  trqMarulho(X, t, g) { aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 600, f1: 1400, ft: 0.25, q: 0.8, a: 0.06, peak: 0.3 * g, d: 0.45 }, X.sfx); SFX.trqChiado(X, t + 0.1, g * 0.5); },
  trqJato(X, t, g) { aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 2200, ft: 0.35, q: 0.9, a: 0.02, peak: 0.36 * g, d: 0.48 }, X.sfx); SFX.trqChiado(X, t + 0.1, g * 0.6); },
  trqRespingo(X, t, g) { for (let k = 0; k < 4; k++) aNoise(X, t + k * 0.03, 0.04, { type: 'bandpass', f: 1800 + k * 500, q: 2, a: 0.002, peak: 0.16 * g, d: 0.035 }, X.sfx); SFX.trqChiado(X, t + 0.06, g * 0.7); },
  trqAnel(X, t, g) { trqSopro(X, t, g, 420, 0.25, 260); aTone(X, t, { f: 180, f1: 130, ft: 0.2, d: 0.22, peak: 0.07 * g, a: 0.02 }, X.sfx); },
  trqAperta(X, t, g) { SFX.trqAnel(X, t, g * 0.7); aNoise(X, t + 0.08, 0.2, { type: 'bandpass', f: 700, f1: 1400, ft: 0.2, q: 3, a: 0.02, peak: 0.14 * g, d: 0.18 }, X.sfx); },
  trqSoproVolta(X, t, g) { trqSopro(X, t, g, 260, 0.3, 520); },
  // ---- o braço do demônio e os fantasmas ----
  trqBraco(X, t, g) { aTone(X, t, { f: 70, f1: 48, ft: 0.4, d: 0.45, peak: 0.24 * g, a: 0.02, type: 'sawtooth', lp: 380 }, X.sfx); aNoise(X, t, 0.25, { brown: true, type: 'lowpass', f: 300, q: 0.7, a: 0.004, peak: 0.36 * g, d: 0.22 }, X.sfx); },
  trqFantasma(X, t, g) { for (const [f, k] of [[392, 0], [466, 0.04], [587, 0.08]]) aTone(X, t + k, { f, f1: f * 0.98, ft: 0.6, d: 0.6, peak: 0.04 * g, a: 0.15, type: 'sine' }, X.sfx); trqSopro(X, t, g * 0.5, 1100, 0.6, 700); },
  // ---- a briga ----
  trqSoco(X, t, g) { trqSeco(X, t, g, 900, 0.07); },
  trqSocoForte(X, t, g) { trqSeco(X, t, g * 1.3, 650, 0.12); },
  trqTapa(X, t, g) { aNoise(X, t, 0.05, { type: 'highpass', f: 2200, q: 0.8, a: 0.001, peak: 0.34 * g, d: 0.045 }, X.sfx); },
  trqCotovelo(X, t, g) { trqSeco(X, t, g, 1100, 0.06); },
  trqOmbrada(X, t, g) { trqSeco(X, t, g * 1.2, 500, 0.14); aNoise(X, t, 0.12, { type: 'bandpass', f: 800, q: 0.8, a: 0.004, peak: 0.12 * g, d: 0.1 }, X.sfx); },
  trqChute(X, t, g) { trqSeco(X, t, g, 760, 0.08); },
  trqChuteForte(X, t, g) { trqSeco(X, t, g * 1.3, 540, 0.14); },
  trqJoelho(X, t, g) { trqSeco(X, t, g, 600, 0.1); },
  trqPisao(X, t, g) { trqSeco(X, t, g * 1.1, 420, 0.1); },
  trqRasteira(X, t, g) { aNoise(X, t, 0.14, { type: 'bandpass', f: 1300, f1: 500, ft: 0.12, q: 0.8, a: 0.004, peak: 0.28 * g, d: 0.12 }, X.sfx); },
  trqLata(X, t, g) { trqSeco(X, t, g, 900, 0.08); aTone(X, t, { f: 620, d: 0.25, peak: 0.07 * g, a: 0.001, type: 'triangle' }, X.sfx); aTone(X, t, { f: 930, d: 0.18, peak: 0.05 * g, a: 0.001 }, X.sfx); },
  trqPano(X, t, g) { aNoise(X, t, 0.12, { type: 'bandpass', f: 1100, f1: 700, ft: 0.1, q: 0.7, a: 0.01, peak: 0.16 * g, d: 0.1 }, X.sfx); },
  trqPasso(X, t, g) { aNoise(X, t, 0.05, { type: 'lowpass', f: 900, q: 0.7, a: 0.002, peak: 0.12 * g, d: 0.04 }, X.sfx); },
  trqMoeda(X, t, g) { aTone(X, t, { f: 3300, d: 0.25, peak: 0.07 * g, a: 0.0006 }, X.sfx); aTone(X, t + 0.07, { f: 3900, d: 0.2, peak: 0.05 * g, a: 0.0006 }, X.sfx); },
  trqTombo(X, t, g) { trqSeco(X, t, g * 1.2, 380, 0.16); },
  trqEstoura(X, t, g) { trqSeco(X, t, g * 1.3, 500, 0.14); trqFogo(X, t, g * 0.7, 0.3, 500); SFX.trqGiz(X, t, g * 0.6); },
  trqRajada(X, t, g) { trqFogo(X, t, g * 1.2, 0.45, 450); trqSeco(X, t, g, 600, 0.1); },
  trqAgarra(X, t, g) { SFX.trqPano(X, t, g); trqSeco(X, t, g * 0.6, 1000, 0.05); },
  trqGrito(X, t, g) { trqDiz(X, t, 'VADE', g * 1.3, { pitch: 0.92 }); trqDiz(X, t + 0.32, 'RETRO', g * 1.5, { pitch: 0.88 }); trqSeco(X, t + 0.62, g * 1.2, 420, 0.16); },
  // ---- o supremo ----
  trqAperto(X, t, g) { SFX.trqPano(X, t, g * 0.6); SFX.trqGiz(X, t + 0.05, g * 0.8); },
  trqXPena(X, t, g) { SFX.trqCaneta(X, t, g * 1.2); },
  trqXGarra(X, t, g) { SFX.trqBraco(X, t, g); trqSeco(X, t, g, 800, 0.08); },
  trqXLivro(X, t, g) { trqSeco(X, t, g * 1.3, 300, 0.18); aNoise(X, t, 0.1, { type: 'bandpass', f: 1600, q: 0.8, a: 0.002, peak: 0.16 * g, d: 0.08 }, X.sfx); },
  trqXBocas(X, t, g) { for (let k = 0; k < 3; k++) aTone(X, t + k * 0.06, { f: 90 - k * 10, f1: 55, ft: 0.25, d: 0.28, peak: 0.16 * g, a: 0.01, type: 'sawtooth', lp: 500 }, X.sfx); trqSeco(X, t, g, 700, 0.1); },
  trqXCinza(X, t, g) { aNoise(X, t, 0.6, { type: 'bandpass', f: 1800, f1: 600, ft: 0.6, q: 0.8, a: 0.02, peak: 0.24 * g, d: 0.58 }, X.sfx); trqSeco(X, t, g, 500, 0.1); },
  trqXAgarra(X, t, g) { SFX.trqXBocas(X, t, g); SFX.trqFantasma(X, t, g * 0.6); },
  trqXFinal(X, t, g) { trqSeco(X, t, g * 1.6, 220, 0.4); aNoise(X, t, 0.8, { brown: true, type: 'lowpass', f: 300, q: 0.7, a: 0.01, peak: 0.5 * g, d: 0.75 }, X.sfx); },
  trqXQueima(X, t, g) { trqFogo(X, t, g, 0.6, 600); SFX.trqCaneta(X, t, g * 0.4); },
});
