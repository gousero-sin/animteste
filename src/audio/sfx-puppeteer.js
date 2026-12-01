// Mestre das Marionetes: sons. Tudo é OFICINA DE TEATRO DE BONECOS: madeira oca (o toc do Lasca, o tamanco, a pancada de
// contrarregra), latão (o guizo do gorro, a argola), pano (a cortina da caixa-teatro) e, por cima de tudo, a CORDA: o
// fio é um instrumento. A assinatura é o tom contínuo mrnFio, cuja altura é a afinação (mudo no Surdo, violoncelo no
// Afinado, violino no Agudo): o rival OUVE que o boneco ficou rápido. O sapato de verniz do mestre é seco e limpo.
'use strict';

const mrnP = o => (o && o.pitch ? o.pitch : 1);
// madeira oca: o estalo seco e o tom do corpo do boneco
function mrnWood(X, t, g, f = 420, d = 0.11) {
  aNoise(X, t, 0.05, { type: 'bandpass', f: f * 4.2, f1: f * 1.5, ft: 0.04, q: 1.2, a: 0.0005, peak: 0.42 * g, d: 0.045 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.62, ft: d * 0.6, d, peak: 0.24 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t + 0.004, { f: f * 2.74, d: d * 0.5, peak: 0.07 * g, a: 0.0005 }, X.sfx);
}
// latão pequeno: dois parciais desafinados que batem (o guizo)
function mrnJingle(X, t, g, f = 2600, d = 0.22) {
  aTone(X, t, { f, d, peak: 0.1 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.48, d: d * 0.8, peak: 0.06 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t + 0.03, { f: f * 1.07, d: d * 0.6, peak: 0.05 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// corda friccionada: dente de serra filtrado com duas vozes que batem devagar (arco) e o sopro da crina
function mrnBow(X, t, g, f, d) {
  aTone(X, t, { f, d, peak: 0.12 * g, a: 0.07, hold: d * 0.3, type: 'sawtooth', lp: f * 3.2, lq: 1.2 }, X.sfx);
  aTone(X, t, { f: f * 1.006, d: d * 0.9, peak: 0.07 * g, a: 0.09, hold: d * 0.3, type: 'sawtooth', lp: f * 2.4 }, X.sfx);
  aNoise(X, t, d, { type: 'bandpass', f: f * 4, q: 3, a: 0.08, peak: 0.03 * g, d: d * 0.9 }, X.sfx);
}
// corda dedilhada: ataque de unha e a nota que cai um nada
function mrnPluck(X, t, g, f, d = 0.34) {
  aNoise(X, t, 0.012, { type: 'highpass', f: 3000, q: 0.7, a: 0.0004, peak: 0.2 * g, d: 0.012 }, X.sfx);
  aTone(X, t, { f: f * 1.01, f1: f, ft: 0.04, d, peak: 0.2 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2, d: d * 0.5, peak: 0.07 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// pano pesado correndo no varão
function mrnPano(X, t, g, d = 0.4) {
  aNoise(X, t, d, { brown: true, type: 'lowpass', f: 1500, f1: 500, ft: d, q: 0.7, a: 0.03, peak: 0.34 * g, d: d * 0.8 }, X.sfx);
  for (let i = 0; i < 5; i++) aNoise(X, t + i * d / 6, 0.03, { type: 'bandpass', f: 2400 + i * 200, q: 3, a: 0.001, peak: 0.07 * g, d: 0.03 }, X.sfx);
}

Object.assign(SFX, {
  // ---- legado em uso por fx/ninja.js (o toco de madeira da substituição): o estalo de madeira do kit antigo ----
  wood(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1800, f1: 600, ft: 0.04, q: 1.2, a: 0.0005, peak: 0.45 * g, d: 0.045 }, X.sfx);
    aTone(X, t, { f: 420, f1: 260, ft: 0.06, d: 0.11, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.005, { f: 1150, d: 0.06, peak: 0.08 * g, a: 0.0005 }, X.sfx);
  },
  // ---- o fio ----
  // o tom contínuo: a altura é a afinação (pitch 0,5 = violoncelo grave; 2 = violino)
  mrnFio(X, t, g, o) { mrnBow(X, t, g, 98 * mrnP(o) * 2, 0.62); },
  // a nota dedilhada que corre o fio
  mrnDedilha(X, t, g, o) { const p = mrnP(o); mrnPluck(X, t, g, 392 * p, 0.3); mrnPluck(X, t + 0.05, 0.5 * g, 587 * p, 0.24); },
  // o estalo do fio: chicote curto e a corda que zune
  mrnEstalo(X, t, g, o) {
    const p = mrnP(o);
    aNoise(X, t, 0.035, { type: 'highpass', f: 3600 * p, q: 0.8, a: 0.0004, peak: 0.4 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 1500 * p, f1: 700 * p, ft: 0.08, d: 0.12, peak: 0.1 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // afinar: a cravelha range e a nota sobe
  mrnAfina(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.035, 0.02, { type: 'bandpass', f: 900 + i * 160, q: 4, a: 0.001, peak: 0.16 * g, d: 0.02 }, X.sfx);
    aTone(X, t + 0.04, { f: 294, f1: 392, ft: 0.2, d: 0.36, peak: 0.16 * g, a: 0.01, type: 'triangle' }, X.sfx);
  },
  // a Descarga: a corda tangida com força, a oitava e o latão
  mrnDescarga(X, t, g, o) {
    const p = mrnP(o);
    mrnPluck(X, t, 1.2 * g, 196 * p, 0.5); mrnPluck(X, t, 0.8 * g, 392 * p, 0.4);
    aTone(X, t, { f: 110, f1: 60, ft: 0.12, d: 0.2, peak: 0.5 * g, a: 0.001 }, X.sfx);
    mrnJingle(X, t + 0.02, 0.8 * g, 2200 * p, 0.3);
  },
  // o fio corta: o estalo, a nota que despenca e o silêncio
  mrnCorta(X, t, g, o) {
    const p = mrnP(o);
    aNoise(X, t, 0.03, { type: 'highpass', f: 4200, q: 0.7, a: 0.0003, peak: 0.5 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 880 * p, f1: 110 * p, ft: 0.28, d: 0.34, peak: 0.2 * g, a: 0.001, type: 'sawtooth', lp: 2400 }, X.sfx);
    mrnWood(X, t + 0.16, 0.6 * g, 260, 0.14);
  },
  // reatar: o nó apertado (dois rangidos) e a corda de volta, afinando
  mrnReata(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1200, q: 5, a: 0.004, peak: 0.2 * g, d: 0.04 }, X.sfx);
    aNoise(X, t + 0.09, 0.05, { type: 'bandpass', f: 1500, q: 5, a: 0.004, peak: 0.2 * g, d: 0.04 }, X.sfx);
    mrnPluck(X, t + 0.16, g, 294, 0.3); mrnPluck(X, t + 0.26, g, 392, 0.4);
  },
  // ---- o Lasca ----
  mrnToc(X, t, g, o) { mrnWood(X, t, g, 520 * mrnP(o), 0.09); },
  // o tamanco e a cabeçada: madeira cheia, o corpo grave e a lasca que estala
  mrnTamanco(X, t, g, o) {
    const p = mrnP(o);
    mrnWood(X, t, g, 300 * p, 0.14);
    aTone(X, t, { f: 150 * p, f1: 64, ft: 0.1, d: 0.18, peak: 0.46 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.02, 0.1, { type: 'bandpass', f: 2600, f1: 1200, ft: 0.08, q: 2, a: 0.001, peak: 0.16 * g, d: 0.08 }, X.sfx);
  },
  mrnGuizo(X, t, g, o) { const p = mrnP(o); mrnJingle(X, t, g, 2600 * p, 0.2); mrnJingle(X, t + 0.07, 0.6 * g, 3100 * p, 0.16); },
  // o boneco pousa de pé: dois tamancos, um logo depois do outro
  mrnPlanta(X, t, g) { mrnWood(X, t, 0.8 * g, 380, 0.08); mrnWood(X, t + 0.045, 0.7 * g, 340, 0.08); },
  // a pancada de contrarregra: bastão no tablado, grave e solene
  mrnPancada(X, t, g) {
    mrnWood(X, t, g, 210, 0.2);
    aTone(X, t, { f: 96, f1: 60, ft: 0.16, d: 0.3, peak: 0.5 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.2, { brown: true, type: 'lowpass', f: 500, q: 0.7, a: 0.002, peak: 0.3 * g, d: 0.18 }, X.sfx);
  },
  // ---- o mestre ----
  // o sapato de verniz: couro duro, seco, com o salto
  mrnSapato(X, t, g) {
    aNoise(X, t, 0.04, { type: 'bandpass', f: 2000, f1: 900, ft: 0.03, q: 1.4, a: 0.0005, peak: 0.44 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 190, f1: 90, ft: 0.06, d: 0.1, peak: 0.4 * g, a: 0.001 }, X.sfx);
  },
  // a troca de lugar: os dois corpos passam pelo fio (duas notas trocadas, uma subindo e uma descendo)
  mrnTroca(X, t, g) {
    aTone(X, t, { f: 294, f1: 587, ft: 0.1, d: 0.16, peak: 0.14 * g, a: 0.004, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 587, f1: 294, ft: 0.1, d: 0.16, peak: 0.14 * g, a: 0.004, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 800, f1: 2600, ft: 0.1, q: 1.2, a: 0.01, peak: 0.2 * g, d: 0.1 }, X.sfx);
  },
  // o estilingue: o elástico que solta e o corpo que atravessa
  mrnEstilingue(X, t, g) {
    aTone(X, t, { f: 160, f1: 880, ft: 0.12, d: 0.2, peak: 0.2 * g, a: 0.002, type: 'sawtooth', lp: 2600 }, X.sfx);
    aNoise(X, t + 0.04, 0.3, { type: 'bandpass', f: 500, f1: 2400, ft: 0.2, q: 0.9, a: 0.01, peak: 0.36 * g, d: 0.24 }, X.sfx);
  },
  mrnCortina(X, t, g) { mrnPano(X, t, g, 0.45); },
  mrnRoldana(X, t, g) {
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.05, 0.03, { type: 'bandpass', f: 1400 + (i % 2) * 300, q: 6, a: 0.002, peak: 0.16 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 220, f1: 330, ft: 0.3, d: 0.34, peak: 0.08 * g, a: 0.02, type: 'triangle' }, X.sfx);
  },
  // a aba da cartola no queixo: feltro duro
  mrnCartola(X, t, g) {
    aNoise(X, t, 0.06, { brown: true, type: 'lowpass', f: 900, q: 0.8, a: 0.001, peak: 0.5 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 240, f1: 130, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // ---- supremo ----
  // os cinco fios atam o rival: cinco notas subindo, uma por fio
  mrnXAta(X, t, g) { [294, 330, 392, 440, 587].forEach((f, i) => mrnPluck(X, t + i * 0.06, 0.8 * g, f, 0.3)); },
  // cada figura da dança: caixinha de música (duas notas) e o tranco da madeira
  mrnXDanca(X, t, g) {
    aTone(X, t, { f: 1175, d: 0.3, peak: 0.12 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + 0.08, { f: 1568, d: 0.3, peak: 0.1 * g, a: 0.002, type: 'sine' }, X.sfx);
    mrnWood(X, t, 0.7 * g, 340, 0.1);
  },
  mrnXPuxa(X, t, g) { mrnPluck(X, t, g, 147, 0.4); SFX.mrnTamanco(X, t + 0.02, g); },
  // a tesoura abre: duas lâminas raspando
  mrnXTesoura(X, t, g) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 5200, f1: 3200, ft: 0.14, q: 6, a: 0.01, peak: 0.24 * g, d: 0.14 }, X.sfx);
    aTone(X, t + 0.14, { f: 2900, d: 0.1, peak: 0.08 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // o último fio e a queda: o corte, a nota que despenca e o corpo de madeira no tablado
  mrnXCorta(X, t, g) {
    SFX.mrnCorta(X, t, g);
    SFX.mrnPancada(X, t + 0.2, g);
    mrnJingle(X, t + 0.3, 0.8 * g, 1800, 0.5);
  },
});
