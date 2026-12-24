// Perseguida: sons. A linguagem é a de uma perfumaria: o VIDRO dos frascos (parciais limpas e longas, a nota por
// pétala sobe uma terça a cada casa, a terceira fecha um acorde), a SEDA do véu (ruído passa-banda que corre e estala
// na ponta, como chicote macio), o ÂMBAR das joias (resina quente: um clique abafado com corpo grave, nunca metal), o
// PERFUME (sopro de ar fino, chiado alto e doce que se desfaz) e o salto do sapato (estalo seco e curto no telhado).
// O Convite inspira por 16 quadros (o ar entra antes do pulso). No supremo: os três jardins, a nota de vidro de cada
// arco, a tampa do frasco que fecha e o acorde final.
'use strict';

const psgP = o => (o && o.pitch ? o.pitch : 1);
// as notas do frasco (ré, fá sustenido e lá: a tríade da Perseguida)
const PSG_GLASS_F = [1174.66, 1479.98, 1760];

// o vidro: uma nota limpa com parciais inarmônicas curtas (a borda do frasco)
function psgChime(X, t, g, f, d = 0.9) {
  for (const [m, a, k] of [[1, 0.12, 1], [2.32, 0.045, 0.55], [4.25, 0.022, 0.3], [6.1, 0.01, 0.18]]) aTone(X, t, { f: f * m, d: d * k, peak: a * g, a: 0.0012, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.02, { type: 'highpass', f: 6000, q: 0.7, a: 0.0005, peak: 0.08 * g, d: 0.018 }, X.sfx);
}
// a seda: o tecido que corre no ar (passa-banda que sobe e se abre)
function psgSilk(X, t, g, dur = 0.22, f0 = 900, f1 = 2600) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.85, q: 1.6, a: dur * 0.25, peak: 0.26 * g, d: dur * 0.75 }, X.sfx);
}
// o estalo da ponta do véu (chicote macio: um clique alto e curtíssimo)
function psgSnap(X, t, g) {
  aNoise(X, t, 0.03, { type: 'highpass', f: 3200, q: 1.1, a: 0.0006, peak: 0.42 * g, d: 0.028 }, X.sfx);
  aTone(X, t, { f: 520, f1: 260, ft: 0.04, d: 0.05, peak: 0.16 * g, a: 0.0008, type: 'triangle' }, X.sfx);
}
// o âmbar: resina dura e quente (clique abafado, corpo grave curto)
function psgResin(X, t, g, f = 900) {
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 1.8, q: 2.2, a: 0.0008, peak: 0.36 * g, d: 0.028 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.55, ft: 0.06, d: 0.09, peak: 0.24 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: 150, f1: 90, ft: 0.08, d: 0.12, peak: 0.34 * g, a: 0.001 }, X.sfx);
}
// o perfume: o sopro fino e doce que se desfaz
function psgMist(X, t, g, dur = 0.4, f = 5200) {
  aNoise(X, t, dur, { type: 'highpass', f, f1: f * 1.3, ft: dur, q: 0.6, a: dur * 0.3, peak: 0.12 * g, d: dur * 0.7 }, X.sfx);
  aNoise(X, t, dur, { type: 'bandpass', f: 1800, q: 0.8, a: dur * 0.4, peak: 0.05 * g, d: dur * 0.6 }, X.sfx);
}
// o golpe no corpo: o baque macio que dá peso a tudo (ela não é de bater forte, mas o acerto não pode ser mudo)
function psgThud(X, t, g, f = 140) {
  aTone(X, t, { f, f1: f * 0.45, ft: 0.09, d: 0.14, peak: 0.55 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 1200, q: 0.8, a: 0.001, peak: 0.24 * g, d: 0.05 }, X.sfx);
}

Object.assign(SFX, {
  // a nota de uma pétala (pitch escolhe a casa: 1, 1,26 e 1,5)
  psgGlass(X, t, g, o) { psgChime(X, t, g, PSG_GLASS_F[0] * psgP(o), 1.1); },
  // a terceira pétala: as três notas juntas (o acorde) e o brilho do ar
  psgChord(X, t, g) {
    for (let i = 0; i < 3; i++) psgChime(X, t + i * 0.035, (0.9 - i * 0.1) * g, PSG_GLASS_F[i], 1.6);
    psgMist(X, t + 0.05, 0.6 * g, 0.6, 6400);
  },
  // as pétalas caem: as três notas descendo, abafadas
  psgExpire(X, t, g) { for (let i = 0; i < 3; i++) aTone(X, t + i * 0.07, { f: PSG_GLASS_F[2 - i] * 0.5, d: 0.3, peak: 0.07 * g, a: 0.004, type: 'sine', lp: 1800 }, X.sfx); },
  // o Convite: a inspiração de 16 quadros (o ar entra, sobe e prende)
  psgInhale(X, t, g) {
    aNoise(X, t, 0.27, { type: 'bandpass', f: 500, f1: 2400, ft: 0.26, q: 1.4, a: 0.2, peak: 0.24 * g, d: 0.08 }, X.sfx);
    aNoise(X, t, 0.27, { type: 'highpass', f: 4000, f1: 7000, ft: 0.26, q: 0.6, a: 0.22, peak: 0.08 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 196, f1: 392, ft: 0.26, d: 0.06, peak: 0.05 * g, a: 0.22, type: 'sine' }, X.sfx);
  },
  // o pulso: o ar solto de uma vez e o puxão do perfume
  psgPulseHit(X, t, g) {
    psgThud(X, t, 0.8 * g, 120);
    aNoise(X, t, 0.35, { type: 'bandpass', f: 2600, f1: 600, ft: 0.3, q: 1.2, a: 0.004, peak: 0.3 * g, d: 0.3 }, X.sfx);
    psgChime(X, t + 0.01, 0.5 * g, PSG_GLASS_F[0] * 0.5, 0.7);
  },
  // o rival vindo pelo chão: o fio de seda que corre
  psgPull(X, t, g) { psgSilk(X, t, g, 0.34, 1600, 500); aTone(X, t, { f: 880, f1: 440, ft: 0.3, d: 0.3, peak: 0.04 * g, a: 0.01, type: 'sine' }, X.sfx); },
  // impactos dos golpes de base
  psgSilkHit(X, t, g, o) { psgSnap(X, t, g); psgThud(X, t, 0.6 * g, 170 * psgP(o)); psgSilk(X, t, 0.3 * g, 0.12, 2400, 1200); },
  psgAmberHit(X, t, g) { psgResin(X, t, g, 860); psgThud(X, t + 0.005, 0.7 * g, 130); psgChime(X, t + 0.01, 0.25 * g, 2200, 0.35); },
  psgVeilCrack(X, t, g) { psgSnap(X, t, 1.1 * g); psgSnap(X, t + 0.03, 0.5 * g); psgThud(X, t, 0.55 * g, 150); psgSilk(X, t, 0.4 * g, 0.16, 3000, 1400); },
  psgSatin(X, t, g) { psgSilk(X, t, g, 0.28, 600, 1800); psgThud(X, t + 0.04, 0.45 * g, 160); },
  psgFountain(X, t, g) { psgThud(X, t, 0.6 * g, 150); psgMist(X, t, 0.9 * g, 0.5, 4600); for (let i = 0; i < 3; i++) psgChime(X, t + 0.04 + i * 0.05, 0.12 * g, PSG_GLASS_F[i] * 2, 0.4); },
  psgKick(X, t, g, o) { psgThud(X, t, g, 150 * psgP(o)); psgSilk(X, t - 0.02, 0.5 * g, 0.14, 700, 1700); aNoise(X, t, 0.03, { type: 'bandpass', f: 1600, q: 2, a: 0.0008, peak: 0.24 * g, d: 0.028 }, X.sfx); },
  psgSweep(X, t, g) { psgSilk(X, t, g, 0.3, 400, 1400); aNoise(X, t + 0.06, 0.2, { brown: true, type: 'lowpass', f: 900, q: 0.7, a: 0.01, peak: 0.3 * g, d: 0.18 }, X.sfx); psgThud(X, t + 0.08, 0.5 * g, 130); },
  // o beijo: o estalinho dos lábios ao soprar, e o acerto (o estalo de vidro e o sopro)
  psgKissBlow(X, t, g) { aNoise(X, t, 0.04, { type: 'bandpass', f: 1400, q: 3, a: 0.0006, peak: 0.24 * g, d: 0.035 }, X.sfx); psgMist(X, t + 0.03, 0.5 * g, 0.35, 3800); },
  psgKissHit(X, t, g) { psgChime(X, t, 0.8 * g, PSG_GLASS_F[1], 0.7); psgThud(X, t, 0.45 * g, 200); psgMist(X, t, 0.5 * g, 0.3, 5000); },
  psgThread(X, t, g) { psgSilk(X, t, g, 0.16, 1800, 4200); aTone(X, t + 0.1, { f: 740, f1: 700, ft: 0.2, d: 0.25, peak: 0.06 * g, a: 0.002, type: 'triangle' }, X.sfx); psgSnap(X, t + 0.12, 0.8 * g); },
  psgCloud(X, t, g) { psgMist(X, t, g, 0.55, 3000); aNoise(X, t, 0.3, { type: 'lowpass', f: 700, q: 0.6, a: 0.04, peak: 0.12 * g, d: 0.25 }, X.sfx); },
  psgRise(X, t, g) { psgSilk(X, t, g, 0.26, 500, 3200); psgSnap(X, t + 0.18, 0.6 * g); },
  psgClasp(X, t, g) { psgResin(X, t, g, 980); psgResin(X, t + 0.012, 0.8 * g, 760); psgThud(X, t, 0.7 * g, 110); },
  psgDive(X, t, g) { psgSilk(X, t, 0.7 * g, 0.2, 2400, 700); psgThud(X, t + 0.06, g, 120); psgMist(X, t + 0.08, 0.4 * g, 0.4, 4200); },
  psgStomp(X, t, g) { aNoise(X, t, 0.025, { type: 'bandpass', f: 2200, q: 2.4, a: 0.0005, peak: 0.36 * g, d: 0.02 }, X.sfx); psgThud(X, t, 0.75 * g, 110); },
  // passos e gestos (mvfx): o salto no telhado, a palma, o véu que abre
  psgStep(X, t, g) { aNoise(X, t, 0.02, { type: 'bandpass', f: 2600, q: 3, a: 0.0004, peak: 0.24 * g, d: 0.018 }, X.sfx); },
  psgWhoosh(X, t, g, o) { psgSilk(X, t, g, 0.2, 700 * psgP(o), 2000 * psgP(o)); },
  // o supremo: o véu que abre a passagem, a nota de cada arco, a tampa do frasco e o acorde
  psgXOpen(X, t, g) { psgSilk(X, t, g, 0.5, 400, 3000); psgChime(X, t + 0.2, 0.7 * g, PSG_GLASS_F[0] * 0.5, 2); psgMist(X, t + 0.1, 0.6 * g, 0.9, 4200); },
  psgXArc(X, t, g, o) { psgChime(X, t, g, PSG_GLASS_F[0] * psgP(o), 1.5); psgSnap(X, t, 0.6 * g); psgThud(X, t, 0.5 * g, 140); },
  psgXFinal(X, t, g) {
    // a tampa: o estalo da rolha de vidro e o baque
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1900, q: 4, a: 0.0006, peak: 0.5 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 90, f1: 34, ft: 0.35, d: 0.5, peak: 0.85 * g, a: 0.002 }, X.sfx);
    for (let i = 0; i < 3; i++) psgChime(X, t + 0.06 + i * 0.05, (0.9 - i * 0.12) * g, PSG_GLASS_F[i] * 0.5, 2.4);
    psgMist(X, t + 0.05, 0.7 * g, 1.2, 4400);
  },
});
