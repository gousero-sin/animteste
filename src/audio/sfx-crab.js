// Sons do Chama-Maré: tudo SECO e OCO, de praia. A pinça é um estalo de casca contra casca (clique agudo e curto, com o
// "toc" grave da palma); a garra gigante fecha com um estalo maior e um rangido de dobradiça. A casca na pancada é oca (um
// tom de madeira com ressonância); quebrar é louça de concha estalando. Areia é chiado de grãos (ruído com passa-altas); as
// bolhas são bloops curtos que sobem de tom, e estourar é um ploc. A maré que traz a casca: uma onda pequena que quebra
// longe. No supremo: a onda grande, o baque da casa caindo e o escuro (só o eco), os beliscões no escuro, a garra que pega
// e o arremesso.
'use strict';

// estalo de quitina: um clique e o corpo oco
function crbTick(X, t, g, f = 3200, body = 420) {
  aNoise(X, t, 0.018, { type: 'bandpass', f, q: 6, a: 0.0004, peak: 0.5 * g, d: 0.018 }, X.sfx);
  aTone(X, t, { type: 'triangle', f: body, f1: body * 0.7, ft: 0.05, d: 0.06, peak: 0.28 * g, a: 0.0006 }, X.sfx);
}
// grãos de areia
function crbGrains(X, t, g, dur = 0.18, f = 3600) {
  aNoise(X, t, dur, { type: 'highpass', f, f1: f * 0.6, ft: dur, q: 0.6, a: 0.005, peak: 0.26 * g, d: dur, hp: 1800 }, X.sfx);
}
// bloop de bolha: tom que sobe
function crbBloop(X, t, g, f0 = 380, f1 = 900, d = 0.09) {
  aTone(X, t, { f: f0, f1, ft: d, d, peak: 0.3 * g, a: 0.003 }, X.sfx);
}

Object.assign(SFX, {
  crbPinch(X, t, g) {
    crbTick(X, t, g, 3600, 520);
    crbTick(X, t + 0.03, 0.6 * g, 2800, 380);
  },
  // a garra gigante fechando: estalo largo e o rangido da junta
  crbClaw(X, t, g) {
    aNoise(X, t, 0.03, { type: 'bandpass', f: 2200, q: 3, a: 0.0006, peak: 0.6 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { type: 'triangle', f: 210, f1: 120, ft: 0.12, d: 0.16, peak: 0.55 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.01, { type: 'square', f: 160, f1: 90, ft: 0.08, d: 0.1, peak: 0.12 * g, a: 0.002, lp: 900 }, X.sfx);
  },
  // o tique-taque das patas na areia
  crbStep(X, t, g) {
    crbTick(X, t, 0.5 * g, 4200, 640);
    crbGrains(X, t + 0.01, 0.6 * g, 0.08, 4200);
  },
  crbScuttle(X, t, g) {
    for (let i = 0; i < 5; i++) crbTick(X, t + i * 0.035, (0.5 - i * 0.06) * g, 4000 + i * 200, 600 + i * 30);
    crbGrains(X, t, 0.7 * g, 0.2);
  },
  crbClick(X, t, g) { crbTick(X, t, g, 2600, 300); },
  crbBubble(X, t, g) {
    crbBloop(X, t, g, 320, 760, 0.08);
    crbBloop(X, t + 0.06, 0.6 * g, 420, 980, 0.07);
  },
  crbPop(X, t, g) {
    aNoise(X, t, 0.04, { type: 'bandpass', f: 1600, f1: 900, ft: 0.04, q: 2, a: 0.0005, peak: 0.5 * g, d: 0.04 }, X.sfx);
    crbBloop(X, t, 0.8 * g, 700, 260, 0.06);
  },
  // cavando: areia que escorre
  crbBurrow(X, t, g) {
    crbGrains(X, t, g, 0.32, 3000);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 500, q: 0.7, a: 0.02, peak: 0.35 * g, d: 0.28 }, X.sfx);
  },
  // saindo da areia: a areia estoura para cima
  crbEmerge(X, t, g) {
    aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 900, f1: 300, ft: 0.2, q: 0.8, a: 0.003, peak: 0.6 * g, d: 0.2 }, X.sfx);
    crbGrains(X, t + 0.02, g, 0.3, 3400);
    crbTick(X, t + 0.05, 0.7 * g, 3000, 260);
  },
  // casca nova vestida: oco e um estalo de encaixe
  crbShellOn(X, t, g) {
    aTone(X, t, { type: 'triangle', f: 330, f1: 280, ft: 0.18, d: 0.26, peak: 0.36 * g, a: 0.002 }, X.sfx);
    aTone(X, t, { f: 660, f1: 600, ft: 0.18, d: 0.22, peak: 0.12 * g, a: 0.002 }, X.sfx);
    crbTick(X, t + 0.08, 0.7 * g, 3000, 500);
  },
  // a casca segura o golpe: tom de madeira oca
  crbShellHit(X, t, g) {
    aTone(X, t, { type: 'triangle', f: 240, f1: 180, ft: 0.12, d: 0.2, peak: 0.5 * g, a: 0.0008 }, X.sfx);
    aTone(X, t, { f: 520, f1: 470, ft: 0.12, d: 0.16, peak: 0.16 * g, a: 0.0008 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1400, q: 2, a: 0.0005, peak: 0.22 * g, d: 0.05 }, X.sfx);
  },
  // a casca quebra: louça de concha estalando em cacos
  crbBreak(X, t, g) {
    aNoise(X, t, 0.08, { type: 'bandpass', f: 2600, q: 1.4, a: 0.0006, peak: 0.7 * g, d: 0.08 }, X.sfx);
    for (let i = 0; i < 7; i++) crbTick(X, t + 0.03 + i * 0.03 + (i % 3) * 0.01, (0.6 - i * 0.06) * g, 3000 + i * 400, 700 + i * 90);
    aTone(X, t, { type: 'triangle', f: 200, f1: 90, ft: 0.2, d: 0.26, peak: 0.4 * g, a: 0.001 }, X.sfx);
  },
  // a casca chutada: o baque da pata e o assobio dela girando
  crbKickShell(X, t, g) {
    aTone(X, t, { type: 'triangle', f: 180, f1: 90, ft: 0.08, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.04, 0.3, { type: 'bandpass', f: 900, f1: 1800, ft: 0.3, q: 4, a: 0.02, peak: 0.2 * g, d: 0.26 }, X.sfx);
    SFX.crbShellHit(X, t, 0.6 * g);
  },
  // a maré trazendo a casca: uma onda pequena que quebra longe
  crbDropWarn(X, t, g) {
    aNoise(X, t, 1.0, { type: 'lowpass', f: 600, f1: 1800, ft: 0.7, q: 0.6, a: 0.4, peak: 0.24 * g, d: 0.5 }, X.sfx);
    aNoise(X, t + 0.7, 0.5, { type: 'highpass', f: 2400, q: 0.5, a: 0.02, peak: 0.12 * g, d: 0.4, hp: 1200 }, X.sfx);
  },
  crbSplash(X, t, g) {
    aNoise(X, t, 0.3, { type: 'bandpass', f: 1400, f1: 700, ft: 0.25, q: 0.8, a: 0.004, peak: 0.36 * g, d: 0.26 }, X.sfx);
    crbBloop(X, t + 0.05, 0.4 * g, 500, 300, 0.08);
  },
  // o búzio devolve o projétil: "plim" de concha
  crbReflect(X, t, g) {
    aTone(X, t, { f: 1320, f1: 1760, ft: 0.08, d: 0.3, peak: 0.24 * g, a: 0.002 }, X.sfx);
    aTone(X, t, { type: 'triangle', f: 660, d: 0.3, peak: 0.2 * g, a: 0.002 }, X.sfx);
    SFX.crbShellHit(X, t, 0.6 * g);
  },
  // sem casca, ← + especial: um estalo que falha
  crbNo(X, t, g) {
    crbTick(X, t, 0.6 * g, 1800, 200);
    aTone(X, t + 0.05, { type: 'square', f: 220, f1: 160, ft: 0.1, d: 0.12, peak: 0.1 * g, a: 0.003, lp: 1200 }, X.sfx);
  },
  // ---- supremo ----
  crbXWave(X, t, g) {
    aNoise(X, t, 1.6, { brown: true, type: 'lowpass', f: 200, f1: 1200, ft: 1.2, q: 0.7, a: 0.5, peak: 0.8 * g, d: 1 }, X.sfx);
    aNoise(X, t + 0.8, 1, { type: 'highpass', f: 1800, q: 0.5, a: 0.1, peak: 0.3 * g, d: 0.8, hp: 900 }, X.sfx);
  },
  // o baque da casa caindo, e o eco dentro dela
  crbXDark(X, t, g) {
    aTone(X, t, { f: 80, f1: 32, ft: 0.4, d: 0.7, peak: 0.9 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 500, f1: 120, ft: 0.5, q: 0.8, a: 0.004, peak: 0.8 * g, d: 0.5 }, X.sfx);
    for (let i = 1; i <= 3; i++) aTone(X, t + i * 0.22, { type: 'triangle', f: 140, f1: 120, ft: 0.2, d: 0.3, peak: 0.2 * g / i, a: 0.01 }, X.sfx);
  },
  // beliscão no escuro: estalo seco com eco
  crbXPinch(X, t, g) {
    SFX.crbPinch(X, t, g);
    SFX.crbPinch(X, t + 0.16, 0.25 * g);
    aTone(X, t, { type: 'triangle', f: 160, f1: 100, ft: 0.1, d: 0.14, peak: 0.5 * g, a: 0.001 }, X.sfx);
  },
  crbXGrab(X, t, g) {
    SFX.crbClaw(X, t, 1.3 * g);
    aTone(X, t + 0.04, { type: 'sawtooth', f: 90, f1: 60, ft: 0.3, d: 0.36, peak: 0.16 * g, a: 0.01, lp: 600 }, X.sfx);
  },
  crbXThrow(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 500, f1: 2400, ft: 0.4, q: 1, a: 0.02, peak: 0.5 * g, d: 0.4 }, X.sfx);
    aTone(X, t, { f: 110, f1: 40, ft: 0.4, d: 0.6, peak: 0.8 * g, a: 0.002 }, X.sfx);
    SFX.crbClaw(X, t, g);
  },
});
