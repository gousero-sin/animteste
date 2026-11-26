// Chapeuzinho Verde (versão final): sons.
// A floresta e a lua: FOLHAS (o farfalhar curto de papel verde), SINOS DE VIDRO (as meias-luas prata), a CAIXINHA DE
// MÚSICA da avó (o eco de lembrança: uma nota quando nasce, a frase quando firma, a frase de trás para frente quando
// quebra), MADEIRA que range (as raízes, a Árvore Primordial) e a VOZ da Custódia (formantes de uma recitação, sem letra).
// A Amora mia e bufa. No supremo: o drone grave da lua negra, os espíritos (um coro de sopro) e a explosão final.
'use strict';

const chvP = o => (o && o.pitch ? o.pitch : 1);
// a frase da caixinha de música (lá menor, cinco notas): a canção da avó
const CHV_TUNE = [880, 1046.5, 1318.5, 1174.7, 987.8];
// um sino de vidro: o tom puro com o harmônico inarmônico que dá o brilho
function chvChime(X, t, g, f, d = 0.6) {
  aTone(X, t, { f, d, peak: 0.12 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: d * 0.5, peak: 0.05 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 5.4, d: d * 0.2, peak: 0.02 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// a nota da caixinha de música: o dente de metal (ataque seco) e a ressonância curta
function chvBox(X, t, g, f, d = 0.45) {
  aTone(X, t, { f, d, peak: 0.1 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 4.1, d: 0.06, peak: 0.04 * g, a: 0.0005, type: 'sine' }, X.sfx);
}
// o farfalhar: ruído passa-banda curto em rajadas
function chvRustle(X, t, g, n = 3, f = 3200, gap = 0.035) {
  for (let i = 0; i < n; i++) aNoise(X, t + i * gap, 0.05, { type: 'bandpass', f: f * (1 - i * 0.08), q: 1.6, a: 0.002, peak: 0.2 * g * (1 - i * 0.15), d: 0.045 }, X.sfx);
}
// madeira que range: um tom grave com a frequência tremendo e o atrito por cima
function chvCreak(X, t, g, f = 120, d = 0.4) {
  aTone(X, t, { f, f1: f * 0.7, ft: d, d, peak: 0.22 * g, a: 0.02, type: 'sawtooth' }, X.sfx);
  aNoise(X, t, d, { type: 'bandpass', f: 600, f1: 300, ft: d, q: 4, a: 0.02, peak: 0.12 * g, d: d * 0.8 }, X.sfx);
}
// uma vogal cantada (formantes): a recitação da Custódia e o coro dos espíritos
function chvVowel(X, t, g, f, fa, fb, d) {
  aTone(X, t, { f, d, peak: 0.05 * g, a: 0.08, type: 'sawtooth' }, X.sfx);
  aNoise(X, t, d, { type: 'bandpass', f: fa, q: 9, a: 0.08, peak: 0.08 * g, d: d * 0.9 }, X.sfx);
  aNoise(X, t, d, { type: 'bandpass', f: fb, q: 9, a: 0.08, peak: 0.05 * g, d: d * 0.9 }, X.sfx);
}
// o baque da bota de couro
function chvThump(X, t, g, f = 150) {
  aTone(X, t, { f: f * 1.5, f1: f, ft: 0.04, d: 0.12, peak: 0.45 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.06, { brown: true, type: 'lowpass', f: 900, q: 0.7, a: 0.001, peak: 0.3 * g, d: 0.05 }, X.sfx);
}

Object.assign(SFX, {
  // a palma de folha: farfalhar e o sino curto da lâmina de luz
  chvLeaf(X, t, g, o) { chvRustle(X, t, g, 3, 3400 * chvP(o)); chvChime(X, t + 0.01, g * 0.6, 1568 * chvP(o), 0.25); },
  // o lírio: duas notas de vidro que sobem
  chvLily(X, t, g, o) { chvChime(X, t, g * 0.8, 1318.5 * chvP(o), 0.35); chvChime(X, t + 0.05, g * 0.6, 1975.5 * chvP(o), 0.3); chvRustle(X, t, g * 0.5, 2, 4200); },
  // o círculo rúnico: o zumbido que gira e o acorde de vidro
  chvRune(X, t, g, o) {
    aTone(X, t, { f: 220 * chvP(o), f1: 330 * chvP(o), ft: 0.2, d: 0.35, peak: 0.16 * g, a: 0.01, type: 'triangle' }, X.sfx);
    for (const [i, f] of [[0, 659.3], [1, 987.8], [2, 1318.5]]) chvChime(X, t + i * 0.02, g * 0.6, f * chvP(o), 0.4);
  },
  // a bota de cadarço: baque de couro e o tilintar das fivelas
  chvBoot(X, t, g, o) { chvThump(X, t, g, 140 * chvP(o)); chvChime(X, t + 0.02, g * 0.3, 2637 * chvP(o), 0.08); },
  // a crescente: o sopro afiado e o sino prata
  chvBlade(X, t, g, o) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 1800, f1: 5200, ft: 0.18, q: 1.2, a: 0.01, peak: 0.24 * g, d: 0.18 }, X.sfx);
    chvChime(X, t + 0.03, g, 1760 * chvP(o), 0.55); chvChime(X, t + 0.05, g * 0.5, 2349.3 * chvP(o), 0.4);
  },
  // a crescente negra: o mesmo sino, um tom abaixo, com o grave da lua negra
  chvBladeEcl(X, t, g, o) {
    SFX.chvBlade(X, t, g * 0.8, { pitch: 0.75 * chvP(o) });
    aTone(X, t, { f: 82, f1: 55, ft: 0.3, d: 0.4, peak: 0.25 * g, a: 0.01, type: 'sine' }, X.sfx);
  },
  // os passos: o corpo vira folhas (rajada longa de farfalhar) e refaz
  chvLeafStep(X, t, g) { chvRustle(X, t, g, 6, 2800, 0.03); chvChime(X, t + 0.2, g * 0.5, 2093, 0.3); },
  // as raízes: madeira que range e a terra que estala
  chvRoot(X, t, g, o) {
    chvCreak(X, t, g, 110 * chvP(o), 0.35);
    aNoise(X, t + 0.05, 0.12, { brown: true, type: 'lowpass', f: 500, q: 0.8, a: 0.002, peak: 0.4 * g, d: 0.1 }, X.sfx);
  },
  // a maré de luar: um sopro largo que sobe e as meias-luas tilintando no alto
  chvTide(X, t, g) {
    aNoise(X, t, 0.6, { type: 'bandpass', f: 400, f1: 2400, ft: 0.4, q: 0.7, a: 0.05, peak: 0.28 * g, d: 0.5 }, X.sfx);
    for (let i = 0; i < 5; i++) chvChime(X, t + 0.15 + i * 0.05, g * 0.4, [1046.5, 1318.5, 1568, 2093, 2637][i], 0.4);
  },
  // "Luna viridis, custodia aeternum": quatro sílabas cantadas e a cúpula fechando (vidro)
  chvWard(X, t, g) {
    [[0, 220, 700, 1200], [0.16, 247, 400, 2000], [0.32, 220, 600, 1000], [0.5, 196, 300, 870]].forEach(([dt, f, a, b]) => chvVowel(X, t + dt, g, f, a, b, 0.2));
    for (let i = 0; i < 3; i++) chvChime(X, t + 0.66 + i * 0.04, g * 0.6, [1318.5, 1760, 2637][i], 0.7);
  },
  // a cúpula segura um golpe: vidro grosso que soa
  chvWardHit(X, t, g) { chvChime(X, t, g, 880, 0.5); aNoise(X, t, 0.05, { type: 'highpass', f: 3000, q: 0.7, a: 0.001, peak: 0.25 * g, d: 0.04 }, X.sfx); },
  // a cúpula racha
  chvWardCrack(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.025, 0.04, { type: 'highpass', f: 2600 + i * 600, q: 0.8, a: 0.0005, peak: 0.3 * g, d: 0.035 }, X.sfx);
    chvChime(X, t + 0.04, g * 0.6, 698.5, 0.4);
  },
  // o eco nasce: uma nota da caixinha
  chvEcho(X, t, g) { chvBox(X, t, g * 1.2, CHV_TUNE[0], 0.7); },
  // o eco firma: a frase inteira
  chvEchoKeep(X, t, g) { CHV_TUNE.forEach((f, i) => chvBox(X, t + i * 0.11, g, f, 0.5)); chvChime(X, t + 0.55, g * 0.4, 1760, 0.8); },
  // o eco quebra: vidro e a frase de trás para frente, desafinando
  chvEchoBreak(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.018, 0.05, { type: 'highpass', f: 3500 + i * 500, q: 0.6, a: 0.0005, peak: 0.28 * g, d: 0.04 }, X.sfx);
    CHV_TUNE.slice().reverse().forEach((f, i) => chvBox(X, t + 0.08 + i * 0.07, g * (1 - i * 0.12), f * (1 - i * 0.025), 0.35));
  },
  // o florescer: o tapete de lírios brotando (cordas de vidro em arpejo) e o farfalhar
  chvBloom(X, t, g) { [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => chvChime(X, t + i * 0.06, g * 0.7, f, 0.9)); chvRustle(X, t, g * 0.6, 4, 3000); },
  // a oferenda: a madeira da Árvore range e um sino grave
  chvOffer(X, t, g) {
    chvCreak(X, t, g, 70, 1.1);
    aTone(X, t + 0.5, { f: 98, d: 2.2, peak: 0.35 * g, a: 0.005, type: 'sine' }, X.sfx);
    aTone(X, t + 0.5, { f: 98 * 2.76, d: 1.2, peak: 0.1 * g, a: 0.005, type: 'sine' }, X.sfx);
  },
  // o medalhão: a areia da ampulheta escorrendo e parando, e o acorde da avó
  chvMedal(X, t, g) {
    aNoise(X, t, 0.5, { type: 'highpass', f: 5000, f1: 2000, ft: 0.5, q: 0.5, a: 0.02, peak: 0.12 * g, d: 0.45 }, X.sfx);
    for (const f of [440, 523.3, 659.3, 880]) aTone(X, t + 0.5, { f, d: 1.8, peak: 0.07 * g, a: 0.15, type: 'triangle' }, X.sfx);
    chvBox(X, t + 0.55, g, 1318.5, 1);
  },
  // a Amora
  chvMeow(X, t, g, o) {
    const p = chvP(o);
    aTone(X, t, { f: 620 * p, f1: 900 * p, ft: 0.12, d: 0.28, peak: 0.12 * g, a: 0.02, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.28, { type: 'bandpass', f: 1400 * p, f1: 1000 * p, ft: 0.25, q: 6, a: 0.02, peak: 0.08 * g, d: 0.25 }, X.sfx);
  },
  chvHiss(X, t, g) { aNoise(X, t, 0.35, { type: 'highpass', f: 3000, q: 0.5, a: 0.005, peak: 0.3 * g, d: 0.32 }, X.sfx); },
  // o sino de veludo: a capa abre num sopro pesado e fecha com o baque do pano
  chvBell(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 500, f1: 1400, ft: 0.2, q: 0.8, a: 0.02, peak: 0.3 * g, d: 0.25 }, X.sfx);
    chvThump(X, t + 0.18, g * 0.8, 120); chvChime(X, t + 0.2, g * 0.4, 1046.5, 0.4);
  },
  // os frascos tilintando
  chvVials(X, t, g) { for (let i = 0; i < 3; i++) chvChime(X, t + i * 0.04, g * 0.35, [2637, 3136, 2349.3][i], 0.15); },
  // supremo: o drone da lua negra, os espíritos e a explosão final
  chvXMoon(X, t, g) {
    aTone(X, t, { f: 55, d: 2.6, peak: 0.4 * g, a: 0.4, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 82.4, d: 2.4, peak: 0.16 * g, a: 0.5, type: 'triangle' }, X.sfx);
    aNoise(X, t, 2.4, { type: 'lowpass', f: 300, q: 0.7, a: 0.5, peak: 0.12 * g, d: 2 }, X.sfx);
  },
  chvXSpirit(X, t, g) {
    [[0, 196, 700, 1100], [0.05, 247, 500, 1600], [0.1, 294, 400, 2200]].forEach(([dt, f, a, b]) => chvVowel(X, t + dt, g * 0.8, f, a, b, 0.5));
    aNoise(X, t, 0.15, { type: 'bandpass', f: 2000, f1: 6000, ft: 0.12, q: 1, a: 0.002, peak: 0.15 * g, d: 0.12 }, X.sfx);
  },
  chvXFinal(X, t, g) {
    aTone(X, t, { f: 140, f1: 40, ft: 0.6, d: 1.2, peak: 0.9 * g, a: 0.002, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.8, { brown: true, type: 'lowpass', f: 1200, f1: 200, ft: 0.7, q: 0.7, a: 0.002, peak: 0.6 * g, d: 0.7 }, X.sfx);
    for (const [i, f] of [[0, 880], [1, 1318.5], [2, 1760], [3, 2637]]) chvChime(X, t + 0.05 + i * 0.03, g, f, 1.4);
  },
});
