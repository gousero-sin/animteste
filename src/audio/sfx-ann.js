// Ann: sons. O Gelo Verdadeiro RESSOA OCO (parciais inarmônicas, batimento lento), estala seco e RANGE como geleira;
// a Garra RASGA o chão. No supremo: o chamado, o coro abissal, o zumbido das rainhas veladas, o tinido e a implosão.
'use strict';

const anvP = o => (o && o.pitch ? o.pitch : 1);
// a ressonância oca do Gelo Verdadeiro: parciais de cristal grandes (inarmônicas) e a cópia desafinada que bate devagar
function anvRes(X, t, g, f = 700, dur = 0.7) {
  for (const [m, a, d] of [[1, 0.11, dur], [2.32, 0.05, dur * 0.6], [4.07, 0.026, dur * 0.35], [6.71, 0.012, dur * 0.2]]) aTone(X, t, { f: f * m, d, peak: a * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t + 0.004, { f: f * 1.006, d: dur * 0.9, peak: 0.05 * g, a: 0.003, type: 'sine' }, X.sfx);
}
// o estalo seco da quina: clique agudo e duas parciais curtíssimas
function anvTick(X, t, g, f = 3800) {
  aNoise(X, t, 0.02, { type: 'highpass', f: 3000, q: 1.1, a: 0.0004, peak: 0.45 * g, d: 0.018 }, X.sfx);
  aTone(X, t, { f, d: 0.05, peak: 0.06 * g, a: 0.0006, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.61, d: 0.035, peak: 0.03 * g, a: 0.0006, type: 'sine' }, X.sfx);
}
// o ranger da geleira: o serrote grave abafado que arrasta, o marrom que rola e os estalos de pressão em fila
function anvGroanCore(X, t, g, dur = 1.2, f = 56) {
  aTone(X, t, { f, f1: f * 0.76, ft: dur, d: dur * 0.7, hold: dur * 0.3, peak: 0.42 * g, a: 0.08, type: 'sawtooth', lp: 260, lq: 3 }, X.sfx);
  aTone(X, t + 0.02, { f: f * 1.5, f1: f * 1.1, ft: dur, d: dur * 0.6, peak: 0.12 * g, a: 0.1, type: 'sawtooth', lp: 380, lq: 4 }, X.sfx);
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f: 420, f1: 160, ft: dur, q: 1.6, a: 0.06, peak: 0.4 * g, d: dur * 0.9 }, X.sfx);
  for (let i = 0; i < 6; i++) aNoise(X, t + dur * (0.08 + i * 0.13) + (i % 2) * 0.02, 0.05, { type: 'bandpass', f: 340 + (i % 3) * 140, q: 6, a: 0.002, peak: 0.16 * g, d: 0.04 }, X.sfx);
}
// o rasgo da Garra no chão: o ruído que sobe e os estalos que correm
function anvRip(X, t, g, dur = 0.22) {
  aNoise(X, t, dur, { type: 'bandpass', f: 1200, f1: 4800, ft: dur, q: 2.2, a: 0.004, peak: 0.34 * g, d: dur }, X.sfx);
  aNoise(X, t, dur * 1.2, { brown: true, type: 'lowpass', f: 700, f1: 260, ft: dur, q: 0.8, a: 0.004, peak: 0.3 * g, d: dur }, X.sfx);
  for (let i = 0; i < 4; i++) anvTick(X, t + i * dur * 0.22, (0.5 - i * 0.08) * g, 3200 + i * 300);
}
// o coro abissal: vozes graves em ré menor (serrote com passa-baixa = vogal escura), pares desafinados e o hálito
function anvChoirCore(X, t, g, dur = 3, root = 73.4, att = 0.7) {
  for (const [m, a] of [[1, 0.1], [1.5, 0.07], [2, 0.07], [2.378, 0.05], [3, 0.035]]) {
    for (const det of [-7, 6]) aTone(X, t, { f: root * m, d: dur * 0.5, hold: dur * 0.4, peak: a * g, a: att, type: 'sawtooth', lp: 620 + m * 90, lq: 2.4, detune: det }, X.sfx);
  }
  const nd = Math.min(dur, 2.6);
  for (const fm of [520, 880]) aNoise(X, t, nd, { type: 'bandpass', f: fm, q: 7, a: att, peak: 0.05 * g, d: nd * 0.6, hold: nd * 0.3 }, X.sfx);
}

Object.assign(SFX, {
  // a garra leve: o risco e o estalo da quina com a ressonância curta
  anvCut(X, t, g, o) {
    const p = anvP(o);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 2400 * p, f1: 1200, ft: 0.07, q: 1.6, a: 0.002, peak: 0.3 * g, d: 0.07 }, X.sfx);
    anvTick(X, t + 0.005, 0.8 * g, 3600 * p); anvRes(X, t + 0.01, 0.6 * g, 1300 * p, 0.3);
  },
  // o golpe pesado: o baque surdo e o gelo grande que ressoa
  anvHeavy(X, t, g) {
    aTone(X, t, { f: 96, f1: 36, ft: 0.2, d: 0.34, peak: 0.9 * g, a: 0.001 }, X.sfx);
    anvTick(X, t, g, 3000); anvRes(X, t + 0.01, 0.9 * g, 560, 0.7);
    aNoise(X, t, 0.25, { brown: true, type: 'lowpass', f: 900, f1: 220, ft: 0.2, q: 0.8, a: 0.002, peak: 0.4 * g, d: 0.22 }, X.sfx);
  },
  // o espinho que brota: o ruído que sobe rápido, o estalo e o tom de cristal
  anvSpike(X, t, g, o) {
    const p = anvP(o);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 700 * p, f1: 3200 * p, ft: 0.07, q: 2, a: 0.004, peak: 0.3 * g, d: 0.07 }, X.sfx);
    anvTick(X, t + 0.06, 0.8 * g, 3400 * p); anvRes(X, t + 0.06, 0.6 * g, 880 * p, 0.45);
  },
  anvKick(X, t, g, o) {
    const p = anvP(o);
    aTone(X, t, { f: 140 * p, f1: 60, ft: 0.07, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.08, { type: 'lowpass', f: 1800, q: 0.8, a: 0.002, peak: 0.25 * g, d: 0.07 }, X.sfx);
    anvRes(X, t + 0.01, 0.4 * g, 980 * p, 0.25);
  },
  // o gelo que estoura: estalos em cascata, o chiado dos cacos e o corpo oco
  anvShatter(X, t, g, o) {
    const p = anvP(o);
    for (let i = 0; i < 6; i++) anvTick(X, t + i * 0.016 + (i % 2) * 0.005, (0.7 - i * 0.08) * g, (2600 + (i % 3) * 700) * p);
    aNoise(X, t, 0.4, { type: 'highpass', f: 4200, f1: 2600, ft: 0.35, q: 0.8, a: 0.002, peak: 0.26 * g, d: 0.36 }, X.sfx);
    anvRes(X, t + 0.01, 0.7 * g, 1100 * p, 0.5);
  },
  // o Mausoléu e a lápide: o boom grave, a geleira curta e o selo que estoura
  anvTomb(X, t, g) {
    aTone(X, t, { f: 72, f1: 28, ft: 0.4, d: 0.6, peak: 0.95 * g, a: 0.002 }, X.sfx);
    anvRes(X, t, g, 420, 1.2); SFX.anvShatter(X, t + 0.02, 0.8 * g, { pitch: 0.8 });
    anvGroanCore(X, t, 0.5 * g, 0.6, 62);
  },
  anvClaw(X, t, g) { anvRip(X, t, 0.8 * g, 0.14); aTone(X, t, { f: 110, f1: 50, ft: 0.12, d: 0.18, peak: 0.6 * g, a: 0.001 }, X.sfx); anvRes(X, t + 0.02, 0.5 * g, 760, 0.4); },
  // a Agulha que acerta: o assobio que cai e o estalo fino
  anvNeedle(X, t, g) { aTone(X, t, { f: 3400, f1: 1700, ft: 0.08, d: 0.1, peak: 0.1 * g, a: 0.001, type: 'sine' }, X.sfx); anvTick(X, t + 0.02, g, 4200); anvRes(X, t + 0.02, 0.5 * g, 1500, 0.35); },
  // o grilhão: o chão estala congelando em volta dos pés
  anvRoot(X, t, g) {
    for (let i = 0; i < 7; i++) anvTick(X, t + i * 0.025, (0.6 - i * 0.05) * g, 2400 + (i % 4) * 500);
    aNoise(X, t, 0.35, { type: 'lowpass', f: 1600, f1: 500, ft: 0.3, q: 1, a: 0.01, peak: 0.3 * g, d: 0.3 }, X.sfx);
    anvRes(X, t + 0.05, 0.7 * g, 700, 0.6);
  },
  // a corrente de geada: os elos que batem em escada
  anvChain(X, t, g) { for (let i = 0; i < 3; i++) anvRes(X, t + i * 0.045, (0.6 - i * 0.12) * g, 900 + i * 220, 0.25); anvTick(X, t, 0.8 * g, 3600); },
  // emergir: o ar que puxa (subida) e a ressonância que fecha
  anvEmerge(X, t, g) {
    aNoise(X, t, 0.24, { type: 'bandpass', f: 600, f1: 3000, ft: 0.22, q: 1.4, a: 0.2, peak: 0.3 * g, d: 0.06 }, X.sfx);
    anvRes(X, t + 0.22, 0.8 * g, 650, 0.6); anvTick(X, t + 0.22, 0.7 * g, 3200);
  },
  anvRam(X, t, g) { aTone(X, t, { f: 120, f1: 48, ft: 0.12, d: 0.2, peak: 0.8 * g, a: 0.001 }, X.sfx); anvRes(X, t, 0.6 * g, 520, 0.5); anvTick(X, t, 0.8 * g, 2800); },
  // o golpe final do supremo: o sub-grave longo, três estouros, o sino grave e o acorde do coro que corta
  anvXFinal(X, t, g) {
    aTone(X, t, { f: 82, f1: 22, ft: 0.9, d: 1.2, peak: g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.9, { brown: true, type: 'lowpass', f: 1400, f1: 120, ft: 0.8, q: 0.7, a: 0.002, peak: 0.6 * g, d: 0.85 }, X.sfx);
    for (let i = 0; i < 3; i++) SFX.anvShatter(X, t + i * 0.07, (0.9 - i * 0.2) * g, { pitch: 0.7 + i * 0.15 });
    anvRes(X, t + 0.02, g, 330, 2);
    anvChoirCore(X, t, 0.6 * g, 1.2, 73.4, 0.01);
  },
  // o frio que se junta na mão: o chiado alto e a ponta de cristal
  anvFrost(X, t, g) { aNoise(X, t, 0.26, { type: 'highpass', f: 5200, f1: 7000, ft: 0.2, q: 0.7, a: 0.06, peak: 0.16 * g, d: 0.18 }, X.sfx); anvRes(X, t + 0.04, 0.25 * g, 1800, 0.3); },
  // o patinar: o risco no gelo
  anvGlide(X, t, g, o) { const p = anvP(o); aNoise(X, t, 0.3, { type: 'bandpass', f: 2600 * p, f1: 1700 * p, ft: 0.26, q: 3, a: 0.02, peak: 0.2 * g, d: 0.26 }, X.sfx); },
  anvClawSwish(X, t, g, o) { const p = anvP(o); aNoise(X, t, 0.14, { type: 'bandpass', f: 900 * p, f1: 2800 * p, ft: 0.12, q: 1.5, a: 0.01, peak: 0.26 * g, d: 0.12 }, X.sfx); },
  // o cristal que cresce: o tom que sobe abafado e os estalos de crescimento
  anvRise(X, t, g, o) {
    const p = anvP(o);
    aTone(X, t, { f: 260 * p, f1: 820 * p, ft: 0.22, d: 0.26, peak: 0.12 * g, a: 0.01, type: 'square', lp: 1400 }, X.sfx);
    for (let i = 0; i < 4; i++) anvTick(X, t + 0.03 + i * 0.045, (0.35 + i * 0.08) * g, (2600 + i * 400) * p);
    anvRes(X, t + 0.2, 0.5 * g, 780 * p, 0.45);
  },
  anvNeedleCast(X, t, g) { aNoise(X, t, 0.14, { type: 'bandpass', f: 1800, f1: 5200, ft: 0.1, q: 2.4, a: 0.004, peak: 0.24 * g, d: 0.12 }, X.sfx); anvRes(X, t, 0.4 * g, 1700, 0.3); },
  anvGarraRip(X, t, g) { anvRip(X, t, g, 0.36); anvGroanCore(X, t, 0.35 * g, 0.5, 70); },
  // o corpo vira cacos: estalos em cascata e o sopro que leva
  anvShardOut(X, t, g, o) {
    const p = anvP(o);
    for (let i = 0; i < 8; i++) anvTick(X, t + i * 0.02, (0.55 - i * 0.05) * g, (3000 + (i % 3) * 600) * p);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 2400 * p, f1: 900, ft: 0.28, q: 1, a: 0.01, peak: 0.24 * g, d: 0.26 }, X.sfx);
  },
  // a Vigia se ergue: duas ressonâncias em quinta e o sopro que sobe
  anvVigil(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 400, f1: 1400, ft: 0.35, q: 1.2, a: 0.15, peak: 0.2 * g, d: 0.2 }, X.sfx);
    anvRes(X, t + 0.1, 0.7 * g, 520, 0.9); anvRes(X, t + 0.13, 0.5 * g, 780, 0.7);
  },
  // o selo que fecha: o ranger curto, a ressonância que sobe e o estalo grosso
  anvTombSeal(X, t, g) { anvGroanCore(X, t, 0.6 * g, 0.4, 66); anvRes(X, t + 0.05, 0.8 * g, 470, 0.9); anvTick(X, t + 0.05, g, 2200); },
  anvCrack(X, t, g) { anvTick(X, t, g, 2600); anvTick(X, t + 0.018, 0.6 * g, 3400); aNoise(X, t, 0.07, { type: 'highpass', f: 3800, q: 1, a: 0.001, peak: 0.24 * g, d: 0.06 }, X.sfx); },
  // ---------- supremo ----------
  // o chamado ao gelo das profundezas: o hálito em formantes, em lufadas
  anvXWhisper(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.16, 0.22, { type: 'bandpass', f: 1700 + (i % 2) * 900, f1: 1200, ft: 0.2, q: 4, a: 0.06, peak: (0.2 - i * 0.03) * g, d: 0.16 }, X.sfx);
    aNoise(X, t, 0.8, { type: 'highpass', f: 5000, q: 0.6, a: 0.2, peak: 0.06 * g, d: 0.5 }, X.sfx);
  },
  anvXGroan(X, t, g, o) { anvGroanCore(X, t, g, 1.6, 52 * anvP(o)); },
  anvXChoir(X, t, g) { anvChoirCore(X, t, g, 4.2, 73.4, 0.9); },
  // os véus das rainhas veladas acendem: o zumbido de dois graves que batem e o coro uma oitava acima
  anvXVeladas(X, t, g) {
    aTone(X, t, { f: 41, d: 1.6, hold: 0.9, peak: 0.5 * g, a: 0.3, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 61.8, d: 1.4, hold: 0.8, peak: 0.25 * g, a: 0.35, type: 'triangle', lp: 300 }, X.sfx);
    anvChoirCore(X, t + 0.1, 0.6 * g, 2.4, 146.8, 0.5);
  },
  // o dedo no cristal: o tinido puro, longo, quase sozinho
  anvXTouch(X, t, g) {
    for (const [m, a, d] of [[1, 0.14, 1.8], [2.76, 0.04, 0.9], [5.4, 0.015, 0.4]]) aTone(X, t, { f: 1568 * m, d, peak: a * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + 0.003, { f: 1574, d: 1.6, peak: 0.05 * g, a: 0.003, type: 'sine' }, X.sfx);
  },
});
