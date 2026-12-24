// Vendaval: sons. O bambu é OCO (o "toc" de madeira seca com a ressonância do colmo, nunca ferro), o bambu é FLAUTA (o
// sopro de shakuhachi: o tom com o ar junto, a nota que sobe no fim; os furos assobiam nos giros), o vento é RUÍDO
// FILTRADO QUE VARRE, as folhas FARFALHAM (ruído picotado agudo) e o papel dos talismãs ESTALA quando queima numa
// corrente. O redemoinho ruge em volta (o ruído que sobe e desce). No supremo: a frase da flauta, o rugido do tornado,
// os cinco cortes de folha e a queda do olho.
'use strict';

const vdvP = o => (o && o.pitch ? o.pitch : 1);
// a rajada: ruído passa-banda que varre de f0 a f1
function vdvWhoosh(X, t, g, dur = 0.3, f0 = 500, f1 = 2400, q = 1) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.45, q, a: dur * 0.25, peak: 0.34 * g, d: dur * 0.7 }, X.sfx);
  aNoise(X, t + dur * 0.1, dur * 0.8, { type: 'highpass', f: 3200, q: 0.5, a: 0.02, peak: 0.06 * g, d: dur * 0.6 }, X.sfx);
}
// o colmo oco: o estalo seco e as duas ressonâncias de madeira
function vdvHollow(X, t, g, f = 420) {
  aNoise(X, t, 0.04, { type: 'bandpass', f: f * 2.2, q: 4, a: 0.0006, peak: 0.5 * g, d: 0.035 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.92, ft: 0.06, d: 0.12, peak: 0.34 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 2.71, d: 0.06, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// a nota da flauta de bambu: o tom com um vibrato curto (três degraus) e o sopro por cima
function vdvNote(X, t, g, f = 587, dur = 0.5) {
  aNoise(X, t, dur, { type: 'bandpass', f: f * 2, q: 3, a: 0.05, peak: 0.1 * g, d: dur * 0.8 }, X.sfx);
  aTone(X, t, { f: f * 0.97, f1: f, ft: 0.06, d: dur * 0.5, peak: 0.13 * g, a: 0.04, type: 'sine' }, X.sfx);
  aTone(X, t + dur * 0.45, { f: f * 1.012, f1: f * 0.994, ft: dur * 0.3, d: dur * 0.55, peak: 0.11 * g, a: 0.02, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2, d: dur * 0.7, peak: 0.025 * g, a: 0.05, type: 'sine' }, X.sfx);
}
// o farfalhar das folhas: ruído picotado agudo
function vdvRustle(X, t, g, n = 8, dur = 0.4) {
  for (let i = 0; i < n; i++) aNoise(X, t + i * dur / n, 0.03, { type: 'bandpass', f: 2600 + (i % 3) * 700, q: 2, a: 0.002, peak: 0.1 * g, d: 0.025 }, X.sfx);
}

Object.assign(SFX, {
  // a ponta do bambu: o toc oco
  vdvKnock(X, t, g, o) { vdvHollow(X, t, g, 420 * vdvP(o)); },
  vdvKnockHeavy(X, t, g, o) {
    vdvHollow(X, t, g, 300 * vdvP(o));
    aTone(X, t, { f: 120, f1: 50, ft: 0.16, d: 0.26, peak: 0.7 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 900, f1: 220, ft: 0.25, q: 0.7, a: 0.003, peak: 0.45 * g, d: 0.28 }, X.sfx);
    vdvWhoosh(X, t + 0.02, 0.6 * g, 0.28, 1800, 500, 0.9);
  },
  // os furos do bambu assobiam no giro
  vdvWhistle(X, t, g, o) {
    const p = vdvP(o);
    aTone(X, t, { f: 1300 * p, f1: 1700 * p, ft: 0.18, d: 0.24, peak: 0.08 * g, a: 0.02, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.24, { type: 'bandpass', f: 1500 * p, q: 8, a: 0.03, peak: 0.12 * g, d: 0.2 }, X.sfx);
    vdvWhoosh(X, t, 0.5 * g, 0.22, 600, 1800, 1);
  },
  // o fôlego antes do feitiço: o ar que entra
  vdvBreath(X, t, g) { aNoise(X, t, 0.22, { type: 'bandpass', f: 1200, f1: 700, ft: 0.2, q: 1.2, a: 0.1, peak: 0.12 * g, d: 0.12 }, X.sfx); },
  // o sopro pela flauta: a nota curta e o estouro de ar
  vdvBlow(X, t, g, o) {
    const p = vdvP(o);
    vdvNote(X, t, 0.7 * g, 880 * p, 0.18);
    aNoise(X, t + 0.04, 0.3, { type: 'lowpass', f: 1600, f1: 400, ft: 0.25, q: 0.7, a: 0.004, peak: 0.42 * g, d: 0.26 }, X.sfx);
    aTone(X, t + 0.04, { f: 150, f1: 60, ft: 0.14, d: 0.2, peak: 0.45 * g, a: 0.002 }, X.sfx);
  },
  // a lança de ar: o assobio que vai longe
  vdvLance(X, t, g) { vdvWhoosh(X, t, g, 0.22, 900, 3600, 2); aTone(X, t, { f: 1800, f1: 900, ft: 0.18, d: 0.2, peak: 0.05 * g, a: 0.005, type: 'sine' }, X.sfx); },
  vdvGust(X, t, g, o) { const p = vdvP(o); vdvWhoosh(X, t, g, 0.28, 450 * p, 2600 * p, 1.2); },
  // o redemoinho curto: o ruído que gira (três voltas)
  vdvSwirl(X, t, g, o) {
    const p = vdvP(o);
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.08, 0.14, { type: 'bandpass', f: 700 * p + i * 300, f1: 1400 * p + i * 200, ft: 0.1, q: 1.5, a: 0.03, peak: 0.2 * g, d: 0.1 }, X.sfx);
    vdvRustle(X, t + 0.05, 0.5 * g, 5, 0.25);
  },
  vdvSweep(X, t, g) {
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 1100, f1: 300, ft: 0.25, q: 0.7, a: 0.01, peak: 0.38 * g, d: 0.26 }, X.sfx);
    vdvWhoosh(X, t + 0.03, 0.5 * g, 0.24, 700, 1600, 0.8);
  },
  vdvLeaves(X, t, g) { vdvRustle(X, t, g, 10, 0.5); vdvWhoosh(X, t, 0.4 * g, 0.3, 900, 2200, 0.8); },
  // a corrente riscada: o ar que se abre num rio e a nota grave do colmo
  vdvDraw(X, t, g, o) {
    const p = vdvP(o);
    vdvWhoosh(X, t, g, 0.45, 300 * p, 2000 * p, 1.4);
    vdvNote(X, t + 0.05, 0.5 * g, 392 * p, 0.4);
    vdvRustle(X, t + 0.12, 0.6 * g, 6, 0.35);
  },
  // o talismã que vira corrente: o papel que estala e queima, e o sininho
  vdvTalisman(X, t, g, o) {
    const p = vdvP(o);
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.025, 0.02, { type: 'highpass', f: 3000, q: 1, a: 0.001, peak: 0.12 * g, d: 0.015 }, X.sfx);
    aTone(X, t + 0.03, { f: 1760 * p, d: 0.5, peak: 0.05 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + 0.03, { f: 1760 * 2.76 * p, d: 0.25, peak: 0.02 * g, a: 0.002, type: 'sine' }, X.sfx);
  },
  // a corrente quebrada: o ar que desmancha e o papel rasgado
  vdvBreak(X, t, g) {
    aNoise(X, t, 0.4, { type: 'lowpass', f: 1600, f1: 200, ft: 0.35, q: 0.6, a: 0.02, peak: 0.24 * g, d: 0.36 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'highpass', f: 2400, q: 0.8, a: 0.002, peak: 0.16 * g, d: 0.1 }, X.sfx);
  },
  // a corrente devolve o tiro: o vento que vira e a nota que sobe
  vdvTurnback(X, t, g) { vdvWhoosh(X, t, g, 0.4, 2400, 500, 1.4); vdvNote(X, t + 0.1, 0.6 * g, 659, 0.3); },
  // o redemoinho se fecha: o rugido que gira, a nota grave e as folhas
  vdvWhirl(X, t, g) {
    aNoise(X, t, 1.1, { type: 'bandpass', f: 200, f1: 900, ft: 0.8, q: 1.2, a: 0.2, peak: 0.36 * g, d: 0.9 }, X.sfx);
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.16, 0.2, { type: 'bandpass', f: 500 + i * 120, q: 2, a: 0.05, peak: 0.16 * g, d: 0.14 }, X.sfx);
    vdvNote(X, t, 0.6 * g, 294, 0.8);
    vdvRustle(X, t + 0.1, g, 14, 0.9);
  },
  vdvTrap(X, t, g) { vdvNote(X, t, 0.8 * g, 523, 0.35); vdvNote(X, t + 0.12, 0.7 * g, 784, 0.4); vdvWhoosh(X, t, 0.6 * g, 0.4, 400, 1800, 1); },
  vdvFlute(X, t, g, o) { vdvNote(X, t, g, 587 * vdvP(o), 0.5); },
  // ---- supremo ----
  // a frase da flauta: cinco notas da escala pentatônica, a última longa e subindo
  vdvXFlute(X, t, g) {
    const notes = [[0, 587, 0.3], [0.32, 698, 0.24], [0.58, 784, 0.3], [0.9, 880, 0.24], [1.16, 1047, 0.9]];
    for (const [dt, f, d] of notes) vdvNote(X, t + dt, g, f, d);
    aNoise(X, t, 2.2, { type: 'bandpass', f: 300, f1: 1200, ft: 1.8, q: 0.8, a: 0.6, peak: 0.22 * g, d: 1.6 }, X.sfx);
  },
  // o tornado gigante: o rugido grave que sobe e as folhas
  vdvXFunnel(X, t, g) {
    aNoise(X, t, 2.6, { brown: true, type: 'lowpass', f: 300, f1: 1200, ft: 2, q: 0.8, a: 0.5, peak: 0.5 * g, d: 2.2 }, X.sfx);
    aNoise(X, t + 0.3, 2.2, { type: 'bandpass', f: 600, f1: 1600, ft: 1.6, q: 1, a: 0.4, peak: 0.2 * g, d: 1.8 }, X.sfx);
    vdvRustle(X, t + 0.2, g, 20, 2);
  },
  // o corte de folha: o assobio rápido e o farfalhar
  vdvXCut(X, t, g, o) {
    const p = vdvP(o);
    vdvWhoosh(X, t, g, 0.3, 1200 * p, 4200 * p, 2);
    vdvRustle(X, t + 0.04, 0.8 * g, 6, 0.2);
    aTone(X, t + 0.06, { f: 160, f1: 70, ft: 0.08, d: 0.14, peak: 0.4 * g, a: 0.001 }, X.sfx);
  },
  // a queda do olho: o estouro grave, o ar rasgado, o colmo e a nota final
  vdvXHit(X, t, g) {
    aTone(X, t, { f: 110, f1: 28, ft: 0.4, d: 0.6, peak: 0.95 * g, a: 0.002 }, X.sfx);
    vdvWhoosh(X, t, g, 0.6, 3000, 300, 1);
    vdvHollow(X, t, 0.9 * g, 260);
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 1200, f1: 200, ft: 0.4, q: 0.7, a: 0.004, peak: 0.6 * g, d: 0.45 }, X.sfx);
    vdvNote(X, t + 0.2, 0.6 * g, 1175, 1.2);
    vdvRustle(X, t + 0.1, g, 12, 0.6);
  },
});
