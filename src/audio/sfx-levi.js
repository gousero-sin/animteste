// The Ocean Dawn — Tiamara, a Voz do Leviatã: sons.
// Dela: o CHOCALHO DE CONCHAS (vários cliques secos e ocos, desencontrados, que chacoalham e morrem), a MADEIRA OCA do
// cajado (um toc grave com corpo e um eco curto) e a voz quase cantada (um zumbido de duas notas em quinta, baixinho).
// Da serpente: um GRAVE LONGO, abaixo do que se ouve inteiro, com ÁGUA EM VOLTA (ruído marrom filtrado que sobe e
// desce como onda, bolhas em tons que sobem rápido). No supremo: o canto, o mar que incha, o rugido da cabeça, cada
// volta do anel como uma onda que passa, o mergulho e o cuspe.
'use strict';

const lvtP = o => (o && o.pitch ? o.pitch : 1);
// o chocalho: n conchas batendo desencontradas (cliques ocos de alturas diferentes)
function lvtShells(X, t, g, n = 7, spread = 0.09, bright = 1) {
  for (let i = 0; i < n; i++) {
    const dt = (i * 0.37 % 1) * spread + i * 0.004, f = (1700 + ((i * 523) % 900)) * bright;
    aNoise(X, t + dt, 0.025, { type: 'bandpass', f, q: 6, a: 0.0006, peak: 0.16 * g * (1 - i / (n * 1.6)), d: 0.025 }, X.sfx);
    aTone(X, t + dt, { f: f * 0.5, f1: f * 0.42, ft: 0.02, d: 0.04, peak: 0.05 * g, a: 0.0006, type: 'triangle' }, X.sfx);
  }
}
// madeira oca: o toc com corpo e o eco curto
function lvtWood(X, t, g, f0 = 220) {
  aTone(X, t, { f: f0, f1: f0 * 0.62, ft: 0.05, d: 0.11, peak: 0.42 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.04, { type: 'bandpass', f: f0 * 4, q: 3, a: 0.0006, peak: 0.2 * g, d: 0.04 }, X.sfx);
  aTone(X, t + 0.07, { f: f0 * 0.98, f1: f0 * 0.66, ft: 0.05, d: 0.09, peak: 0.1 * g, a: 0.002, type: 'triangle' }, X.sfx);
}
// água em volta: ruído marrom que sobe e desce como onda
function lvtWater(X, t, g, dur, f0 = 380, f1 = 1200) {
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f: f0, f1, ft: dur * 0.5, q: 0.8, a: dur * 0.3, peak: 0.34 * g, d: dur * 0.6 }, X.sfx);
  aNoise(X, t + dur * 0.15, dur * 0.7, { type: 'bandpass', f: 900, f1: 2400, ft: dur * 0.5, q: 0.9, a: dur * 0.2, peak: 0.08 * g, d: dur * 0.5 }, X.sfx);
}
// bolhas: tons curtos que sobem rápido
function lvtBubbles(X, t, g, n = 5, base = 320) {
  for (let i = 0; i < n; i++) {
    const f = base * (1 + ((i * 7) % 5) * 0.35);
    aTone(X, t + i * 0.045 + (i % 2) * 0.012, { f, f1: f * 2.2, ft: 0.05, d: 0.06, peak: 0.07 * g, a: 0.002, type: 'sine' }, X.sfx);
  }
}
// o grave da serpente: um tom muito baixo com batimento, longo
function lvtDeep(X, t, g, dur, f = 46) {
  aTone(X, t, { f, f1: f * 0.85, ft: dur, d: dur, peak: 0.34 * g, a: dur * 0.25, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.5, f1: f * 1.3, ft: dur, d: dur * 0.8, peak: 0.12 * g, a: dur * 0.3, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 1.02, d: dur * 0.9, peak: 0.18 * g, a: dur * 0.3, type: 'sine' }, X.sfx);
}
// a voz dela: duas notas em quinta, baixinho (um canto sem palavras)
function lvtHum(X, t, g, dur, f = 330) {
  aTone(X, t, { f, d: dur, peak: 0.07 * g, a: dur * 0.3, type: 'sine' }, X.sfx);
  aTone(X, t + dur * 0.1, { f: f * 1.5, d: dur * 0.9, peak: 0.05 * g, a: dur * 0.35, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2, d: dur * 0.6, peak: 0.018 * g, a: dur * 0.3, type: 'triangle' }, X.sfx);
}

Object.assign(SFX, {
  // o toque de cajado: madeira seca e três conchas
  lvtTap(X, t, g) { lvtWood(X, t, 0.7 * g, 260); lvtShells(X, t + 0.01, 0.5 * g, 3, 0.04); },
  // o chocalho: as sete conchas inteiras
  lvtRattle(X, t, g, o) { lvtShells(X, t, g, 7, 0.12, lvtP(o)); aTone(X, t, { f: 180, f1: 120, ft: 0.06, d: 0.08, peak: 0.18 * g, a: 0.001 }, X.sfx); },
  // o cajado de duas mãos: a madeira cheia com o grave do impacto
  lvtStaff(X, t, g) {
    lvtWood(X, t, g, 170);
    aTone(X, t, { f: 120, f1: 50, ft: 0.1, d: 0.16, peak: 0.5 * g, a: 0.001 }, X.sfx);
    lvtShells(X, t + 0.03, 0.6 * g, 5, 0.08);
  },
  // a esteira: água que corre rasgada
  lvtWake(X, t, g) { lvtWater(X, t, 0.8 * g, 0.28, 600, 1800); lvtBubbles(X, t + 0.06, 0.5 * g, 3, 420); },
  // o aviso da Mordida: a água ferve embaixo (bolhas que aceleram) e o grave chega
  lvtWarn(X, t, g) {
    for (let i = 0; i < 9; i++) aTone(X, t + i * 0.024 + (i % 3) * 0.004, { f: 240 + i * 40, f1: 520 + i * 60, ft: 0.04, d: 0.05, peak: 0.06 * g, a: 0.002, type: 'sine' }, X.sfx);
    lvtDeep(X, t, 0.6 * g, 0.24, 52);
  },
  // a Mordida: o estouro d'água, o grave e o estalo dos dentes
  lvtBite(X, t, g) {
    lvtWater(X, t, g, 0.42, 300, 2200);
    lvtDeep(X, t, 0.9 * g, 0.36, 44);
    aNoise(X, t + 0.06, 0.03, { type: 'highpass', f: 2600, q: 0.8, a: 0.0005, peak: 0.32 * g, d: 0.03 }, X.sfx);
    aTone(X, t + 0.06, { f: 420, f1: 180, ft: 0.05, d: 0.07, peak: 0.24 * g, a: 0.001, type: 'square' }, X.sfx);
  },
  // o Arco: o corpo que sai e entra na água num salto longo
  lvtArc(X, t, g) {
    lvtWater(X, t, 0.8 * g, 0.22, 500, 1600);
    aNoise(X, t + 0.1, 0.3, { type: 'bandpass', f: 500, f1: 1400, ft: 0.25, q: 1, a: 0.08, peak: 0.16 * g, d: 0.22 }, X.sfx);
    lvtDeep(X, t + 0.05, 0.5 * g, 0.4, 50);
    lvtWater(X, t + 0.32, 0.7 * g, 0.24, 400, 1500);
  },
  // a Rédea: o cajado no chão e o grave que muda de altura com a ordem
  lvtRein(X, t, g, o) {
    lvtWood(X, t, 0.8 * g, 150);
    const p = lvtP(o);
    aTone(X, t + 0.05, { f: 60 * p, f1: 80 * p, ft: 0.3, d: 0.36, peak: 0.24 * g, a: 0.05, type: 'sine' }, X.sfx);
    lvtShells(X, t + 0.02, 0.4 * g, 4, 0.06);
  },
  // a serpente volta do mergulho (Chamar para Perto): sobe atrás dela
  lvtBack(X, t, g) { lvtBubbles(X, t, 0.7 * g, 6, 260); lvtDeep(X, t + 0.04, 0.5 * g, 0.3, 58); },
  // a Cauda: chicote d'água rente ao chão
  lvtTail(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 900, f1: 300, ft: 0.18, q: 1.2, a: 0.01, peak: 0.36 * g, d: 0.18 }, X.sfx);
    lvtWater(X, t + 0.04, 0.7 * g, 0.24, 400, 1200);
    aTone(X, t + 0.03, { f: 110, f1: 55, ft: 0.08, d: 0.12, peak: 0.36 * g, a: 0.001 }, X.sfx);
  },
  // o cuspe: um jato fino que assobia para o alto
  lvtSpit(X, t, g) {
    aNoise(X, t, 0.26, { type: 'bandpass', f: 1400, f1: 4200, ft: 0.2, q: 2.2, a: 0.01, peak: 0.3 * g, d: 0.22 }, X.sfx);
    aTone(X, t, { f: 600, f1: 1500, ft: 0.18, d: 0.2, peak: 0.06 * g, a: 0.01, type: 'sine' }, X.sfx);
    lvtBubbles(X, t, 0.5 * g, 3, 500);
  },
  // a serpente ferida: um grito grave que afunda e a água fechando em cima
  lvtHurt(X, t, g) {
    aTone(X, t, { f: 180, f1: 60, ft: 0.4, d: 0.46, peak: 0.3 * g, a: 0.01, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 270, f1: 90, ft: 0.4, d: 0.4, peak: 0.12 * g, a: 0.01, type: 'sine' }, X.sfx);
    lvtWater(X, t + 0.12, 0.8 * g, 0.5, 500, 260);
  },
  // ela volta (fim da ferida): o grave sobe atrás da Tiamara e o chocalho responde
  lvtReturn(X, t, g) { lvtDeep(X, t, 0.6 * g, 0.5, 40); lvtBubbles(X, t + 0.1, 0.6 * g, 5, 300); lvtShells(X, t + 0.3, 0.4 * g, 5, 0.1); },
  // sozinha: o chocalho que ninguém responde (três conchas e o silêncio)
  lvtAlone(X, t, g) { lvtShells(X, t, 0.5 * g, 3, 0.2, 0.8); lvtHum(X, t + 0.05, 0.6 * g, 0.5, 247); },
  // a serpente afunda depois de subir
  lvtSink(X, t, g) { lvtWater(X, t, 0.5 * g, 0.3, 700, 300); lvtBubbles(X, t + 0.05, 0.4 * g, 4, 260); },
  // chamar: a voz dela e as conchas
  lvtCall(X, t, g) { lvtHum(X, t, g, 0.42, 294); lvtShells(X, t, 0.5 * g, 5, 0.1); },
  // ---------- supremo ----------
  // ela canta: quatro notas que sobem e ficam
  lvtXSing(X, t, g) {
    [220, 247, 294, 330].forEach((f, i) => lvtHum(X, t + i * 0.32, 1.2 * g, 0.9, f));
    lvtShells(X, t, 0.4 * g, 7, 0.4, 0.8);
  },
  // o mar que incha: um grave que sobe muito devagar e a água que recua
  lvtXSwell(X, t, g) {
    aTone(X, t, { f: 30, f1: 64, ft: 1.4, d: 1.6, peak: 0.42 * g, a: 0.8, type: 'sine' }, X.sfx);
    aNoise(X, t, 1.6, { brown: true, type: 'lowpass', f: 200, f1: 900, ft: 1.4, q: 0.7, a: 1.1, peak: 0.4 * g, d: 0.5 }, X.sfx);
  },
  // a cabeça rompe: estouro d'água, rugido grave e o brilho dos olhos (um tom alto que acende)
  lvtXHead(X, t, g) {
    lvtWater(X, t, 1.2 * g, 0.7, 200, 2600);
    aTone(X, t + 0.05, { f: 70, f1: 38, ft: 0.8, d: 0.9, peak: 0.5 * g, a: 0.04, type: 'sawtooth' }, X.sfx);
    lvtDeep(X, t, g, 1, 36);
    aTone(X, t + 0.3, { f: 1760, d: 0.6, peak: 0.05 * g, a: 0.1, type: 'sine' }, X.sfx);
  },
  // cada volta do anel: a onda que passa pela frente
  lvtXRing(X, t, g) { lvtWater(X, t, g, 0.36, 300, 1800); aTone(X, t, { f: 90, f1: 60, ft: 0.2, d: 0.28, peak: 0.34 * g, a: 0.01 }, X.sfx); },
  // o mergulho com ele: a água fechando e o grave afundando
  lvtXDive(X, t, g) { lvtWater(X, t, 1.1 * g, 0.6, 1600, 220); lvtDeep(X, t + 0.1, 0.8 * g, 0.7, 30); lvtBubbles(X, t + 0.3, 0.6 * g, 8, 200); },
  // o cuspe do alto: o jato e o estouro
  lvtXSpit(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 800, f1: 3800, ft: 0.3, q: 1.6, a: 0.02, peak: 0.42 * g, d: 0.36 }, X.sfx);
    aTone(X, t + 0.04, { f: 140, f1: 40, ft: 0.3, d: 0.4, peak: 0.6 * g, a: 0.001 }, X.sfx);
    lvtWater(X, t + 0.1, g, 0.5, 300, 2000);
  },
});
