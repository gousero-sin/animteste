// Cenário Disco de Acreção: uma laje de rocha fundida na beira de um buraco negro. O buraco fica no alto do céu e o
// disco, branco e laranja, passa atrás da luta como um horizonte de luz. A física fica em acrecao-world.js e o desenho
// em acrecao-art.js. Golpe forte solta lascas que sobem em espiral, o pilar racha e as pedras caem no buraco, a maré
// puxa o pano dos lutadores e, no KO, o buraco engole por dois segundos. Nada disso muda regra da luta.
'use strict';

// lasca de vidro vulcânico: fina e pontuda, para girar no ar a caminho do buraco
if (typeof Kairos !== 'undefined') {
  Kairos.defineKind(ACR_CHUNK, T => {
    const s = new T.Shape();
    s.moveTo(-1, -0.15); s.lineTo(-0.3, -0.6); s.lineTo(0.55, -0.42); s.lineTo(1, 0.05);
    s.lineTo(0.35, 0.5); s.lineTo(-0.45, 0.38);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false });
  });
}

// som: vidro que estala, basalto que racha, poeira que sobe, o buraco que engole e o zumbido do disco
Object.assign(SFX, {
  acrChunk(X, t, g) {
    aNoise(X, t, 0.06, { type: 'bandpass', f: 3400, q: 2.6, a: 0.001, peak: 0.42 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { type: 'triangle', f: 1400, f1: 520, ft: 0.16, d: 0.18, peak: 0.08 * g, a: 0.001 }, X.sfx);
    aTone(X, t, { f: 96, f1: 38, ft: 0.22, d: 0.3, peak: 0.3 * g, a: 0.002 }, X.sfx);
    for (let i = 1; i < 4; i++) aTone(X, t + i * 0.07, { f: 2400 + i * 610, d: 0.5, peak: 0.03 * g / i, a: 0.002, pan: i % 2 ? 0.5 : -0.5 }, X.sfx);
  },
  acrPillar(X, t, g) {
    aNoise(X, t, 0.12, { type: 'lowpass', f: 2400, f1: 380, ft: 0.1, q: 0.8, a: 0.001, peak: 0.46 * g, d: 0.1 }, X.sfx);
    aTone(X, t, { f: 72, f1: 30, ft: 0.3, d: 0.4, peak: 0.36 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.05, 0.6, { type: 'bandpass', f: 300, f1: 140, ft: 0.6, q: 1.2, a: 0.02, peak: 0.16 * g, d: 0.55, brown: true }, X.sfx);
  },
  acrDust(X, t, g) {
    aNoise(X, t, 0.9, { type: 'bandpass', f: 380, f1: 1500, ft: 0.8, q: 1.1, a: 0.16, peak: 0.13 * g, d: 0.7, brown: true }, X.sfx);
    aTone(X, t, { f: 60, f1: 42, ft: 0.2, d: 0.24, peak: 0.16 * g, a: 0.004 }, X.sfx);
  },
  acrSwallow(X, t, g) {
    aTone(X, t, { f: 120, f1: 26, ft: 2, a: 0.08, hold: 1.2, d: 0.9, peak: 0.44 * g, lp: 260 }, X.sfx);
    aNoise(X, t, 2.2, { type: 'lowpass', f: 3200, f1: 180, ft: 2, q: 1.4, a: 0.5, hold: 0.8, peak: 0.16 * g, d: 0.8 }, X.sfx);
    [1760, 1318.5, 880].forEach((f, i) => aTone(X, t + 0.2 + i * 0.32, { f, f1: f * 0.5, ft: 1.4, a: 0.05, d: 1.4, peak: 0.035 * g, pan: i - 1 }, X.sfx));
  },
  acrDisc(X, t, g) {
    for (const det of [-9, 8]) aTone(X, t, { type: 'sawtooth', f: 220, detune: det, a: 0.12, hold: 0.25, d: 0.6, peak: 0.05 * g, lp: 1100, pan: det > 0 ? 0.4 : -0.4 }, X.sfx);
    aTone(X, t + 0.05, { f: 1760, f1: 1320, ft: 0.8, a: 0.1, d: 0.8, peak: 0.03 * g }, X.sfx);
  },
});

// ---------- música ----------
// coro de uma vogal (ré menor, Si bemol, sol menor, Lá): serras abafadas e o "a" soprado
const ACR_CHORDS = [[146.83, 174.61, 220], [116.54, 146.83, 174.61], [98, 116.54, 146.83], [110, 138.59, 164.81]];
const ACR_PEDAL_TOP = 146.83, ACR_PEDAL_BARS = 8;
const ACR_KICK = [0, 10], ACR_KICK_HOT = [0, 5, 8, 10, 13];
const ACR_CRYSTAL = [6, 14], ACR_CRYSTAL_HOT = [3, 6, 11, 14];

// pedal que desce sem chegar: duas vozes a meio ciclo uma da outra; cada uma desce uma oitava em oito compassos,
// entra no alto e some embaixo, então o ouvido só ouve a descida
function acrPedal(X, t, bar, len, g, d) {
  for (let k = 0; k < 2; k++) {
    const u = ((bar + k * (ACR_PEDAL_BARS / 2)) % ACR_PEDAL_BARS) / ACR_PEDAL_BARS, du = 1 / ACR_PEDAL_BARS;
    const f = ACR_PEDAL_TOP * Math.pow(2, -u), f1 = ACR_PEDAL_TOP * Math.pow(2, -(u + du));
    const amp = g * Math.sin(Math.PI * (u + du / 2));
    const env = { ft: len, a: len * 0.25, hold: len * 0.55, d: len * 0.45 };
    aTone(X, t, { ...env, f, f1, peak: amp }, d);
    aTone(X, t, { ...env, type: 'sawtooth', f: f * 2, f1: f1 * 2, peak: amp * 0.22, lp: 520, pan: k ? 0.3 : -0.3 }, d);
  }
}

function acrChoir(X, t, chord, beat, g, d) {
  chord.forEach((f, i) => {
    for (const detune of [-8, 7]) {
      aTone(X, t, { type: 'sawtooth', f, detune, a: beat * 2, hold: beat * 3, d: beat * 3, peak: g, lp: 900, pan: (i - 1) * 0.35 }, d);
    }
  });
  // formantes do "a": dois sopros estreitos
  aNoise(X, t, beat * 5, { type: 'bandpass', f: 760, q: 6, a: beat * 2, hold: beat * 2, d: beat * 3, peak: g * 0.9 }, d);
  aNoise(X, t, beat * 5, { type: 'bandpass', f: 1180, q: 7, a: beat * 2, hold: beat * 2, d: beat * 3, peak: g * 0.5 }, d);
}

function acrKick(X, t, g, d) {
  aTone(X, t, { f: 72, f1: 32, ft: 0.2, d: 0.48, peak: g, a: 0.004 }, d);
  aNoise(X, t, 0.05, { type: 'lowpass', f: 220, q: 0.7, a: 0.001, peak: g * 0.2, d: 0.05 }, d);
}

function acrCrystal(X, t, f, g, pan, d) {
  aTone(X, t, { f, a: 0.004, d: 2.6, peak: g, pan }, d);
  aTone(X, t, { f: f * 3.01, a: 0.002, d: 0.6, peak: g * 0.2, pan }, d);
}

SONGS.acrecao = {
  bpm: 64, root: 73.42,
  drone: [73.42, 110],
  bass: [], don: [], ka: [], kaHot: [],
  melody: [
    [NOTE.D5, NOTE.A4, 698.46, NOTE.E5, NOTE.A5, NOTE.D5, 523.25, NOTE.A4],
    [NOTE.A5, NOTE.E5, NOTE.D5, NOTE.A4, 698.46, NOTE.E5, NOTE.D6, NOTE.A5],
    [466.16, NOTE.D5, 698.46, NOTE.A5, NOTE.D5, NOTE.A4, NOTE.E5, NOTE.D5],
    [NOTE.E5, NOTE.A4, 554.37, NOTE.E5, NOTE.A5, NOTE.E5, 554.37, NOTE.A4],
  ],
  // voz própria: o pedal que desce, o coro, o bumbo surdo (tempo 1 e contratempo do 3) e cristais espaçados
  voice(X, t, i, bar, I, d, music) {
    const S = SONGS.acrecao, beat = 60 / S.bpm, hot = I >= 2;
    if (i === 0) acrPedal(X, t, bar, beat * 4, hot ? 0.13 : 0.1, d);
    if (i === 0 && bar % 4 === 0) music.drone(t, beat * 16, S.drone, hot ? 0.07 : 0.05);
    if (i === 0 && bar % 2 === 0) acrChoir(X, t, ACR_CHORDS[(bar >> 1) % ACR_CHORDS.length], beat, I ? 0.012 : 0.008, d);
    if (I === 0) { if (i === 0) acrKick(X, t, 0.3, d); return; }
    if ((hot ? ACR_KICK_HOT : ACR_KICK).includes(i)) acrKick(X, t, (i === 0 ? 0.6 : 0.42) * (hot ? 1.1 : 1), d);
    if (bar % 2 === 1 || hot) {
      if (!(hot ? ACR_CRYSTAL_HOT : ACR_CRYSTAL).includes(i)) return;
      const ph = S.melody[bar % S.melody.length], f = ph[(i >> 1) % ph.length], pan = i % 4 ? 0.5 : -0.5;
      acrCrystal(X, t, f, 0.04, pan, d);
      acrCrystal(X, t + beat * 0.75, f, 0.014, -pan, d); // eco do outro lado
    }
  },
};

defineStage({
  id: 'acrecao', name: 'Disco de Acreção', glyph: '渦',
  sky: [[4, 3, 10], [150, 80, 56]],
  skyStops: [[0, [2, 2, 8]], [0.35, [10, 6, 18]], [0.62, [60, 28, 30]], [1, [150, 80, 56]]],
  ink: [196, 140, 120],  // o Kairos escurece esta cor nas lascas: fica mais clara que as silhuetas
  weather: null, wind: 0, wallEdge: false,

  art(ctx, cam, V) {
    // fora da luta (carrossel de cenários) ninguém anda com o mundo: a própria arte dá o passo e mostra a laje
    const inFight = typeof G !== 'undefined' && G.cam === cam;
    if (!inFight) acrWorldStep(DT, null);
    acrDrawBack(ctx, cam, V, AcrecaoWorld);
    if (!inFight) parallaxLayer(ctx, cam, V, 1, () => { acrDrawSlab(ctx); acrDrawParts(ctx, AcrecaoWorld, false); });
  },
  wall(ctx, s, x0) { acrDrawPillar(ctx, s, x0); },
  floor(ctx) { acrDrawSlab(ctx); acrDrawParts(ctx, AcrecaoWorld, false); },
  front(ctx, time, cam, V) { acrDrawFront(ctx, cam, V); },
  step(dt, G) { acrWorldStep(dt, G); },
  onEvent(e, G) { acrWorldEvent(e, G); },
  reset() { acrWorldReset(); },
});
