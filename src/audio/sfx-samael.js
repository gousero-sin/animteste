// Samael / Lúcifer — síntese sonora WebAudio (SFX.sml*).
// Asas, sinos de Graça, Mojo, Rosto do Diabo e ressonâncias do Vazio.
'use strict';

const smlPitch = o => (o && o.pitch ? o.pitch : 1);

function smlChoirChord(X, t, g, base = 392, dur = 0.55) {
  for (const [ratio, amp] of [[1, 0.16], [1.25, 0.12], [1.5, 0.11], [2.25, 0.08]]) {
    aTone(X, t, { f: base * ratio, d: dur, peak: amp * g, a: 0.03, type: 'sine' }, X.sfx);
  }
}

function smlHellFlame(X, t, g, dur = 0.34) {
  aNoise(X, t, dur, { brown: true, type: 'bandpass', f: 340, f1: 1180, ft: dur * 0.7, q: 0.9, a: 0.01, peak: 0.56 * g, d: dur * 0.9 }, X.sfx);
  aNoise(X, t + 0.02, dur * 0.75, { type: 'bandpass', f: 2200, f1: 780, ft: dur * 0.6, q: 1.2, a: 0.008, peak: 0.24 * g, d: dur * 0.7 }, X.sfx);
}

Object.assign(SFX, {
  smlMojo(X, t, g) {
    aTone(X, t, { f: 587.33, f1: 440, ft: 0.2, d: 0.34, peak: 0.25 * g, a: 0.03, type: 'sine' }, X.sfx);
    aTone(X, t + 0.07, { f: 659.25, d: 0.24, peak: 0.14 * g, a: 0.016, type: 'triangle' }, X.sfx);
  },

  smlDevilFace(X, t, g) {
    aTone(X, t, { f: 89, f1: 46, ft: 0.2, d: 0.38, peak: 0.34 * g, a: 0.012, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.28, { brown: true, type: 'lowpass', f: 520, f1: 160, ft: 0.2, a: 0.025, peak: 0.14 * g, d: 0.24 }, X.sfx);
  },

  smlVoidOpen(X, t, g) {
    for (const [f, delay] of [[146.83, 0], [293.66, 0.07], [440, 0.13]]) {
      aTone(X, t + delay, { f, d: 0.61 - delay, peak: 0.24 * g, a: 0.09, type: 'sine' }, X.sfx);
    }
  },

  smlLightS(X, t, g, o) {
    const p = smlPitch(o);
    aTone(X, t, { f: 880 * p, f1: 1320 * p, ft: 0.09, d: 0.22, peak: 0.22 * g, a: 0.002, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.01, { f: 1760 * p, d: 0.18, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.06, { type: 'highpass', f: 3200, q: 0.8, a: 0.001, peak: 0.24 * g, d: 0.05 }, X.sfx);
  },

  smlLightB(X, t, g, o) {
    const p = smlPitch(o);
    aTone(X, t, { f: 190 * p, f1: 62, ft: 0.18, d: 0.3, peak: 0.68 * g, a: 0.002 }, X.sfx);
    smlChoirChord(X, t + 0.01, 0.8 * g, 523.25 * p, 0.36);
    aNoise(X, t, 0.16, { type: 'bandpass', f: 2400 * p, f1: 900, ft: 0.14, q: 1.0, a: 0.002, peak: 0.34 * g, d: 0.14 }, X.sfx);
  },

  smlWingS(X, t, g, o) {
    const p = smlPitch(o);
    aNoise(X, t, 0.26, { brown: true, type: 'bandpass', f: 320 * p, f1: 920 * p, ft: 0.16, q: 0.75, a: 0.012, peak: 0.48 * g, d: 0.24 }, X.sfx);
    aNoise(X, t + 0.02, 0.18, { type: 'highpass', f: 2400 * p, q: 0.8, a: 0.01, peak: 0.16 * g, d: 0.16 }, X.sfx);
  },

  smlBell(X, t, g, o) {
    const p = smlPitch(o);
    aTone(X, t, { f: 1174.66 * p, d: 0.45, peak: 0.22 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.01, { f: 2349.32 * p, d: 0.32, peak: 0.13 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + 0.015, { f: 3520 * p, d: 0.2, peak: 0.07 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },

  smlChoir(X, t, g, o) {
    const p = smlPitch(o);
    smlChoirChord(X, t, g, 440 * p, 0.62);
    aTone(X, t + 0.04, { f: 880 * p, d: 0.48, peak: 0.09 * g, a: 0.04, type: 'triangle' }, X.sfx);
  },

  smlKickS(X, t, g, o) {
    const p = smlPitch(o);
    aTone(X, t, { f: 165 * p, f1: 58, ft: 0.08, d: 0.14, peak: 0.58 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { brown: true, type: 'lowpass', f: 740, q: 0.8, a: 0.001, peak: 0.36 * g, d: 0.06 }, X.sfx);
  },

  smlFireS(X, t, g, o) {
    const p = smlPitch(o);
    smlHellFlame(X, t, 0.85 * g, 0.26);
    aTone(X, t, { f: 210 * p, f1: 72, ft: 0.12, d: 0.18, peak: 0.48 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
  },

  smlFireB(X, t, g, o) {
    const p = smlPitch(o);
    smlHellFlame(X, t, 1.05 * g, 0.42);
    aTone(X, t, { f: 145 * p, f1: 36, ft: 0.24, d: 0.42, peak: 0.9 * g, a: 0.001 }, X.sfx);
    aTone(X, t + 0.01, { f: 240 * p, f1: 68, ft: 0.2, d: 0.32, peak: 0.42 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
  },

  smlPillar(X, t, g, o) {
    const p = smlPitch(o);
    aTone(X, t, { f: 120 * p, f1: 34, ft: 0.3, d: 0.52, peak: 0.92 * g, a: 0.002 }, X.sfx);
    smlHellFlame(X, t + 0.02, 0.95 * g, 0.46);
    aTone(X, t + 0.03, { f: 587.33 * p, d: 0.35, peak: 0.14 * g, a: 0.004, type: 'triangle' }, X.sfx);
  },

  smlDemonRoar(X, t, g) {
    aTone(X, t, { f: 98, f1: 32, ft: 0.55, d: 0.85, peak: 0.96 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 146.83, f1: 55, ft: 0.5, d: 0.78, peak: 0.52 * g, a: 0.01, type: 'sawtooth' }, X.sfx);
    smlHellFlame(X, t + 0.02, 1.15 * g, 0.72);
  },

  smlDemonEnd(X, t, g) {
    aNoise(X, t, 0.42, { type: 'bandpass', f: 2600, f1: 640, ft: 0.36, q: 1.1, a: 0.005, peak: 0.34 * g, d: 0.38 }, X.sfx);
    aTone(X, t + 0.02, { f: 659.25, f1: 329.63, ft: 0.38, d: 0.46, peak: 0.16 * g, a: 0.005, type: 'sine' }, X.sfx);
  },

  smlJudgementOpen(X, t, g) {
    for (const [f, amp] of [[73.42, 0.46], [110, 0.34], [146.83, 0.28], [233.08, 0.2]]) {
      aTone(X, t, { f, d: 0.92, peak: amp * g, a: 0.04, type: 'sawtooth' }, X.sfx);
    }
    aTone(X, t + 0.06, { f: 659.25, f1: 493.88, ft: 0.42, d: 0.68, peak: 0.18 * g, a: 0.07, type: 'sine' }, X.sfx);
  },

  smlJudgementBoom(X, t, g) {
    aTone(X, t, { f: 130, f1: 24, ft: 0.55, d: 0.95, peak: 1.0 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.72, { brown: true, type: 'lowpass', f: 1100, f1: 160, ft: 0.62, q: 0.8, a: 0.002, peak: 0.75 * g, d: 0.68 }, X.sfx);
    aTone(X, t + 0.03, { f: 293.66, f1: 73.42, ft: 0.38, d: 0.54, peak: 0.22 * g, a: 0.04, type: 'sine' }, X.sfx);
    aTone(X, t + 0.05, { f: 1174.66, d: 0.62, peak: 0.14 * g, a: 0.004, type: 'sine' }, X.sfx);
  },
});
