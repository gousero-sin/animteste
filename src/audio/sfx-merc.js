// The Ember Crucible — Azougue, o Alquimista Líquido: síntese sonora (prefixo `mrc`).
// Textura líquida metálica densa (gotas ressonantes espelhadas, chicote viscoso de mercúrio, vidro de laboratório
// borbulhando, chiado químico de transmutação e acorde harmônico dourado da Pedra Filosofal no Rubedo e Opus Magnum).
'use strict';

const mrcPitch = o => (o && o.pitch ? o.pitch : 1);

// gotas metálicas densas: senoides com modulação curta e harmônico inarmônico espelhado
function mrcBeadPing(X, t, g, n = 3, f0 = 1480) {
  for (let i = 0; i < n; i++) {
    const dt = 0.02 + i * 0.038, f = f0 * (1 + (i % 2 ? 0.24 : -0.11));
    aTone(X, t + dt, { f: f * 0.78, f1: f * 1.18, ft: 0.035, d: 0.075, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
    aTone(X, t + dt, { f: f * 2.41, d: 0.045, peak: 0.03 * g, a: 0.001, type: 'triangle' }, X.sfx);
  }
}

// borbulhar de vidro alquímico
function mrcGlassBubbles(X, t, g, n = 5, base = 680) {
  for (let i = 0; i < n; i++) {
    const dt = i * 0.036, f = base + i * 135;
    aTone(X, t + dt, { f: f * 0.75, f1: f * 1.35, ft: 0.03, d: 0.055, peak: 0.075 * g, a: 0.002, type: 'sine' }, X.sfx);
  }
}

Object.assign(SFX, {
  // corte rápido de lâmina cromada líquida
  mrcSlash(X, t, g, o) {
    const p = mrcPitch(o);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1800 * p, f1: 3800 * p, ft: 0.05, q: 1.4, a: 0.001, peak: 0.34 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 520 * p, f1: 210 * p, ft: 0.055, d: 0.08, peak: 0.32 * g, a: 0.001, type: 'triangle' }, X.sfx);
    mrcBeadPing(X, t, 0.65 * g, 2, 1650 * p);
  },
  // gota metálica espelhada (projétil mrcGlob / mrcDrop)
  mrcDrop(X, t, g, o) {
    const p = mrcPitch(o);
    aTone(X, t, { f: 440 * p, f1: 980 * p, ft: 0.05, d: 0.14, peak: 0.24 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + 0.015, { f: 1320 * p, f1: 760 * p, ft: 0.08, d: 0.14, peak: 0.12 * g, a: 0.002, type: 'triangle' }, X.sfx);
    mrcBeadPing(X, t + 0.02, 0.85 * g, 3, 1800 * p);
  },
  // chicote líquido denso (agulha, tentáculo, chutes de mercúrio)
  mrcWhip(X, t, g, o) {
    const p = mrcPitch(o);
    aNoise(X, t, 0.16, { type: 'bandpass', f: 620 * p, f1: 2900 * p, ft: 0.09, q: 1.5, a: 0.006, peak: 0.36 * g, d: 0.13 }, X.sfx);
    aTone(X, t, { f: 310 * p, f1: 780 * p, ft: 0.07, d: 0.13, peak: 0.26 * g, a: 0.002, type: 'sawtooth' }, X.sfx);
    aTone(X, t + 0.05, { f: 180 * p, f1: 82 * p, ft: 0.08, d: 0.12, peak: 0.34 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  // impacto pesado de amálgama / chumbo
  mrcHeavy(X, t, g, o) {
    const p = mrcPitch(o);
    aTone(X, t, { f: 135 * p, f1: 42 * p, ft: 0.18, d: 0.3, peak: 0.85 * g, a: 0.001, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.26, { brown: true, type: 'lowpass', f: 920 * p, f1: 220 * p, ft: 0.22, q: 0.8, a: 0.002, peak: 0.48 * g, d: 0.24 }, X.sfx);
    aTone(X, t + 0.01, { f: 740 * p, f1: 360 * p, ft: 0.14, d: 0.22, peak: 0.16 * g, a: 0.002, type: 'triangle' }, X.sfx);
    mrcBeadPing(X, t + 0.08, 0.75 * g, 3, 1380 * p);
  },
  // vidro de laboratório borbulhando ao pingar reagente no alambique
  mrcBrew(X, t, g, o) {
    const p = mrcPitch(o);
    aTone(X, t, { f: 1180 * p, d: 0.22, peak: 0.09 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 1770 * p, d: 0.16, peak: 0.05 * g, a: 0.002, type: 'sine' }, X.sfx);
    mrcGlassBubbles(X, t + 0.02, 0.9 * g, 5, 620 * p);
  },
  // reação química chiando quando 2 reagentes transmutam
  mrcReact(X, t, g, o) {
    const p = mrcPitch(o);
    aNoise(X, t, 0.42, { type: 'bandpass', f: 1400 * p, f1: 4200 * p, ft: 0.28, q: 1.8, a: 0.01, peak: 0.34 * g, d: 0.36 }, X.sfx);
    aTone(X, t, { f: 392 * p, f1: 587 * p, ft: 0.18, d: 0.38, peak: 0.18 * g, a: 0.005, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.08, { f: 784 * p, d: 0.42, peak: 0.12 * g, a: 0.01, type: 'sine' }, X.sfx);
    mrcGlassBubbles(X, t + 0.04, 0.8 * g, 6, 760 * p);
  },
  // acorde dourado cristalino do Rubedo (A Pedra Filosofal)
  mrcRubedo(X, t, g) {
    aTone(X, t, { f: 110, f1: 55, ft: 0.25, d: 0.65, peak: 0.65 * g, a: 0.004, type: 'sine' }, X.sfx);
    for (const [i, f] of [[0, 523.25], [1, 659.25], [2, 783.99], [3, 1046.5], [4, 1567.98]]) {
      aTone(X, t + i * 0.04, { f, d: 0.95 - i * 0.08, peak: (0.15 - i * 0.018) * g, a: 0.015, type: 'triangle' }, X.sfx);
      aTone(X, t + i * 0.04, { f: f * 2, d: 0.65, peak: 0.04 * g, a: 0.02, type: 'sine' }, X.sfx);
    }
    aNoise(X, t, 0.5, { type: 'highpass', f: 3600, q: 0.7, a: 0.02, peak: 0.14 * g, d: 0.45 }, X.sfx);
  },
  // Purgar Alambique: válvula de vapor metálico estourando
  mrcPurge(X, t, g, o) {
    const p = mrcPitch(o);
    aNoise(X, t, 0.36, { type: 'highpass', f: 1900 * p, q: 0.9, a: 0.003, peak: 0.42 * g, d: 0.32 }, X.sfx);
    aNoise(X, t, 0.24, { brown: true, type: 'lowpass', f: 680 * p, q: 0.8, a: 0.002, peak: 0.36 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 960 * p, f1: 340 * p, ft: 0.22, d: 0.26, peak: 0.16 * g, a: 0.003, type: 'sine' }, X.sfx);
  },
  // chiado corrosivo de Mercúrio Rubro / Calx Ardente
  mrcChem(X, t, g) {
    aNoise(X, t, 0.24, { type: 'bandpass', f: 2600, f1: 4800, ft: 0.18, q: 2.0, a: 0.003, peak: 0.3 * g, d: 0.2 }, X.sfx);
    mrcGlassBubbles(X, t, 0.75 * g, 4, 880);
  },
  // travessia do Espelho Líquido
  mrcMirror(X, t, g) {
    aTone(X, t, { f: 880, f1: 1760, ft: 0.14, d: 0.24, peak: 0.14 * g, a: 0.004, type: 'sine' }, X.sfx);
    mrcBeadPing(X, t + 0.03, 0.7 * g, 3, 2100);
  },
  // ---- supremo Opus Magnum ----
  // inscrição do Grande Círculo Alquímico no chão
  mrcXCircle(X, t, g) {
    aTone(X, t, { f: 82.4, d: 1.4, peak: 0.42 * g, a: 0.03, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.05, { f: 164.8, d: 1.2, peak: 0.22 * g, a: 0.05, type: 'sine' }, X.sfx);
    aTone(X, t + 0.12, { f: 1318.5, d: 0.8, peak: 0.08 * g, a: 0.02, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.9, { type: 'bandpass', f: 1800, f1: 900, ft: 0.7, q: 1.2, a: 0.08, peak: 0.18 * g, d: 0.8 }, X.sfx);
  },
  // fervura dourada na Citrinitas
  mrcXBoil(X, t, g) {
    aNoise(X, t, 0.75, { type: 'bandpass', f: 900, f1: 3100, ft: 0.55, q: 1.3, a: 0.03, peak: 0.38 * g, d: 0.65 }, X.sfx);
    aTone(X, t, { f: 220, f1: 660, ft: 0.5, d: 0.6, peak: 0.22 * g, a: 0.02, type: 'triangle' }, X.sfx);
    mrcGlassBubbles(X, t + 0.05, g, 8, 720);
  },
  // erguer do Colosso Rebis de Prata e Ouro (acorde harmônico grave + coro metálico)
  mrcXRebis(X, t, g) {
    aTone(X, t, { f: 73.42, d: 1.35, peak: 0.55 * g, a: 0.04, type: 'sawtooth' }, X.sfx);
    for (const [i, f] of [[0, 293.66], [1, 440], [2, 587.33], [3, 880]]) {
      aTone(X, t + i * 0.045, { f, d: 1.15 - i * 0.1, peak: (0.16 - i * 0.02) * g, a: 0.03, type: 'triangle' }, X.sfx);
    }
    aNoise(X, t, 0.85, { type: 'bandpass', f: 1200, f1: 2800, ft: 0.65, q: 1.4, a: 0.05, peak: 0.22 * g, d: 0.75 }, X.sfx);
  },
  // detonação final da Pedra Filosofal (impacto grave + carrilhão de ouro-rubi)
  mrcXGold(X, t, g) {
    aTone(X, t, { f: 120, f1: 28, ft: 0.42, d: 0.75, peak: 0.95 * g, a: 0.002, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.65, { brown: true, type: 'lowpass', f: 1100, f1: 240, ft: 0.5, q: 0.7, a: 0.004, peak: 0.6 * g, d: 0.6 }, X.sfx);
    for (const [i, f] of [[0, 587.33], [1, 880], [2, 1174.66], [3, 1760]]) {
      aTone(X, t + 0.06 + i * 0.03, { f, d: 1.1 - i * 0.12, peak: (0.16 - i * 0.025) * g, a: 0.01, type: 'triangle' }, X.sfx);
    }
    mrcBeadPing(X, t + 0.25, 0.9 * g, 5, 1920);
  },
});
