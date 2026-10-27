// Sons próprios dos personagens da etapa 4: corrente e sangue, fogo e lava, sombra, gravidade e pedra.
'use strict';

Object.assign(SFX, {
  // ---------- carcereiro do inferno ----------
  // grilhão fechando: estalo de ferro pesado + a corrente sacudindo
  shackle(X, t, g) {
    aTone(X, t, { f: 180, f1: 90, ft: 0.08, d: 0.1, peak: 0.4 * g }, X.sfx);
    [1, 2.3, 3.9].forEach((m, k) => aTone(X, t + 0.01, { f: 900 * m, d: 0.18 - k * 0.04, peak: 0.12 * g / (1 + k), a: 0.0005 }, X.sfx));
    aNoise(X, t, 0.06, { type: 'bandpass', f: 2400, q: 1.5, a: 0.0005, peak: 0.3 * g, d: 0.05 }, X.sfx);
    SFX.chain(X, t + 0.04, 0.8 * g);
  },
  // gancho lançado: a corrente correndo e o assobio do ferro
  hook(X, t, g) { SFX.whoosh(X, t, 0.75 * g, { pitch: 0.85 }); SFX.chain(X, t + 0.02, 0.6 * g); },
  // portão do inferno: erupção e um rosnado grave
  hellGate(X, t, g) {
    SFX.eruption(X, t, g);
    const o = X.ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(34, t + 1.1);
    const lp = X.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
    const gg = X.ac.createGain();
    o.connect(lp); lp.connect(gg); gg.connect(X.sfx);
    aEnv(gg, t, 0.08, 0.35 * g, 1.1);
    o.start(t); o.stop(t + 1.3);
  },

  // ---------- monge exorcista ----------
  // argolas do shakujō: tilintar metálico curto, com parciais desafinadas (vários anéis)
  jingle(X, t, g) {
    for (let i = 0; i < 4; i++) {
      const tt = t + i * 0.018 + X.R() * 0.012, f = 2300 + X.R() * 1600;
      [1, 2.76, 5.4].forEach((m, k) => aTone(X, tt, { f: f * m, d: 0.32 - k * 0.08, peak: 0.045 * g / (1 + k), a: 0.0006, pan: (X.R() - 0.5) * 0.5 }, X.sfx));
    }
  },
  // selo: sino grave + brilho
  sealBell(X, t, g) {
    [1, 2.01, 3.03, 4.2].forEach((m, k) => aTone(X, t, { f: 520 * m, d: 1.4 - k * 0.25, peak: 0.16 * g / (1 + k * 0.8), a: 0.002 }, X.sfx));
    SFX.jingle(X, t + 0.02, 0.6 * g);
  },
  // talismã de papel voando
  paper(X, t, g) { aNoise(X, t, 0.18, { type: 'bandpass', f: 2600, q: 1.2, a: 0.004, peak: 0.22 * g, d: 0.16 }, X.sfx); },

  // ---------- ceifador ----------
  chain(X, t, g) {
    for (let i = 0; i < 9; i++) {
      const tt = t + i * 0.022 + X.R() * 0.01;
      [1, 2.4, 3.8].forEach((m, k) => aTone(X, tt, { f: (1400 + X.R() * 900) * m, d: 0.07, peak: 0.05 * g / (1 + k), a: 0.0005, pan: (X.R() - 0.5) * 0.6 }, X.sfx));
      aNoise(X, tt, 0.02, { type: 'bandpass', f: 4000 + X.R() * 2000, q: 2, a: 0.0004, peak: 0.12 * g, d: 0.02 }, X.sfx);
    }
  },
  chainHit(X, t, g) { SFX.chain(X, t, 0.7 * g); SFX.bloodHit(X, t + 0.01, g); },
  bloodHit(X, t, g) {
    SFX.K(X, t, 0.8 * g);
    aNoise(X, t, 0.18, { type: 'lowpass', f: 900, f1: 250, ft: 0.15, q: 2.5, a: 0.002, peak: 0.45 * g, d: 0.16 }, X.sfx);
  },
  bloodBurst(X, t, g) {
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.05, 0.16, { type: 'lowpass', f: 700 + X.R() * 400, f1: 200, q: 3, a: 0.003, peak: 0.3 * g, d: 0.14, pan: (X.R() - 0.5) }, X.sfx);
    SFX.boom(X, t, 0.4 * g);
  },

  // ---------- lava ----------
  fire(X, t, g) {
    aNoise(X, t, 0.5, { type: 'lowpass', f: 600, f1: 2400, ft: 0.15, q: 0.7, a: 0.03, peak: 0.45 * g, d: 0.45 }, X.sfx);
    for (let i = 0; i < 16; i++) aNoise(X, t + X.R() * 0.45, 0.008, { type: 'highpass', f: 2000, q: 0.7, a: 0.0004, peak: (0.08 + X.R() * 0.2) * g, d: 0.008, pan: (X.R() - 0.5) }, X.sfx);
  },
  fireHit(X, t, g) { SFX.H(X, t, 0.9 * g); SFX.fire(X, t, 0.7 * g); },
  sizzle(X, t, g) { aNoise(X, t, 0.6, { type: 'highpass', f: 3500, q: 0.6, a: 0.02, peak: 0.16 * g, d: 0.5 }, X.sfx); },
  eruption(X, t, g) {
    SFX.boom(X, t, g);
    SFX.fire(X, t + 0.05, g);
    aNoise(X, t + 0.1, 1.2, { brown: true, type: 'lowpass', f: 300, f1: 90, ft: 1.0, q: 0.7, a: 0.05, peak: 0.8 * g, d: 1.1 }, X.sfx);
  },
  grab(X, t, g) {
    aNoise(X, t, 0.1, { type: 'lowpass', f: 1200, f1: 400, q: 1, a: 0.002, peak: 0.5 * g, d: 0.09 }, X.sfx);
    aTone(X, t, { f: 120, f1: 70, ft: 0.1, d: 0.12, peak: 0.5 * g }, X.sfx);
  },

  // ---------- sombra ----------
  swish(X, t, g) { SFX.whoosh(X, t, 0.7 * g, { pitch: 1.8 }); },
  poof(X, t, g) {
    aNoise(X, t, 0.35, { type: 'bandpass', f: 2500, f1: 400, ft: 0.3, q: 0.8, a: 0.01, peak: 0.4 * g, d: 0.32 }, X.sfx);
    aTone(X, t, { f: 300, f1: 120, ft: 0.2, d: 0.22, peak: 0.12 * g }, X.sfx);
  },
  teleport(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 600, f1: 5200, ft: 0.18, q: 1.4, a: 0.12, peak: 0.35 * g, d: 0.08 }, X.sfx);
    aTone(X, t + 0.15, { f: 1600, f1: 400, ft: 0.08, d: 0.1, peak: 0.1 * g }, X.sfx);
  },
  kunai(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 3000, f1: 7000, ft: 0.08, q: 3, a: 0.003, peak: 0.25 * g, d: 0.1 }, X.sfx);
    aTone(X, t, { f: 2600, f1: 3400, ft: 0.08, d: 0.08, peak: 0.05 * g }, X.sfx);
  },
  sheath(X, t, g) {
    aNoise(X, t, 0.4, { type: 'bandpass', f: 5000, f1: 2000, ft: 0.35, q: 4, a: 0.02, peak: 0.12 * g, d: 0.35 }, X.sfx);
    [1, 2.7, 4.2].forEach((m, i) => aTone(X, t + 0.38, { f: 1900 * m, d: 0.5, peak: 0.1 * g / (1 + i), a: 0.001 }, X.sfx));
  },

  // ---------- gravidade ----------
  gravity(X, t, g) {
    const o = X.ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.7);
    const lfo = X.ac.createOscillator(); lfo.frequency.value = 9;
    const lg = X.ac.createGain(); lg.gain.value = 14;
    lfo.connect(lg); lg.connect(o.frequency);
    const gg = X.ac.createGain();
    o.connect(gg); gg.connect(X.sfx);
    aEnv(gg, t, 0.03, 0.7 * g, 0.7);
    o.start(t); o.stop(t + 0.8); lfo.start(t); lfo.stop(t + 0.8);
    aNoise(X, t, 0.6, { type: 'bandpass', f: 220, f1: 900, ft: 0.5, q: 2, a: 0.1, peak: 0.12 * g, d: 0.4 }, X.sfx);
  },
  gravHit(X, t, g) { SFX.H(X, t, 0.8 * g); SFX.gravity(X, t, 0.6 * g); },
  rock(X, t, g) {
    aNoise(X, t, 0.3, { type: 'lowpass', f: 900, f1: 200, q: 0.8, a: 0.002, peak: 0.6 * g, d: 0.28 }, X.sfx);
    for (let i = 0; i < 6; i++) aNoise(X, t + X.R() * 0.15, 0.03, { type: 'bandpass', f: 600 + X.R() * 1200, q: 2, a: 0.001, peak: 0.25 * g, d: 0.03 }, X.sfx);
  },
  rumbleLow(X, t, g) { aNoise(X, t, 1.4, { brown: true, type: 'lowpass', f: 180, q: 0.7, a: 0.4, peak: 0.7 * g, d: 0.9 }, X.sfx); },
});
