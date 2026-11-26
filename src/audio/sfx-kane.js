// The Ember Crucible — Kane, o Fundidor de Sinos: síntese acústica real de sino de bronze (Bonshō).
// Usa os cinco parciais clássicos de sino fundido (hum 0.5, prime 1.0, tierce menor 1.2, quint 1.5, nominal 2.0) com
// batimento lento de parede rachada, pancada oca de tora de madeira (shumoku), mão abafando o metal e corda rangendo.
'use strict';

const knbPitch = o => (o && o.pitch ? o.pitch : 1);

// Parciais reais de um sino de bronze fundido (com batimento característico de bonshō)
function knbBronzeVoice(X, t, g, f0 = 130, dur = 1.1, bright = 1) {
  const partials = [
    [0.5, 0.52, 1.0],
    [1.0, 0.78, 0.85],
    [1.196, 0.44, 0.72],
    [1.504, 0.28 * bright, 0.58],
    [2.0, 0.34 * bright, 0.5],
    [2.64, 0.16 * bright, 0.36],
  ];
  for (const [mul, amp, dl] of partials) {
    const f = f0 * mul;
    aTone(X, t, { f, d: dur * dl, peak: amp * g, a: 0.002, type: 'sine' }, X.sfx);
    // Batimento lento da fenda na parede do sino (~2.8 Hz)
    if (mul <= 1.25) {
      aTone(X, t, { f: f + 2.8, d: dur * dl * 0.92, peak: amp * 0.42 * g, a: 0.004, type: 'sine' }, X.sfx);
    }
  }
}

// Impacto seco de tora de madeira pesada batendo no bronze
function knbWoodStrike(X, t, g, p = 1) {
  aTone(X, t, { f: 165 * p, f1: 58 * p, ft: 0.06, d: 0.12, peak: 0.72 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.06, { type: 'bandpass', f: 950 * p, q: 1.4, a: 0.0008, peak: 0.42 * g, d: 0.05 }, X.sfx);
}

Object.assign(SFX, {
  // Badalada clara de combate
  knbBell(X, t, g, o) {
    const p = knbPitch(o);
    knbWoodStrike(X, t, 0.85 * g, p);
    knbBronzeVoice(X, t, 0.65 * g, 164 * p, 0.75, 1.1);
  },

  // Badalada profunda do Grande Sino (Tocar o Bronze, finais de combo)
  knbDeep(X, t, g, o) {
    const p = knbPitch(o);
    knbWoodStrike(X, t, g, 0.82 * p);
    knbBronzeVoice(X, t, 0.85 * g, 110 * p, 1.25, 0.95);
    aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 380, q: 0.8, a: 0.002, peak: 0.45 * g, d: 0.2 }, X.sfx);
  },

  // Aríete de fundição: arrancada pesada + tora batendo em metal
  knbRam(X, t, g, o) {
    const p = knbPitch(o);
    knbWoodStrike(X, t, g, 0.9 * p);
    aTone(X, t, { f: 120 * p, f1: 46 * p, ft: 0.16, d: 0.26, peak: 0.8 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    knbBronzeVoice(X, t + 0.01, 0.5 * g, 138 * p, 0.55, 0.8);
  },

  // Mão no Bronze: palma abafando os harmônicos agudos de uma vez
  knbMute(X, t, g, o) {
    const p = knbPitch(o);
    aTone(X, t, { f: 196 * p, f1: 82 * p, ft: 0.14, d: 0.24, peak: 0.65 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 294 * p, f1: 110 * p, ft: 0.09, d: 0.14, peak: 0.35 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.16, { brown: true, type: 'lowpass', f: 700, f1: 180, ft: 0.14, q: 1.1, a: 0.003, peak: 0.45 * g, d: 0.14 }, X.sfx);
  },

  // Segundo Harmônico do Sino Dobrado: parciais agudos dourados cristalinos
  knbEcho(X, t, g, o) {
    const p = knbPitch(o);
    knbBronzeVoice(X, t, 0.55 * g, 328 * p, 0.65, 1.35);
    aTone(X, t + 0.04, { f: 656 * p, d: 0.42, peak: 0.18 * g, a: 0.005, type: 'sine' }, X.sfx);
  },

  // Golpe pesado/normal de trave ou bota ferrada
  knbHeavy(X, t, g, o) {
    const p = knbPitch(o);
    knbWoodStrike(X, t, 0.78 * g, p);
    aTone(X, t, { f: 246 * p, d: 0.22, peak: 0.24 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 295 * p, d: 0.18, peak: 0.16 * g, a: 0.002, type: 'sine' }, X.sfx);
  },

  // Corda grossa de cânhamo rangendo e chicoteando
  knbRope(X, t, g, o) {
    const p = knbPitch(o);
    aNoise(X, t, 0.18, { type: 'bandpass', f: 520 * p, f1: 1650 * p, ft: 0.12, q: 2.2, a: 0.008, peak: 0.38 * g, d: 0.15 }, X.sfx);
    aTone(X, t + 0.04, { f: 180 * p, f1: 95 * p, ft: 0.08, d: 0.1, peak: 0.32 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
  },

  // Ressonância / limiar atingido
  knbRes(X, t, g, o) {
    const p = knbPitch(o);
    knbBronzeVoice(X, t, 0.6 * g, 220 * p, 0.7, 1.2);
  },

  // ---- Supremo: Meia-Noite na Fundição ----
  // Queda colossal da campânula fechando o rival lá dentro
  knbXDrop(X, t, g) {
    aNoise(X, t, 0.45, { brown: true, type: 'lowpass', f: 900, f1: 180, ft: 0.38, q: 0.9, a: 0.004, peak: 0.7 * g, d: 0.4 }, X.sfx);
    knbBronzeVoice(X, t + 0.02, 0.9 * g, 82, 1.6, 0.85);
    aTone(X, t, { f: 95, f1: 34, ft: 0.28, d: 0.45, peak: 0.85 * g, a: 0.002, type: 'sine' }, X.sfx);
  },

  // Cada uma das grandes badaladas externas da Meia-Noite
  knbXToll(X, t, g, o) {
    const p = knbPitch(o);
    knbWoodStrike(X, t, g, 0.75 * p);
    knbBronzeVoice(X, t, 0.95 * g, 98 * p, 1.5, 1.15);
    aTone(X, t, { f: 55 * p, d: 0.7, peak: 0.65 * g, a: 0.003, type: 'sine' }, X.sfx);
  },

  // 3ª badalada final: o sino colossal racha em luz dourada e explode em harmônicos
  knbXCrack(X, t, g) {
    knbWoodStrike(X, t, g, 0.68);
    knbBronzeVoice(X, t, g, 73.4, 2.2, 1.35);
    knbBronzeVoice(X, t + 0.04, 0.7 * g, 146.8, 1.8, 1.4);
    aNoise(X, t, 0.55, { type: 'bandpass', f: 2200, f1: 620, ft: 0.45, q: 1.1, a: 0.002, peak: 0.55 * g, d: 0.5 }, X.sfx);
    aNoise(X, t, 0.7, { brown: true, type: 'lowpass', f: 420, q: 0.7, a: 0.003, peak: 0.65 * g, d: 0.65 }, X.sfx);
  },
});
