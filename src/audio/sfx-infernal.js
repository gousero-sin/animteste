// Carcereiro do Inferno — sons. Tudo nele é FERRO e CHAVE: o elo que corre (ruído metálico em rajada), o gancho que
// morde (clique agudo com cauda curta), a bola (baque grave de ferro fundido e o chão), a bota (couro e ponteira), o
// molho de chaves (três tinidos de latão: tlim, tlim, tlim), a fechadura (dois cliques e a mola), a lanterna (sopro de
// cinza e o chiado do pavio) e a grade que bate (pancada de portão com o tremor das barras). Sem sino: é do Kane.
'use strict';

const crcP = o => (o && o.pitch ? o.pitch : 1);
// elos correndo: cliques metálicos curtos, espaçados e um pouco desiguais
function crcLinksRun(X, t, g, n = 5, f0 = 2600, gap = 0.022) {
  for (let i = 0; i < n; i++) {
    const dt = i * gap + (i % 2) * 0.006, f = f0 * (1 + ((i * 37) % 11 - 5) * 0.03);
    aNoise(X, t + dt, 0.022, { type: 'bandpass', f, q: 7, a: 0.0006, peak: 0.26 * g, d: 0.02 }, X.sfx);
    aTone(X, t + dt, { f: f * 0.62, f1: f * 0.5, ft: 0.02, d: 0.03, peak: 0.05 * g, a: 0.0006, type: 'square' }, X.sfx);
  }
}
// ferro batendo em ferro: parciais desafinadas que morrem depressa (não é sino: sem sustentação)
function crcClank(X, t, g, f = 520, d = 0.14) {
  for (const [m, a] of [[1, 0.3], [2.76, 0.16], [5.4, 0.08]]) aTone(X, t, { f: f * m, f1: f * m * 0.985, ft: d, d: d * (1.1 - m * 0.08), peak: a * g, a: 0.0008, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'highpass', f: 3200, q: 0.8, a: 0.0005, peak: 0.3 * g, d: 0.03 }, X.sfx);
}
// baque grave: o corpo do golpe pesado
function crcThud(X, t, g, f = 96, d = 0.22) {
  aTone(X, t, { f: f * 1.5, f1: f * 0.5, ft: d * 0.7, d, peak: 0.85 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, d, { brown: true, type: 'lowpass', f: 700, f1: 160, ft: d, q: 0.7, a: 0.002, peak: 0.5 * g, d: d * 0.9 }, X.sfx);
}
// tinido de latão: uma chave
function crcTlim(X, t, g, f = 2350) {
  aTone(X, t, { f, d: 0.16, peak: 0.16 * g, a: 0.0006, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 1.51, d: 0.1, peak: 0.08 * g, a: 0.0006, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.012, { type: 'highpass', f: 5200, q: 0.7, a: 0.0004, peak: 0.16 * g, d: 0.012 }, X.sfx);
}

Object.assign(SFX, {
  // o gancho morde: clique de ferro e a cauda do elo
  crcHook(X, t, g, o) { const p = crcP(o); crcClank(X, t, 0.8 * g, 880 * p, 0.09); crcLinksRun(X, t + 0.015, 0.5 * g, 2, 3000 * p); },
  // a corrente correndo
  crcChain(X, t, g, o) { crcLinksRun(X, t, g, 7, 2500 * crcP(o), 0.02); aNoise(X, t, 0.16, { type: 'bandpass', f: 1500, f1: 2600, ft: 0.1, q: 1.6, a: 0.01, peak: 0.12 * g, d: 0.12 }, X.sfx); },
  // manilha e elos chacoalhando
  crcRattle(X, t, g, o) { crcLinksRun(X, t, 0.9 * g, 4, 2100 * crcP(o), 0.03); crcClank(X, t + 0.01, 0.4 * g, 640 * crcP(o), 0.08); },
  // a bola de ferro: baque fundo, o ferro e o chão
  crcBall(X, t, g, o) { const p = crcP(o); crcThud(X, t, g, 74 * p, 0.28); crcClank(X, t, 0.5 * g, 300 * p, 0.16); aNoise(X, t + 0.03, 0.2, { brown: true, type: 'lowpass', f: 300, q: 0.8, a: 0.004, peak: 0.4 * g, d: 0.18 }, X.sfx); },
  // a bola arrastada no chão: rosnado de ferro na pedra
  crcBallDrag(X, t, g) { aNoise(X, t, 0.2, { brown: true, type: 'bandpass', f: 320, f1: 240, ft: 0.18, q: 2.2, a: 0.03, peak: 0.5 * g, d: 0.16 }, X.sfx); aNoise(X, t + 0.02, 0.14, { type: 'bandpass', f: 1900, q: 5, a: 0.02, peak: 0.08 * g, d: 0.1 }, X.sfx); },
  // a bota: couro seco e a ponteira de ferro
  crcBoot(X, t, g, o) { const p = crcP(o); crcThud(X, t, 0.8 * g, 120 * p, 0.14); aNoise(X, t, 0.04, { type: 'bandpass', f: 1400 * p, q: 1.4, a: 0.0006, peak: 0.34 * g, d: 0.04 }, X.sfx); crcClank(X, t + 0.005, 0.25 * g, 760 * p, 0.06); },
  // passo pesado
  crcStep(X, t, g) { crcThud(X, t, 0.6 * g, 84, 0.12); crcLinksRun(X, t + 0.02, 0.3 * g, 2, 2300, 0.03); },
  // o molho: tlim, tlim, tlim
  crcKeys(X, t, g, o) { const p = crcP(o); crcTlim(X, t, g, 2350 * p); crcTlim(X, t + 0.07, 0.8 * g, 2790 * p); crcTlim(X, t + 0.13, 0.7 * g, 2090 * p); },
  // a lanterna: sopro de cinza e o chiado do pavio
  crcLamp(X, t, g) { aNoise(X, t, 0.3, { type: 'bandpass', f: 700, f1: 1700, ft: 0.2, q: 0.8, a: 0.03, peak: 0.34 * g, d: 0.26 }, X.sfx); aNoise(X, t + 0.04, 0.22, { type: 'highpass', f: 5200, q: 0.6, a: 0.02, peak: 0.08 * g, d: 0.18 }, X.sfx); aTone(X, t, { f: 150, f1: 90, ft: 0.2, d: 0.24, peak: 0.2 * g, a: 0.02 }, X.sfx); },
  // a grade que bate: pancada de portão e as barras tremendo
  crcGate(X, t, g, o) { const p = crcP(o); crcThud(X, t, 0.9 * g, 88 * p, 0.3); crcClank(X, t, 0.9 * g, 240 * p, 0.34); crcClank(X, t + 0.05, 0.5 * g, 362 * p, 0.3); crcLinksRun(X, t + 0.08, 0.4 * g, 6, 1800 * p, 0.035); },
  // a âncora: a corrente cravada no chão
  crcAnchor(X, t, g) { crcLinksRun(X, t, 0.8 * g, 5, 2400, 0.016); crcThud(X, t + 0.08, g, 66, 0.32); crcClank(X, t + 0.08, 0.6 * g, 210, 0.2); },
  // um palito riscado: ferro arranhando a parede
  crcTally(X, t, g) { aNoise(X, t, 0.12, { type: 'bandpass', f: 3400, f1: 2300, ft: 0.1, q: 6, a: 0.004, peak: 0.4 * g, d: 0.1 }, X.sfx); aTone(X, t + 0.1, { f: 180, f1: 110, ft: 0.06, d: 0.1, peak: 0.3 * g, a: 0.001 }, X.sfx); },
  // ---------- eventos da Pena ----------
  // o grilhão fecha: o estalo da manilha (dois cliques) e a corrente assentando
  crcBind(X, t, g) { crcClank(X, t, g, 700, 0.1); crcClank(X, t + 0.055, 0.9 * g, 980, 0.08); crcLinksRun(X, t + 0.1, 0.6 * g, 5, 2200, 0.028); crcThud(X, t, 0.4 * g, 130, 0.1); },
  // pena cumprida: a manilha abre e os elos caem no chão
  crcServed(X, t, g) { crcClank(X, t, 0.7 * g, 560, 0.1); crcLinksRun(X, t + 0.06, 0.8 * g, 8, 1900, 0.04); crcTlim(X, t + 0.3, 0.5 * g, 1760); },
  // o preso puxa: o elo geme (sobe de tom com a tensão)
  crcPull(X, t, g, o) { const p = crcP(o); aTone(X, t, { f: 380 * p, f1: 470 * p, ft: 0.14, d: 0.16, peak: 0.14 * g, a: 0.02, type: 'sawtooth' }, X.sfx); crcLinksRun(X, t, 0.6 * g, 3, 2700 * p, 0.035); },
  // o tranco: a corrente estica de uma vez
  crcTranco(X, t, g) { crcLinksRun(X, t, g, 6, 3000, 0.01); crcClank(X, t + 0.05, g, 420, 0.2); crcThud(X, t + 0.05, 0.9 * g, 100, 0.22); },
  // ricochete no fim da corrente
  crcRico(X, t, g) { crcClank(X, t, g, 520, 0.24); crcClank(X, t + 0.02, 0.6 * g, 1380, 0.14); crcLinksRun(X, t + 0.04, 0.8 * g, 7, 2600, 0.018); },
  // recolher: mão sobre mão
  crcReel(X, t, g) { crcLinksRun(X, t, 0.9 * g, 4, 2300, 0.024); crcLinksRun(X, t + 0.14, 0.9 * g, 4, 2500, 0.024); },
  // trancar: a chave entra, gira (dois cliques) e a mola
  crcLock(X, t, g) { crcTlim(X, t, 0.6 * g, 2600); crcClank(X, t + 0.07, 0.8 * g, 1200, 0.05); crcClank(X, t + 0.15, g, 860, 0.07); aTone(X, t + 0.16, { f: 240, f1: 160, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.001 }, X.sfx); },
  // a chave cai no chão: quica duas vezes
  crcKeyDrop(X, t, g) { crcTlim(X, t, g, 2200); crcTlim(X, t + 0.12, 0.6 * g, 2480); crcTlim(X, t + 0.2, 0.35 * g, 2640); },
  // a chave volta ao aro
  crcKeyPick(X, t, g, o) { const p = crcP(o); crcTlim(X, t, 0.8 * g, 2500 * p); crcTlim(X, t + 0.05, g, 3140 * p); },
  // um ano sai da Pena: um risco apagado
  crcPena(X, t, g) { aNoise(X, t, 0.1, { type: 'bandpass', f: 2600, f1: 1500, ft: 0.08, q: 5, a: 0.004, peak: 0.3 * g, d: 0.08 }, X.sfx); crcTlim(X, t + 0.08, 0.4 * g, 1560); },
  // içado: a argola abre e a corrente sobe
  crcHang(X, t, g) { crcClank(X, t, 0.8 * g, 460, 0.16); crcLinksRun(X, t + 0.03, g, 8, 2000, 0.02); aTone(X, t + 0.04, { f: 220, f1: 420, ft: 0.18, d: 0.2, peak: 0.12 * g, a: 0.02, type: 'sawtooth' }, X.sfx); },
  // ---------- supremo ----------
  crcXHaul(X, t, g) { crcLinksRun(X, t, g, 6, 2200, 0.018); crcThud(X, t + 0.02, 0.6 * g, 90, 0.16); aNoise(X, t + 0.02, 0.2, { brown: true, type: 'bandpass', f: 300, q: 2, a: 0.02, peak: 0.4 * g, d: 0.18 }, X.sfx); },
  crcXLamp(X, t, g) { crcClank(X, t, 0.6 * g, 980, 0.06); aNoise(X, t + 0.04, 1.1, { type: 'bandpass', f: 500, f1: 1500, ft: 0.9, q: 0.9, a: 0.2, peak: 0.36 * g, d: 0.9 }, X.sfx); aTone(X, t + 0.04, { f: 70, f1: 110, ft: 0.9, d: 1.1, peak: 0.4 * g, a: 0.2 }, X.sfx); },
  crcXSuck(X, t, g) { aNoise(X, t, 0.5, { type: 'bandpass', f: 2400, f1: 400, ft: 0.45, q: 2, a: 0.02, peak: 0.5 * g, d: 0.45 }, X.sfx); aTone(X, t, { f: 620, f1: 120, ft: 0.45, d: 0.5, peak: 0.16 * g, a: 0.02, type: 'sawtooth' }, X.sfx); },
  crcXLock(X, t, g) { crcClank(X, t, g, 300, 0.4); crcThud(X, t, g, 60, 0.5); crcLinksRun(X, t + 0.06, g, 10, 2400, 0.02); aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 500, q: 0.7, a: 0.002, peak: 0.7 * g, d: 0.45 }, X.sfx); },
});
