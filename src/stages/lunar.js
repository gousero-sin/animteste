// Cenário Mar da Serenidade: uma planície de regolito na Lua, de dia. Chão cinza-claro subindo até montanhas baixas,
// céu preto com a Terra parada no alto, um módulo de pouso antigo, um jipe, um refletor e uma bandeira lisa. Sem ar:
// a poeira sobe em parábola limpa e demora a cair, a bandeira só se mexe quando a luta a sacode e então não para, as
// pegadas ficam e, no KO, caem micrometeoritos no fundo. A física fica em lunar-world.js e o desenho em lunar-art.js.
// Nada disso muda regra da luta: pulo, queda e alcance continuam os da simulação.
'use strict';

// pedaço da folha dourada do módulo: fino, amassado em quatro dobras
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind(LUN_FOIL, T => {
    const s = new T.Shape();
    s.moveTo(-1, -0.55); s.lineTo(-0.2, -0.75); s.lineTo(0.35, -0.4); s.lineTo(1, -0.6);
    s.lineTo(0.8, 0.2); s.lineTo(0.95, 0.7); s.lineTo(0.1, 0.45); s.lineTo(-0.6, 0.75); s.lineTo(-0.75, 0.1);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
  });
}

// som: tudo seco e abafado, como ouvido de dentro do traje (o vácuo não leva som; só o que vem pelo chão e pelo corpo)
Object.assign(SFX, {
  lunStep(X, t, g) {
    aNoise(X, t, 0.08, { type: 'lowpass', f: 520, q: 0.7, a: 0.002, peak: 0.34 * g, d: 0.07, brown: true }, X.sfx);
    aTone(X, t, { f: 92, f1: 58, ft: 0.08, d: 0.09, peak: 0.2 * g, a: 0.002 }, X.sfx);
  },
  lunDust(X, t, g) {
    aTone(X, t, { f: 74, f1: 38, ft: 0.18, d: 0.26, peak: 0.36 * g, a: 0.003, lp: 220 }, X.sfx);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 900, f1: 260, ft: 0.45, q: 0.8, a: 0.02, peak: 0.16 * g, d: 0.45, brown: true }, X.sfx);
  },
  lunRock(X, t, g) {
    for (const [dt, k] of [[0, 1], [0.21, 0.55], [0.36, 0.3]]) {
      aTone(X, t + dt, { type: 'triangle', f: 230, f1: 150, ft: 0.1, d: 0.11, peak: 0.16 * g * k, a: 0.001, lp: 700 }, X.sfx);
      aNoise(X, t + dt, 0.05, { type: 'lowpass', f: 1100, q: 0.7, a: 0.001, peak: 0.16 * g * k, d: 0.04 }, X.sfx);
    }
  },
  lunFoil(X, t, g) {
    [0, 0.03, 0.07, 0.12, 0.16, 0.23, 0.31].forEach((dt, i) => {
      aNoise(X, t + dt, 0.035, { type: 'bandpass', f: 1900 + (i % 3) * 420, q: 1.6, a: 0.001, peak: 0.09 * g, d: 0.03, pan: i % 2 ? 0.3 : -0.3 }, X.sfx);
    });
    aTone(X, t, { f: 120, f1: 70, ft: 0.15, d: 0.2, peak: 0.16 * g, a: 0.002, lp: 300 }, X.sfx);
  },
  lunFlag(X, t, g) {
    aTone(X, t, { type: 'triangle', f: 640, f1: 560, ft: 0.06, d: 0.08, peak: 0.07 * g, a: 0.001, lp: 1400 }, X.sfx);
    aNoise(X, t + 0.02, 0.4, { type: 'bandpass', f: 420, f1: 240, ft: 0.4, q: 1.1, a: 0.04, peak: 0.08 * g, d: 0.36 }, X.sfx);
  },
  lunMeteor(X, t, g) {
    aTone(X, t, { f: 62, f1: 28, ft: 0.4, d: 0.55, peak: 0.36 * g, a: 0.004, lp: 180 }, X.sfx);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 520, f1: 110, ft: 0.45, q: 0.7, a: 0.003, peak: 0.2 * g, d: 0.45, brown: true }, X.sfx);
  },
});

// ---------- música ----------
// lá lídio: o acorde de lá e o de si maior (a quarta aumentada, ré sustenido, é a cor do cenário)
const LUN_PAD = [[220, 277.18, 329.63, 415.3], [246.94, 311.13, 369.99, 440]];
const LUN_EP_STEPS = [0, 6];          // as duas notas do piano elétrico em cada compasso
const LUN_BEEPS = [6, 14];            // telemetria no contratempo
const LUN_ECHO = [[0.75, 0.42], [1.5, 0.2], [2.25, 0.09]];

// piano elétrico: fundamental redonda, um "tine" curto em cima e eco longo de um lado para o outro
function lunEP(X, t, f, g, pan, d) {
  aTone(X, t, { f, a: 0.004, d: 1.8, peak: g, pan }, d);
  aTone(X, t, { f: f * 2, a: 0.002, d: 0.35, peak: g * 0.32, pan }, d);
  aTone(X, t, { type: 'triangle', f: f * 7.02, a: 0.001, d: 0.08, peak: g * 0.05, pan }, d);
}

function lunBeep(X, t, f, g, d) {
  aTone(X, t, { f, a: 0.002, d: 0.05, peak: g, pan: 0.55 }, d);
}

// bumbo abafado: grave curto, sem ataque
function lunKick(X, t, g, d) {
  aTone(X, t, { f: 68, f1: 36, ft: 0.14, d: 0.32, peak: g, a: 0.006, lp: 160 }, d);
}

function lunStrings(X, t, chord, dur, g, d) {
  chord.forEach((f, i) => {
    for (const detune of [-7, 7]) aTone(X, t, { type: 'sawtooth', f, detune, a: dur * 0.4, hold: dur * 0.25, d: dur * 0.4, peak: g, lp: 950, pan: (i - 1.5) * 0.3 }, d);
  });
}

SONGS.lunar = {
  bpm: 80, root: 110,
  drone: [55, 82.41],
  bass: [], don: [], ka: [], kaHot: [],
  melody: [
    [NOTE.E5, NOTE.A4],
    [622.25, NOTE.B4],
    [NOTE.E5, 554.37],
    [493.88, 622.25],
  ],
  // voz própria: quase vazia. Duas notas de piano com eco, bipes no contratempo, bumbo abafado e, só com a vida baixa,
  // as cordas. Nenhum prato.
  voice(X, t, i, bar, I, d, music) {
    const S = SONGS.lunar, beat = 60 / S.bpm, hot = I >= 2;
    if (i === 0 && bar % 8 === 0) music.drone(t, beat * 32, S.drone, 0.035);
    if (i === 0 || (I >= 1 && i === 8)) lunKick(X, t, I ? 0.5 : 0.3, d);
    if (hot && i === 0 && bar % 2 === 0) lunStrings(X, t, LUN_PAD[(bar >> 1) % LUN_PAD.length], beat * 8, 0.012, d);
    if (I >= 1 && LUN_BEEPS.includes(i)) {
      lunBeep(X, t, i === 6 ? 2093 : 1760, 0.026, d);
      if (bar % 4 === 3 && i === 14) lunBeep(X, t + beat * 0.25, 2349.3, 0.02, d);
    }
    const k = LUN_EP_STEPS.indexOf(i);
    if (k < 0 || (I === 0 && bar % 2)) return;
    const f = S.melody[bar % S.melody.length][k], pan = k ? 0.35 : -0.35, g = I ? 0.05 : 0.035;
    lunEP(X, t, f, g, pan, d);
    LUN_ECHO.forEach(([at, a], j) => lunEP(X, t + beat * at, f, g * a, j % 2 ? pan : -pan, d));
  },
};

defineStage({
  id: 'lunar', name: 'Mar da Serenidade', glyph: '月',
  sky: [[5, 6, 10], [170, 169, 166]],
  ink: [176, 174, 168],  // o Kairos escurece esta cor nas pedras: fica cinza de regolito, mais claro que as silhuetas
  weather: null, wind: 0, wallEdge: false, ownSky: true,

  art(ctx, cam, V) {
    // fora da luta (carrossel de cenários) ninguém anda com o mundo: a própria arte dá o passo e mostra o chão
    const inFight = typeof G !== 'undefined' && G.cam === cam;
    if (!inFight) lunWorldStep(DT, null);
    lunDrawBack(ctx, cam, V, LunarWorld);
    if (!inFight) parallaxLayer(ctx, cam, V, 1, () => lunDrawFloor(ctx, cam.s));
  },
  wall(ctx, s, x0) { lunDrawWall(ctx, s, x0); },
  floor(ctx, time, cam) { lunDrawFloor(ctx, cam.s); },
  front(ctx, time, cam, V) { lunDrawFront(ctx, cam, V); },
  step(dt, G) { lunWorldStep(dt, G); },
  onEvent(e, G) { lunWorldEvent(e, G); },
  reset() { lunWorldReset(); },
});
