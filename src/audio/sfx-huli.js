// Sons da Raposa de Nove Caudas: garra que risca (agudo seco, três riscos), o pelo das caudas varrendo o ar, o fogo-de-raposa
// que acende (um sopro com sino pequeno), a ilusão (cordas de guzheng beliscadas subindo), a troca (o mesmo acorde ao contrário),
// a labareda que estoura, os fogos-fátuos (assobio fino), o encanto (sinos de vento), o latido curto da raposinha, o uivo da
// raposa celeste e o estouro do fogo. Escala pentatônica (gong, shang, jue, zhi, yu), sem acompanhamento.
'use strict';

const HUL_PENTA = [392, 440, 523.25, 587.33, 659.25, 783.99, 880];
// um sino pequeno: parciais desarmônicas que somem devagar
function hulBell(X, t, g, f, d = 1.1, pan = 0) {
  aTone(X, t, { f, d, peak: 0.16 * g, a: 0.002, pan }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: d * 0.5, peak: 0.07 * g, a: 0.002, pan }, X.sfx);
  aTone(X, t, { f: f * 5.4, d: d * 0.24, peak: 0.04 * g, a: 0.001, pan }, X.sfx);
}
// corda beliscada (guzheng), no barramento de efeitos
function hulPluck(X, t, f, g, bend = 0) { pluck(X, t, f, 0.32 * g, { dur: 1.4, bright: 0.7, bend, dest: X.sfx }); }
// sopro de fogo: ruído que sobe e se abre
function hulWhoosh(X, t, g, dur = 0.3, f0 = 500, f1 = 2400) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 1.4, a: dur * 0.2, peak: 0.36 * g, d: dur * 0.8 }, X.sfx);
}
// a voz da raposa: tom com formante que escorrega (latido curto ou uivo longo)
function hulVoice(X, t, g, f0, f1, dur) {
  aTone(X, t, { type: 'sawtooth', f: f0, f1, ft: dur * 0.6, d: dur, peak: 0.07 * g, a: 0.01, lp: 1800 }, X.sfx);
  aTone(X, t, { f: f0 * 2, f1: f1 * 2, ft: dur * 0.6, d: dur * 0.9, peak: 0.08 * g, a: 0.01 }, X.sfx);
  aNoise(X, t, dur, { type: 'bandpass', f: f0 * 3, f1: f1 * 3, ft: dur, q: 5, a: 0.01, peak: 0.08 * g, d: dur * 0.9 }, X.sfx);
}

Object.assign(SFX, {
  // três riscos de garra quase juntos
  hulClaw(X, t, g) {
    for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.018, 0.07, { type: 'highpass', f: 3200 - i * 300, q: 1.2, a: 0.001, peak: 0.34 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 260, f1: 110, ft: 0.05, d: 0.08, peak: 0.34 * g, a: 0.001 }, X.sfx);
  },
  hulRake(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.022, 0.12, { type: 'bandpass', f: 2600 - i * 260, f1: 900, ft: 0.1, q: 1.6, a: 0.001, peak: 0.4 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.02, { f: 160, f1: 52, ft: 0.12, d: 0.2, peak: 0.6 * g, a: 0.002 }, X.sfx);
  },
  hulLunge(X, t, g) { hulWhoosh(X, t, g, 0.22, 900, 3200); SFX.hulRake(X, t + 0.06, g); },
  hulSeal(X, t, g) {
    aTone(X, t, { f: 300, f1: 140, ft: 0.06, d: 0.1, peak: 0.4 * g, a: 0.001 }, X.sfx);
    hulBell(X, t + 0.01, g, 1046, 0.6);
  },
  // o pelo das caudas varrendo o ar: grave e macio
  hulTailWhip(X, t, g) {
    aNoise(X, t, 0.26, { type: 'lowpass', f: 600, f1: 2200, ft: 0.18, q: 0.8, a: 0.03, peak: 0.42 * g, d: 0.22, brown: true }, X.sfx);
    aTone(X, t + 0.12, { f: 130, f1: 60, ft: 0.08, d: 0.14, peak: 0.5 * g, a: 0.002 }, X.sfx);
  },
  hulTailCrack(X, t, g) {
    SFX.hulTailWhip(X, t, g);
    for (let i = 0; i < 3; i++) aNoise(X, t + 0.14 + i * 0.02, 0.04, { type: 'highpass', f: 3600, q: 1, a: 0.0005, peak: 0.42 * g, d: 0.04 }, X.sfx);
  },
  hulFan(X, t, g) { aNoise(X, t, 0.4, { type: 'bandpass', f: 400, f1: 1600, ft: 0.34, q: 0.9, a: 0.06, peak: 0.36 * g, d: 0.32, brown: true }, X.sfx); },
  hulKick(X, t, g) {
    aTone(X, t, { f: 160, f1: 64, ft: 0.08, d: 0.12, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 1500, f1: 700, ft: 0.07, q: 1, a: 0.001, peak: 0.3 * g, d: 0.08 }, X.sfx);
  },
  hulDash(X, t, g) { hulWhoosh(X, t, g, 0.24, 700, 2800); },
  // fogo-de-raposa: acende com um sino pequeno
  hulIgnite(X, t, g) {
    hulWhoosh(X, t, 0.8 * g, 0.34, 300, 1800);
    hulBell(X, t + 0.06, 0.8 * g, HUL_PENTA[(X.R() * 5) | 0] * 2, 0.8);
  },
  hulRoot(X, t, g) {
    aTone(X, t, { f: 90, f1: 220, ft: 0.16, d: 0.24, peak: 0.46 * g, a: 0.004 }, X.sfx);
    hulWhoosh(X, t, g, 0.4, 300, 2200);
  },
  hulPop(X, t, g) {
    aTone(X, t, { f: 220, f1: 50, ft: 0.18, d: 0.28, peak: 0.7 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.4, { type: 'lowpass', f: 3600, f1: 400, ft: 0.36, q: 0.7, a: 0.002, peak: 0.5 * g, d: 0.36 }, X.sfx);
    hulBell(X, t + 0.02, 0.6 * g, 1318, 0.5);
  },
  hulEchoHit(X, t, g) {
    aNoise(X, t, 0.08, { type: 'highpass', f: 2800, q: 1.2, a: 0.001, peak: 0.24 * g, d: 0.07 }, X.sfx);
    hulBell(X, t, 0.5 * g, 1567, 0.3);
  },
  hulWispHit(X, t, g) {
    aTone(X, t, { f: 1800, f1: 600, ft: 0.08, d: 0.1, peak: 0.16 * g, a: 0.001 }, X.sfx);
    hulWhoosh(X, t, 0.6 * g, 0.18, 1200, 400);
  },
  hulWisp(X, t, g) {
    for (let i = 0; i < 3; i++) aTone(X, t + i * 0.07, { f: 1200 + i * 220, f1: 2400 + i * 300, ft: 0.3, d: 0.36, peak: 0.07 * g, a: 0.04 }, X.sfx);
    hulWhoosh(X, t, 0.6 * g, 0.4, 400, 1600);
  },
  hulWispRise(X, t, g) { for (let i = 0; i < 5; i++) aTone(X, t + i * 0.05, { f: 900 + i * 160, f1: 1900 + i * 200, ft: 0.25, d: 0.3, peak: 0.06 * g, a: 0.03 }, X.sfx); },
  // o encanto: sinos de vento, cinco notas da pentatônica
  hulChime(X, t, g) { [4, 2, 5, 3, 6].forEach((k, i) => hulBell(X, t + i * 0.07, g, HUL_PENTA[k], 1.2, (i - 2) * 0.3)); },
  hulCharm(X, t, g) { SFX.hulChime(X, t, 0.8 * g); aTone(X, t, { f: 520, f1: 260, ft: 0.4, d: 0.5, peak: 0.1 * g, a: 0.02 }, X.sfx); },
  hulCharmCast(X, t, g) { hulWhoosh(X, t, 0.6 * g, 0.3, 800, 2000); hulBell(X, t, g, 880, 0.9); },
  // a ilusão: as cordas sobem; a troca: descem
  hulIllusion(X, t, g) { [0, 2, 4, 5].forEach((k, i) => hulPluck(X, t + i * 0.05, HUL_PENTA[k], g)); hulWhoosh(X, t, 0.5 * g, 0.4, 600, 2000); },
  hulSwap(X, t, g) { [5, 4, 2, 0].forEach((k, i) => hulPluck(X, t + i * 0.035, HUL_PENTA[k], g, -1)); hulWhoosh(X, t, 0.7 * g, 0.24, 2400, 500); },
  hulSpend(X, t, g) { hulPluck(X, t, HUL_PENTA[1], 0.7 * g, -2); hulWhoosh(X, t, 0.4 * g, 0.3, 900, 300); },
  hulGrow(X, t, g) { hulPluck(X, t, HUL_PENTA[3], 0.6 * g, 2); },
  hulDeny(X, t, g) { hulPluck(X, t, 196, 0.8 * g, -3); aNoise(X, t + 0.02, 0.1, { type: 'bandpass', f: 900, q: 3, a: 0.002, peak: 0.14 * g, d: 0.08 }, X.sfx); },
  hulMirror(X, t, g) { hulBell(X, t, g, 330, 1.6); hulBell(X, t + 0.02, 0.7 * g, 495, 1.4); },
  hulLantern(X, t, g) { aNoise(X, t, 0.14, { type: 'bandpass', f: 1800, q: 2, a: 0.003, peak: 0.24 * g, d: 0.12 }, X.sfx); hulBell(X, t, 0.5 * g, 1174, 0.4); },
  // a raposinha: latido curto
  hulYip(X, t, g) { hulVoice(X, t, g, 520, 880, 0.12); },
  hulDive(X, t, g) { hulWhoosh(X, t, g, 0.3, 2400, 600); aTone(X, t + 0.1, { f: 140, f1: 52, ft: 0.16, d: 0.22, peak: 0.5 * g, a: 0.002 }, X.sfx); },
  hulBite(X, t, g) {
    aTone(X, t, { f: 120, f1: 40, ft: 0.12, d: 0.2, peak: 0.8 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'highpass', f: 1800, q: 1, a: 0.001, peak: 0.42 * g, d: 0.1 }, X.sfx);
    hulWhoosh(X, t + 0.02, 0.6 * g, 0.3, 1600, 300);
  },
  hulFoxBlast(X, t, g) {
    aTone(X, t, { f: 160, f1: 30, ft: 0.4, d: 0.6, peak: 0.9 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.9, { type: 'lowpass', f: 4200, f1: 300, ft: 0.8, q: 0.7, a: 0.003, peak: 0.6 * g, d: 0.8 }, X.sfx);
    [6, 4, 2, 0].forEach((k, i) => hulBell(X, t + 0.04 + i * 0.05, 0.5 * g, HUL_PENTA[k], 1.4));
  },
  // a raposa celeste: o chão que respira e o uivo
  hulRumble(X, t, g) {
    aTone(X, t, { f: 48, f1: 40, ft: 2, d: 2.2, peak: 0.6 * g, a: 0.4 }, X.sfx);
    aNoise(X, t, 2.2, { type: 'lowpass', f: 260, f1: 900, ft: 2, q: 0.6, a: 0.6, peak: 0.3 * g, d: 1.5, brown: true }, X.sfx);
  },
  hulHowl(X, t, g) {
    hulVoice(X, t, 2.4 * g, 220, 440, 0.5);
    hulVoice(X, t + 0.4, 2.6 * g, 440, 330, 1.4);
    hulVoice(X, t + 0.42, 1.4 * g, 660, 494, 1.3);
    aTone(X, t, { f: 55, d: 1.8, peak: 0.4 * g, a: 0.1 }, X.sfx);
  },
});
