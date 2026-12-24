// Sons das peças do cenário 3D (src/v4/relevo.js e src/relevo/<cenário>.js): sino, sininho de vento, lanterna,
// bambu, pano, corrente, ferro, telha, água, vidro, pedra, madeira, vapor e lascas. Todos variam altura e timbre a
// cada toque e aceitam a posição x (R.sfx(nome, ganho, x) → Sound.sfx(nome, ganho, { x })). Os nomes são contrato
// com quem monta os cenários (docs/relevo/RELEVO.md): não renomeie.
'use strict';

// variação aleatória em torno de 1 (± amt)
function relVar(X, amt) {
  return 1 + (X.R() * 2 - 1) * amt;
}

// parciais inarmônicas de um corpo que soa (sino, vidro, chapa): [razão, decaimento (s), ganho relativo]
function relModes(X, t, base, modes, g, o = {}) {
  for (const [m, d, k] of modes) {
    const f = base * m * relVar(X, o.spread || 0.004);
    aTone(X, t, { f, d, peak: g * k, a: o.a || 0.0015, pan: o.pan ? (X.R() - 0.5) * o.pan : 0 }, X.sfx);
    // par levemente desafinado: o batimento lento do bronze e do cristal
    if (o.beat && k > 0.15) aTone(X, t, { f: f + o.beat * (0.6 + X.R() * 0.8), d: d * 0.9, peak: g * k * 0.5, a: o.a || 0.0015 }, X.sfx);
  }
}

const RELEVO_SFX = {
  // sino grande de bronze: badalo, parciais de sino (hum, prima, terça menor, quinta, nominal...) com batimento
  bellToll(X, t, g, o = {}) {
    const base = (o.pitch || 1) * 104 * relVar(X, 0.07);
    relModes(X, t, base, [
      [0.5, 7.5, 0.34], [1, 6.2, 0.3], [1.19, 4.6, 0.2], [1.5, 3.6, 0.12], [2, 4.2, 0.2],
      [2.51, 2.6, 0.08], [2.66, 2.2, 0.07], [3.01, 1.9, 0.06], [4.17, 1.2, 0.04], [5.43, 0.8, 0.025],
    ], g * 0.48, { beat: 0.9, a: 0.003 });
    aTone(X, t, { f: 190, f1: 85, ft: 0.06, d: 0.1, peak: 0.22 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 2400 * relVar(X, 0.15), q: 0.9, a: 0.0006, peak: 0.25 * g, d: 0.05 }, X.sfx);
    aNoise(X, t, 0.5, { type: 'bandpass', f: base * 4, q: 6, a: 0.002, peak: 0.05 * g, d: 0.45 }, X.sfx);
  },

  // sininho de vento: 2 a 4 tubos de uma escala pentatônica alta, tocando quase juntos
  chime(X, t, g, o = {}) {
    const scale = [1, 1.125, 1.25, 1.5, 1.667, 2];
    const base = (o.pitch || 1) * 1760 * relVar(X, 0.04), n = 2 + Math.floor(X.R() * 3);
    for (let i = 0; i < n; i++) {
      const f = base * scale[Math.floor(X.R() * scale.length)];
      const at = t + (i ? X.R() * 0.22 : 0), k = i ? 0.55 + X.R() * 0.4 : 1;
      relModes(X, at, f, [[1, 1.3 + X.R() * 0.6, 0.12], [2.76, 0.5, 0.04], [5.4, 0.22, 0.02]], g * k, { pan: 0.4, beat: 1.6 });
      aNoise(X, at, 0.015, { type: 'highpass', f: 6000, q: 0.7, a: 0.0003, peak: 0.06 * g * k, d: 0.012 }, X.sfx);
    }
  },

  // lanterna de papel e madeira chacoalhando: estalinhos de madeira irregulares, papel farfalhando e a armação
  lanternRattle(X, t, g) {
    const n = 4 + Math.floor(X.R() * 4);
    let at = t;
    for (let i = 0; i < n; i++) {
      aNoise(X, at, 0.03, { type: 'bandpass', f: 700 + X.R() * 900, q: 4 + X.R() * 3, a: 0.0006, peak: (0.4 + X.R() * 0.35) * g * (1 - i / (n + 2)), d: 0.012 + X.R() * 0.012 }, X.sfx);
      at += 0.018 + X.R() * 0.035;
    }
    aNoise(X, t + 0.005, 0.2, { type: 'bandpass', f: 4800 * relVar(X, 0.2), q: 0.7, a: 0.012, peak: 0.2 * g, d: 0.16 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 380 * relVar(X, 0.1), q: 3, a: 0.001, peak: 0.45 * g, d: 0.05 }, X.sfx);
  },

  // bambu oco: tubo ressonante (tom + ruído de Q alto na mesma nota), às vezes uma segunda batida
  bambooKnock(X, t, g, o = {}) {
    const f = (o.pitch || 1) * (390 + X.R() * 160);
    const knock = (at, k) => {
      aTone(X, at, { f: f * 1.04, f1: f, ft: 0.02, d: 0.16, peak: 0.32 * g * k, a: 0.0008 }, X.sfx);
      aTone(X, at, { f: f * 2.71, d: 0.06, peak: 0.07 * g * k, a: 0.0008 }, X.sfx);
      aNoise(X, at, 0.2, { type: 'bandpass', f, q: 14, a: 0.0005, peak: 0.55 * g * k, d: 0.17 }, X.sfx);
      aNoise(X, at, 0.015, { type: 'highpass', f: 3000, q: 0.7, a: 0.0003, peak: 0.12 * g * k, d: 0.012 }, X.sfx);
    };
    knock(t, 1);
    if (X.R() < 0.35) knock(t + 0.05 + X.R() * 0.05, 0.45);
  },

  // pano ou bandeira estalando no vento: 2 ou 3 estalos secos com o "vupt" grave e um tremular que some
  clothFlap(X, t, g) {
    const n = 2 + Math.floor(X.R() * 2);
    let at = t;
    for (let i = 0; i < n; i++) {
      const k = i ? 0.55 + X.R() * 0.3 : 1;
      aNoise(X, at, 0.07, { type: 'bandpass', f: 1500 * relVar(X, 0.25), f1: 600, ft: 0.05, q: 0.8, a: 0.002, peak: 0.6 * g * k, d: 0.05 }, X.sfx);
      aNoise(X, at, 0.12, { brown: true, type: 'lowpass', f: 420, q: 0.8, a: 0.004, peak: 0.42 * g * k, d: 0.09 }, X.sfx);
      at += 0.06 + X.R() * 0.07;
    }
    for (let i = 0; i < 5; i++) aNoise(X, at + i * (0.03 + X.R() * 0.015), 0.04, { type: 'bandpass', f: 2600 * relVar(X, 0.3), q: 1.2, a: 0.003, peak: 0.1 * g * (1 - i / 6), d: 0.025 }, X.sfx);
  },

  // corrente: elos batendo uns nos outros (cliques metálicos de Q alto, alguns com brilho) depois de um baque surdo
  chainRattle(X, t, g) {
    aTone(X, t, { f: 150 * relVar(X, 0.1), f1: 80, ft: 0.05, d: 0.08, peak: 0.25 * g, a: 0.001 }, X.sfx);
    const n = 10 + Math.floor(X.R() * 7);
    for (let i = 0; i < n; i++) {
      const at = t + Math.pow(X.R(), 1.3) * 0.38, k = 1 - (at - t) / 0.5;
      const f = 2400 + X.R() * 3800;
      aNoise(X, at, 0.05, { type: 'bandpass', f, q: 10 + X.R() * 6, a: 0.0004, peak: (0.25 + X.R() * 0.3) * g * k, d: 0.02 + X.R() * 0.03, pan: (X.R() - 0.5) * 0.4 }, X.sfx);
      if (X.R() < 0.3) aTone(X, at, { f: f * 1.3, d: 0.06, peak: 0.025 * g * k, a: 0.0005 }, X.sfx);
    }
  },

  // ferro e engrenagem: chapa grossa batida (modos inarmônicos), golpe do contato e o baque
  metalClank(X, t, g, o = {}) {
    const base = (o.pitch || 1) * (180 + X.R() * 90);
    relModes(X, t, base, [[1, 0.9, 0.2], [1.59, 0.7, 0.16], [2.14, 0.55, 0.12], [2.65, 0.45, 0.1], [3.6, 0.3, 0.07], [4.4, 0.22, 0.05]], g, { spread: 0.012 });
    aNoise(X, t, 0.08, { type: 'bandpass', f: 1800 * relVar(X, 0.2), q: 1, a: 0.0006, peak: 0.45 * g, d: 0.06 }, X.sfx);
    aTone(X, t, { f: 95, f1: 50, ft: 0.08, d: 0.12, peak: 0.4 * g, a: 0.0015 }, X.sfx);
  },

  // telhas caindo e quebrando: a primeira trinca com o toque cerâmico, depois cacos quicando cada vez mais perto
  tileClatter(X, t, g) {
    const base = 1100 + X.R() * 600;
    aNoise(X, t, 0.03, { type: 'highpass', f: 2500, q: 0.7, a: 0.0004, peak: 0.36 * g, d: 0.025 }, X.sfx);
    relModes(X, t, base, [[1, 0.14, 0.12], [1.48, 0.1, 0.08], [2.21, 0.07, 0.06]], g, { spread: 0.02 });
    aTone(X, t, { f: 160, f1: 90, ft: 0.05, d: 0.08, peak: 0.25 * g, a: 0.001 }, X.sfx);
    const n = 5 + Math.floor(X.R() * 5);
    let at = t + 0.07, gap = 0.12;
    for (let i = 0; i < n; i++) {
      const k = 0.7 * (1 - i / (n + 1));
      const f = 2000 + X.R() * 3000;
      aNoise(X, at, 0.03, { type: 'bandpass', f, q: 6, a: 0.0004, peak: 0.35 * g * k, d: 0.015 + X.R() * 0.015, pan: (X.R() - 0.5) * 0.5 }, X.sfx);
      aTone(X, at, { f: f * 0.6, d: 0.04, peak: 0.04 * g * k, a: 0.0005 }, X.sfx);
      at += gap * (0.6 + X.R() * 0.6);
      gap *= 0.82;
    }
  },

  // respingo: tapa na água, borrifo, ploc grave e bolhas que sobem
  waterSplash(X, t, g) {
    aNoise(X, t, 0.16, { type: 'lowpass', f: 2600 * relVar(X, 0.2), f1: 600, ft: 0.1, q: 0.8, a: 0.002, peak: 0.55 * g, d: 0.13 }, X.sfx);
    aNoise(X, t + 0.015, 0.4, { type: 'highpass', f: 2800, q: 0.6, a: 0.02, peak: 0.2 * g, d: 0.32 }, X.sfx);
    aTone(X, t, { f: 130 * relVar(X, 0.15), f1: 70, ft: 0.08, d: 0.11, peak: 0.25 * g, a: 0.002 }, X.sfx);
    const n = 4 + Math.floor(X.R() * 5);
    for (let i = 0; i < n; i++) {
      const f = 420 + X.R() * 900;
      aTone(X, t + 0.03 + X.R() * 0.25, { f, f1: f * (1.6 + X.R() * 0.7), ft: 0.03 + X.R() * 0.03, d: 0.05, peak: (0.05 + X.R() * 0.07) * g, a: 0.002 }, X.sfx);
    }
  },

  // vidro e cristal: dois modos limpos com brilho e o clique do toque
  glassTink(X, t, g, o = {}) {
    const base = (o.pitch || 1) * (2400 + X.R() * 1800);
    relModes(X, t, base, [[1, 0.8, 0.14], [2.32, 0.45, 0.06], [4.25, 0.2, 0.03]], g, { beat: 2.5 });
    aNoise(X, t, 0.012, { type: 'highpass', f: 7000, q: 0.7, a: 0.0003, peak: 0.12 * g, d: 0.01 }, X.sfx);
    if (X.R() < 0.4) relModes(X, t + 0.06 + X.R() * 0.08, base * 1.33, [[1, 0.5, 0.06], [2.32, 0.25, 0.025]], g, {});
  },

  // pedra pesada arrastando: ronco marrom, aspereza em grãos e um grave que treme
  stoneGrind(X, t, g) {
    const dur = 0.7 + X.R() * 0.4;
    aNoise(X, t, dur + 0.3, { brown: true, type: 'lowpass', f: 320 * relVar(X, 0.15), f1: 180, ft: dur, q: 1, a: 0.08, hold: dur * 0.5, peak: 0.55 * g, d: dur * 0.5 }, X.sfx);
    aTone(X, t, { f: 46 * relVar(X, 0.1), f1: 38, ft: dur, a: 0.06, hold: dur * 0.4, d: dur * 0.5, peak: 0.2 * g }, X.sfx);
    const n = 16 + Math.floor(X.R() * 8);
    for (let i = 0; i < n; i++) {
      aNoise(X, t + 0.04 + X.R() * dur, 0.05, { type: 'bandpass', f: 600 + X.R() * 1100, q: 2, a: 0.002, peak: (0.08 + X.R() * 0.12) * g, d: 0.02 + X.R() * 0.03 }, X.sfx);
    }
  },

  // madeira rangendo (mastro de navio): pulsos de atrito (dente de serra lento) por dois formantes de madeira
  woodCreak(X, t, g, o = {}) {
    const ac = X.ac, dur = 0.5 + X.R() * 0.45;
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    const r0 = 26 + X.R() * 14;
    osc.frequency.setValueAtTime(r0, t);
    osc.frequency.linearRampToValueAtTime(r0 * (1.35 + X.R() * 0.5), t + dur * 0.7);
    osc.frequency.linearRampToValueAtTime(r0 * 1.1, t + dur);
    const out = ac.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(0.75 * g, t + dur * 0.25);
    out.gain.setValueAtTime(0.75 * g, t + dur * 0.6);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [f, q, k] of [[(o.pitch || 1) * (620 + X.R() * 260), 7, 1], [1500 * relVar(X, 0.1), 9, 0.6], [240, 3, 0.5]]) {
      const b = ac.createBiquadFilter();
      b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
      const kg = ac.createGain(); kg.gain.value = k;
      osc.connect(b); b.connect(kg); kg.connect(out);
    }
    out.connect(X.sfx);
    osc.start(t); osc.stop(t + dur + 0.05);
    aSpan(X, t + dur + 0.05);
  },

  // vapor escapando: estouro curto, chiado que abre e fecha de banda
  steamHiss(X, t, g) {
    const hold = 0.3 + X.R() * 0.45;
    aNoise(X, t, 0.06, { type: 'lowpass', f: 900, q: 0.8, a: 0.002, peak: 0.3 * g, d: 0.05 }, X.sfx);
    aNoise(X, t, hold + 0.5, { type: 'bandpass', f: 6200 * relVar(X, 0.15), f1: 3400, ft: hold + 0.4, q: 0.6, a: 0.03, hold, peak: 0.32 * g, d: 0.4 }, X.sfx);
    aNoise(X, t, hold + 0.4, { type: 'highpass', f: 2600, q: 0.6, a: 0.05, hold: hold * 0.7, peak: 0.14 * g, d: 0.35 }, X.sfx);
  },

  // lascas pequenas quicando no chão (Kairos): o timbre vem da forma da peça (o.kind) e o tamanho escala o tom
  debrisClick(X, t, g, o = {}) {
    const k = o.kind || 'rock';
    const T = DEBRIS_TIMBRE[k] || DEBRIS_TIMBRE.rock;
    const size = Math.max(4, Math.min(30, o.size || 12));
    const f = T.f * Math.sqrt(12 / size) * relVar(X, 0.15);
    const n = 1 + Math.floor(X.R() * 3);
    let at = t, gap = 0.05 + X.R() * 0.03, kk = 1;
    for (let i = 0; i < n; i++) {
      aNoise(X, at, 0.03, { type: T.type || 'bandpass', f, q: T.q, a: 0.0004, peak: T.g * g * kk, d: T.d }, X.sfx);
      if (T.ring) aTone(X, at, { f: f * T.ring, d: T.d * 3, peak: T.g * 0.18 * g * kk, a: 0.0005 }, X.sfx);
      at += gap; gap *= 0.6; kk *= 0.45;
    }
  },
};

// timbre do clique por forma de peça do Kairos (src/v4/debris.js, DEBRIS_SHAPES e formas registradas)
const DEBRIS_TIMBRE = {
  rock:    { f: 2200, q: 4, g: 0.6, d: 0.014 },
  shard:   { f: 4200, q: 7, g: 0.55, d: 0.012, ring: 1.4 },
  tile:    { f: 3000, q: 6, g: 0.58, d: 0.016, ring: 1.1 },
  plank:   { f: 950, q: 5, g: 0.65, d: 0.022 },
  drop:    { f: 1600, q: 3, g: 0.4, d: 0.02, type: 'lowpass' },
  feather: { f: 5200, q: 1, g: 0.08, d: 0.008 },
  ankh:    { f: 2600, q: 8, g: 0.55, d: 0.02, ring: 1.6 },
};

Object.assign(SFX, RELEVO_SFX);
