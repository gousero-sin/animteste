// Efeitos sonoros sintetizados (de src/audio.js + novos): impactos em camadas (grave + estalo),
// whooshes que dependem da velocidade do golpe, gelo cristalino, trovão, corrente, fogo, sombra e gravidade.
'use strict';

const SFX = {
  // ---------- movimento ----------
  whoosh(X, t, g, o = {}) {
    const p = o.pitch || 1;
    const dur = 0.24 / Math.sqrt(p);
    aNoise(X, t, dur + 0.06, { type: 'bandpass', f: 380 * p, f1: 2300 * p, ft: dur * 0.55, q: 1.3, a: 0.05 / p, peak: 0.4 * g, d: dur * 0.75, pan: (X.R() - 0.5) * 0.6 }, X.sfx);
    aNoise(X, t + 0.015, dur, { type: 'bandpass', f: 900 * p, f1: 4200 * p, ft: dur * 0.5, q: 2, a: 0.04 / p, peak: 0.12 * g, d: dur * 0.6 }, X.sfx);
  },
  jump(X, t, g) { aNoise(X, t, 0.18, { type: 'bandpass', f: 300, f1: 1400, ft: 0.12, q: 1, a: 0.02, peak: 0.25 * g, d: 0.14 }, X.sfx); },
  land(X, t, g) {
    aTone(X, t, { f: 120, f1: 45, ft: 0.12, d: 0.18, peak: 0.6 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.16, { type: 'lowpass', f: 1200, f1: 300, q: 0.7, a: 0.002, peak: 0.35 * g, d: 0.14 }, X.sfx);
  },
  dash(X, t, g) {
    aNoise(X, t, 0.25, { type: 'bandpass', f: 600, f1: 3500, ft: 0.1, q: 1.2, a: 0.02, peak: 0.5 * g, d: 0.2 }, X.sfx);
  },
  skid(X, t, g) { aNoise(X, t, 0.4, { type: 'bandpass', f: 1100, f1: 500, q: 1.3, a: 0.01, peak: 0.26 * g, d: 0.36 }, X.sfx); },

  // ---------- impactos em camadas ----------
  L(X, t, g) {
    aTone(X, t, { f: 150, f1: 52, ft: 0.1, d: 0.14, peak: 0.7 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.08, { type: 'lowpass', f: 3600, f1: 400, ft: 0.06, q: 0.8, a: 0.001, peak: 0.55 * g, d: 0.07 }, X.sfx);
    aNoise(X, t, 0.025, { type: 'highpass', f: 3000, q: 0.7, a: 0.0005, peak: 0.42 * g, d: 0.022 }, X.sfx);
  },
  K(X, t, g) {
    aTone(X, t, { f: 165, f1: 44, ft: 0.13, d: 0.2, peak: 0.85 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'lowpass', f: 3000, f1: 300, ft: 0.08, q: 0.8, a: 0.001, peak: 0.7 * g, d: 0.1 }, X.sfx);
    aNoise(X, t, 0.03, { type: 'highpass', f: 2600, q: 0.7, a: 0.0005, peak: 0.45 * g, d: 0.028 }, X.sfx);
  },
  H(X, t, g) {
    const osc = X.ac.createOscillator();
    osc.frequency.setValueAtTime(110, t); osc.frequency.exponentialRampToValueAtTime(32, t + 0.3);
    const ws = shaper(X.ac, 2.4), gg = X.ac.createGain();
    osc.connect(ws); ws.connect(gg);
    aEnv(gg, t, 0.002, 0.85 * g, 0.38);
    gg.connect(X.sfx);
    osc.start(t); osc.stop(t + 0.45);
    aNoise(X, t, 0.22, { type: 'lowpass', f: 4200, f1: 260, ft: 0.16, q: 0.8, a: 0.001, peak: 0.8 * g, d: 0.2 }, X.sfx);
    aNoise(X, t, 0.035, { type: 'highpass', f: 2200, q: 0.6, a: 0.0004, peak: 0.6 * g, d: 0.032 }, X.sfx);
  },
  mid(X, t, g) { SFX.K(X, t, g); },
  slash(X, t, g) {
    aNoise(X, t, 0.12, { type: 'bandpass', f: 2400, f1: 7000, ft: 0.06, q: 1.6, a: 0.002, peak: 0.45 * g, d: 0.1 }, X.sfx);
    [1, 2.4, 3.9].forEach((m, i) => aTone(X, t, { f: 1800 * m, d: 0.22 - i * 0.04, peak: 0.05 * g / (1 + i), a: 0.001 }, X.sfx));
    SFX.L(X, t, 0.7 * g);
  },
  block(X, t, g) {
    const base = 320 + X.R() * 80;
    [1, 2.6, 4.1].forEach((m, i) => aTone(X, t, { f: base * m, d: 0.22 - i * 0.05, peak: 0.12 * g / (1 + i * 0.5), a: 0.001 }, X.sfx));
    aNoise(X, t, 0.06, { type: 'bandpass', f: 2600, q: 0.9, a: 0.0005, peak: 0.45 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 140, f1: 60, ft: 0.08, d: 0.1, peak: 0.4 * g }, X.sfx);
  },
  parry(X, t, g) {
    const base = 1180;
    [1, 2.01, 2.76, 3.9, 5.4].forEach((m, i) => aTone(X, t, { f: base * m, d: 1.1 - i * 0.16, peak: 0.16 * g / (1 + i * 0.6), a: 0.001, pan: (i % 2 ? 0.3 : -0.3) }, X.sfx));
    aNoise(X, t, 0.05, { type: 'highpass', f: 5000, q: 0.6, a: 0.0004, peak: 0.5 * g, d: 0.05 }, X.sfx);
    aNoise(X, t + 0.02, 0.6, { type: 'bandpass', f: 6000, f1: 9000, ft: 0.5, q: 2, a: 0.01, peak: 0.08 * g, d: 0.5 }, X.sfx);
    aTone(X, t, { f: 220, f1: 90, ft: 0.1, d: 0.14, peak: 0.45 * g }, X.sfx);
  },
  guardBreak(X, t, g) {
    SFX.shatter(X, t, 0.9 * g);
    SFX.boom(X, t, 0.55 * g);
  },
  armor(X, t, g) {
    [1, 2.3, 3.7].forEach((m, i) => aTone(X, t, { f: 180 * m, d: 0.3 - i * 0.07, peak: 0.16 * g / (1 + i), a: 0.001 }, X.sfx));
    aTone(X, t, { f: 90, f1: 40, ft: 0.2, d: 0.26, peak: 0.6 * g }, X.sfx);
  },
  clash(X, t, g) {
    SFX.clang(X, t, g);
    aNoise(X, t, 0.2, { type: 'lowpass', f: 2000, f1: 300, q: 0.7, a: 0.001, peak: 0.4 * g, d: 0.18 }, X.sfx);
  },
  ko(X, t, g) {
    SFX.boom(X, t, 1.1 * g);
    SFX.H(X, t, 1 * g);
    aNoise(X, t + 0.05, 2.2, { type: 'bandpass', f: 400, f1: 4000, ft: 2.0, q: 0.7, a: 1.6, peak: 0.12 * g, d: 0.4 }, X.sfx);
  },

  // ---------- gelo ----------
  ice(X, t, g) {
    for (let i = 0; i < 9; i++) aTone(X, t + X.R() * 0.1, { f: 1700 + X.R() * 5200, d: 0.12 + X.R() * 0.4, peak: (0.035 + X.R() * 0.05) * g, a: 0.001, pan: (X.R() - 0.5) * 1.2 }, X.sfx);
    aNoise(X, t, 0.22, { type: 'highpass', f: 4200, q: 0.5, a: 0.001, peak: 0.22 * g, d: 0.16 }, X.sfx);
  },
  iceHit(X, t, g) { SFX.K(X, t, 0.8 * g); SFX.ice(X, t, 0.8 * g); },
  iceRise(X, t, g) {
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.025, 0.06, { type: 'bandpass', f: 700 + i * 600, q: 3, a: 0.001, peak: 0.3 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 120, f1: 60, ft: 0.15, d: 0.2, peak: 0.4 * g }, X.sfx);
    SFX.ice(X, t + 0.05, 0.6 * g);
  },
  shatter(X, t, g) {
    for (let i = 0; i < 26; i++) aNoise(X, t + Math.pow(X.R(), 1.6) * 0.4, 0.01, { type: 'bandpass', f: 2500 + X.R() * 6000, q: 4, a: 0.0004, peak: (0.15 + X.R() * 0.3) * g, d: 0.01 + X.R() * 0.03, pan: (X.R() - 0.5) * 1.4 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'lowpass', f: 1500, f1: 300, q: 0.7, a: 0.001, peak: 0.35 * g, d: 0.16 }, X.sfx);
    SFX.ice(X, t, 0.6 * g);
  },
  iceShot(X, t, g) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 1500, f1: 5200, ft: 0.1, q: 2, a: 0.01, peak: 0.35 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 3100, f1: 2400, ft: 0.15, d: 0.18, peak: 0.07 * g }, X.sfx);
  },
  iceForm(X, t, g) {
    [1760, 2093, 2349, 2637, 3136, 3520, 4186].forEach((f, i) => aTone(X, t + i * 0.03, { f, d: 0.45, peak: 0.06 * g, a: 0.002, pan: (i / 6 - 0.5) }, X.sfx));
    aNoise(X, t, 0.4, { type: 'highpass', f: 5000, q: 0.5, a: 0.15, peak: 0.1 * g, d: 0.25 }, X.sfx);
  },
  freeze(X, t, g) {
    SFX.iceForm(X, t, 0.7 * g);
    aNoise(X, t, 0.5, { type: 'bandpass', f: 3000, f1: 900, ft: 0.4, q: 3, a: 0.01, peak: 0.25 * g, d: 0.45 }, X.sfx);
  },

  // ---------- tempestade ----------
  thunder(X, t, g) {
    aNoise(X, t, 0.09, { type: 'highpass', f: 1400, q: 0.5, a: 0.0008, peak: 0.85 * g, d: 0.09 }, X.sfx);
    aNoise(X, t + 0.01, 0.45, { type: 'bandpass', f: 1500, f1: 280, ft: 0.4, q: 0.6, a: 0.004, peak: 0.55 * g, d: 0.4 }, X.sfx);
    aNoise(X, t + 0.03, 2.4, { brown: true, type: 'lowpass', f: 380, f1: 110, ft: 2.2, q: 0.7, a: 0.06, peak: 1.0 * g, d: 2.2 }, X.sfx);
  },
  thunderFar(X, t, g) {
    aNoise(X, t + 0.4, 2.6, { brown: true, type: 'lowpass', f: 240, f1: 90, ft: 2.4, q: 0.7, a: 0.4, peak: 0.6 * g, d: 2.2 }, X.sfx);
  },
  zap(X, t, g) {
    const dur = 0.3;
    const osc = X.ac.createOscillator();
    osc.type = 'sawtooth';
    for (let k = 0; k < dur / 0.012; k++) osc.frequency.setValueAtTime(60 + X.R() * 220, t + k * 0.012);
    const f = X.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 1.6;
    const gg = X.ac.createGain();
    osc.connect(f); f.connect(gg);
    aEnv(gg, t, 0.004, 0.45 * g, dur);
    aOut(X, gg, (X.R() - 0.5) * 0.5, X.sfx);
    osc.start(t); osc.stop(t + dur + 0.05);
    for (let i = 0; i < 10; i++) aNoise(X, t + X.R() * dur, 0.006, { type: 'highpass', f: 2500, q: 0.7, a: 0.0003, peak: (0.2 + X.R() * 0.3) * g, d: 0.006, pan: (X.R() - 0.5) }, X.sfx);
  },
  zapHit(X, t, g) { SFX.K(X, t, 0.8 * g); SFX.zap(X, t, 0.8 * g); },
  clang(X, t, g) {
    const base = 470 + X.R() * 160;
    [1, 2.76, 4.07, 5.43, 6.81].forEach((m, i) => aTone(X, t, { f: base * m, d: 0.6 - i * 0.07, peak: 0.12 * g / (1 + i * 0.35), a: 0.001, pan: (X.R() - 0.5) * 0.5 }, X.sfx));
    aNoise(X, t, 0.06, { type: 'bandpass', f: 3800, q: 0.8, a: 0.0005, peak: 0.5 * g, d: 0.05 }, X.sfx);
    aTone(X, t, { f: 220, f1: 80, ft: 0.1, d: 0.12, peak: 0.35 * g }, X.sfx);
  },
  stomp(X, t, g) {
    aTone(X, t, { f: 90, f1: 30, ft: 0.3, d: 0.45, peak: 0.9 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'lowpass', f: 1500, f1: 200, q: 0.7, a: 0.001, peak: 0.6 * g, d: 0.28 }, X.sfx);
  },
  charge(X, t, g) {
    const osc = X.ac.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, t); osc.frequency.exponentialRampToValueAtTime(620, t + 0.6);
    const f = X.ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 7;
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.6);
    const gg = X.ac.createGain();
    gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.14 * g, t + 0.5); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    osc.connect(f); f.connect(gg); gg.connect(X.sfx);
    osc.start(t); osc.stop(t + 0.75);
  },
  boom(X, t, g) {
    const osc = X.ac.createOscillator();
    osc.frequency.setValueAtTime(62, t); osc.frequency.exponentialRampToValueAtTime(24, t + 0.9);
    const ws = shaper(X.ac, 2.2);
    const gg = X.ac.createGain();
    osc.connect(ws); ws.connect(gg);
    aEnv(gg, t, 0.003, 0.9 * g, 1.0);
    gg.connect(X.sfx);
    osc.start(t); osc.stop(t + 1.1);
    aNoise(X, t, 1.2, { type: 'lowpass', f: 1600, f1: 90, ft: 1.0, q: 0.7, a: 0.002, peak: 0.8 * g, d: 1.1 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'highpass', f: 2000, q: 0.5, a: 0.0005, peak: 0.55 * g, d: 0.06 }, X.sfx);
  },
  reflect(X, t, g) { SFX.clang(X, t, 0.8 * g); SFX.zap(X, t, 0.5 * g); },

  // ---------- interface e anúncios ----------
  gongRound(X, t, g) { gong(X, t, 0.9 * g, X.sfx, 92); },
  fight(X, t, g) { don(X, t, 1.1 * g, true, X.sfx); don(X, t + 0.16, 0.8 * g, false, X.sfx); ka(X, t + 0.3, 1 * g, X.sfx); },
  uiMove(X, t, g) { aTone(X, t, { f: 880, f1: 990, ft: 0.03, d: 0.05, peak: 0.08 * g }, X.sfx); },
  uiOk(X, t, g) { [660, 990, 1320].forEach((f, i) => aTone(X, t + i * 0.04, { f, d: 0.25, peak: 0.08 * g }, X.sfx)); },
  uiBack(X, t, g) { aTone(X, t, { f: 520, f1: 300, ft: 0.1, d: 0.12, peak: 0.09 * g }, X.sfx); },
  // ---------- supremos ----------
  superFlash(X, t, g) {
    gong(X, t, 0.7 * g, X.sfx, 74);
    aNoise(X, t, 0.9, { type: 'bandpass', f: 300, f1: 6000, ft: 0.8, q: 0.9, a: 0.6, peak: 0.3 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 55, f1: 38, ft: 0.8, d: 1, peak: 0.6 * g, a: 0.01 }, X.sfx);
    SFX.whoosh(X, t, 0.9 * g, { pitch: 0.6 });
  },
  roar(X, t, g) {
    const dur = 1.4;
    const bus = X.ac.createGain();
    const ws = shaper(X.ac, 1.6);
    bus.connect(ws);
    const out = X.ac.createGain();
    aEnv(out, t, 0.14, 0.7 * g, 0.65, dur - 0.8);
    for (const [fq, q, gn] of [[480, 5, 1], [1150, 6, 0.7], [2600, 8, 0.35]]) {
      const bp = X.ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q;
      const bg = X.ac.createGain(); bg.gain.value = gn;
      ws.connect(bp); bp.connect(bg); bg.connect(out);
    }
    out.connect(X.sfx);
    const lfo = X.ac.createOscillator(); lfo.frequency.value = 6.5;
    const lg = X.ac.createGain(); lg.gain.value = 7;
    lfo.connect(lg);
    for (const [mult, type, det] of [[1, 'sawtooth', 0], [1.01, 'sawtooth', 8], [0.5, 'square', 0]]) {
      const o = X.ac.createOscillator(); o.type = type; o.detune.value = det;
      o.frequency.setValueAtTime(80 * mult, t);
      o.frequency.linearRampToValueAtTime(118 * mult, t + 0.35);
      o.frequency.linearRampToValueAtTime(68 * mult, t + dur);
      lg.connect(o.frequency);
      o.connect(bus);
      o.start(t); o.stop(t + dur + 0.1);
    }
    lfo.start(t); lfo.stop(t + dur + 0.1);
    aNoise(X, t, dur, { type: 'bandpass', f: 900, q: 0.8, a: 0.1, peak: 0.22 * g, d: 0.7, hold: 0.5 }, X.sfx);
    SFX.ice(X, t + 0.05, 0.7 * g);
  },
  stab(X, t, g) {
    aTone(X, t, { f: 240, f1: 70, ft: 0.12, d: 0.16, peak: 0.6 * g }, X.sfx);
    aNoise(X, t, 0.12, { type: 'lowpass', f: 2000, f1: 400, q: 0.7, a: 0.001, peak: 0.4 * g, d: 0.1 }, X.sfx);
    [1, 2.7, 5.1].forEach((m, i) => aTone(X, t, { f: 900 * m, d: 0.35, peak: 0.05 * g / (1 + i) }, X.sfx));
  },
};
