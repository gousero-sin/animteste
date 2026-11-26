// The Ocean Dawn · cenário Recife na Maré Baixa (id recife, prefixo rcf, regra pvvTide): piscinas naturais num recife
// de arenito, com a praia longe. A luta começa no seco e a maré sobe: as pontas do banco de areia enchem primeiro, o
// centro só depois de 24 s, e a água segura quem anda (a regra é de src/rules/mare.js; aqui ela só é desenhada).
// A física fica em recife-world.js (RecifeWorld) e a pintura em recife-art.js. Aqui: a craca do Kairos, os sons, a
// música e o registro. Plano: docs/plano-ocean-dawn.md §5.2.
'use strict';

// craca: um cone baixo e largo, com a boca aberta em cima (cai do bloco de recife no quique de parede)
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind(RCF_SHELL, T => {
    const s = new T.Shape();
    s.moveTo(-1, 0.55); s.lineTo(-0.72, -0.1); s.lineTo(-0.38, -0.55); s.lineTo(-0.12, -0.42); s.lineTo(0.12, -0.42);
    s.lineTo(0.38, -0.55); s.lineTo(0.72, -0.1); s.lineTo(1, 0.55); s.lineTo(0.3, 0.7); s.lineTo(-0.3, 0.7);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false });
  });
}

// ---------- sons ----------
// areia molhada, água pela canela, respingo, cracas, peixe, a marca da maré (búzio), a água que recua e a que volta
Object.assign(SFX, {
  rcfStep(X, t, g) {
    aNoise(X, t, 0.07, { type: 'lowpass', f: 900, f1: 380, ft: 0.06, q: 0.9, a: 0.002, peak: 0.3 * g, d: 0.06, brown: true }, X.sfx);
    aNoise(X, t + 0.012, 0.05, { type: 'bandpass', f: 2400, q: 1.4, a: 0.001, peak: 0.08 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 110, f1: 70, ft: 0.06, d: 0.07, peak: 0.12 * g, a: 0.002 }, X.sfx);
  },
  rcfWade(X, t, g) {
    aNoise(X, t, 0.32, { type: 'bandpass', f: 700, f1: 1500, ft: 0.18, q: 1.1, a: 0.03, peak: 0.22 * g, d: 0.26 }, X.sfx);
    aNoise(X, t + 0.06, 0.2, { type: 'bandpass', f: 2600, f1: 1800, ft: 0.16, q: 2, a: 0.01, peak: 0.07 * g, d: 0.16, pan: 0.2 }, X.sfx);
  },
  rcfSplash(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 1800, f1: 600, ft: 0.4, q: 0.9, a: 0.004, peak: 0.42 * g, d: 0.42 }, X.sfx);
    aTone(X, t, { f: 180, f1: 60, ft: 0.18, d: 0.22, peak: 0.24 * g, a: 0.003 }, X.sfx);
    for (let i = 0; i < 5; i++) aTone(X, t + 0.12 + i * 0.07, { f: 900 + ((i * 377) % 700), f1: 1400 + ((i * 211) % 600), ft: 0.04, d: 0.06, peak: 0.04 * g, a: 0.002, pan: i % 2 ? 0.4 : -0.4 }, X.sfx);
  },
  rcfShell(X, t, g) {
    [0, 0.035, 0.08, 0.13, 0.2, 0.29].forEach((dt, i) => {
      aNoise(X, t + dt, 0.03, { type: 'bandpass', f: 3200 + (i % 3) * 700, q: 2.4, a: 0.0008, peak: 0.16 * g / (1 + i * 0.3), d: 0.025, pan: i % 2 ? 0.35 : -0.35 }, X.sfx);
      aTone(X, t + dt, { type: 'triangle', f: 1900 + i * 230, d: 0.04, peak: 0.03 * g, a: 0.001 }, X.sfx);
    });
    aTone(X, t, { f: 90, f1: 46, ft: 0.15, d: 0.2, peak: 0.26 * g, a: 0.002 }, X.sfx);
  },
  rcfFish(X, t, g) {
    for (let i = 0; i < 3; i++) aTone(X, t + i * 0.05, { f: 1300 + i * 260, f1: 2300 + i * 200, ft: 0.03, d: 0.045, peak: 0.05 * g, a: 0.001, pan: i - 1 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'highpass', f: 3000, q: 0.7, a: 0.004, peak: 0.05 * g, d: 0.1 }, X.sfx);
  },
  rcfTideMark(X, t, g) {
    // búzio soprado: grave com a quinta, entrando devagar, e o mar respondendo
    for (const [f, k] of [[146.83, 1], [220, 0.4], [293.66, 0.25]]) aTone(X, t, { type: 'sawtooth', f: f * 0.985, f1: f, ft: 0.25, a: 0.14, hold: 0.45, d: 0.6, peak: 0.07 * g * k, lp: 900 }, X.sfx);
    aNoise(X, t, 0.9, { type: 'bandpass', f: 600, q: 3, a: 0.1, hold: 0.4, d: 0.5, peak: 0.05 * g }, X.sfx);
    aNoise(X, t + 0.3, 1.3, { type: 'lowpass', f: 600, f1: 1800, ft: 0.9, q: 0.7, a: 0.4, d: 0.8, peak: 0.12 * g, brown: true }, X.sfx);
  },
  rcfEbb(X, t, g) {
    aNoise(X, t, 1.0, { type: 'bandpass', f: 1600, f1: 300, ft: 0.9, q: 0.8, a: 0.05, hold: 0.2, d: 0.7, peak: 0.26 * g }, X.sfx);
    aNoise(X, t + 0.2, 0.8, { type: 'highpass', f: 4000, q: 0.7, a: 0.1, d: 0.6, peak: 0.06 * g }, X.sfx);
    aTone(X, t, { f: 80, f1: 42, ft: 0.8, d: 0.9, peak: 0.16 * g, a: 0.05 }, X.sfx);
  },
  rcfSwell(X, t, g) {
    aNoise(X, t, 1.6, { type: 'lowpass', f: 300, f1: 1400, ft: 1.1, q: 0.8, a: 0.7, hold: 0.2, d: 0.7, peak: 0.24 * g, brown: true }, X.sfx);
    aNoise(X, t + 0.9, 0.7, { type: 'bandpass', f: 2200, f1: 900, ft: 0.6, q: 1, a: 0.06, d: 0.6, peak: 0.08 * g }, X.sfx);
  },
});

// ---------- música ----------
// 96 bpm, ré maior com o dó natural do baião (ré mixolídio): violão de sete cordas em arpejo e baixaria, triângulo,
// zabumba leve (dobra com a vida baixa) e um pífano que só entra com o sol
const RCF_CHORDS = [
  { bass: [73.42, 82.41, 92.5, 110], arp: [146.83, 220, 293.66, 369.99, 440] },     // Ré
  { bass: [98, 110, 123.47, 98], arp: [196, 246.94, 293.66, 392, 493.88] },          // Sol
  { bass: [110, 98, 92.5, 82.41], arp: [220, 277.18, 329.63, 392, 440] },            // Lá com sétima
  { bass: [73.42, 65.41, 61.74, 55], arp: [146.83, 220, 261.63, 369.99, 440] },      // Ré com o dó do baião
];
const RCF_ARP = [0, 2, 3, 4, 3, 2, 1, 2];                   // ordem das cordas no arpejo (uma por colcheia)
const RCF_ZAB = [0, 3, 8, 11], RCF_ZAB_HOT = [0, 3, 6, 8, 11, 14], RCF_BACALHAU = [4, 12];
const RCF_FIFE = [
  [NOTE.Fs5, 0, NOTE.A5, NOTE.Fs5, NOTE.E5, NOTE.D5, NOTE.E5, 0],
  [NOTE.D5, 0, NOTE.B4, NOTE.D5, NOTE.G4, 0, NOTE.B4, NOTE.D5],
  [NOTE.E5, NOTE.Fs5, NOTE.G4 * 2, NOTE.E5, NOTE.Cs5 || 554.37, 0, NOTE.A4, 0],
  [NOTE.D5, NOTE.E5, NOTE.Fs5, 0, 523.25, NOTE.A4, NOTE.D5, 0],
];

function rcfZabumba(X, t, g, d) {
  aTone(X, t, { f: 96, f1: 52, ft: 0.16, d: 0.34, peak: g, a: 0.003 }, d);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 420, q: 0.8, a: 0.001, peak: g * 0.25, d: 0.06 }, d);
}
function rcfBacalhau(X, t, g, d) {
  aNoise(X, t, 0.03, { type: 'bandpass', f: 2900, q: 3, a: 0.0006, peak: g, d: 0.03, pan: 0.3 }, d);
}
function rcfTriangle(X, t, open, g, d) {
  for (const [f, k] of [[4180, 1], [5630, 0.6], [7210, 0.35]]) aTone(X, t, { f, a: 0.001, d: open ? 0.38 : 0.05, peak: g * k, pan: -0.45 }, d);
}
function rcfFife(X, t, f, len, g, d) {
  aTone(X, t, { f, a: 0.03, hold: len * 0.5, d: len * 0.6, peak: g, pan: 0.25 }, d);
  aTone(X, t, { type: 'triangle', f: f * 2, a: 0.03, hold: len * 0.3, d: len * 0.4, peak: g * 0.12, pan: 0.25 }, d);
  aNoise(X, t, len, { type: 'bandpass', f: f * 1.5, q: 6, a: 0.02, d: len * 0.8, peak: g * 0.25, pan: 0.25 }, d);
}
// o sol já nasceu? (o pífano só toca de dia; fora da luta, na aurora do carrossel, também não)
function rcfSunUp() {
  if (typeof Alvorada === 'undefined') return false;
  const ctx = typeof G !== 'undefined' && G && G.M && G.stage && G.stage.id === 'recife' ? G : null;
  return !!ctx && Alvorada.k(ctx) >= 0.45;
}

SONGS.recife = {
  bpm: 96, root: 146.83,
  drone: [73.42, 110],
  bass: [], don: [], ka: [], kaHot: [],
  melody: RCF_FIFE.map(ph => ph.filter(f => f > 0)),
  // voz própria: o violão (baixaria nos tempos e arpejo nas colcheias), o triângulo, a zabumba e o pífano de dia
  voice(X, t, i, bar, I, d, music) {
    const S = SONGS.recife, beat = 60 / S.bpm, hot = I >= 2, C = RCF_CHORDS[bar % RCF_CHORDS.length];
    if (i === 0 && bar % 8 === 0) music.drone(t, beat * 32, S.drone, 0.03);
    if (i % 4 === 0) pluck(X, t, C.bass[i >> 2], I ? 0.34 : 0.26, { dest: d, dur: 1.6, bright: 0.4, pan: -0.15 });
    if (i % 2 === 0) pluck(X, t, C.arp[RCF_ARP[(i >> 1) % RCF_ARP.length]], 0.15, { dest: d, dur: 1.4, bright: 0.62, pan: 0.2 });
    if (I === 0) return;
    rcfTriangle(X, t, i % 4 === 2, i % 4 === 2 ? 0.022 : 0.012, d);
    if ((hot ? RCF_ZAB_HOT : RCF_ZAB).includes(i)) rcfZabumba(X, t, (i % 8 === 0 ? 0.55 : 0.4) * (hot ? 1.12 : 1), d);
    if (RCF_BACALHAU.includes(i)) rcfBacalhau(X, t, 0.12, d);
    if (i % 2 === 0 && rcfSunUp()) {
      const f = RCF_FIFE[bar % RCF_FIFE.length][i >> 1];
      if (f) rcfFife(X, t, f, beat * 0.45, 0.035, d);
    }
  },
};

defineStage({
  id: 'recife', name: 'Recife na Maré Baixa', glyph: '礁',
  sky: [[48, 58, 116], [255, 228, 192]],
  skyStops: RCF_SKIES[1],
  ink: [214, 186, 140],   // o Kairos escurece esta cor nas pedras: arenito, mais claro que as silhuetas
  weather: null, wind: 0, wallEdge: false, ownSky: true,
  rule: 'pvvTide',

  art(ctx, cam, V, time) {
    // fora da luta (carrossel de cenários) ninguém anda com o mundo: a própria arte dá o passo e mostra o banco de areia
    const inFight = typeof G !== 'undefined' && G.cam === cam;
    if (!inFight) rcfWorldStep(DT, null);
    rcfDrawBack(ctx, cam, V, RecifeWorld, time || 0);
    if (!inFight) parallaxLayer(ctx, cam, V, 1, () => { rcfDrawFloorSheet(ctx, cam.s, V); if (RecifeWorld.agua) RecifeWorld.agua.drawBack(ctx, cam, V, time || 0); });
  },
  wall(ctx, s, x0) { rcfDrawWall(ctx, s, x0); },
  floor(ctx, time, cam, V) { rcfDrawFloor(ctx, time, cam, V); },
  front(ctx, time, cam, V, env) { rcfDrawFront(ctx, time, cam, V, env); },
  step(dt, G) { rcfWorldStep(dt, G); },
  onEvent(e, G) { rcfWorldEvent(e, G); },
  reset() { rcfWorldReset(); },
});
