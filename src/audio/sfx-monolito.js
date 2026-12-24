// Monge Feiticeiro da Gravidade: sons. PEDRA E PESO (o irmão é chumbo e madeira; ele é pedra): a palma é carne com o
// estalo seco de um seixo, a pedra batendo em pedra é um "toc" de média com corpo curto, a laje arrancada é um rangido
// de pedra que range e solta terra, a laje que assenta é o grave com o estalo do assoalho. Os feitiços têm duas cores:
// LEVE sobe (um sopro claro e um tom que glissa para cima) e PESADO desce (um tom grave que despenca e o ar que aperta).
// A QUEDA é a descida inteira de uma vez com o baque. O poço é um ronco que gira; a implosão, o sopro ao contrário e o
// estalo. No supremo: as palmas, a terra rasgando, o monólito cortando o ar e o baque final.
'use strict';

const mltP = o => (o && o.pitch ? o.pitch : 1);
// pedra em pedra: um toc curto com dois corpos
function mltToc(X, t, g, f = 1400) {
  aNoise(X, t, 0.03, { type: 'bandpass', f, q: 5, a: 0.0004, peak: 0.34 * g, d: 0.025 }, X.sfx);
  aTone(X, t, { f: f * 0.32, f1: f * 0.22, ft: 0.03, d: 0.05, peak: 0.2 * g, a: 0.0006, type: 'triangle' }, X.sfx);
}
// o baque grave da pedra grande
function mltThud(X, t, g, f = 80, d = 0.24) {
  aTone(X, t, { f: f * 1.6, f1: f, ft: 0.05, d, peak: 0.85 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, d * 0.6, { brown: true, type: 'lowpass', f: 600, f1: 160, ft: d * 0.5, q: 0.7, a: 0.002, peak: 0.5 * g, d: d * 0.55 }, X.sfx);
}
// a pedra rangendo (arrancar, arrastar): ruído granulado em faixa baixa
function mltGrind(X, t, g, d = 0.3, f0 = 260, f1 = 520) {
  aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d * 0.8, q: 2.2, a: d * 0.2, peak: 0.32 * g, d: d * 0.6 }, X.sfx);
  for (let i = 0; i < 4; i++) mltToc(X, t + i * d / 4 + 0.01, 0.25 * g, 900 + i * 140);
}
// o ar cortado
function mltAir(X, t, g, d = 0.22, f0 = 300, f1 = 900) {
  aNoise(X, t, d, { type: 'bandpass', f: f0, f1, ft: d * 0.7, q: 1.4, a: d * 0.35, peak: 0.28 * g, d: d * 0.5 }, X.sfx);
}

Object.assign(SFX, {
  // a palma: carne e o estalo do seixo
  mltPalm(X, t, g, o) {
    const p = mltP(o);
    aTone(X, t, { f: 220 * p, f1: 110 * p, ft: 0.05, d: 0.08, peak: 0.42 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'highpass', f: 1600, q: 0.8, a: 0.0006, peak: 0.26 * g, d: 0.045 }, X.sfx);
    mltToc(X, t + 0.012, 0.5 * g, 1700 * p);
  },
  // pedra contra o corpo
  mltStone(X, t, g, o) { const p = mltP(o); mltToc(X, t, g, 1300 * p); mltThud(X, t, 0.45 * g, 120, 0.12); },
  // a mó: pedra larga girando e o baque
  mltMill(X, t, g) { mltAir(X, t, 0.6 * g, 0.18, 200, 600); mltThud(X, t + 0.04, g, 72, 0.3); mltToc(X, t + 0.05, 0.6 * g, 900); },
  // a laje batendo: o grave com o estalo
  mltSlabHit(X, t, g) { mltThud(X, t, g, 62, 0.34); mltToc(X, t, 0.8 * g, 1100); mltToc(X, t + 0.04, 0.5 * g, 800); },
  // LEVE: sopro claro e um tom que glissa para cima
  mltLight(X, t, g, o) {
    const p = mltP(o);
    aTone(X, t, { f: 420 * p, f1: 980 * p, ft: 0.22, d: 0.28, peak: 0.16 * g, a: 0.02, type: 'sine' }, X.sfx);
    aTone(X, t + 0.04, { f: 840 * p, f1: 1960 * p, ft: 0.2, d: 0.22, peak: 0.05 * g, a: 0.02, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.26, { type: 'highpass', f: 2400, f1: 4200, ft: 0.2, q: 0.7, a: 0.04, peak: 0.1 * g, d: 0.2 }, X.sfx);
  },
  // PESADO: um tom grave que despenca e o ar que aperta
  mltWeight(X, t, g, o) {
    const p = mltP(o);
    aTone(X, t, { f: 240 * p, f1: 52 * p, ft: 0.22, d: 0.32, peak: 0.42 * g, a: 0.004, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.24, { brown: true, type: 'lowpass', f: 700, f1: 200, ft: 0.2, q: 0.8, a: 0.01, peak: 0.3 * g, d: 0.2 }, X.sfx);
  },
  // cascalho rolando
  mltGravel(X, t, g) { for (let i = 0; i < 6; i++) mltToc(X, t + i * 0.025, (0.7 - i * 0.08) * g, 1500 + ((i * 337) % 600)); aNoise(X, t, 0.16, { type: 'bandpass', f: 800, q: 1, a: 0.004, peak: 0.16 * g, d: 0.14 }, X.sfx); },
  // a laje arrancada do chão: rangido de pedra e a terra caindo
  mltRip(X, t, g) { mltGrind(X, t, g, 0.34, 180, 520); mltThud(X, t, 0.6 * g, 90, 0.2); aNoise(X, t + 0.18, 0.3, { type: 'lowpass', f: 1200, f1: 400, ft: 0.3, q: 0.6, a: 0.02, peak: 0.16 * g, d: 0.26 }, X.sfx); },
  // a laje que assenta no chão
  mltSlabLand(X, t, g) { mltThud(X, t, g, 52, 0.46); mltToc(X, t, g, 900); mltToc(X, t + 0.06, 0.6 * g, 1200); aNoise(X, t + 0.05, 0.4, { type: 'lowpass', f: 1000, f1: 240, ft: 0.4, q: 0.6, a: 0.02, peak: 0.22 * g, d: 0.36 }, X.sfx); },
  // a laje esfarelando
  mltCrumble(X, t, g) { for (let i = 0; i < 8; i++) mltToc(X, t + i * 0.03, (0.6 - i * 0.05) * g, 1100 + ((i * 211) % 900)); aNoise(X, t, 0.3, { type: 'bandpass', f: 600, f1: 300, ft: 0.3, q: 1, a: 0.01, peak: 0.14 * g, d: 0.26 }, X.sfx); },
  // o pouso dele: pesado, mas firme
  mltLand(X, t, g) { mltThud(X, t, g, 66, 0.26); mltToc(X, t, 0.4 * g, 1000); },
  // o tremor do chão (Queda de Chumbo, rachar a base)
  mltQuake(X, t, g) { mltThud(X, t, g, 44, 0.6); for (let i = 0; i < 4; i++) mltToc(X, t + 0.03 + i * 0.05, 0.4 * g, 700 + i * 160); aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 400, q: 0.6, a: 0.02, peak: 0.34 * g, d: 0.5 }, X.sfx); },
  // a crosta de pedra que se forma (canela, sola, mó)
  mltCrust(X, t, g) { for (let i = 0; i < 3; i++) mltToc(X, t + i * 0.022, 0.5 * g, 1900 - i * 260); },
  // a conta de pedra entre os dedos
  mltBead(X, t, g, o) { const p = mltP(o); mltToc(X, t, g, 2000 * p); mltToc(X, t + 0.05, 0.6 * g, 1750 * p); },
  mltBeadHit(X, t, g) { mltToc(X, t, g, 1600); mltThud(X, t, 0.35 * g, 140, 0.1); },
  // o feitiço juntando o peso: um sussurro grave que fecha
  mltCast(X, t, g, o) { const p = mltP(o); aTone(X, t, { f: 160 * p, f1: 240 * p, ft: 0.2, d: 0.24, peak: 0.12 * g, a: 0.04, type: 'triangle' }, X.sfx); aNoise(X, t, 0.24, { type: 'bandpass', f: 1200, f1: 500, ft: 0.2, q: 3, a: 0.06, peak: 0.08 * g, d: 0.18 }, X.sfx); },
  mltWhoosh(X, t, g, o) { const p = mltP(o); mltAir(X, t, g, 0.26, 260 * p, 900 * p); },
  // o puxão pelo vazio: o ar sugado
  mltPull(X, t, g) { aNoise(X, t, 0.22, { type: 'bandpass', f: 1400, f1: 300, ft: 0.2, q: 2, a: 0.12, peak: 0.24 * g, d: 0.06 }, X.sfx); aTone(X, t + 0.16, { f: 180, f1: 120, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001 }, X.sfx); },
  // o poço abrindo: um ronco que gira
  mltWellOpen(X, t, g) {
    for (let i = 0; i < 3; i++) aTone(X, t + i * 0.06, { f: 70 + i * 12, f1: 50 + i * 8, ft: 0.5, d: 0.7, peak: 0.22 * g, a: 0.08, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.7, { type: 'bandpass', f: 300, f1: 900, ft: 0.6, q: 4, a: 0.1, peak: 0.12 * g, d: 0.5 }, X.sfx);
  },
  // a implosão: o sopro ao contrário e o estalo
  mltImplode(X, t, g) { aNoise(X, t, 0.22, { type: 'bandpass', f: 400, f1: 2400, ft: 0.2, q: 1.4, a: 0.2, peak: 0.3 * g, d: 0.02 }, X.sfx); mltThud(X, t + 0.2, g, 60, 0.3); mltToc(X, t + 0.2, 0.7 * g, 1300); },
  mltSwallow(X, t, g) { aTone(X, t, { f: 900, f1: 120, ft: 0.16, d: 0.2, peak: 0.16 * g, a: 0.004, type: 'sine' }, X.sfx); aNoise(X, t, 0.14, { type: 'bandpass', f: 1600, f1: 400, ft: 0.12, q: 3, a: 0.01, peak: 0.1 * g, d: 0.1 }, X.sfx); },
  // as contas girando em volta dele
  mltOrbit(X, t, g) { for (let i = 0; i < 6; i++) { mltToc(X, t + i * 0.06, 0.4 * g, 1800 + (i % 3) * 200); } mltAir(X, t, 0.6 * g, 0.4, 500, 1400); },
  // a pedra que cai do alto
  mltRock(X, t, g) { mltThud(X, t, g, 84, 0.22); mltToc(X, t, 0.7 * g, 1250); },
  // o agarrão de feitiço e a prensa
  mltGrab(X, t, g) { SFX.mltCast(X, t, 0.7 * g); mltToc(X, t + 0.04, 0.5 * g, 1500); },
  mltPress(X, t, g) { mltThud(X, t, g, 56, 0.4); mltToc(X, t, g, 1000); mltToc(X, t + 0.01, 0.9 * g, 1300); aNoise(X, t, 0.3, { type: 'lowpass', f: 1400, f1: 300, ft: 0.25, q: 0.6, a: 0.01, peak: 0.2 * g, d: 0.26 }, X.sfx); },
  // o rosário: as contas fechando juntas no peito
  mltRosary(X, t, g) { for (let i = 0; i < 5; i++) mltToc(X, t + i * 0.018, (0.5 + i * 0.1) * g, 1500 + i * 120); mltThud(X, t + 0.09, g, 70, 0.3); },
  // a QUEDA: a descida inteira de uma vez e o baque
  mltQueda(X, t, g) {
    aTone(X, t, { f: 520, f1: 40, ft: 0.3, d: 0.36, peak: 0.36 * g, a: 0.005, type: 'triangle' }, X.sfx);
    mltAir(X, t, g, 0.3, 1200, 200);
    mltThud(X, t + 0.28, g, 40, 0.6); mltToc(X, t + 0.28, g, 900);
    aNoise(X, t + 0.3, 0.6, { brown: true, type: 'lowpass', f: 500, q: 0.6, a: 0.02, peak: 0.4 * g, d: 0.5 }, X.sfx);
  },
  // ---- supremo ----
  mltXClap(X, t, g) { aNoise(X, t, 0.06, { type: 'bandpass', f: 1800, q: 1.5, a: 0.0005, peak: 0.5 * g, d: 0.05 }, X.sfx); mltThud(X, t, 0.6 * g, 120, 0.2); SFX.mltLight(X, t + 0.06, 0.8 * g, { pitch: 0.8 }); },
  mltXRip(X, t, g) { mltGrind(X, t, g, 0.9, 120, 420); mltThud(X, t, g, 36, 0.9); aNoise(X, t + 0.3, 1.2, { brown: true, type: 'lowpass', f: 600, f1: 160, ft: 1, q: 0.6, a: 0.1, peak: 0.36 * g, d: 1 }, X.sfx); },
  mltXCrash(X, t, g) { mltThud(X, t, g, 34, 1); mltToc(X, t, g, 800); mltToc(X, t + 0.04, 0.8 * g, 1100); aNoise(X, t + 0.06, 1.1, { type: 'lowpass', f: 1400, f1: 200, ft: 1, q: 0.6, a: 0.02, peak: 0.36 * g, d: 1 }, X.sfx); },
  mltXSettle(X, t, g) { for (let i = 0; i < 3; i++) mltToc(X, t + i * 0.16, (0.9 - i * 0.2) * g, 1900 - i * 120); SFX.mltLight(X, t, 0.4 * g, { pitch: 0.7 }); },
});
