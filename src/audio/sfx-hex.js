// Feiticeira do Caos (versão final) — sons. Papel, feltro, osso no vidro e a roleta: a carta que estala, o maço que
// embaralha em ponte, o salto agulha no piso, a ficha de argila que tilinta girando, os dados de osso quicando em
// madeira, os dois cliques da face que muda, o sino curto em tom menor da dupla (abafado na dupla fria), o gongo
// invertido do Azar e, no supremo, a roleta que gira, a bola que estala de casa em casa, a queda na casa e a explosão.
'use strict';

const fcxP = o => (o && o.pitch ? o.pitch : 1);
// estalo de papel: ruído agudo curtíssimo e o corpo seco do cartão
function fcxSnapPaper(X, t, g, f = 3200) {
  aNoise(X, t, 0.035, { type: 'highpass', f, q: 0.7, a: 0.0004, peak: 0.42 * g, d: 0.03 }, X.sfx);
  aNoise(X, t + 0.004, 0.06, { type: 'bandpass', f: f * 0.45, q: 1.4, a: 0.001, peak: 0.18 * g, d: 0.05 }, X.sfx);
}
// osso batendo em madeira (o dado): o clique e a ressonância oca curta
function fcxKnock(X, t, g, f = 1200) {
  aNoise(X, t, 0.02, { type: 'bandpass', f: f * 2.2, q: 3, a: 0.0003, peak: 0.36 * g, d: 0.018 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.82, ft: 0.03, d: 0.06, peak: 0.22 * g, a: 0.0006, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 0.32, d: 0.07, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// sino curto em tom menor (lá, dó, mi): a dupla
function fcxBell(X, t, g, f = 440, dur = 0.9, muffle = 1) {
  for (const [k, a] of [[1, 1], [1.189, 0.6], [1.498, 0.5], [2.01, 0.25]]) {
    aTone(X, t, { f: f * k, d: dur * (1 - (k - 1) * 0.3), peak: 0.14 * g * a * muffle, a: 0.002, type: 'sine' }, X.sfx);
  }
  aNoise(X, t, 0.03, { type: 'highpass', f: 4000 * muffle, q: 0.6, a: 0.0005, peak: 0.12 * g * muffle, d: 0.02 }, X.sfx);
}

Object.assign(SFX, {
  // a carta-lâmina estala no corte
  fcxFlick(X, t, g, o) { fcxSnapPaper(X, t, g, 3400 * fcxP(o)); aNoise(X, t, 0.12, { type: 'bandpass', f: 2600, f1: 900, ft: 0.1, q: 1.2, a: 0.004, peak: 0.16 * g, d: 0.1 }, X.sfx); },
  // embaralhar em ponte: vinte estalos rápidos
  fcxRiffle(X, t, g) { for (let i = 0; i < 18; i++) fcxSnapPaper(X, t + i * 0.012 + (i % 3) * 0.002, 0.35 * g * (1 - i / 30), 2600 + (i % 5) * 300); },
  // o salto agulha no piso: o tique fino e o corpo
  fcxHeel(X, t, g) {
    aNoise(X, t, 0.02, { type: 'highpass', f: 3600, q: 1, a: 0.0002, peak: 0.42 * g, d: 0.015 }, X.sfx);
    aTone(X, t, { f: 260, f1: 120, ft: 0.04, d: 0.07, peak: 0.36 * g, a: 0.0006 }, X.sfx);
  },
  // o maço seco batendo
  fcxDeck(X, t, g) {
    aTone(X, t, { f: 180, f1: 70, ft: 0.08, d: 0.14, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.1, { type: 'bandpass', f: 900, q: 0.8, a: 0.001, peak: 0.34 * g, d: 0.08 }, X.sfx);
    fcxSnapPaper(X, t + 0.01, 0.6 * g, 2400);
  },
  // a ficha de argila girando: o tinido que vibra
  fcxChip(X, t, g) {
    aTone(X, t, { f: 2100, f1: 1900, ft: 0.2, d: 0.22, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.035, 0.02, { type: 'bandpass', f: 3000 + i * 200, q: 4, a: 0.0003, peak: 0.16 * g * (1 - i * 0.2), d: 0.016 }, X.sfx);
  },
  // a face que muda: dois cliques de osso
  fcxTick(X, t, g, o) { fcxKnock(X, t, 0.6 * g, 1500 * fcxP(o)); fcxKnock(X, t + 0.06, 0.5 * g, 1750 * fcxP(o)); },
  // jogar os dados: o chacoalhar na mão e o lançamento
  fcxThrow(X, t, g) {
    for (let i = 0; i < 6; i++) fcxKnock(X, t + i * 0.03, 0.3 * g, 1300 + (i % 2) * 400);
    aNoise(X, t + 0.16, 0.2, { type: 'bandpass', f: 600, f1: 1800, ft: 0.15, q: 0.8, a: 0.01, peak: 0.18 * g, d: 0.16 }, X.sfx);
  },
  // o dado quicando em madeira
  fcxBounce(X, t, g, o) { fcxKnock(X, t, g, 980 * fcxP(o)); fcxKnock(X, t + 0.09, 0.45 * g, 1050 * fcxP(o)); },
  // o Sete: sete notas que sobem, de vidro
  fcxSeven(X, t, g) { for (let i = 0; i < 7; i++) aTone(X, t + i * 0.035, { f: 880 * Math.pow(1.122, i), d: 0.12, peak: 0.08 * g, a: 0.002, type: 'triangle' }, X.sfx); },
  // a dupla quente: sino curto em tom menor
  fcxPair(X, t, g) { fcxBell(X, t, g, 440, 1.0, 1); },
  // a dupla fria: o mesmo sino, abafado
  fcxCold(X, t, g) { fcxBell(X, t, 0.7 * g, 440, 0.35, 0.35); },
  // o Avesso: a palma na mesa e os dois dados virando
  fcxFlip(X, t, g) {
    aNoise(X, t, 0.06, { brown: true, type: 'lowpass', f: 900, q: 0.7, a: 0.001, peak: 0.6 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 140, f1: 70, ft: 0.06, d: 0.1, peak: 0.4 * g, a: 0.001 }, X.sfx);
    fcxKnock(X, t + 0.08, 0.6 * g, 1400); fcxKnock(X, t + 0.12, 0.6 * g, 1100);
  },
  // o Azar: gongo invertido (a cauda vem antes do golpe)
  fcxJinx(X, t, g) {
    aTone(X, t, { f: 196, f1: 210, ft: 0.4, d: 0.5, peak: 0.3 * g, a: 0.42, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 293, d: 0.5, peak: 0.12 * g, a: 0.44, type: 'triangle' }, X.sfx);
    aNoise(X, t + 0.4, 0.08, { type: 'bandpass', f: 600, q: 1.2, a: 0.001, peak: 0.24 * g, d: 0.06 }, X.sfx);
  },
  // a roda: o zumbido da saia em disco
  fcxWheel(X, t, g) {
    aNoise(X, t, 0.35, { type: 'bandpass', f: 500, f1: 1400, ft: 0.3, q: 1.4, a: 0.02, peak: 0.3 * g, d: 0.3 }, X.sfx);
    aTone(X, t, { f: 110, f1: 180, ft: 0.3, d: 0.32, peak: 0.12 * g, a: 0.03, type: 'sine' }, X.sfx);
  },
  // o rodo do crupiê arrastando no feltro
  fcxRake(X, t, g) {
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 700, f1: 300, ft: 0.25, q: 0.8, a: 0.02, peak: 0.5 * g, d: 0.26 }, X.sfx);
    fcxSndChip(X, t + 0.2, g);
  },
  // supremo: a roleta grande girando
  fcxXSpin(X, t, g) {
    aNoise(X, t, 1.6, { type: 'bandpass', f: 300, f1: 900, ft: 1.2, q: 2, a: 0.3, peak: 0.24 * g, d: 1.3 }, X.sfx);
    for (let i = 0; i < 14; i++) fcxKnock(X, t + i * 0.08 + i * i * 0.003, 0.18 * g, 1900);
  },
  // a bola estalando na casa
  fcxXClick(X, t, g) { fcxKnock(X, t, g, 2100); fcxKnock(X, t + 0.04, 0.5 * g, 2400); aTone(X, t, { f: 3400, d: 0.05, peak: 0.06 * g, a: 0.0005, type: 'sine' }, X.sfx); },
  // a queda na casa da soma
  fcxXDrop(X, t, g) { fcxKnock(X, t, g, 900); fcxBell(X, t + 0.05, 0.9 * g, 330, 1.4, 1); },
  // a coluna carmesim que explode
  fcxXBlast(X, t, g) {
    aTone(X, t, { f: 110, f1: 36, ft: 0.3, d: 0.5, peak: 0.95 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 1600, f1: 200, ft: 0.5, q: 0.7, a: 0.003, peak: 0.7 * g, d: 0.55 }, X.sfx);
    fcxSndRiffle(X, t + 0.05, 0.6 * g);
  },
});
function fcxSndRiffle(X, t, g) { SFX.fcxRiffle(X, t, g); }
function fcxSndChip(X, t, g) { SFX.fcxChip(X, t, g); }
