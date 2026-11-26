// Cenário Cobertura Lux: cobertura Art-Deco noturna inspirada no clube/cobertura de Lúcifer,
// com horizonte de Los Angeles, piano de cauda, lustre de cristal pendente e jazz neo-noir em Dó menor.
'use strict';

Object.assign(SFX, {
  luxCrystal(X, t, g) {
    aTone(X, t, { f: 2489, d: 0.32, peak: 0.14 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.02, { f: 3322, d: 0.28, peak: 0.11 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.045, { f: 4186, d: 0.22, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
});

// Música da Cobertura Lux: piano jazz neo-noir + contrabaixo acústico caminhando em Dó menor (92 BPM)
const LUX_CHORDS = [
  [261.63, 311.13, 392.00, 466.16], // Cm7
  [207.65, 261.63, 311.13, 392.00], // Abmaj7
  [174.61, 207.65, 261.63, 311.13], // Fm7
  [196.00, 246.94, 293.66, 349.23], // G7
];
const LUX_BASS = [
  [65.41, 77.78, 98.00, 116.54],
  [51.91, 65.41, 77.78, 98.00],
  [87.31, 77.78, 65.41, 58.27],
  [98.00, 92.50, 82.41, 73.42],
];
const LUX_MEL = [
  [523.25, 466.16, 392.00, 311.13, 349.23, 392.00, 466.16, 523.25],
  [622.25, 523.25, 466.16, 392.00, 311.13, 392.00, 466.16, 392.00],
  [587.33, 523.25, 466.16, 392.00, 349.23, 311.13, 293.66, 311.13],
  [493.88, 523.25, 587.33, 622.25, 587.33, 493.88, 392.00, 349.23],
];

function luxPiano(X, t, f, g, pan, dest) {
  aTone(X, t, { type: 'triangle', f, a: 0.004, d: 0.55, peak: g, lp: 2200, pan }, dest);
  aTone(X, t, { type: 'sine', f: f * 2, a: 0.002, d: 0.18, peak: g * 0.28, pan }, dest);
}

function luxBassNote(X, t, f, g, dest) {
  aTone(X, t, { type: 'sine', f, f1: f * 0.992, ft: 0.35, a: 0.006, d: 0.42, peak: g }, dest);
  aTone(X, t, { type: 'triangle', f: f * 2, a: 0.004, d: 0.14, peak: g * 0.18, lp: 420 }, dest);
}

SONGS.lux = {
  bpm: 92, root: 65.41,
  drone: [65.41, 98.00],
  bass: [], don: [], ka: [], kaHot: [],
  melody: LUX_MEL,
  voice(X, t, i, bar, I, d) {
    const hot = I >= 2;
    const ch = LUX_CHORDS[bar % LUX_CHORDS.length];
    const bs = LUX_BASS[bar % LUX_BASS.length];
    // Contrabaixo caminhando nos 4 tempos
    if (i % 4 === 0) luxBassNote(X, t, bs[(i >> 2) % 4], I === 0 ? 0.22 : hot ? 0.36 : 0.3, d);
    // Acordes de piano jazz no tempo 1 e contratempo sincopado (passo 6 e 12)
    if (i === 0 || (I > 0 && (i === 6 || (hot && i === 12)))) {
      ch.forEach((f, k) => luxPiano(X, t + k * 0.012, f, (i === 0 ? 0.032 : 0.022) * (hot ? 1.15 : 1), (k - 1.5) * 0.18, d));
    }
    // Vassourinha / chimbal suave de clube noturno
    if (I > 0 && (i % 4 === 2 || (hot && i % 2 === 1))) {
      aNoise(X, t, 0.045, { type: 'highpass', f: 5400, q: 0.8, a: 0.002, peak: hot ? 0.065 : 0.045, d: 0.04 }, d);
    }
    if (I > 0 && (i === 0 || (hot && i === 10))) {
      aTone(X, t, { f: 78, f1: 36, ft: 0.12, d: 0.26, peak: hot ? 0.36 : 0.26, a: 0.003 }, d);
    }
    // Frase solta de piano no topo
    if (I >= 1 && (i === 2 || i === 8 || i === 14 || (hot && i === 11))) {
      const f = LUX_MEL[bar % LUX_MEL.length][(i >> 1) % 8];
      luxPiano(X, t, f, hot ? 0.042 : 0.03, i % 4 ? 0.35 : -0.35, d);
    }
  },
};

defineStage({
  id: 'lux', name: 'Cobertura Lux', glyph: '煌',
  sky: [[12, 10, 26], [42, 22, 48]],
  skyStops: [[0, [8, 7, 20]], [0.42, [22, 16, 42]], [0.78, [54, 26, 52]], [1, [92, 46, 54]]],
  ink: [216, 174, 84],
  weather: null, wind: 0, wallEdge: false,

  art(ctx, cam, V) {
    const inFight = typeof G !== 'undefined' && G.cam === cam;
    if (!inFight) luxWorldStep(DT, null);
    luxDrawBack(ctx, cam, V, LuxWorld);
    if (!inFight) parallaxLayer(ctx, cam, V, 1, () => luxDrawFloor(ctx, LuxWorld.t));
  },
  wall(ctx, s, x0) { luxDrawWall(ctx, s, x0); },
  floor(ctx, time) { luxDrawFloor(ctx, time); },
  front(ctx) { luxDrawFront(ctx); },
  step(dt, G) { luxWorldStep(dt, G); },
  onEvent(e, G) { luxWorldEvent(e, G); },
  reset() { luxWorldReset(); },
});
