// The Ocean Dawn · cenário Convés ao Amanhecer (id conves, regra pvvList, o Balanço). O convés de um veleiro de madeira
// em mar aberto, na última hora da noite, olhando para a popa: o navio joga de um bordo ao outro, as velas enchem e
// murcham, os barris rolam para o lado baixo, a amurada racha a cada quique e, quebrada, joga o lutador ao mar.
// Física em conves-world.js, fundo em conves-art.js e o plano da luta em conves-deck.js; aqui ficam a lasca própria do
// Kairos, os sons, a música e o registro. A regra é da simulação (src/rules/balanco.js): o cenário só a desenha.
'use strict';

// lasca de tábua: comprida, fina e lascada nas pontas
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind(CNV_PLANK, T => {
    const s = new T.Shape();
    s.moveTo(-1, -0.18); s.lineTo(-0.55, -0.24); s.lineTo(0.2, -0.2); s.lineTo(0.7, -0.26); s.lineTo(1, -0.05);
    s.lineTo(0.82, 0.04); s.lineTo(0.95, 0.2); s.lineTo(0.3, 0.22); s.lineTo(-0.4, 0.18); s.lineTo(-0.8, 0.24); s.lineTo(-0.92, 0.06);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  });
}

// ---------- sons: madeira, cabo, pano e água ----------
Object.assign(SFX, {
  // o casco geme: madeira torcendo devagar, rangido em duas vozes
  cnvCreak(X, t, g) {
    aNoise(X, t, 0.9, { type: 'bandpass', f: 380, f1: 210, ft: 0.8, q: 9, a: 0.18, hold: 0.25, peak: 0.3 * g, d: 0.45 }, X.sfx);
    aTone(X, t + 0.05, { type: 'sawtooth', f: 96, f1: 74, ft: 0.8, a: 0.2, hold: 0.2, d: 0.5, peak: 0.07 * g, lp: 420 }, X.sfx);
    aNoise(X, t + 0.3, 0.6, { type: 'bandpass', f: 640, f1: 520, ft: 0.5, q: 12, a: 0.1, peak: 0.12 * g, d: 0.4, pan: 0.3 }, X.sfx);
  },
  cnvPlank(X, t, g) {
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1800, f1: 700, ft: 0.06, q: 1.6, a: 0.001, peak: 0.46 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { type: 'triangle', f: 210, f1: 120, ft: 0.12, d: 0.16, peak: 0.26 * g, a: 0.001, lp: 900 }, X.sfx);
    aNoise(X, t + 0.04, 0.2, { type: 'lowpass', f: 900, f1: 300, ft: 0.18, q: 0.8, a: 0.004, peak: 0.16 * g, d: 0.18 }, X.sfx);
  },
  cnvRail(X, t, g) {
    aNoise(X, t, 0.05, { type: 'bandpass', f: 2400, q: 2, a: 0.001, peak: 0.42 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { type: 'triangle', f: 340, f1: 180, ft: 0.08, d: 0.12, peak: 0.2 * g, a: 0.001, lp: 1400 }, X.sfx);
    aTone(X, t + 0.06, { type: 'triangle', f: 150, f1: 110, ft: 0.2, d: 0.22, peak: 0.16 * g, a: 0.002, lp: 600 }, X.sfx);
  },
  cnvRailBreak(X, t, g) {
    for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.035, 0.06, { type: 'bandpass', f: 2600 - i * 300, q: 1.8, a: 0.001, peak: (0.5 - i * 0.07) * g, d: 0.05, pan: i % 2 ? 0.3 : -0.3 }, X.sfx);
    aTone(X, t, { f: 120, f1: 46, ft: 0.3, d: 0.4, peak: 0.36 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.1, 0.5, { type: 'lowpass', f: 1200, f1: 260, ft: 0.4, q: 0.7, a: 0.01, peak: 0.2 * g, d: 0.4 }, X.sfx);
  },
  // barril: oco, dois toques (bate e quica)
  cnvBarrel(X, t, g) {
    for (const [dt, k] of [[0, 1], [0.13, 0.45]]) {
      aTone(X, t + dt, { f: 150, f1: 96, ft: 0.12, d: 0.2, peak: 0.36 * g * k, a: 0.002 }, X.sfx);
      aNoise(X, t + dt, 0.12, { type: 'bandpass', f: 420, q: 4, a: 0.001, peak: 0.24 * g * k, d: 0.1 }, X.sfx);
    }
  },
  // vela enchendo de uma vez: baque surdo de pano
  cnvSail(X, t, g) {
    aNoise(X, t, 0.3, { type: 'lowpass', f: 700, f1: 180, ft: 0.25, q: 1.2, a: 0.012, peak: 0.42 * g, d: 0.26, brown: true }, X.sfx);
    aTone(X, t, { f: 70, f1: 46, ft: 0.2, d: 0.26, peak: 0.24 * g, a: 0.008 }, X.sfx);
    aNoise(X, t + 0.02, 0.15, { type: 'bandpass', f: 1500, q: 1, a: 0.004, peak: 0.08 * g, d: 0.12 }, X.sfx);
  },
  cnvSplash(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 2400, f1: 700, ft: 0.4, q: 0.9, a: 0.004, peak: 0.42 * g, d: 0.45 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'lowpass', f: 600, f1: 200, ft: 0.25, q: 0.8, a: 0.002, peak: 0.3 * g, d: 0.28, brown: true }, X.sfx);
    aTone(X, t + 0.03, { f: 900, f1: 240, ft: 0.1, d: 0.12, peak: 0.06 * g, a: 0.002 }, X.sfx);
  },
  cnvRope(X, t, g) {
    aTone(X, t, { type: 'triangle', f: 220, f1: 165, ft: 0.4, d: 0.5, peak: 0.12 * g, a: 0.002, lp: 1200 }, X.sfx);
    aNoise(X, t, 0.4, { type: 'bandpass', f: 900, f1: 500, ft: 0.35, q: 6, a: 0.02, peak: 0.14 * g, d: 0.35 }, X.sfx);
  },
  cnvGull(X, t, g) {
    for (let i = 0; i < 3; i++) {
      const f = 1500 - i * 90, at = t + i * 0.19;
      aTone(X, at, { type: 'sawtooth', f, f1: f * 0.62, ft: 0.15, d: 0.16, peak: 0.05 * g, a: 0.01, lp: 2600, pan: i % 2 ? 0.45 : -0.2 }, X.sfx);
      aTone(X, at, { type: 'sine', f: f * 2, f1: f * 1.2, ft: 0.15, d: 0.12, peak: 0.03 * g, a: 0.01, pan: 0.2 }, X.sfx);
    }
  },
  // a onda lavando o convés: chega, ronca e escorre pelos embornais
  cnvWash(X, t, g) {
    aNoise(X, t, 2.4, { type: 'lowpass', f: 400, f1: 2400, ft: 0.5, q: 0.7, a: 0.3, hold: 0.5, peak: 0.42 * g, d: 1.4, brown: true }, X.sfx);
    aNoise(X, t + 0.4, 2, { type: 'bandpass', f: 3000, f1: 900, ft: 1.8, q: 0.8, a: 0.2, hold: 0.3, peak: 0.16 * g, d: 1.3 }, X.sfx);
    aTone(X, t, { f: 52, f1: 36, ft: 1, d: 1.2, peak: 0.3 * g, a: 0.08 }, X.sfx);
  },
  // sino de bordo: o aviso da virada
  cnvBell(X, t, g) {
    [[1, 1], [2.41, 0.5], [3.9, 0.3], [5.3, 0.16]].forEach(([m, k]) => aTone(X, t, { f: 880 * m, a: 0.002, d: 2.2 / Math.sqrt(m), peak: 0.13 * g * k }, X.sfx));
    aTone(X, t, { f: 440, a: 0.004, d: 2.4, peak: 0.06 * g }, X.sfx);
  },
});

// ---------- música: mi dórico, 72 bpm ----------
const CNV_E = { E2: 82.41, B2: 123.47, D3: 146.83, E3: 164.81, Fs3: 185, G3: 196, A3: 220, B3: 246.94, Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392, A4: 440, B4: 493.88, Cs5: 554.37, D5: 587.33, E5: 659.26 };
// acordes de dois compassos: Mi menor, Lá maior (o dó sustenido é a cor dórica), Mi menor, Ré maior
const CNV_CHORDS = [
  [CNV_E.E2, CNV_E.B2, CNV_E.E3, CNV_E.G3, CNV_E.B3],
  [110, CNV_E.E3, CNV_E.A3, CNV_E.Cs4, CNV_E.E4],
  [CNV_E.E2, CNV_E.B2, CNV_E.E3, CNV_E.G3, CNV_E.B3],
  [CNV_E.D3, CNV_E.A3, CNV_E.D4, CNV_E.Fs4, CNV_E.A4],
];
const CNV_REST = [[0, 1, 0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 0, 0, 0, 1], [0, 1, 0, 1, 0, 0, 0, 0], [0, 0, 0, 1, 0, 1, 1, 1]];

// sanfona: palhetas em duas vozes desafinadas de leve (o batimento é o fole), ataque lento
function cnvAccordion(X, t, dur, chord, g, d) {
  chord.forEach((f, i) => {
    for (const det of [-7, 6]) aTone(X, t, { type: i ? 'square' : 'sawtooth', f, detune: det, a: 0.18, hold: dur * 0.55, d: dur * 0.35, peak: g * (i ? 0.55 : 1), lp: 900 + i * 160, pan: (i - 2) * 0.18 }, d);
  });
}

// rabeca: arco que entra de baixo para a nota (o deslize), áspera, um pouco à direita
function cnvFiddle(X, t, f, dur, g, d) {
  aTone(X, t, { type: 'sawtooth', f: f * 0.97, f1: f, ft: 0.07, a: 0.05, hold: dur * 0.5, d: dur * 0.5, peak: g, lp: 2600, pan: 0.3 }, d);
  aTone(X, t, { type: 'sawtooth', f: f * 1.003, a: 0.07, hold: dur * 0.4, d: dur * 0.5, peak: g * 0.45, lp: 1800, pan: 0.3 }, d);
  aNoise(X, t, 0.08, { type: 'bandpass', f: f * 3, q: 3, a: 0.01, peak: g * 0.5, d: 0.06, pan: 0.3 }, d);
}

// bumbo no tempo 1: o casco batendo na onda
function cnvHull(X, t, g, d) {
  aTone(X, t, { f: 64, f1: 34, ft: 0.25, d: 0.5, peak: g, a: 0.004 }, d);
  aNoise(X, t, 0.3, { type: 'lowpass', f: 380, f1: 140, ft: 0.25, q: 0.8, a: 0.004, peak: g * 0.32, d: 0.26, brown: true }, d);
}

function cnvShipBell(X, t, g, d) {
  [[1, 1], [2.41, 0.45], [3.9, 0.22]].forEach(([m, k]) => aTone(X, t, { f: 659.26 * m, a: 0.003, d: 2.6 / Math.sqrt(m), peak: g * k, pan: -0.4 }, d));
}

function cnvSea(X, t, dur, g, d) {
  aNoise(X, t, dur, { type: 'lowpass', f: 300, f1: 1400, ft: dur * 0.45, q: 0.6, a: dur * 0.4, hold: dur * 0.1, peak: g, d: dur * 0.5, brown: true }, d);
}

// coro de trabalho sem palavras (só com a vida baixa): vozes graves em "ô", puxando no tempo forte
function cnvChoir(X, t, dur, chord, g, d) {
  [chord[1], chord[2], chord[3]].forEach((f, i) => {
    for (const det of [-9, 0, 8]) aTone(X, t, { type: 'triangle', f, detune: det + i * 2, a: 0.12, hold: dur * 0.45, d: dur * 0.5, peak: g, lp: 760, pan: (i - 1) * 0.35 }, d);
  });
}

SONGS.conves = {
  bpm: 72, root: CNV_E.E2,
  drone: [41.2, 61.74],
  bass: [], don: [], ka: [], kaHot: [],
  melody: [
    [CNV_E.E4, CNV_E.E4, CNV_E.G4, CNV_E.A4, CNV_E.B4, CNV_E.B4, CNV_E.A4, CNV_E.G4],
    [CNV_E.Fs4, CNV_E.Fs4, CNV_E.A4, CNV_E.A4, CNV_E.Cs5, CNV_E.B4, CNV_E.A4, CNV_E.A4],
    [CNV_E.B4, CNV_E.B4, CNV_E.D5, CNV_E.D5, CNV_E.E5, CNV_E.D5, CNV_E.B4, CNV_E.A4],
    [CNV_E.G4, CNV_E.A4, CNV_E.B4, CNV_E.B4, CNV_E.E4, CNV_E.E4, CNV_E.E4, CNV_E.E4],
  ],
  // voz própria (no lugar do taiko): sanfona grave, rabeca, o casco no tempo 1, o sino de bordo espaçado e o mar;
  // com a vida baixa entra o coro de trabalho
  voice(X, t, i, bar, I, d, music) {
    const S = SONGS.conves, beat = 60 / S.bpm, hot = I >= 2, ch = CNV_CHORDS[(bar >> 1) % CNV_CHORDS.length];
    if (i === 0 && bar % 4 === 0) music.drone(t, beat * 16, S.drone, hot ? 0.08 : 0.06);
    if (i === 0 && bar % 2 === 0) cnvAccordion(X, t, beat * 8, ch, I ? 0.026 : 0.018, d);
    if (i === 0) cnvHull(X, t, I ? 0.6 : 0.38, d);
    if (I >= 1 && i === 8) cnvHull(X, t, 0.26, d);
    if (i === 0 && bar % 4 === 2) cnvSea(X, t, beat * 6, 0.05, d);
    if (i === 4 && bar % 4 === 0) cnvShipBell(X, t, 0.04, d);
    if (hot && (i === 0 || i === 8)) cnvChoir(X, t, beat * 3.6, ch, 0.014, d);
    if (I < 1 || i % 2) return;
    const ph = bar % S.melody.length, n = i >> 1;
    if (!CNV_REST[ph][n]) cnvFiddle(X, t, S.melody[ph][n], beat * (CNV_REST[ph][n + 1] ? 0.95 : 0.48), hot ? 0.04 : 0.032, d);
  },
};

defineStage({
  id: 'conves', name: 'Convés ao Amanhecer', glyph: '帆',
  sky: [[44, 52, 104], [255, 214, 172]],
  ink: [178, 142, 104],  // o Kairos escurece esta cor nas lascas de parede: madeira
  weather: null, wind: 0, wallEdge: false, ownSky: true,
  rule: 'pvvList',

  art(ctx, cam, V, time) {
    // fora da luta (carrossel) o mundo anda pela própria arte e o convés é desenhado aqui
    const inFight = cnvInFight(cam), base = cam.rot || 0;
    if (!inFight) cnvWorldStep(DT, null);
    cnvDrawBack(ctx, cam, V, time, inFight);
    if (inFight) { cam.rot = base + ConvesWorld.rot; return; }   // o plano da luta gira com o convés
    cnvFrame(ctx, cam, V, 1, base + ConvesWorld.rot);
    cnvDrawFloor(ctx, cam, V, time, 1, false);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  },
  wall(ctx, s, x0) { cnvDrawShrouds(ctx, s, x0); },
  floor(ctx, time, cam, V) { cnvDrawFloor(ctx, cam, V, time, undefined, true); },
  front(ctx, time, cam, V, env) { cnvDrawFront(ctx, cam, V, time, env); },
  step(dt, G) { cnvWorldStep(dt, G); },
  onEvent(e, G) { cnvWorldEvent(e, G); },
  reset() { cnvWorldReset(); },
});
