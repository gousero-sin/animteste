// The Cosmos Upgrade — BlackHoly, o Santo do Vazio: sons.
// Tudo nele soa AO CONTRÁRIO: depois do contato, o som cresce de volta para dentro dele e corta seco (fita de trás para a
// frente), com um sub-grave por baixo que se sente mais do que se ouve. A Massa é um coro grave e fechado, de boca
// quase fechada; o Horizonte é um zumbido que desce quando o oponente entra e sobe quando sai. No supremo: o coro
// abre, a espiral é um grave que gira, o anel de fótons é um estalo de luz e depois o SILÊNCIO; a Radiação cospe.
'use strict';

// crescendo ao contrário: ruído e tom que sobem de volume devagar e cortam seco
function bhSwell(X, t, g, dur, f0 = 80, f1 = 220, bright = 900) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0 * 3, f1: bright, ft: dur, q: 1.4, a: dur * 0.92, peak: 0.34 * g, d: 0.02 }, X.sfx);
  aTone(X, t, { f: f0, f1, ft: dur, d: 0.02, peak: 0.3 * g, a: dur * 0.92, type: 'triangle', lp: 900 }, X.sfx);
}
// sub-grave: o peso que se sente no peito
function bhSub(X, t, g, f0 = 58, f1 = 32, dur = 0.4) {
  aTone(X, t, { f: f0, f1, ft: dur, d: dur, peak: 0.7 * g, a: 0.004 }, X.sfx);
}
// coro grave de boca fechada: quatro vozes desafinadas num filtro baixo que respira
function bhChoir(X, t, g, dur, root = 73.4, open = 0.3) {
  const lp = X.ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(320 + open * 300, t);
  lp.frequency.linearRampToValueAtTime(420 + open * 900, t + dur * 0.6);
  lp.Q.value = 3.2;
  const gg = X.ac.createGain();
  lp.connect(gg); gg.connect(X.sfx);
  aEnv(gg, t, Math.min(0.5, dur * 0.4), 0.22 * g, dur * 0.6, dur * 0.1);
  const voices = [1, 1.5, 2, 2.996];
  voices.forEach((k, i) => {
    const o = X.ac.createOscillator();
    o.type = i % 2 ? 'triangle' : 'sawtooth';
    o.frequency.setValueAtTime(root * k, t);
    o.detune.value = (i - 1.5) * 7;
    o.connect(lp);
    o.start(t); o.stop(t + dur + 0.2);
  });
}
// estalo de luz: um clique agudo e brilhante (o anel de fótons)
function bhGlint(X, t, g) {
  aNoise(X, t, 0.04, { type: 'highpass', f: 4200, q: 0.8, a: 0.0005, peak: 0.3 * g, d: 0.04 }, X.sfx);
  aTone(X, t, { f: 2600, f1: 3900, ft: 0.08, d: 0.1, peak: 0.08 * g, a: 0.001 }, X.sfx);
}

Object.assign(SFX, {
  // o dedo de maré: um sopro curto que cresce e corta, e o toque seco
  bhTap(X, t, g) {
    bhSwell(X, t + 0.02, 0.4 * g, 0.06, 140, 300, 1600);
    aTone(X, t, { f: 210, f1: 120, ft: 0.05, d: 0.07, peak: 0.42 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1500, q: 1.2, a: 0.001, peak: 0.22 * g, d: 0.05 }, X.sfx);
  },
  // palma: baque fundo com o ar puxado para dentro
  bhPalm(X, t, g) {
    aTone(X, t, { f: 150, f1: 58, ft: 0.08, d: 0.14, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.12, { type: 'lowpass', f: 300, f1: 1400, ft: 0.1, q: 0.9, a: 0.07, peak: 0.26 * g, d: 0.03 }, X.sfx);
    bhSub(X, t, 0.3 * g, 60, 40, 0.18);
  },
  // o pesado: o crescendo ao contrário inteiro antes do contato, o estouro e o sub
  bhHeavy(X, t, g) {
    bhSwell(X, t + 0.03, 0.6 * g, 0.12, 60, 160, 1100);
    aTone(X, t, { f: 120, f1: 40, ft: 0.12, d: 0.22, peak: 0.75 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 420, f1: 120, ft: 0.25, q: 0.8, a: 0.002, peak: 0.55 * g, d: 0.28 }, X.sfx);
    bhSub(X, t, 0.6 * g, 54, 28, 0.5);
  },
  // erupção: o disco sobe girando, um grave que sobe e o ronco de brasa
  bhErupt(X, t, g) {
    aTone(X, t, { f: 70, f1: 360, ft: 0.28, d: 0.32, peak: 0.42 * g, a: 0.01, type: 'sawtooth', lp: 1200 }, X.sfx);
    aNoise(X, t, 0.4, { type: 'bandpass', f: 220, f1: 2200, ft: 0.3, q: 1.6, a: 0.01, peak: 0.36 * g, d: 0.34 }, X.sfx);
    bhSub(X, t, 0.5 * g, 48, 36, 0.3);
  },
  // queda: o corpo que cai pesado, o chão que afunda
  bhFall(X, t, g) {
    aTone(X, t, { f: 96, f1: 30, ft: 0.2, d: 0.3, peak: 0.8 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 360, f1: 90, ft: 0.45, q: 0.7, a: 0.004, peak: 0.7 * g, d: 0.46 }, X.sfx);
    aNoise(X, t + 0.02, 0.08, { type: 'bandpass', f: 900, q: 1.5, a: 0.001, peak: 0.25 * g, d: 0.08 }, X.sfx);
  },
  // o jato: um fio de luz que rasga reto, agudo e fino, com o polo que zune
  bhJet(X, t, g) {
    aTone(X, t, { f: 1800, f1: 520, ft: 0.22, d: 0.26, peak: 0.16 * g, a: 0.002, type: 'sawtooth', lp: 5200 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'highpass', f: 2400, q: 0.7, a: 0.003, peak: 0.24 * g, d: 0.26 }, X.sfx);
    aTone(X, t, { f: 64, f1: 46, ft: 0.25, d: 0.28, peak: 0.4 * g, a: 0.004 }, X.sfx);
    bhGlint(X, t, 0.8 * g);
  },
  // radiação hawking: um chiado que cresce de dentro e explode em luz
  bhHawking(X, t, g) {
    bhSwell(X, t + 0.02, 0.7 * g, 0.18, 90, 420, 3600);
    aNoise(X, t, 0.6, { type: 'bandpass', f: 3200, f1: 600, ft: 0.5, q: 0.9, a: 0.002, peak: 0.5 * g, d: 0.55 }, X.sfx);
    aTone(X, t, { f: 180, f1: 40, ft: 0.4, d: 0.5, peak: 0.6 * g, a: 0.002 }, X.sfx);
    bhSub(X, t, 0.6 * g, 46, 26, 0.7);
  },
  // espaguetificar: um gemido que estica (o tom desliza e se alonga)
  bhSpag(X, t, g) {
    aTone(X, t, { f: 260, f1: 70, ft: 0.4, d: 0.42, peak: 0.26 * g, a: 0.01, type: 'sawtooth', lp: 900 }, X.sfx);
    aTone(X, t, { f: 263, f1: 66, ft: 0.44, d: 0.44, peak: 0.18 * g, a: 0.01, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.36, { type: 'bandpass', f: 1200, f1: 200, ft: 0.36, q: 4, a: 0.01, peak: 0.2 * g, d: 0.32 }, X.sfx);
  },
  // acreção: o coro fechado e a poeira caindo em espiral
  bhAccrete(X, t, g) {
    bhChoir(X, t, 0.8 * g, 0.9, 73.4, 0.1);
    aNoise(X, t, 0.8, { type: 'bandpass', f: 1800, f1: 400, ft: 0.8, q: 2, a: 0.3, peak: 0.12 * g, d: 0.4 }, X.sfx);
  },
  // sem massa: o coro tenta e engasga (duas notas curtas que caem)
  bhDry(X, t, g) {
    aTone(X, t, { f: 147, f1: 110, ft: 0.08, d: 0.1, peak: 0.2 * g, a: 0.005, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.11, { f: 110, f1: 70, ft: 0.12, d: 0.14, peak: 0.18 * g, a: 0.005, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.12, { type: 'lowpass', f: 400, q: 0.7, a: 0.004, peak: 0.12 * g, d: 0.1 }, X.sfx);
  },
  // entrou no Horizonte: o zumbido desce e o mundo fica abafado
  bhHorizonIn(X, t, g) {
    aTone(X, t, { f: 110, f1: 48, ft: 0.5, d: 0.55, peak: 0.3 * g, a: 0.08 }, X.sfx);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 900, f1: 160, ft: 0.45, q: 1.2, a: 0.1, peak: 0.12 * g, d: 0.36 }, X.sfx);
  },
  // saiu: o zumbido sobe e solta
  bhHorizonOut(X, t, g) {
    aTone(X, t, { f: 48, f1: 120, ft: 0.35, d: 0.38, peak: 0.24 * g, a: 0.02 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'lowpass', f: 160, f1: 1200, ft: 0.3, q: 1, a: 0.02, peak: 0.08 * g, d: 0.26 }, X.sfx);
  },
  // a auréola: brasa que gira (um zumbido modulado, fino, quente)
  bhHalo(X, t, g) {
    const o = X.ac.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.6);
    const lfo = X.ac.createOscillator(); lfo.frequency.value = 7;
    const lg = X.ac.createGain(); lg.gain.value = 18;
    lfo.connect(lg); lg.connect(o.frequency);
    const gg = X.ac.createGain();
    o.connect(gg); gg.connect(X.sfx);
    aEnv(gg, t, 0.12, 0.12 * g, 0.5);
    o.start(t); o.stop(t + 0.75); lfo.start(t); lfo.stop(t + 0.75);
    bhGlint(X, t + 0.05, 0.4 * g);
  },
  // ---- supremo ----
  // a auréola abre até a largura do palco: o coro abre a boca e o sub cresce ao contrário
  bhXOpen(X, t, g) {
    bhChoir(X, t, g, 1.6, 55, 0.7);
    bhSwell(X, t, 0.5 * g, 1.1, 40, 120, 700);
    bhSub(X, t + 1.1, 0.7 * g, 42, 30, 0.9);
  },
  // a espiral: um grave que gira em volta (o tom oscila e cai)
  bhXSpiral(X, t, g) {
    const o = X.ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.55);
    const lfo = X.ac.createOscillator(); lfo.frequency.value = 5;
    const lg = X.ac.createGain(); lg.gain.value = 22;
    lfo.connect(lg); lg.connect(o.frequency);
    const lp = X.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 2;
    const gg = X.ac.createGain();
    o.connect(lp); lp.connect(gg); gg.connect(X.sfx);
    aEnv(gg, t, 0.2, 0.3 * g, 0.4);
    o.start(t); o.stop(t + 0.7); lfo.start(t); lfo.stop(t + 0.7);
  },
  // cruzou o anel de fótons: um estalo de luz, um rasgo, e o grave corta
  bhXCross(X, t, g) {
    bhGlint(X, t, g);
    aNoise(X, t, 0.18, { type: 'bandpass', f: 5000, f1: 300, ft: 0.16, q: 1.6, a: 0.001, peak: 0.4 * g, d: 0.16 }, X.sfx);
    aTone(X, t, { f: 90, f1: 20, ft: 0.2, d: 0.22, peak: 0.6 * g, a: 0.001 }, X.sfx);
  },
  // silêncio: só um sub muito baixo que quase não se ouve
  bhXSilence(X, t, g) { bhSub(X, t, 0.25 * g, 30, 24, 1.1); },
  // a radiação o cospe de volta: o crescendo ao contrário mais longo e o estouro de luz
  bhXSpit(X, t, g) {
    SFX.bhHawking(X, t, g);
    bhChoir(X, t, 0.6 * g, 0.8, 110, 1);
    aNoise(X, t, 0.9, { brown: true, type: 'lowpass', f: 500, f1: 80, ft: 0.8, q: 0.7, a: 0.003, peak: 0.7 * g, d: 0.85 }, X.sfx);
  },
});
