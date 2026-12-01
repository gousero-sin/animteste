// Lança da Tempestade (motor 4.5): sons.
// No corpo a corpo tudo é MADEIRA, COBRE E AR SECO: o sopro curto da estocada, o estalo oco da haste de freixo, o toque
// do conto de bronze, a sola de corda no piso, a ponta que arrasta e risca. O TROVÃO fica para o céu: o chiado que
// sobe quando ele chama, o estalo seco e o rolar grave do raio. A carga tem voz própria: o estalo curto do Salto, o
// zumbido da Ponta Viva (dois tons de cobre batendo), a crina que eriça e a Terra correndo pelo piso.
// (Os sons antigos da lança ficam em sfx-chars.js, arquivo comum; nada daqui os usa.)
'use strict';

const lncP = o => (o && o.pitch ? o.pitch : 1);
// madeira: o corpo oco da haste (dois parciais curtos) e a batida
function lncMadeira(X, t, g, f = 320, d = 0.09) {
  aTone(X, t, { f: f * 1.5, f1: f, ft: 0.02, d, peak: 0.5 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: d * 0.6, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 6, q: 1.4, a: 0.0005, peak: 0.3 * g, d: 0.025 }, X.sfx);
}
// cobre e bronze: toque metálico curto, com batimento
function lncCobre(X, t, g, f = 1240, d = 0.28) {
  aTone(X, t, { f, d, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.507, d: d * 0.8, peak: 0.07 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.31, d: d * 0.5, peak: 0.04 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// estalo elétrico seco: clique agudo e a cauda curta de ruído
function lncEstalo(X, t, g, f = 4200, d = 0.07) {
  aNoise(X, t, d, { type: 'highpass', f, q: 0.7, a: 0.0004, peak: 0.5 * g, d: d * 0.9 }, X.sfx);
  aTone(X, t, { f: 1900, f1: 240, ft: 0.03, d: 0.05, peak: 0.22 * g, a: 0.0005, type: 'square' }, X.sfx);
}
// o trovão: o estalo, o rasgo que desce e o rolar grave
function lncTrovao(X, t, g, rola = 0.9) {
  lncEstalo(X, t, g, 3000, 0.1);
  aNoise(X, t, 0.3, { type: 'bandpass', f: 2600, f1: 300, ft: 0.25, q: 0.8, a: 0.002, peak: 0.6 * g, d: 0.28 }, X.sfx);
  aNoise(X, t + 0.05, rola, { brown: true, type: 'lowpass', f: 420, f1: 110, ft: rola * 0.8, q: 0.7, a: 0.02, peak: 0.8 * g, d: rola * 0.9 }, X.sfx);
  aTone(X, t + 0.02, { f: 92, f1: 38, ft: 0.4, d: rola * 0.7, peak: 0.6 * g, a: 0.004 }, X.sfx);
}

Object.assign(SFX, {
  // estocada: o ar seco que a folha corta e o toque do aço
  lncEstoca(X, t, g, o) {
    const p = lncP(o);
    aNoise(X, t, 0.09, { type: 'bandpass', f: 2400 * p, f1: 5200 * p, ft: 0.05, q: 1.6, a: 0.002, peak: 0.34 * g, d: 0.08 }, X.sfx);
    aTone(X, t + 0.01, { f: 2900 * p, d: 0.12, peak: 0.05 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 180, f1: 90, ft: 0.05, d: 0.07, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // a haste batendo: madeira oca
  lncHaste(X, t, g, o) {
    lncMadeira(X, t, g, 300 * lncP(o), 0.1);
    aTone(X, t, { f: 140, f1: 70, ft: 0.06, d: 0.09, peak: 0.4 * g, a: 0.001 }, X.sfx);
  },
  // o conto de bronze no chão
  lncConto(X, t, g, o) {
    lncCobre(X, t, 0.9 * g, 980 * lncP(o), 0.22);
    aTone(X, t, { f: 110, f1: 60, ft: 0.05, d: 0.08, peak: 0.45 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.04, { brown: true, type: 'lowpass', f: 700, q: 0.8, a: 0.001, peak: 0.3 * g, d: 0.035 }, X.sfx);
  },
  // a sola de corda: raspa e bate, abafada
  lncSola(X, t, g, o) {
    const p = lncP(o);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 900 * p, f1: 500 * p, ft: 0.06, q: 0.9, a: 0.002, peak: 0.36 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 150 * p, f1: 80, ft: 0.05, d: 0.07, peak: 0.36 * g, a: 0.001 }, X.sfx);
  },
  // a ponta arrastando no piso: aço riscando pedra, com faísca
  lncArrasta(X, t, g) {
    aNoise(X, t, 0.26, { type: 'bandpass', f: 3600, f1: 4600, ft: 0.2, q: 3, a: 0.02, peak: 0.2 * g, d: 0.22 }, X.sfx);
    aNoise(X, t, 0.26, { type: 'highpass', f: 7000, q: 0.6, a: 0.03, peak: 0.07 * g, d: 0.2 }, X.sfx);
    lncEstalo(X, t + 0.09, 0.25 * g, 6000, 0.03);
  },
  // freada: o risco de um quarto de círculo e a sola travando
  lncFreio(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 4800, f1: 2200, ft: 0.2, q: 2.4, a: 0.004, peak: 0.34 * g, d: 0.2 }, X.sfx);
    aNoise(X, t, 0.16, { type: 'bandpass', f: 700, f1: 380, ft: 0.14, q: 0.9, a: 0.004, peak: 0.3 * g, d: 0.14 }, X.sfx);
    lncEstalo(X, t + 0.06, 0.3 * g, 5600, 0.04);
  },
  // a vara que verga e devolve: o gemido curto da madeira e o sopro
  lncVara(X, t, g, o) {
    const p = lncP(o);
    aTone(X, t, { f: 170 * p, f1: 300 * p, ft: 0.14, d: 0.16, peak: 0.2 * g, a: 0.01, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.04, 0.2, { type: 'bandpass', f: 600 * p, f1: 1800 * p, ft: 0.16, q: 1.1, a: 0.02, peak: 0.26 * g, d: 0.16 }, X.sfx);
    lncMadeira(X, t + 0.14, 0.5 * g, 380 * p, 0.06);
  },
  // a ponta entra no chão
  lncCrava(X, t, g, o) {
    const p = lncP(o);
    aTone(X, t, { f: 130 * p, f1: 48, ft: 0.1, d: 0.16, peak: 0.7 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'bandpass', f: 2200 * p, f1: 700, ft: 0.08, q: 1.2, a: 0.001, peak: 0.4 * g, d: 0.09 }, X.sfx);
    lncCobre(X, t + 0.01, 0.6 * g, 1500 * p, 0.2);
  },
  // chamar o céu: o chiado que sobe (o ar carregando) e um fio agudo
  lncChama(X, t, g) {
    aNoise(X, t, 0.36, { type: 'bandpass', f: 1400, f1: 7400, ft: 0.32, q: 2.2, a: 0.1, peak: 0.26 * g, d: 0.3 }, X.sfx);
    aTone(X, t, { f: 520, f1: 2100, ft: 0.3, d: 0.32, peak: 0.05 * g, a: 0.08, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 60, f1: 90, ft: 0.3, d: 0.3, peak: 0.16 * g, a: 0.1 }, X.sfx);
  },
  // o raio cai
  lncRaio(X, t, g, o) { lncTrovao(X, t, g, 0.8 / lncP(o)); },
  // o Salto: um estalo seco, da ponta ao chão
  lncSalto(X, t, g, o) {
    lncEstalo(X, t, g, 4200 * lncP(o), 0.06);
    lncEstalo(X, t + 0.035, 0.6 * g, 5200 * lncP(o), 0.04);
    aTone(X, t, { f: 240, f1: 80, ft: 0.05, d: 0.07, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // a Descarga Plena: três estalos e o baque grave da carga inteira indo para a terra
  lncPlena(X, t, g) {
    for (let i = 0; i < 3; i++) lncEstalo(X, t + i * 0.03, g * (1 - i * 0.18), 3600 + i * 700, 0.07);
    aNoise(X, t, 0.34, { type: 'bandpass', f: 2400, f1: 260, ft: 0.28, q: 0.9, a: 0.002, peak: 0.6 * g, d: 0.3 }, X.sfx);
    aTone(X, t + 0.03, { f: 110, f1: 34, ft: 0.3, d: 0.4, peak: 0.85 * g, a: 0.002 }, X.sfx);
    lncCobre(X, t + 0.02, 0.8 * g, 1700, 0.5);
  },
  // a Terra: a carga correndo rente ao piso (estalos em fila e o chiado baixo que se afasta)
  lncTerra(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 1800, f1: 600, ft: 0.34, q: 1.4, a: 0.004, peak: 0.4 * g, d: 0.36 }, X.sfx);
    for (let i = 0; i < 5; i++) lncEstalo(X, t + 0.02 + i * 0.05, 0.4 * g * (1 - i * 0.14), 5000 - i * 500, 0.03);
    aTone(X, t, { f: 90, f1: 50, ft: 0.25, d: 0.3, peak: 0.4 * g, a: 0.004 }, X.sfx);
  },
  // Ponta Viva: a folha zumbe (dois tons de cobre quase iguais batendo)
  lncZumbe(X, t, g, o) {
    const p = lncP(o);
    aTone(X, t, { f: 196 * p, d: 0.5, peak: 0.07 * g, a: 0.06, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 203 * p, d: 0.5, peak: 0.07 * g, a: 0.06, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.5, { type: 'bandpass', f: 3900 * p, q: 6, a: 0.08, peak: 0.05 * g, d: 0.4 }, X.sfx);
  },
  // Fuga: a carga escapa — o chiado que desce e some, e os estalos espalhados
  lncFuga(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 6400, f1: 900, ft: 0.34, q: 2, a: 0.004, peak: 0.36 * g, d: 0.36 }, X.sfx);
    aTone(X, t, { f: 1500, f1: 200, ft: 0.3, d: 0.32, peak: 0.07 * g, a: 0.004, type: 'sine' }, X.sfx);
    for (let i = 0; i < 4; i++) lncEstalo(X, t + 0.04 + i * 0.06, 0.3 * g, 5200, 0.03);
  },
  // a crina eriça: estática fina, crepitando
  lncErica(X, t, g) {
    for (let i = 0; i < 7; i++) aNoise(X, t + i * 0.022 + (i % 3) * 0.007, 0.014, { type: 'highpass', f: 6200, q: 0.7, a: 0.0004, peak: 0.2 * g, d: 0.012 }, X.sfx);
    aTone(X, t, { f: 2600, f1: 3900, ft: 0.16, d: 0.18, peak: 0.03 * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // ---- supremo ----
  // a asa da guarda fisga o cinto: aço que prende e a haste que estala sob o peso
  lncXFisga(X, t, g) {
    lncCobre(X, t, g, 1900, 0.3);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 3000, f1: 1200, ft: 0.06, q: 1.4, a: 0.001, peak: 0.5 * g, d: 0.07 }, X.sfx);
    lncMadeira(X, t + 0.07, 0.8 * g, 240, 0.12);
  },
  // a alavanca: a madeira geme, o conto crava e a lança fica de pé
  lncXErgue(X, t, g) {
    aTone(X, t, { f: 120, f1: 310, ft: 0.3, d: 0.34, peak: 0.24 * g, a: 0.03, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 500, f1: 1700, ft: 0.26, q: 1.1, a: 0.03, peak: 0.3 * g, d: 0.26 }, X.sfx);
    aTone(X, t + 0.3, { f: 120, f1: 44, ft: 0.12, d: 0.2, peak: 0.8 * g, a: 0.001 }, X.sfx);
    lncCobre(X, t + 0.31, 0.8 * g, 900, 0.4);
  },
  // o céu fecha: vento grave girando e o chiado que cresce
  lncXCeu(X, t, g) {
    aNoise(X, t, 2.2, { brown: true, type: 'lowpass', f: 260, f1: 700, ft: 1.8, q: 0.7, a: 0.5, peak: 0.5 * g, d: 2 }, X.sfx);
    aNoise(X, t + 0.4, 1.8, { type: 'bandpass', f: 1200, f1: 5200, ft: 1.6, q: 2, a: 0.6, peak: 0.14 * g, d: 1.6 }, X.sfx);
    aTone(X, t, { f: 55, f1: 70, ft: 1.8, d: 2, peak: 0.24 * g, a: 0.4 }, X.sfx);
  },
  // cada raio da cena: o trovão e a carga saindo pelo conto em anéis
  lncXRaio(X, t, g) {
    lncTrovao(X, t, g, 0.7);
    lncCobre(X, t + 0.03, 0.6 * g, 760, 0.5);
    for (let i = 0; i < 3; i++) lncEstalo(X, t + 0.06 + i * 0.05, 0.35 * g, 5000, 0.03);
  },
  // arranca a lança do chão
  lncXSolta(X, t, g) {
    aNoise(X, t, 0.1, { type: 'bandpass', f: 800, f1: 2600, ft: 0.08, q: 1.2, a: 0.004, peak: 0.44 * g, d: 0.09 }, X.sfx);
    lncCobre(X, t + 0.02, 0.8 * g, 1400, 0.3);
    lncMadeira(X, t, 0.6 * g, 280, 0.1);
  },
  // a linha inteira do corpo: a sola arranca e o ar rasga
  lncXLinha(X, t, g) {
    aNoise(X, t, 0.18, { type: 'bandpass', f: 1600, f1: 6400, ft: 0.12, q: 1.4, a: 0.002, peak: 0.5 * g, d: 0.16 }, X.sfx);
    aTone(X, t, { f: 200, f1: 70, ft: 0.1, d: 0.14, peak: 0.5 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.02, { f: 3200, d: 0.2, peak: 0.06 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  // o quarto raio cai na ponta no instante do contato
  lncXFim(X, t, g) {
    lncTrovao(X, t, g, 1.4);
    for (let i = 0; i < 4; i++) lncEstalo(X, t + i * 0.025, g * (1 - i * 0.15), 3200 + i * 800, 0.08);
    aTone(X, t + 0.03, { f: 100, f1: 26, ft: 0.5, d: 0.7, peak: 0.95 * g, a: 0.002 }, X.sfx);
    lncCobre(X, t + 0.02, g, 1320, 0.9);
  },
});
