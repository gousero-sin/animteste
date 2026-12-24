// Vívia: sons. A MADEIRA VERDE estala úmida (clique curto com o corpo grave de tronco), a folhagem FARFALHA (ruído
// passa-banda que varre), a vinha ASSOBIA e estala na ponta, o broto nasce num ESTALINHO de caule com uma nota de
// kalimba (a escala pentatônica sobe a cada estágio), a seiva pinga, o pólen tilinta como vidro fino. No supremo: o coro
// de vozes abertas, o sino de madeira e o nascer do sol.
'use strict';

const vivP = o => (o && o.pitch ? o.pitch : 1);
// a kalimba: uma lingueta de metal sobre caixa de madeira (fundamental, o parcial inarmônico e o ataque de unha)
function vivTine(X, t, g, f) {
  aTone(X, t, { f, d: 0.7, peak: 0.22 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 5.4, d: 0.12, peak: 0.05 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.012, { type: 'highpass', f: 3000, q: 1, a: 0.0005, peak: 0.12 * g, d: 0.01 }, X.sfx);
}
// o estalo de madeira verde: clique úmido e o corpo do tronco
function vivCrackW(X, t, g, f = 900) {
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 2, q: 2, a: 0.0006, peak: 0.45 * g, d: 0.028 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.55, ft: 0.05, d: 0.08, peak: 0.25 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
// a folhagem: ruído que varre (as folhas raspando umas nas outras)
function vivLeaves(X, t, g, dur = 0.3, f0 = 1800, f1 = 4200) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 0.9, a: dur * 0.15, peak: 0.24 * g, d: dur * 0.8 }, X.sfx);
}
// o oco do tronco: tom grave curto
function vivTrunkTone(X, t, g, f = 120) {
  aTone(X, t, { f, f1: f * 0.6, ft: 0.15, d: 0.24, peak: 0.6 * g, a: 0.002, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.1, { brown: true, type: 'lowpass', f: 600, q: 0.7, a: 0.004, peak: 0.2 * g, d: 0.09 }, X.sfx);
}
// a escala do jardim (pentatônica de lá maior)
const VIV_SCALE = [440, 494, 554, 659, 740, 880, 988];

Object.assign(SFX, {
  // golpes
  vivSnap(X, t, g, o) { vivCrackW(X, t, 0.8 * g, 1100 * vivP(o)); vivLeaves(X, t + 0.005, 0.4 * g, 0.12, 2600, 3800); },
  vivWood(X, t, g, o) { vivCrackW(X, t, g, 700 * vivP(o)); vivTrunkTone(X, t + 0.008, 0.8 * g, 110); vivLeaves(X, t + 0.02, 0.35 * g, 0.2); },
  vivThud(X, t, g, o) { aTone(X, t, { f: 150 * vivP(o), f1: 70, ft: 0.06, d: 0.12, peak: 0.65 * g, a: 0.001 }, X.sfx); vivLeaves(X, t, 0.3 * g, 0.12, 1400, 2400); },
  vivRustle(X, t, g, o) { vivLeaves(X, t, g, 0.32, 1500 * vivP(o), 4600 * vivP(o)); vivLeaves(X, t + 0.06, 0.6 * g, 0.24, 3000, 1800); },
  // a vinha: o assobio que sobe e o estalo da ponta
  vivWhip(X, t, g, o) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 600 * vivP(o), f1: 3200 * vivP(o), ft: 0.14, q: 3, a: 0.06, peak: 0.28 * g, d: 0.1 }, X.sfx);
    vivCrackW(X, t + 0.15, 0.9 * g, 1400);
  },
  // o broto que nasce: o estalinho do caule e uma nota (o.k = estágio)
  vivSprout(X, t, g, o) {
    vivCrackW(X, t, 0.4 * g, 1600);
    vivTine(X, t + 0.02, g, VIV_SCALE[(o && o.k) || 0] * vivP(o));
  },
  vivKalimba(X, t, g, o) {
    const k = (o && o.k) || 0;
    vivTine(X, t, g, VIV_SCALE[k % VIV_SCALE.length]);
    vivTine(X, t + 0.09, 0.7 * g, VIV_SCALE[(k + 2) % VIV_SCALE.length]);
    if (k >= 3) vivTine(X, t + 0.18, 0.6 * g, VIV_SCALE[(k + 4) % VIV_SCALE.length] * 2);
  },
  // a semente: o caroço duro que voa e bate
  vivSeed(X, t, g, o) {
    aNoise(X, t, 0.1, { type: 'bandpass', f: 1800 * vivP(o), f1: 900, ft: 0.08, q: 4, a: 0.01, peak: 0.18 * g, d: 0.08 }, X.sfx);
    aTone(X, t + 0.06, { f: 520 * vivP(o), f1: 260, ft: 0.04, d: 0.07, peak: 0.4 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // a semente que cai na terra: o "pop" abafado
  vivPop(X, t, g) { aTone(X, t, { f: 330, f1: 180, ft: 0.05, d: 0.08, peak: 0.35 * g, a: 0.001, type: 'sine' }, X.sfx); aNoise(X, t, 0.06, { brown: true, type: 'lowpass', f: 900, q: 0.7, a: 0.002, peak: 0.18 * g, d: 0.05 }, X.sfx); },
  // os espinhos: três picadas agudas
  vivThorn(X, t, g) { for (let i = 0; i < 3; i++) aNoise(X, t + i * 0.025, 0.02, { type: 'highpass', f: 4200 + i * 600, q: 2, a: 0.0005, peak: 0.25 * g, d: 0.018 }, X.sfx); },
  // a seiva que chove: gotas (bolhas de tom que sobem)
  vivRain(X, t, g) {
    for (let i = 0; i < 9; i++) {
      const f = 900 + ((i * 37) % 9) * 140;
      aTone(X, t + i * 0.045 + (i % 3) * 0.012, { f, f1: f * 1.6, ft: 0.03, d: 0.05, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
    }
    vivLeaves(X, t, 0.3 * g, 0.5, 3000, 5000);
  },
  // o pólen: vidro fino
  vivPollen(X, t, g) { for (let i = 0; i < 4; i++) aTone(X, t + i * 0.03, { f: 3200 + i * 420, d: 0.18, peak: 0.05 * g, a: 0.001, type: 'sine' }, X.sfx); },
  // o laço que prende: a vinha enrola (o rangido da fibra esticada)
  vivBind(X, t, g) {
    aTone(X, t, { f: 180, f1: 260, ft: 0.3, d: 0.35, peak: 0.25 * g, a: 0.02, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 500, f1: 900, ft: 0.3, q: 6, a: 0.02, peak: 0.18 * g, d: 0.26 }, X.sfx);
    vivCrackW(X, t + 0.02, 0.6 * g, 800);
  },
  // a casca que racha (armadura gasta)
  vivBarkCrack(X, t, g) { vivCrackW(X, t, g, 600); vivCrackW(X, t + 0.03, 0.7 * g, 900); vivTrunkTone(X, t, 0.5 * g, 90); },
  // a planta arrancada: as raízes rasgando a terra
  vivUproot(X, t, g) {
    aNoise(X, t, 0.4, { brown: true, type: 'lowpass', f: 1400, f1: 300, ft: 0.35, q: 0.8, a: 0.01, peak: 0.4 * g, d: 0.35 }, X.sfx);
    for (let i = 0; i < 4; i++) vivCrackW(X, t + 0.04 + i * 0.05, 0.4 * g, 700 + i * 160);
  },
  // o sino de madeira (o sino do templo do bosque)
  vivBell(X, t, g, o) {
    const f = 330 * vivP(o);
    for (const [m, a, d] of [[1, 0.3, 1.2], [2.76, 0.12, 0.6], [5.4, 0.05, 0.3]]) aTone(X, t, { f: f * m, d, peak: a * g, a: 0.002, type: 'sine' }, X.sfx);
    vivTrunkTone(X, t, 0.3 * g, f / 2);
  },
  // o coro: vozes abertas em quinta (o supremo)
  vivChoir(X, t, g) {
    for (const [f, a] of [[220, 0.14], [330, 0.12], [440, 0.1], [554, 0.08], [660, 0.06]]) {
      aTone(X, t, { f, d: 1.6, peak: a * g, a: 0.35, type: 'triangle' }, X.sfx);
      aTone(X, t + 0.02, { f: f * 1.004, d: 1.5, peak: a * 0.6 * g, a: 0.4, type: 'sine' }, X.sfx);
    }
    vivLeaves(X, t, 0.4 * g, 1.2, 1200, 5200);
  },
  // o sol que nasce (o golpe final do supremo): o acorde que abre e a luz que assobia
  vivSun(X, t, g) {
    SFX.vivChoir(X, t, g);
    aNoise(X, t, 0.9, { type: 'highpass', f: 2000, f1: 8000, ft: 0.8, q: 0.5, a: 0.3, peak: 0.12 * g, d: 0.6 }, X.sfx);
    aTone(X, t, { f: 55, f1: 110, ft: 0.6, d: 1, peak: 0.5 * g, a: 0.1 }, X.sfx);
  },
  // a terra que treme sob a raiz
  vivRoot(X, t, g) { aTone(X, t, { f: 70, f1: 40, ft: 0.3, d: 0.4, peak: 0.7 * g, a: 0.01 }, X.sfx); vivCrackW(X, t + 0.02, 0.6 * g, 500); vivLeaves(X, t + 0.05, 0.3 * g, 0.3, 900, 1800); },
  // a vinha que arrebenta (o laço rompido): estalo seco e as fibras chicoteando soltas
  vivTear(X, t, g) {
    vivCrackW(X, t, g, 1300); vivCrackW(X, t + 0.02, 0.6 * g, 1900);
    aNoise(X, t + 0.03, 0.18, { type: 'bandpass', f: 2600, f1: 900, ft: 0.16, q: 2, a: 0.004, peak: 0.2 * g, d: 0.15 }, X.sfx);
  },
  // a árvore que tomba: o rangido do tronco e o baque com a copa farfalhando
  vivFall(X, t, g) {
    aTone(X, t, { f: 140, f1: 90, ft: 0.35, d: 0.4, peak: 0.25 * g, a: 0.05, type: 'sawtooth' }, X.sfx);
    vivTrunkTone(X, t + 0.32, g, 80); vivLeaves(X, t + 0.3, 0.8 * g, 0.5, 1200, 3600);
  },
  // o sopro do bosque (o vento que leva as folhas)
  vivBreath(X, t, g) { aNoise(X, t, 0.6, { type: 'bandpass', f: 500, f1: 1400, ft: 0.5, q: 0.7, a: 0.2, peak: 0.18 * g, d: 0.4 }, X.sfx); },
  // o supremo: a rocha que nasce (grave pesado e o estalo da pedra)
  vivRock(X, t, g) {
    aTone(X, t, { f: 60, f1: 34, ft: 0.25, d: 0.5, peak: 0.8 * g, a: 0.004 }, X.sfx);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 1800, f1: 400, ft: 0.25, q: 0.8, a: 0.003, peak: 0.45 * g, d: 0.26 }, X.sfx);
    aNoise(X, t + 0.01, 0.04, { type: 'bandpass', f: 2400, q: 2, a: 0.0008, peak: 0.35 * g, d: 0.035 }, X.sfx);
  },
  // o supremo: o mar que se abre (a onda que sobe e quebra)
  vivSea(X, t, g) {
    aNoise(X, t, 1.1, { type: 'lowpass', f: 400, f1: 2400, ft: 0.6, q: 0.6, a: 0.45, peak: 0.4 * g, d: 0.6 }, X.sfx);
    aNoise(X, t + 0.55, 0.6, { type: 'highpass', f: 3000, q: 0.5, a: 0.02, peak: 0.2 * g, d: 0.55 }, X.sfx);
    aTone(X, t, { f: 48, f1: 64, ft: 0.6, d: 0.9, peak: 0.35 * g, a: 0.3 }, X.sfx);
  },
});
