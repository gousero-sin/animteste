// Leva das Mergies — Sanctum: síntese sonora arcana em WebAudio (SFX.snc*).
// Estalo faiscante de portais místicos, sino cristalino de mandalas eldritch, chicote de energia, farfalhar pesado
// do Manto Vivo, badalada sinistra do Darkhold, sinal da marca de 65% e colapso dimensional da Ruptura do Darkhold.
'use strict';

const sncPitch = o => (o && o.pitch ? o.pitch : 1);

// Parciais cristalinos de mandala arcana (acorde místico reluzente)
function sncChimeChord(X, t, g, f0 = 740, dur = 0.24) {
  aTone(X, t, { f: f0, f1: f0 * 1.015, ft: dur, d: dur, peak: 0.22 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t + 0.008, { f: f0 * 1.5, d: dur * 0.85, peak: 0.14 * g, a: 0.002, type: 'triangle' }, X.sfx);
  aTone(X, t + 0.016, { f: f0 * 2.25, d: dur * 0.6, peak: 0.09 * g, a: 0.001, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // Mandala arcana: sino cristalino + centelha de alta frequência
  sncMandala(X, t, g, o) {
    const p = sncPitch(o);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 3400 * p, f1: 1800, ft: 0.055, q: 1.6, a: 0.001, peak: 0.3 * g, d: 0.055 }, X.sfx);
    sncChimeChord(X, t, 0.85 * g, 780 * p, 0.22);
    aTone(X, t, { f: 220 * p, f1: 110 * p, ft: 0.06, d: 0.09, peak: 0.34 * g, a: 0.001 }, X.sfx);
  },

  // Chicote eldritch: estalo agudo de plasma + varredura rápida
  sncWhip(X, t, g, o) {
    const p = sncPitch(o);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 4200 * p, f1: 1200 * p, ft: 0.12, q: 1.4, a: 0.001, peak: 0.46 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 520 * p, f1: 140 * p, ft: 0.11, d: 0.15, peak: 0.42 * g, a: 0.001, type: 'sawtooth' }, X.sfx);
    sncChimeChord(X, t + 0.01, 0.55 * g, 980 * p, 0.16);
  },

  // Impacto arcano pesado (HF, HU, HD, JSD)
  sncHeavy(X, t, g, o) {
    const p = sncPitch(o);
    aTone(X, t, { f: 148 * p, f1: 46, ft: 0.18, d: 0.3, peak: 0.82 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.2, { brown: true, type: 'lowpass', f: 920, f1: 240, ft: 0.18, q: 0.9, a: 0.002, peak: 0.48 * g, d: 0.19 }, X.sfx);
    sncChimeChord(X, t, 0.85 * g, 540 * p, 0.34);
  },

  // Manto Vivo: farfalhar encorpado de tecido mágico + estalo seco
  sncCloak(X, t, g, o) {
    const p = sncPitch(o);
    aNoise(X, t, 0.22, { brown: true, type: 'bandpass', f: 420 * p, f1: 1180 * p, ft: 0.14, q: 0.85, a: 0.012, peak: 0.56 * g, d: 0.2 }, X.sfx);
    aNoise(X, t + 0.03, 0.07, { type: 'highpass', f: 2200, q: 0.8, a: 0.002, peak: 0.26 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 165 * p, f1: 72, ft: 0.1, d: 0.15, peak: 0.42 * g, a: 0.002 }, X.sfx);
  },

  // Portal Místico: crepitar circular de faíscas + zumbido dimensional
  sncPortal(X, t, g, o) {
    const p = sncPitch(o);
    aNoise(X, t, 0.26, { type: 'bandpass', f: 2600 * p, f1: 4400 * p, ft: 0.22, q: 1.5, a: 0.006, peak: 0.36 * g, d: 0.24 }, X.sfx);
    aTone(X, t, { f: 185 * p, f1: 280 * p, ft: 0.2, d: 0.32, peak: 0.34 * g, a: 0.01, type: 'triangle' }, X.sfx);
    sncChimeChord(X, t + 0.02, 0.72 * g, 880 * p, 0.28);
  },

  // Travessia de Portal: deslocamento espacial instantâneo + estalo
  sncPortalStep(X, t, g, o) {
    const p = sncPitch(o);
    aTone(X, t, { f: 680 * p, f1: 190 * p, ft: 0.12, d: 0.16, peak: 0.42 * g, a: 0.002, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 3200 * p, f1: 900 * p, ft: 0.12, q: 1.2, a: 0.002, peak: 0.38 * g, d: 0.13 }, X.sfx);
    sncChimeChord(X, t + 0.04, 0.65 * g, 1040 * p, 0.18);
  },

  // O Darkhold: badalada grave sombria + dissonância proibida
  sncDarkToll(X, t, g, o) {
    const p = sncPitch(o);
    aTone(X, t, { f: 82.4 * p, f1: 76 * p, ft: 0.65, d: 0.82, peak: 0.78 * g, a: 0.006, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 116.5 * p, d: 0.72, peak: 0.42 * g, a: 0.01, type: 'triangle' }, X.sfx); // trítono sombrio!
    aTone(X, t + 0.02, { f: 233 * p, d: 0.58, peak: 0.24 * g, a: 0.008, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.42, { brown: true, type: 'lowpass', f: 620, f1: 160, ft: 0.38, q: 1.0, a: 0.01, peak: 0.48 * g, d: 0.4 }, X.sfx);
  },

  // Impacto de magia proibida no modo Darkhold
  sncDarkHit(X, t, g, o) {
    const p = sncPitch(o);
    aTone(X, t, { f: 132 * p, f1: 42, ft: 0.16, d: 0.26, peak: 0.76 * g, a: 0.001, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 466 * p, f1: 311 * p, ft: 0.14, d: 0.2, peak: 0.24 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.16, { type: 'bandpass', f: 2200 * p, f1: 680, ft: 0.14, q: 1.4, a: 0.001, peak: 0.44 * g, d: 0.15 }, X.sfx);
  },

  // Sinal sonoro quando a barra atinge 65% no Darkhold (Ruptura Pronta!)
  sncDarkReady(X, t, g) {
    aTone(X, t, { f: 523.25, d: 0.26, peak: 0.26 * g, a: 0.003, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.06, { f: 659.25, d: 0.28, peak: 0.28 * g, a: 0.003, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.12, { f: 1046.5, d: 0.42, peak: 0.32 * g, a: 0.003, type: 'sine' }, X.sfx);
  },

  // Fim do Darkhold: grimório fechando com suspiro espectral
  sncDarkEnd(X, t, g) {
    aTone(X, t, { f: 260, f1: 92, ft: 0.34, d: 0.4, peak: 0.32 * g, a: 0.006, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.22, { brown: true, type: 'lowpass', f: 780, f1: 180, ft: 0.2, q: 0.9, a: 0.004, peak: 0.28 * g, d: 0.2 }, X.sfx);
  },

  // Ultimate Real — abertura da Dimensão Espelhada
  sncRealOpen(X, t, g) {
    aTone(X, t, { f: 98, f1: 36, ft: 0.42, d: 0.72, peak: 0.92 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.36, { type: 'highpass', f: 3200, q: 1.2, a: 0.005, peak: 0.38 * g, d: 0.34 }, X.sfx);
    sncChimeChord(X, t + 0.03, 0.9 * g, 622, 0.55);
  },

  // Ultimate Real — cortes cruzados pelos 4 portais
  sncRealSlash(X, t, g, o) {
    const p = sncPitch(o);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 4600 * p, f1: 900 * p, ft: 0.18, q: 1.3, a: 0.001, peak: 0.56 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 420 * p, f1: 88, ft: 0.16, d: 0.24, peak: 0.62 * g, a: 0.001, type: 'sawtooth' }, X.sfx);
    sncChimeChord(X, t, 0.8 * g, 840 * p, 0.28);
  },

  // Ultimate Real — colapso dimensional final (estilhaço + gongo do Darkhold)
  sncRealFinal(X, t, g) {
    aTone(X, t, { f: 110, f1: 28, ft: 0.45, d: 0.95, peak: 1.0 * g, a: 0.001 }, X.sfx);
    aTone(X, t, { f: 155.5, f1: 58, ft: 0.5, d: 0.85, peak: 0.58 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.55, { brown: true, type: 'lowpass', f: 1200, f1: 180, ft: 0.5, q: 0.9, a: 0.002, peak: 0.72 * g, d: 0.52 }, X.sfx);
    aNoise(X, t + 0.02, 0.38, { type: 'highpass', f: 3400, q: 1.0, a: 0.002, peak: 0.42 * g, d: 0.36 }, X.sfx);
    sncChimeChord(X, t + 0.03, 0.95 * g, 440, 0.75);
  },
});
