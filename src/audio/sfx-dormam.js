// Domínio da Dimensão Negra — Dormam: síntese sonora WebAudio da Dimensão Negra.
// Rasgo espacial, rugido de fogo cósmico Faltine, drone subgrave abissal, compressão/absorção planar e colapso de fendas.
'use strict';

const drmPitch = o => (o && o.pitch ? o.pitch : 1);

// Parciais vítreos/cósmicos de fratura dimensional
function drmShardChime(X, t, g, f0 = 740, dur = 0.3) {
  aTone(X, t, { f: f0, f1: f0 * 0.96, ft: dur, d: dur, peak: 0.22 * g, a: 0.002, type: 'triangle' }, X.sfx);
  aTone(X, t + 0.01, { f: f0 * 1.498, d: dur * 0.78, peak: 0.14 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t + 0.02, { f: f0 * 2.83, d: dur * 0.45, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
}

// Rugido de fogo cósmico Faltine
function drmFlameRoar(X, t, g, dur = 0.32, p = 1) {
  aNoise(X, t, dur, { brown: true, type: 'bandpass', f: 340 * p, f1: 1180 * p, ft: dur * 0.7, q: 1.0, a: 0.008, peak: 0.48 * g, d: dur * 0.88 }, X.sfx);
  aNoise(X, t + 0.02, dur * 0.75, { type: 'bandpass', f: 2200 * p, f1: 900 * p, ft: dur * 0.7, q: 1.4, a: 0.005, peak: 0.22 * g, d: dur * 0.7 }, X.sfx);
}

Object.assign(SFX, {
  drmCast(X, t, g, o) {
    const p = drmPitch(o);
    drmFlameRoar(X, t, 0.65 * g, 0.16, p);
    aTone(X, t, { f: 240 * p, f1: 110 * p, ft: 0.1, d: 0.14, peak: 0.34 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    drmShardChime(X, t, 0.55 * g, 820 * p, 0.16);
  },

  drmSlash(X, t, g, o) {
    const p = drmPitch(o);
    aNoise(X, t, 0.14, { type: 'bandpass', f: 3000 * p, f1: 720 * p, ft: 0.12, q: 1.3, a: 0.001, peak: 0.42 * g, d: 0.13 }, X.sfx);
    aTone(X, t, { f: 420 * p, f1: 130 * p, ft: 0.12, d: 0.18, peak: 0.38 * g, a: 0.001, type: 'sawtooth' }, X.sfx);
    drmShardChime(X, t, 0.65 * g, 960 * p, 0.2);
  },

  drmHeavy(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 118 * p, f1: 36, ft: 0.2, d: 0.34, peak: 0.88 * g, a: 0.001 }, X.sfx);
    drmFlameRoar(X, t, 0.85 * g, 0.28, p);
    drmShardChime(X, t + 0.01, 0.8 * g, 520 * p, 0.32);
  },

  drmBoot(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 145 * p, f1: 52, ft: 0.09, d: 0.15, peak: 0.62 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.09, { brown: true, type: 'lowpass', f: 740, q: 0.9, a: 0.001, peak: 0.36 * g, d: 0.08 }, X.sfx);
  },

  drmFaltineCast(X, t, g, o) {
    const p = drmPitch(o);
    drmFlameRoar(X, t, 0.95 * g, 0.3, p);
    aTone(X, t, { f: 185 * p, f1: 310 * p, ft: 0.12, d: 0.24, peak: 0.44 * g, a: 0.005, type: 'sawtooth' }, X.sfx);
    drmShardChime(X, t + 0.02, 0.7 * g, 780 * p, 0.24);
  },

  drmFaltineHit(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 160 * p, f1: 48, ft: 0.16, d: 0.26, peak: 0.72 * g, a: 0.001 }, X.sfx);
    drmFlameRoar(X, t, 0.9 * g, 0.28, p * 1.1);
  },

  drmWarpOut(X, t, g) {
    aTone(X, t, { f: 520, f1: 110, ft: 0.18, d: 0.22, peak: 0.42 * g, a: 0.002, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.18, { type: 'bandpass', f: 2800, f1: 420, ft: 0.16, q: 2.0, a: 0.002, peak: 0.34 * g, d: 0.17 }, X.sfx);
  },

  drmWarpIn(X, t, g) {
    aTone(X, t, { f: 95, f1: 380, ft: 0.12, d: 0.2, peak: 0.56 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    drmFlameRoar(X, t, 0.75 * g, 0.22, 1.15);
    drmShardChime(X, t, 0.75 * g, 920, 0.22);
  },

  drmWarpClaw(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 140 * p, f1: 42, ft: 0.18, d: 0.3, peak: 0.82 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 2600 * p, f1: 600, ft: 0.18, q: 1.4, a: 0.001, peak: 0.46 * g, d: 0.19 }, X.sfx);
    drmShardChime(X, t, 0.8 * g, 660 * p, 0.28);
  },

  drmRiftOpen(X, t, g, o) {
    const p = drmPitch(o);
    // Rasgo no tecido do espaço
    aTone(X, t, { f: 68 * p, f1: 52 * p, ft: 0.38, d: 0.45, peak: 0.62 * g, a: 0.006, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.32, { type: 'bandpass', f: 3600 * p, f1: 680 * p, ft: 0.26, q: 1.8, a: 0.002, peak: 0.42 * g, d: 0.3 }, X.sfx);
    drmShardChime(X, t + 0.02, 0.9 * g, 1080 * p, 0.36);
  },

  drmRiftEcho(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 340 * p, f1: 880 * p, ft: 0.09, d: 0.18, peak: 0.32 * g, a: 0.001, type: 'triangle' }, X.sfx);
    drmShardChime(X, t, 0.78 * g, 1280 * p, 0.24);
  },

  drmPillar(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 82 * p, f1: 190 * p, ft: 0.24, d: 0.4, peak: 0.74 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
    drmFlameRoar(X, t, 1.0 * g, 0.42, p);
    drmShardChime(X, t + 0.03, 0.7 * g, 720 * p, 0.32);
  },

  drmCompress(X, t, g) {
    // Implosão gravitacional + pulso planar
    aTone(X, t, { f: 440, f1: 84, ft: 0.2, d: 0.3, peak: 0.54 * g, a: 0.004, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.26, { type: 'bandpass', f: 520, f1: 1900, ft: 0.2, q: 2.2, a: 0.01, peak: 0.38 * g, d: 0.24 }, X.sfx);
    drmShardChime(X, t + 0.05, 0.7 * g, 980, 0.26);
  },

  drmAbsorb(X, t, g) {
    aTone(X, t, { f: 220, f1: 660, ft: 0.18, d: 0.3, peak: 0.44 * g, a: 0.002, type: 'triangle' }, X.sfx);
    drmShardChime(X, t, 0.95 * g, 1320, 0.34);
  },

  drmCollapse(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 126 * p, f1: 28, ft: 0.34, d: 0.56, peak: 0.95 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.42, { brown: true, type: 'lowpass', f: 1100, f1: 180, ft: 0.38, q: 1.0, a: 0.002, peak: 0.62 * g, d: 0.4 }, X.sfx);
    drmShardChime(X, t, 1.0 * g, 640 * p, 0.5);
    drmShardChime(X, t + 0.03, 0.7 * g, 1120 * p, 0.38);
  },

  drmPowerUp(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 165 * p, f1: 330 * p, ft: 0.24, d: 0.34, peak: 0.3 * g, a: 0.006, type: 'triangle' }, X.sfx);
    drmShardChime(X, t + 0.02, 0.72 * g, 1040 * p, 0.32);
  },

  // ---------- Supremo: Domínio da Dimensão Negra ----------
  drmXOpen(X, t, g) {
    aTone(X, t, { f: 74, f1: 36, ft: 0.4, d: 0.7, peak: 0.92 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
    drmFlameRoar(X, t, 0.95 * g, 0.5, 0.9);
    drmShardChime(X, t + 0.03, 0.95 * g, 880, 0.55);
  },

  drmXDomain(X, t, g) {
    // Drone abissal da Dimensão Negra abrindo em tela cheia
    aTone(X, t, { f: 55, f1: 49, ft: 0.9, d: 1.1, peak: 0.65 * g, a: 0.03, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 82.4, f1: 73.4, ft: 0.9, d: 1.05, peak: 0.4 * g, a: 0.04, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.75, { brown: true, type: 'bandpass', f: 640, f1: 220, ft: 0.7, q: 1.4, a: 0.02, peak: 0.52 * g, d: 0.7 }, X.sfx);
  },

  drmXDrone(X, t, g) {
    aTone(X, t, { f: 61.7, f1: 58.3, ft: 0.8, d: 0.95, peak: 0.52 * g, a: 0.04, type: 'sawtooth' }, X.sfx);
    aTone(X, t, { f: 123.5, d: 0.85, peak: 0.28 * g, a: 0.05, type: 'triangle' }, X.sfx);
  },

  drmXSlam(X, t, g, o) {
    const p = drmPitch(o);
    aTone(X, t, { f: 138 * p, f1: 34, ft: 0.22, d: 0.42, peak: 0.94 * g, a: 0.001 }, X.sfx);
    drmFlameRoar(X, t, 0.9 * g, 0.32, p);
    drmShardChime(X, t, 0.95 * g, 580 * p, 0.42);
  },

  drmXCharge(X, t, g) {
    aTone(X, t, { f: 92, f1: 460, ft: 0.45, d: 0.52, peak: 0.58 * g, a: 0.02, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, 0.48, { type: 'bandpass', f: 420, f1: 3200, ft: 0.45, q: 1.6, a: 0.02, peak: 0.45 * g, d: 0.44 }, X.sfx);
  },

  drmXFinal(X, t, g) {
    aTone(X, t, { f: 146, f1: 24, ft: 0.5, d: 0.85, peak: 0.98 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.68, { brown: true, type: 'lowpass', f: 1200, f1: 160, ft: 0.55, q: 0.9, a: 0.002, peak: 0.72 * g, d: 0.62 }, X.sfx);
    drmFlameRoar(X, t, 1.0 * g, 0.62, 0.85);
    drmShardChime(X, t, 1.0 * g, 480, 0.75);
    drmShardChime(X, t + 0.05, 0.85 * g, 960, 0.6);
  },
});
