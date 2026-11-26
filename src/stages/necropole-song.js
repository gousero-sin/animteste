// Necrópole Dourada: música e sons de pedra. Maqam Hijaz em ré: o tetracorde D Eb F# G tem a segunda aumentada (Eb-F#)
// que dá a cara egípcia, com Nahawand em cima (G A Bb C D) e, na subida da ney, o Si meio-bemol do Rast (quarto de tom,
// inexistente em teclado). Ritmo saidi do alto Egito (D T . D D . T .) em darbuka, sistro no lugar do chocalho, oud
// dedilhado e ney longa por cima, sobre um bordão de ré e lá.
'use strict';

const NECRO_ROOT = 146.83;                                 // ré 3
const necroHz = semi => NECRO_ROOT * Math.pow(2, semi / 12);
const NECRO_HIJAZ = [0, 1, 4, 5, 7, 8, 10];                // D Eb F# G A Bb C
const NECRO_RAST_B = 8.5;                                  // Si meio-bemol: ornamento da ney

// compasso de saidi em 16 passos: dum = D, tek = T
const NECRO_SAIDI = { dum: [0, 6, 8], tek: [2, 12], rollHot: [3, 5, 10, 14, 15] };

// oud: oito colcheias por compasso (semitons a partir do ré 3)
const NECRO_OUD = [
  [12, 13, 16, 17, 16, 13, 12, 13],
  [12, 16, 17, 19, 20, 19, 17, 16],
  [19, 20, 22, 20, 19, 17, 16, 17],
  [16, 13, 12, 10, 12, 13, 16, 12],
];
// baixo do oud por passo do compasso
const NECRO_OUD_BASS = [[0, 0], [6, 0], [8, 7], [14, -2]];
// ney: [compasso, passo, semitom, duração em passos, semitom de onde desliza]
const NECRO_NEY = [
  [0, 0, 24, 14, 23], [0, 14, 25, 2, 25], [1, 0, 28, 10, 25], [1, 10, 29, 6, 28],
  [2, 0, 31, 12, 29], [2, 12, 24 + NECRO_RAST_B, 4, 31], [3, 0, 28, 8, 29], [3, 8, 25, 4, 28], [3, 12, 24, 4, 25],
];

function necroDum(X, t, g, d) {
  aTone(X, t, { f: 168, f1: 84, ft: 0.12, d: 0.34, peak: 0.8 * g, a: 0.002 }, d);
  aNoise(X, t, 0.09, { type: 'lowpass', f: 720, f1: 200, ft: 0.08, q: 0.9, a: 0.001, peak: 0.34 * g, d: 0.08 }, d);
}

function necroTek(X, t, g, d, pan = 0.18) {
  aNoise(X, t, 0.05, { type: 'bandpass', f: 3400, q: 3.2, a: 0.0004, peak: 0.5 * g, d: 0.045, pan }, d);
  aTone(X, t, { f: 1020, f1: 760, ft: 0.03, d: 0.05, peak: 0.16 * g }, d);
}

// sistro: placas de metal chacoalhando, o instrumento dos templos
function necroSistrum(X, t, g, d) {
  aNoise(X, t, 0.06, { type: 'highpass', f: 7200, q: 0.8, a: 0.004, peak: 0.1 * g, d: 0.05, pan: -0.3 }, d);
  for (const f of [5240, 6890]) aTone(X, t, { f, d: 0.07, peak: 0.012 * g, a: 0.002, type: 'triangle' }, d);
}

// ney: flauta de cana. Sopro, vibrato que entra devagar e deslize até a nota
function necroNey(X, t, f, dur, g, d, from) {
  const osc = X.ac.createOscillator(), gg = X.ac.createGain(), lp = X.ac.createBiquadFilter();
  const lfo = X.ac.createOscillator(), lg = X.ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(from || f, t);
  osc.frequency.linearRampToValueAtTime(f, t + Math.min(0.2, dur * 0.3));
  lfo.frequency.value = 5.2;
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.5, dur * 0.7));
  lp.type = 'lowpass'; lp.frequency.value = f * 3.2; lp.Q.value = 0.6;
  gg.gain.setValueAtTime(0.0001, t);
  gg.gain.linearRampToValueAtTime(g, t + 0.09);
  gg.gain.setValueAtTime(g, t + Math.max(0.1, dur - 0.14));
  gg.gain.linearRampToValueAtTime(0.0001, t + dur);
  lfo.connect(lg); lg.connect(osc.frequency);
  osc.connect(lp); lp.connect(gg);
  aOut(X, gg, 0.22, d);
  osc.start(t); lfo.start(t);
  osc.stop(t + dur + 0.02); lfo.stop(t + dur + 0.02);
  aNoise(X, t, dur, { type: 'bandpass', f: f * 2.1, q: 7, a: 0.09, peak: g * 0.34, d: dur * 0.8, pan: 0.22 }, d);
}

function necroSongNey(X, t, i, bar, I, d, stepT) {
  if (I < 1 || bar % 8 < 4) return; // a ney responde: quatro compassos de oud, quatro com ela por cima
  for (const [b, s, semi, len, from] of NECRO_NEY) {
    if (bar % 4 !== b || s !== i) continue;
    necroNey(X, t, necroHz(semi), len * stepT * 0.97, 0.11, d, necroHz(from));
  }
}

function necroSongStep(X, t, i, bar, M) {
  const S = M.song, I = M.intensity, d = M.bus(), hot = I >= 2, stepT = 60 / S.bpm / 4;
  if (i === 0 && bar % 4 === 0) M.drone(t, stepT * 16 * 4, S.drone, hot ? 0.12 : 0.085);
  if (NECRO_SAIDI.dum.includes(i)) necroDum(X, t, (i === 0 ? 0.95 : 0.7) * (hot ? 1.12 : 1), d);
  if (NECRO_SAIDI.tek.includes(i)) necroTek(X, t, 0.8, d);
  if (hot && NECRO_SAIDI.rollHot.includes(i)) necroTek(X, t, 0.34, d, i % 2 ? -0.2 : 0.2);
  if (i % 2 === 0 || hot) necroSistrum(X, t, i % 4 === 0 ? 1 : 0.6, d);
  for (const [s, semi] of NECRO_OUD_BASS) if (s === i) pluck(X, t, necroHz(semi), 0.19, { dur: 1.2, bright: 0.32, dest: d });
  if (I >= 1 && i % 2 === 0) {
    const f = S.melody[bar % S.melody.length][i / 2];
    pluck(X, t, f, 0.1 * (hot ? 1.2 : 1), { dur: 1.2, bright: 0.5, pan: i % 4 ? 0.3 : -0.3, dest: d });
    if (hot) pluck(X, t + stepT, f * 2, 0.045, { dur: 1.2, bright: 0.5, pan: 0.45, dest: d });
  }
  necroSongNey(X, t, i, bar, I, d, stepT);
}

SONGS.necropole = {
  bpm: 108, root: NECRO_ROOT / 2,
  drone: [NECRO_ROOT / 2, necroHz(-5)],
  bass: [], don: NECRO_SAIDI.dum, ka: NECRO_SAIDI.tek, kaHot: NECRO_SAIDI.rollHot,
  melody: NECRO_OUD.map(ph => ph.map(necroHz)),
  scale: NECRO_HIJAZ,
  voice: (X, t, i, bar, I, d, music) => necroSongStep(X, t, i, bar, music),
};

// sons de pedra do cenário
if (typeof SFX !== 'undefined') {
  Object.assign(SFX, {
    necroCrack(X, t, g) {
      aNoise(X, t, 0.09, { type: 'bandpass', f: 2600, f1: 900, ft: 0.08, q: 1.6, a: 0.0006, peak: 0.5 * g, d: 0.08 }, X.sfx);
      aNoise(X, t + 0.012, 0.32, { type: 'lowpass', f: 900, f1: 180, ft: 0.28, q: 0.9, a: 0.002, peak: 0.42 * g, d: 0.3 }, X.sfx);
      aTone(X, t, { f: 124, f1: 54, ft: 0.16, d: 0.24, peak: 0.42 * g, a: 0.002 }, X.sfx);
    },
    necroCollapse(X, t, g) {
      aTone(X, t, { f: 82, f1: 30, ft: 0.5, d: 0.9, peak: 0.9 * g, a: 0.004 }, X.sfx);
      aNoise(X, t, 0.9, { type: 'lowpass', f: 1100, f1: 120, ft: 0.8, q: 0.7, a: 0.004, peak: 0.7 * g, d: 0.85, brown: true }, X.sfx);
      for (let i = 0; i < 6; i++) aNoise(X, t + 0.06 + i * 0.075, 0.06, { type: 'bandpass', f: 1400 + i * 260, q: 1.8, a: 0.001, peak: (0.24 - i * 0.025) * g, d: 0.05 }, X.sfx);
    },
    // eclipse: um gongo grave de templo e o vento subindo
    necroEclipse(X, t, g) {
      gong(X, t, 0.7 * g, X.sfx, 62);
      aNoise(X, t, 2.2, { type: 'bandpass', f: 300, f1: 1500, ft: 1.6, q: 1.2, a: 0.7, peak: 0.26 * g, d: 1.4 }, X.sfx);
    },
  });
}
