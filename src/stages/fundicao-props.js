// Fundição a Vapor: arte dos três props (origem no pé, contorno nanquim), sons sintetizados do cenário e a música de
// reserva (industrial em mi menor: pistão, bigorna, chiado e baixo). Quando o áudio gravado chegar (ficha em
// tools/audio/fichas/fundicao.json), a música gravada toma o lugar desta pelo bloco `audio` do cenário.
'use strict';

if (typeof PRP_ART !== 'undefined') {
  Object.assign(PRP_ART, {
    // corrente com gancho: elos alternados (de frente e de lado) e o gancho apoiado no chão
    fndCorrente(ctx) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const y = -72 + i * 11;
        ctx.fillStyle = i % 2 ? '#5a5660' : '#77727c';
        ctx.beginPath();
        if (i % 2) ctx.ellipse(0, y, 3.2, 7, 0, 0, TAU); else ctx.ellipse(0, y, 7, 7.5, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2; ctx.stroke();
        if (!(i % 2)) { ctx.fillStyle = '#2c2a30'; ctx.beginPath(); ctx.ellipse(0, y, 3, 3.6, 0, 0, TAU); ctx.fill(); }
      }
      prpRect(ctx, -6, -22, 12, 8, '#4a4650', 2);
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -10); ctx.arc(-9, -10, 9, 0, Math.PI * 0.95); ctx.stroke();
      ctx.strokeStyle = '#8a8590'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -10); ctx.arc(-9, -10, 9, 0, Math.PI * 0.95); ctx.stroke();
      ctx.fillStyle = 'rgba(160,80,40,0.6)'; ctx.fillRect(-3, -50, 3, 6);
    },
    // tampa de fornalha: disco de ferro fundido de pé, anéis, alça e a borda ainda morna
    fndTampa(ctx, t) {
      ctx.fillStyle = '#4c4850';
      ctx.beginPath(); ctx.arc(0, -24, 24, 0, TAU); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = `rgba(255,120,50,${0.35 + 0.15 * Math.sin(t * 2)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -24, 21, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.strokeStyle = '#2e2b32'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -24, 15, 0, TAU); ctx.moveTo(8, -24); ctx.arc(0, -24, 8, 0, TAU); ctx.stroke();
      prpRect(ctx, -14, -28, 28, 7, '#6c6672', 2);
      ctx.fillStyle = '#9a9298';
      for (const a of [0.3, 1.9, 3.5, 5.1]) { ctx.beginPath(); ctx.arc(Math.cos(a) * 19, -24 + Math.sin(a) * 19, 2.2, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(220,226,236,0.35)'; ctx.beginPath(); ctx.arc(-8, -33, 6, 0, TAU); ctx.fill();
    },
    // barril de óleo: aduelas de madeira, cintas de ferro, escorrido preto e a chama pintada de aviso
    fndBarril(ctx) {
      prpPoly(ctx, [[-17, 0], [-21, -14], [-21, -42], [-17, -56], [17, -56], [21, -42], [21, -14], [17, 0]], '#7a4e2c');
      ctx.strokeStyle = 'rgba(40,24,14,0.6)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); for (const x of [-10, 0, 10]) { ctx.moveTo(x, -54); ctx.quadraticCurveTo(x * 1.25, -28, x, -2); } ctx.stroke();
      for (const y of [-50, -28, -6]) prpRect(ctx, -21, y - 2, 42, 5, '#4a4650', 1.6);
      ctx.fillStyle = '#ffb02c';
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(-8, -30, -2, -40); ctx.quadraticCurveTo(0, -33, 4, -36); ctx.quadraticCurveTo(8, -28, 0, -22); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = 'rgba(16,14,18,0.85)';
      ctx.beginPath(); ctx.moveTo(10, -56); ctx.quadraticCurveTo(14, -40, 11, -26); ctx.lineTo(9, -26); ctx.quadraticCurveTo(11, -40, 7, -56); ctx.fill();
      ctx.beginPath(); ctx.ellipse(13, 1, 10, 2.4, 0, 0, TAU); ctx.fill();
    },
  });
}

// ---------- sons do cenário (sintetizados) ----------
if (typeof SFX !== 'undefined') {
  Object.assign(SFX, {
    // apito da fábrica: acorde de vapor que sobe no ataque e sustenta
    fndApito(X, t, g) {
      for (const [f, p] of [[392, -0.3], [494, 0], [587, 0.3]]) {
        aTone(X, t, { f: f * 0.92, f1: f, ft: 0.18, type: 'sawtooth', lp: 1800, a: 0.06, hold: 1.1, d: 0.5, peak: 0.07 * g, pan: p }, X.sfx);
      }
      aNoise(X, t, 1.8, { type: 'bandpass', f: 2200, q: 2, a: 0.05, hold: 1.1, d: 0.5, peak: 0.12 * g }, X.sfx);
    },
    // vapor escapando: chiado que abre e fecha
    fndVapor(X, t, g) {
      aNoise(X, t, 0.9, { type: 'highpass', f: 2600, f1: 5200, ft: 0.4, q: 0.7, a: 0.04, d: 0.8, peak: 0.26 * g, pan: (Math.random() - 0.5) * 0.6 }, X.sfx);
      aNoise(X, t, 0.6, { type: 'bandpass', f: 7000, q: 1.5, a: 0.02, d: 0.5, peak: 0.1 * g }, X.sfx);
    },
    // corrente e ferro batendo: parciais desafinados, bem curtos
    fndClank(X, t, g) {
      for (const [f, d, p] of [[920, 0.22, 0.18], [1513, 0.16, 0.1], [2370, 0.1, 0.07], [3120, 0.07, 0.05]]) aTone(X, t, { f, d, peak: p * g, type: 'triangle' }, X.sfx);
      aNoise(X, t, 0.05, { type: 'bandpass', f: 3500, q: 1.4, a: 0.0005, d: 0.04, peak: 0.3 * g }, X.sfx);
    },
    // metal derramando: ronco grave, borbulho e o chiado da água evaporando
    fndCorrida(X, t, g) {
      aNoise(X, t, 1.6, { type: 'lowpass', f: 380, brown: true, a: 0.1, d: 1.4, peak: 0.4 * g }, X.sfx);
      aNoise(X, t + 0.1, 1.4, { type: 'highpass', f: 4200, a: 0.2, d: 1.1, peak: 0.12 * g }, X.sfx);
      for (let i = 0; i < 6; i++) aTone(X, t + i * 0.17, { f: 90 + i * 23, f1: 60, ft: 0.08, d: 0.12, peak: 0.12 * g }, X.sfx);
    },
  });
}

// ---------- música de reserva: industrial em mi menor, 130 bpm ----------
const FND_BPM = 130;
const fndSemi = n => NOTE.E3 * Math.pow(2, n / 12);
const FND_PHRASES = [
  [0, 3, 7, 10, 12, 10, 7, 3],
  [5, 3, 0, -2, 0, 3, 5, 7],
  [12, 15, 12, 10, 7, 10, 7, 5],
  [3, 2, 0, -2, -5, -2, 0, 0],
];
const FND_BASS = [[0, -12], [3, -12], [6, -12], [8, -9], [10, -7], [14, -5]];

// bigorna: martelada metálica seca
function fndAnvil(X, t, g, d) {
  for (const [f, p, dd] of [[1680, 0.1, 0.5], [2290, 0.07, 0.35], [3540, 0.05, 0.2]]) aTone(X, t, { f, d: dd, peak: p * g, pan: 0.3 }, d);
  aNoise(X, t, 0.04, { type: 'bandpass', f: 4000, q: 1, a: 0.0005, d: 0.035, peak: 0.25 * g, pan: 0.3 }, d);
}

function fndSongStep(X, t, i, bar, I, d, music) {
  const hot = I >= 2;
  if (i === 0 && bar % 4 === 0 && music && music.drone) music.drone(t, (60 / FND_BPM) * 16, [NOTE.E2 / 2, NOTE.B2 / 2], hot ? 0.12 : 0.09);
  // pistão: bumbo grave em cada tempo, contratempo quando esquenta
  if (i % 4 === 0) don(X, t, i === 0 ? 0.85 : 0.6, i === 0 && bar % 2 === 0, d);
  if (hot && i % 4 === 2) don(X, t, 0.35, false, d);
  if (i === 4 || i === 12) fndAnvil(X, t, hot ? 1 : 0.75, d);
  if (i % 2 === 1) aNoise(X, t, 0.06, { type: 'highpass', f: 6000, a: 0.004, d: 0.05, peak: (hot ? 0.07 : 0.04), pan: -0.3 }, d);
  for (const [s, n] of FND_BASS) if (s === i) pluck(X, t, fndSemi(n), 0.2, { dur: 1, bright: 0.3, dest: d });
  if (I >= 1 && i % 2 === 0) {
    const ph = FND_PHRASES[bar % FND_PHRASES.length];
    pluck(X, t, fndSemi(ph[i / 2]), 0.09 * (hot ? 1.2 : 1), { dur: 1, bright: 0.7, pan: i % 4 ? 0.3 : -0.3, dest: d });
  }
}

if (typeof SONGS !== 'undefined') {
  SONGS.fundicao = {
    bpm: FND_BPM, root: NOTE.E2,
    drone: [NOTE.E2 / 2, NOTE.B2 / 2],
    bass: [], don: [], ka: [], kaHot: [],
    melody: FND_PHRASES.map(ph => ph.map(fndSemi)),
    voice: fndSongStep,
  };
}
