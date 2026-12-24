// Bambuzal sob Chuva: arte dos três props (origem no pé, contorno nanquim), sons sintetizados do cenário e a música de
// reserva (wuxia em lá menor: flauta de bambu, guqin e tambor baixo). Quando o áudio gravado chegar (ficha em
// tools/audio/fichas/bambuzal.json), a música gravada toma o lugar desta pelo bloco `audio` do cenário.
'use strict';

if (typeof PRP_ART !== 'undefined') {
  Object.assign(PRP_ART, {
    // colmo cortado: três gomos, nós escuros, corte diagonal claro no alto e um raminho de folhas
    bmbColmo(ctx) {
      prpPoly(ctx, [[-8, 0], [-8, -100], [8, -110], [8, 0]], '#6f9460');
      ctx.fillStyle = 'rgba(190,210,140,0.75)'; ctx.fillRect(-6, -98, 3, 96);
      ctx.fillStyle = 'rgba(40,60,36,0.45)'; ctx.fillRect(3, -106, 4, 104);
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (const y of [-32, -68]) { ctx.moveTo(-10, y); ctx.lineTo(10, y); }
      ctx.stroke();
      prpPoly(ctx, [[-8, -100], [8, -110], [5, -106], [-5, -100]], '#dce6a2', 1.6);
      ctx.fillStyle = '#4f7a46';
      ctx.beginPath(); bmbLeaf(ctx, 8, -68, -0.5, 26, 4); bmbLeaf(ctx, 8, -68, 0.25, 22, 3.5); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 1.4; ctx.stroke();
    },
    // pedra de rio: lisa, molhada, com musgo na base
    bmbPedra(ctx) {
      ctx.beginPath();
      ctx.moveTo(-20, 0); ctx.bezierCurveTo(-22, -16, -12, -30, 2, -30); ctx.bezierCurveTo(16, -30, 22, -16, 20, 0); ctx.closePath();
      ctx.fillStyle = '#7d8580'; ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = 'rgba(40,48,46,0.35)';
      ctx.beginPath(); ctx.ellipse(6, -8, 12, 6, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(236,244,240,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-4, -16, 9, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
      ctx.fillStyle = '#5e7e46';
      ctx.beginPath(); ctx.ellipse(-11, -2, 8, 3, 0, 0, TAU); ctx.ellipse(12, -1, 6, 2.5, 0, 0, TAU); ctx.fill();
    },
    // chapéu cônico de ferro (jingasa): aba larga, cume com rebite, cordão de amarrar
    bmbChapeu(ctx, t) {
      prpPoly(ctx, [[-26, -4], [-2, -26], [2, -26], [26, -4], [20, 0], [-20, 0]], '#5d646e');
      ctx.fillStyle = 'rgba(210,222,236,0.55)';
      ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(-2, -22); ctx.lineTo(-6, -8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (const k of [-14, -7, 7, 14]) { ctx.moveTo(0, -24); ctx.lineTo(k * 1.5, -3); }
      ctx.stroke();
      ctx.fillStyle = '#c9a050';
      ctx.beginPath(); ctx.arc(0, -25, 3.4, 0, TAU); ctx.fill(); ctx.stroke();
      // brilho de chuva escorrendo na aba
      ctx.fillStyle = `rgba(236,244,250,${0.5 + 0.3 * Math.sin(t * 3)})`;
      ctx.fillRect(16 + Math.sin(t * 2) * 2, -6, 2, 4);
      ctx.strokeStyle = '#8a2c24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-12, -2); ctx.quadraticCurveTo(-4, 8, 2, 2); ctx.stroke();
    },
  });
}

// ---------- sons do cenário (sintetizados) ----------
if (typeof SFX !== 'undefined') {
  Object.assign(SFX, {
    // golpe que corta o colmo: assobio da lâmina, estalo da fibra e o oco do gomo aberto
    bmbCorte(X, t, g) {
      aNoise(X, t, 0.09, { type: 'highpass', f: 2600, f1: 7800, ft: 0.07, q: 0.8, a: 0.002, peak: 0.36 * g, d: 0.08 }, X.sfx);
      aNoise(X, t + 0.03, 0.14, { type: 'bandpass', f: 1900, f1: 900, ft: 0.1, q: 5, a: 0.001, peak: 0.42 * g, d: 0.12 }, X.sfx);
      aTone(X, t + 0.03, { f: 640, f1: 380, ft: 0.1, type: 'triangle', d: 0.16, peak: 0.22 * g }, X.sfx);
      aTone(X, t + 0.05, { f: 1250, d: 0.05, peak: 0.08 * g }, X.sfx);
    },
    // vara de bambu batendo no chão molhado: oco grave e água
    bmbQueda(X, t, g) {
      aTone(X, t, { f: 210, f1: 120, ft: 0.18, type: 'triangle', d: 0.32, peak: 0.42 * g }, X.sfx);
      aTone(X, t + 0.07, { f: 330, f1: 260, ft: 0.1, type: 'triangle', d: 0.16, peak: 0.2 * g }, X.sfx);
      aNoise(X, t, 0.35, { type: 'lowpass', f: 900, f1: 300, ft: 0.25, brown: true, a: 0.004, peak: 0.36 * g, d: 0.3 }, X.sfx);
      aNoise(X, t + 0.04, 0.3, { type: 'bandpass', f: 2400, q: 1.2, a: 0.01, peak: 0.12 * g, d: 0.26 }, X.sfx);
    },
    // shishi-odoshi: o tubo vazio volta e bate na pedra (toque seco e oco)
    bmbOco(X, t, g) {
      aTone(X, t, { f: 860, f1: 780, ft: 0.06, type: 'triangle', d: 0.1, peak: 0.3 * g, pan: -0.4 }, X.sfx);
      aTone(X, t, { f: 1720, d: 0.04, peak: 0.08 * g, pan: -0.4 }, X.sfx);
      aNoise(X, t, 0.03, { type: 'bandpass', f: 2800, q: 2, a: 0.0005, peak: 0.2 * g, d: 0.03, pan: -0.4 }, X.sfx);
    },
  });
}

// ---------- música de reserva: wuxia em lá menor, 124 bpm ----------
const BMB_BPM = 124;
const bmbSemi = n => NOTE.A3 * Math.pow(2, n / 12);
// pentatônica menor de lá: 0 lá, 3 dó, 5 ré, 7 mi, 10 sol
const BMB_PHRASES = [
  [12, 10, 7, 10, 12, 15, 12, 7],
  [5, 7, 10, 7, 5, 3, 0, 3],
  [12, 15, 17, 15, 12, 10, 12, 7],
  [10, 7, 5, 3, 5, 7, 0, 0],
];
const BMB_CHORDS = [[0, 7, 12, 15], [-4, 3, 8, 12], [-2, 5, 10, 14], [-5, 2, 7, 10]]; // lá m, fá, sol, mi m

// flauta de bambu: ataque com sopro, a nota escorrega para o lugar e um harmônico de ar por cima
function bmbFlute(X, t, f, dur, g, d) {
  aTone(X, t, { f: f * 0.97, f1: f, ft: 0.09, a: 0.05, d: dur, hold: dur * 0.3, peak: 0.12 * g, pan: 0.15 }, d);
  aTone(X, t, { f: f * 2, a: 0.08, d: dur * 0.8, peak: 0.025 * g, type: 'triangle', pan: 0.15 }, d);
  aNoise(X, t, dur, { type: 'bandpass', f: f * 2.2, q: 7, a: 0.03, peak: 0.05 * g, d: dur * 0.7, pan: 0.15 }, d);
}

function bmbSongStep(X, t, i, bar, I, d, music) {
  const hot = I >= 2, beat = 60 / BMB_BPM, ch = BMB_CHORDS[bar % 4];
  if (i === 0 && bar % 4 === 0 && music && music.drone) music.drone(t, beat * 16, [NOTE.A2 / 2, NOTE.E2], hot ? 0.11 : 0.08);
  // tambor baixo e madeira: andamento de duelo, sem o taiko inteiro
  if (i === 0) don(X, t, 0.7, bar % 2 === 0, d);
  if (i === 10 || (hot && i === 6)) don(X, t, 0.4, false, d);
  if (i === 4 || i === 12) ka(X, t, hot ? 0.5 : 0.3, d);
  if (hot && i % 2 === 1) shakerTo(X, t, 0.5, d);
  // guqin: arpejo do acorde do compasso
  if (i === 0 || i === 3 || i === 6 || i === 10 || (hot && i === 13)) {
    const n = ch[[0, 3, 6, 10, 13].indexOf(i) % ch.length];
    pluck(X, t, bmbSemi(n - 12), 0.12, { dur: 1.6, bright: 0.5, pan: -0.3, dest: d });
  }
  // flauta: duas notas longas por compasso, a frase anda de quatro em quatro compassos
  if (I >= 1 && (i === 0 || i === 8)) {
    const ph = BMB_PHRASES[(bar >> 2) % BMB_PHRASES.length], n = ph[(bar % 4) * 2 + (i === 8 ? 1 : 0)];
    bmbFlute(X, t, bmbSemi(n), beat * (i === 8 && bar % 4 === 3 ? 3.5 : 1.8), hot ? 1.2 : 1, d);
  }
}

if (typeof SONGS !== 'undefined') {
  SONGS.bambuzal = {
    bpm: BMB_BPM, root: NOTE.A2,
    drone: [NOTE.A2 / 2, NOTE.E2],
    bass: [], don: [], ka: [], kaHot: [],
    melody: BMB_PHRASES.map(ph => ph.map(bmbSemi)),
    voice: bmbSongStep,
  };
}
