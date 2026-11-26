// Sons da Astra, a Cartógrafa do Céu: latão e vidro. A lente dá um clique duplo de rosca; o gomo da luneta desliza num
// chiado metálico que sobe; o acerto nítido é um sino de cristal (parciais inarmônicos que soam juntos) e o borrado é um baque
// surdo, abafado como uma imagem fora de foco. As constelações são cordas agudas que acendem nota a nota (o Cruzeiro em quatro,
// o Escorpião desce e ferroa, o Órion sobe em três e a flecha corta). No supremo: o tripé cravado, o ponto de luz, a linha
// que liga as estrelas e o rugido da onça feito de vento e brilho.
'use strict';

// sino de cristal: parciais de sino de vidro (1, 2.76, 5.4, 8.9), ataque seco e cauda longa
function astBell(X, t, g, f, d = 0.9) {
  const parts = [[1, 0.5], [2.76, 0.28], [5.4, 0.16], [8.93, 0.08]];
  for (const [m, a] of parts) aTone(X, t, { f: f * m, d: d / Math.sqrt(m), peak: a * g, a: 0.002 }, X.sfx);
}
// corda aguda: dente de serra filtrado com um ataque curto (a estrela que acende)
function astString(X, t, g, f, d = 0.5) {
  aTone(X, t, { type: 'sawtooth', f, d, peak: 0.12 * g, a: 0.004, lp: f * 3.2, lq: 2 }, X.sfx);
  aTone(X, t, { f: f * 2, d: d * 0.6, peak: 0.08 * g, a: 0.002 }, X.sfx);
}
// clique de latão: dois estalos de rosca bem próximos
function astClick(X, t, g, f = 3200) {
  aNoise(X, t, 0.018, { type: 'bandpass', f, q: 6, a: 0.0005, peak: 0.4 * g, d: 0.018 }, X.sfx);
  aNoise(X, t + 0.035, 0.016, { type: 'bandpass', f: f * 1.25, q: 6, a: 0.0005, peak: 0.3 * g, d: 0.016 }, X.sfx);
}
// gomo deslizando: chiado metálico com o tom subindo (abre) ou descendo (fecha)
function astSlide(X, t, g, f0, f1, dur) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur, q: 5, a: 0.006, peak: 0.26 * g, d: dur }, X.sfx);
  aTone(X, t, { type: 'triangle', f: f0 / 4, f1: f1 / 4, ft: dur, d: dur, peak: 0.07 * g, a: 0.004 }, X.sfx);
}

Object.assign(SFX, {
  // ponta de latão: toque seco e um tinido curto
  astTap(X, t, g) {
    aTone(X, t, { f: 260, f1: 120, ft: 0.05, d: 0.08, peak: 0.45 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.04, { type: 'highpass', f: 2600, a: 0.0006, peak: 0.24 * g, d: 0.04 }, X.sfx);
    aTone(X, t + 0.005, { f: 2350, d: 0.12, peak: 0.07 * g, a: 0.001 }, X.sfx);
  },
  // o tubo de latão batendo cheio: grave com o canto do metal
  astBrass(X, t, g) {
    aTone(X, t, { f: 180, f1: 70, ft: 0.08, d: 0.14, peak: 0.62 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.09, { type: 'lowpass', f: 1800, f1: 500, ft: 0.08, a: 0.001, peak: 0.34 * g, d: 0.09 }, X.sfx);
    aTone(X, t + 0.01, { type: 'triangle', f: 940, d: 0.32, peak: 0.08 * g, a: 0.002 }, X.sfx);
    aTone(X, t + 0.01, { type: 'triangle', f: 1410, d: 0.22, peak: 0.05 * g, a: 0.002 }, X.sfx);
  },
  // os três gomos abrindo um atrás do outro
  astExtend(X, t, g) {
    for (let i = 0; i < 3; i++) { astSlide(X, t + i * 0.045, g * (0.7 + i * 0.15), 1400 + i * 500, 2600 + i * 600, 0.05); astClick(X, t + i * 0.045 + 0.045, 0.45 * g, 2600 + i * 400); }
  },
  // gira o anel do foco: catraca curta
  astLens(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.022, 0.012, { type: 'bandpass', f: 3800 + i * 120, q: 8, a: 0.0004, peak: 0.24 * g, d: 0.012 }, X.sfx);
    astBell(X, t + 0.12, 0.25 * g, 1760, 0.4);
  },
  // nítido: o sino de cristal, com a quinta por cima
  astSharp(X, t, g) {
    astBell(X, t, g, 1318, 1.1);
    astBell(X, t + 0.03, 0.5 * g, 1975, 0.8);
    aNoise(X, t, 0.05, { type: 'highpass', f: 5200, a: 0.0006, peak: 0.18 * g, d: 0.05 }, X.sfx);
  },
  // borrado: baque abafado, sem brilho
  astBlur(X, t, g) {
    aTone(X, t, { f: 150, f1: 80, ft: 0.1, d: 0.16, peak: 0.4 * g, a: 0.004, lp: 500 }, X.sfx);
    aNoise(X, t, 0.14, { type: 'lowpass', f: 420, a: 0.004, peak: 0.24 * g, d: 0.14 }, X.sfx);
  },
  // estrela guia: brilho que corta o ar
  astStar(X, t, g) {
    aTone(X, t, { f: 2100, f1: 1400, ft: 0.2, d: 0.26, peak: 0.16 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 6000, f1: 2500, ft: 0.2, q: 2, a: 0.003, peak: 0.16 * g, d: 0.2 }, X.sfx);
    astBell(X, t + 0.01, 0.3 * g, 2637, 0.5);
  },
  // estrela solta: um ponto fraco, nota única
  astLoose(X, t, g) {
    aTone(X, t, { f: 1568, f1: 1320, ft: 0.15, d: 0.2, peak: 0.12 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.08, { type: 'highpass', f: 4000, a: 0.002, peak: 0.08 * g, d: 0.08 }, X.sfx);
  },
  // cruzeiro do sul: quatro cordas em cruz (sobe, sobe, desce, acerta)
  astCross(X, t, g) {
    [1046, 1318, 1568, 1174].forEach((f, i) => astString(X, t + i * 0.07, g, f, 0.4));
    astBell(X, t + 0.3, 0.3 * g, 2093, 0.6);
  },
  // escorpião: a cauda raspa a terra, desce em glissando e a ferroada estala
  astScorpion(X, t, g) {
    aNoise(X, t, 0.18, { type: 'bandpass', f: 600, f1: 2400, ft: 0.16, q: 1.4, a: 0.01, peak: 0.3 * g, d: 0.18, brown: true }, X.sfx);
    aTone(X, t + 0.04, { type: 'sawtooth', f: 1760, f1: 440, ft: 0.16, d: 0.2, peak: 0.1 * g, a: 0.003, lp: 3000 }, X.sfx);
    aTone(X, t + 0.18, { f: 220, f1: 70, ft: 0.12, d: 0.2, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.18, 0.06, { type: 'highpass', f: 3000, a: 0.0005, peak: 0.34 * g, d: 0.06 }, X.sfx);
  },
  // órion: três notas que sobem e a flecha que rasga
  astOrion(X, t, g) {
    [784, 988, 1175].forEach((f, i) => astString(X, t + i * 0.05, g, f, 0.35));
    aNoise(X, t + 0.14, 0.22, { type: 'bandpass', f: 1800, f1: 5200, ft: 0.18, q: 1.6, a: 0.004, peak: 0.3 * g, d: 0.22 }, X.sfx);
  },
  // a capa abrindo: pano pesado e o tilintar das estrelas costuradas
  astCape(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 500, f1: 1400, ft: 0.16, q: 0.8, a: 0.012, peak: 0.32 * g, d: 0.2 }, X.sfx);
    for (let i = 0; i < 3; i++) aTone(X, t + 0.04 + X.R() * 0.12, { f: 3000 + X.R() * 1500, d: 0.14, peak: 0.04 * g, a: 0.001 }, X.sfx);
  },
  // zênite: o risco de luz que sobe
  astZenith(X, t, g) {
    aTone(X, t, { f: 600, f1: 2400, ft: 0.16, d: 0.22, peak: 0.18 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.18, { type: 'bandpass', f: 1500, f1: 6000, ft: 0.16, q: 1.4, a: 0.003, peak: 0.26 * g, d: 0.18 }, X.sfx);
    astBell(X, t + 0.12, 0.4 * g, 1760, 0.6);
  },
  // supremo: o tripé cravado no chão
  astXPlant(X, t, g) {
    aTone(X, t, { f: 120, f1: 44, ft: 0.14, d: 0.3, peak: 0.8 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1200, f1: 200, ft: 0.18, a: 0.001, peak: 0.42 * g, d: 0.2, brown: true }, X.sfx);
    aTone(X, t + 0.02, { type: 'triangle', f: 620, d: 0.6, peak: 0.1 * g, a: 0.002 }, X.sfx);
    astExtendTail(X, t + 0.08, g);
  },
  // supremo: ela aponta e a estrela acende
  astXPoint(X, t, g) {
    astBell(X, t, 0.7 * g, 1568 + X.R() * 200, 0.9);
    aTone(X, t, { f: 300, f1: 110, ft: 0.06, d: 0.1, peak: 0.42 * g, a: 0.001 }, X.sfx);
  },
  // supremo: as linhas ligando as estrelas (arpejo que sobe e fica)
  astXLink(X, t, g) {
    [523, 659, 784, 1046, 1318].forEach((f, i) => astString(X, t + i * 0.06, g * 0.9, f, 0.9));
  },
  // supremo: a onça de luz ruge e salta (vento, brilho e um grave que cai)
  astXJaguar(X, t, g) {
    aNoise(X, t, 0.6, { type: 'bandpass', f: 260, f1: 900, ft: 0.4, q: 1.2, a: 0.03, peak: 0.6 * g, d: 0.6, brown: true }, X.sfx);
    aTone(X, t, { type: 'sawtooth', f: 110, f1: 55, ft: 0.5, d: 0.6, peak: 0.24 * g, a: 0.02, lp: 700 }, X.sfx);
    astBell(X, t + 0.1, 0.6 * g, 1046, 1.4);
    aNoise(X, t + 0.3, 0.4, { type: 'highpass', f: 5000, a: 0.01, peak: 0.16 * g, d: 0.4 }, X.sfx);
  },
});
// o resto do tripé abrindo: três estalos de latão
function astExtendTail(X, t, g) { for (let i = 0; i < 3; i++) astClick(X, t + i * 0.05, 0.5 * g, 2200 + i * 300); }
