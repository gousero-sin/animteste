// Cenário Abismo Violeta: plataforma de pedra suspensa no vazio, numa dimensão de névoa lilás. Ilhas e rochas em
// paralaxe, pontes de corda partidas, cacos de espelho, corvos e uma torre invertida ao longe. A física fica em
// abismo-world.js e o desenho em abismo-art.js. Tudo reage à luta; no KO e no final do supremo a gravidade falha.
'use strict';

if (typeof Kairos !== 'undefined') {
  Kairos.defineKind(ABISMO_CHUNK, T => {
    const s = new T.Shape();
    s.moveTo(-0.9, -0.3); s.lineTo(-0.35, -0.75); s.lineTo(0.2, -0.55); s.lineTo(0.85, -0.7); s.lineTo(0.95, -0.05);
    s.lineTo(0.45, 0.2); s.lineTo(0.3, 0.75); s.lineTo(-0.3, 0.42); s.lineTo(-0.75, 0.55);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false });
  });
}

// som: o estalo seco da corda, o bater de asas com um grasnido, a pedra que racha e o vazio que puxa para cima
Object.assign(SFX, {
  abismoRope(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 2600, q: 2.2, a: 0.001, peak: 0.5 * g, d: 0.04 }, X.sfx);
    aNoise(X, t + 0.03, 0.22, { type: 'bandpass', f: 520, f1: 240, ft: 0.2, q: 3, a: 0.004, peak: 0.26 * g, d: 0.2 }, X.sfx);
    aTone(X, t + 0.02, { type: 'triangle', f: 180, f1: 96, ft: 0.24, d: 0.26, peak: 0.1 * g, a: 0.002, lp: 800 }, X.sfx);
  },
  abismoCrows(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.07, 0.07, { type: 'bandpass', f: 950 + i * 120, q: 0.9, a: 0.012, peak: 0.13 * g, d: 0.05, pan: i % 2 ? 0.4 : -0.4 }, X.sfx);
    aTone(X, t + 0.05, { type: 'sawtooth', f: 720, f1: 460, ft: 0.17, d: 0.18, peak: 0.05 * g, a: 0.01, lp: 1800, pan: 0.3 }, X.sfx);
    aTone(X, t + 0.26, { type: 'sawtooth', f: 660, f1: 420, ft: 0.15, d: 0.16, peak: 0.035 * g, a: 0.01, lp: 1600, pan: -0.3 }, X.sfx);
  },
  abismoCrack(X, t, g) {
    aNoise(X, t, 0.09, { type: 'lowpass', f: 2600, f1: 500, ft: 0.08, q: 0.8, a: 0.001, peak: 0.42 * g, d: 0.08 }, X.sfx);
    aTone(X, t, { f: 110, f1: 42, ft: 0.2, d: 0.26, peak: 0.34 * g, a: 0.002 }, X.sfx);
    for (let i = 1; i < 5; i++) aNoise(X, t + i * 0.11, 0.04, { type: 'bandpass', f: 1500 - i * 180, q: 1.4, a: 0.001, peak: 0.12 * g / i, d: 0.03 }, X.sfx);
  },
  abismoFail(X, t, g) {
    aTone(X, t, { f: 34, f1: 130, ft: 2.1, a: 0.3, hold: 1.6, d: 0.7, peak: 0.42 * g, lp: 300 }, X.sfx);
    aNoise(X, t, 2.6, { type: 'bandpass', f: 280, f1: 3000, ft: 2.4, q: 1.3, a: 0.7, hold: 1.1, peak: 0.13 * g, d: 0.8 }, X.sfx);
    [880, 1320, 1975].forEach((f, i) => aTone(X, t + 0.3 + i * 0.28, { f, f1: f * 1.5, ft: 1.8, a: 0.22, d: 1.5, peak: 0.038 * g, pan: i - 1 }, X.sfx));
  },
});

// acordes de cada dois compassos (lá menor com nona, Fá com sétima maior, Ré menor com nona, Mi suspenso)
const ABISMO_CHORDS = [
  [110, 164.81, 246.94, 261.63, 329.63],
  [87.31, 174.61, 220, 261.63, 329.63],
  [73.42, 174.61, 220, 293.66, 329.63],
  [82.41, 164.81, 220, 246.94, 329.63],
];
const ABISMO_GLASS_STEPS = [0, 3, 6, 10], ABISMO_GLASS_HOT = [1, 8, 13, 14];
const ABISMO_PARTIAL = 2.76;

function abismoPad(X, t, dur, chord, gain, dest) {
  chord.forEach((f, i) => {
    for (const detune of [-5, 6]) {
      aTone(X, t, { type: i ? 'triangle' : 'sine', f, detune, a: dur * 0.34, hold: dur * 0.3, d: dur * 0.46, peak: gain * (i ? 1 : 1.5), lp: 1100 + i * 220, pan: (i - 2) * 0.22 }, dest);
    }
  });
}

function abismoGlass(X, t, f, g, pan, dest) {
  aTone(X, t, { f, a: 0.006, d: 2.2, peak: g, pan }, dest);
  aTone(X, t, { f: f * ABISMO_PARTIAL, a: 0.003, d: 0.7, peak: g * 0.2, pan }, dest);
}

// pulso grave: duas batidas, como um coração enorme embaixo da plataforma
function abismoPulse(X, t, g, dest) {
  aTone(X, t, { f: 88, f1: 36, ft: 0.17, d: 0.5, peak: g, a: 0.004 }, dest);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 420, q: 0.7, a: 0.001, peak: g * 0.18, d: 0.05 }, dest);
}

SONGS.abismo = {
  bpm: 72, root: 55,
  drone: [55, 82.41],
  bass: [], don: [], ka: [], kaHot: [],
  melody: [
    [NOTE.E5, NOTE.B4, NOTE.A4, NOTE.E5, NOTE.B5, NOTE.A5, NOTE.E5, NOTE.B4],
    [NOTE.A5, NOTE.E5, NOTE.C4 * 2, NOTE.E5, NOTE.A5, NOTE.B5, NOTE.A5, NOTE.E5],
    [NOTE.D5, NOTE.A4, NOTE.E5, NOTE.A5, NOTE.D6, NOTE.A5, NOTE.E5, NOTE.D5],
    [NOTE.B4, NOTE.E5, NOTE.A5, NOTE.B5, NOTE.E5, NOTE.B4, NOTE.A4, NOTE.B4],
  ],
  // voz própria (no lugar do taiko): véu de cordas de vidro, notas soltas com eco e o pulso grave
  voice(X, t, i, bar, I, d, music) {
    const S = SONGS.abismo, beat = 60 / S.bpm, hot = I >= 2;
    if (i === 0 && bar % 4 === 0) music.drone(t, beat * 16, S.drone, hot ? 0.11 : 0.08);
    if (i === 0 && bar % 2 === 0) abismoPad(X, t, beat * 9, ABISMO_CHORDS[(bar >> 1) % ABISMO_CHORDS.length], hot ? 0.024 : 0.018, d);
    if (i === 0 && bar % 4 === 2) aNoise(X, t, beat * 5, { type: 'bandpass', f: 700, f1: 2400, ft: beat * 4, q: 0.9, a: beat * 2, hold: beat, peak: 0.018, d: beat * 2, pan: bar % 8 === 2 ? -0.6 : 0.6 }, d);
    if (I > 0 && (i === 0 || i === 3)) abismoPulse(X, t, (i === 0 ? 0.62 : 0.44) * (hot ? 1.15 : 1), d);
    if (I === 0 && i === 0) abismoPulse(X, t, 0.3, d);
    if (hot && (i === 8 || i === 11)) abismoPulse(X, t, i === 8 ? 0.42 : 0.3, d);
    if (I < 1) return;
    const ph = S.melody[bar % S.melody.length];
    if (ABISMO_GLASS_STEPS.includes(i) || (hot && ABISMO_GLASS_HOT.includes(i))) {
      const f = ph[(i >> 1) % ph.length], pan = i % 4 ? 0.45 : -0.45;
      abismoGlass(X, t, f, 0.045, pan, d);
      abismoGlass(X, t + beat * 0.75, f, 0.016, -pan, d); // eco do outro lado
    }
  },
};

defineStage({
  id: 'abismo', name: 'Abismo Violeta', glyph: '淵',
  sky: [[150, 130, 200], [214, 202, 238]],
  ink: [176, 160, 214],  // o Kairos escurece esta cor nas pedras: fica mais clara que as silhuetas
  weather: null, wind: 0, wallEdge: false,

  art(ctx, cam, V) {
    // fora da luta (carrossel de cenários) ninguém anda com o mundo: a própria arte dá o passo e mostra a plataforma
    const inFight = typeof G !== 'undefined' && G.cam === cam;
    if (!inFight) abismoWorldStep(DT, null);
    abismoDrawBack(ctx, cam, V, AbismoWorld);
    if (!inFight) parallaxLayer(ctx, cam, V, 1, () => abismoDrawSlab(ctx));
  },
  wall(ctx, s, x0) { abismoDrawPillar(ctx, s, x0); },
  floor(ctx) { abismoDrawSlab(ctx); },
  front(ctx, time, cam, V) { abismoDrawFront(ctx, cam, V); },
  step(dt, G) { abismoWorldStep(dt, G); },
  onEvent(e, G) { abismoWorldEvent(e, G); },
  reset() { abismoWorldReset(); },
});
