// Cenário Santuário Arcano: salão gótico-místico com a Janela Circular dos Mundos, Dimensão Espelhada,
// candelabros vivos, grimórios flutuantes e música barroca-arcana em ré menor harmônico.
'use strict';

Object.assign(SFX, {
  sntGlass(X, t, g) {
    aTone(X, t, { f: 1980, f1: 1620, ft: 0.16, d: 0.22, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.018, { f: 2840, d: 0.18, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.1, { type: 'highpass', f: 3400, q: 1.0, a: 0.0005, peak: 0.24 * g, d: 0.08 }, X.sfx);
  },
  sntRift(X, t, g) {
    aTone(X, t, { f: 146.83, f1: 73.42, ft: 0.5, d: 0.65, peak: 0.34 * g, a: 0.01, type: 'sawtooth', lp: 680 }, X.sfx);
    aTone(X, t + 0.03, { f: 1174.66, d: 0.7, peak: 0.14 * g, a: 0.004, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.36, { type: 'bandpass', f: 1800, f1: 620, ft: 0.3, q: 1.4, a: 0.01, peak: 0.22 * g, d: 0.3 }, X.sfx);
  },
});

// Música do Santuário Arcano: cravo místico + órgão sombrio em Ré menor harmônico (84 BPM)
const SNT_CHORDS = [
  [146.83, 174.61, 220.00], // Dm
  [116.54, 146.83, 174.61], // Bb
  [130.81, 164.81, 196.00], // C
  [110.00, 138.59, 164.81], // A (dominante harmônica)
];
const SNT_ARP = [
  [293.66, 349.23, 440.00, 587.33, 440.00, 349.23, 554.37, 440.00],
  [233.08, 293.66, 349.23, 466.16, 349.23, 293.66, 440.00, 349.23],
  [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 440.00, 392.00],
  [220.00, 277.18, 329.63, 440.00, 554.37, 440.00, 329.63, 277.18],
];

function sntHarpsi(X, t, f, g, pan, dest) {
  aTone(X, t, { type: 'sawtooth', f, a: 0.002, d: 0.28, peak: g, lp: 2600, pan }, dest);
  aTone(X, t, { type: 'triangle', f: f * 2, a: 0.001, d: 0.12, peak: g * 0.35, pan }, dest);
}

function sntOrgan(X, t, dur, chord, g, dest) {
  chord.forEach((f, idx) => {
    aTone(X, t, { type: 'triangle', f, a: dur * 0.18, hold: dur * 0.55, d: dur * 0.3, peak: g, lp: 960, pan: (idx - 1) * 0.25 }, dest);
  });
}

SONGS.santuario = {
  bpm: 84, root: 73.42,
  drone: [73.42, 110],
  bass: [], don: [], ka: [], kaHot: [],
  melody: SNT_ARP,
  voice(X, t, i, bar, I, d, music) {
    const S = SONGS.santuario, beat = 60 / S.bpm, hot = I >= 2;
    const ch = SNT_CHORDS[bar % SNT_CHORDS.length];
    if (i === 0 && bar % 2 === 0) sntOrgan(X, t, beat * 7.5, ch, hot ? 0.026 : 0.018, d);
    if (i === 0 && bar % 4 === 0) music.drone(t, beat * 16, S.drone, 0.06);
    // Cravo arpejado a cada semicolcheia par
    if (i % 2 === 0) {
      const f = SNT_ARP[bar % SNT_ARP.length][(i >> 1) % 8];
      sntHarpsi(X, t, f, I === 0 ? 0.024 : hot ? 0.044 : 0.034, (i % 4 ? 0.3 : -0.3), d);
    }
    // Tímpano e sino arcano no combate
    if (I > 0 && (i === 0 || i === 8 || (hot && (i === 6 || i === 12)))) {
      aTone(X, t, { f: i === 0 ? 88 : 74, f1: 38, ft: 0.14, d: 0.36, peak: (i === 0 ? 0.42 : 0.26) * (hot ? 1.15 : 1), a: 0.003 }, d);
    }
    if (hot && (i === 4 || i === 12)) {
      aTone(X, t, { f: ch[2] * 4, a: 0.002, d: 0.85, peak: 0.026, pan: i === 4 ? -0.45 : 0.45 }, d);
    }
  },
};

defineStage({
  id: 'santuario', name: 'Santuário Arcano', glyph: '聖',
  sky: [[16, 12, 34], [62, 34, 68]],
  skyStops: [[0, [14, 10, 28]], [0.45, [34, 20, 52]], [0.8, [78, 42, 64]], [1, [118, 68, 56]]],
  ink: [176, 134, 86],
  weather: null, wind: 0, wallEdge: false,

  art(ctx, cam, V) {
    const inFight = typeof G !== 'undefined' && G.cam === cam;
    if (!inFight) sntWorldStep(DT, null);
    sntDrawBack(ctx, cam, V, SantuarioWorld);
    if (!inFight) parallaxLayer(ctx, cam, V, 1, () => sntDrawFloor(ctx, SantuarioWorld.t));
  },
  wall(ctx, s, x0) { sntDrawWall(ctx, s, x0); },
  floor(ctx, time) { sntDrawFloor(ctx, time); },
  front(ctx) { sntDrawFront(ctx); },
  step(dt, G) { sntWorldStep(dt, G); },
  onEvent(e, G) { sntWorldEvent(e, G); },
  reset() { sntWorldReset(); },
});
