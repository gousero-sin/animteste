// Música por cenário, gerada em tempo real: taiko + cordas pentatônicas (guzheng) em loop,
// ou phonk agressivo como opção. Intensifica quando a vida de alguém fica baixa e para no golpe final.
'use strict';

const SONGS = {
  // templo nevado: ré pentatônico, guzheng e taiko
  temple: {
    bpm: 132, root: NOTE.D2,
    drone: [NOTE.D2, NOTE.A2],
    bass: [[0, NOTE.D3], [3, NOTE.D3], [8, NOTE.A2 * 2], [11, NOTE.A2 * 2]],
    don: [0, 3, 6, 8, 11, 14], ka: [4, 12], kaHot: [2, 7, 10, 15],
    melody: [
      [NOTE.D5, NOTE.A4, NOTE.Fs4, NOTE.A4, NOTE.D5, NOTE.E5, NOTE.Fs5, NOTE.E5],
      [NOTE.D5, NOTE.B4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.A5, NOTE.Fs5],
      [NOTE.E5, NOTE.B4, NOTE.A4, NOTE.B4, NOTE.E5, NOTE.Fs5, NOTE.A5, NOTE.B5],
      [NOTE.A5, NOTE.Fs5, NOTE.E5, NOTE.D5, NOTE.E5, NOTE.D5, NOTE.B4, NOTE.A4],
    ],
  },
  // planície da tempestade: mi menor pentatônico, mais rápido e pesado
  storm: {
    bpm: 146, root: NOTE.E2,
    drone: [NOTE.E2, NOTE.B2],
    bass: [[0, NOTE.E3], [2, NOTE.E3], [6, NOTE.G3], [8, NOTE.E3], [10, NOTE.D3], [14, NOTE.B2 * 2]],
    don: [0, 2, 5, 8, 10, 13], ka: [4, 12], kaHot: [3, 7, 11, 15],
    melody: [
      [NOTE.E5, NOTE.B4, NOTE.G4, NOTE.B4, NOTE.E5, NOTE.Fs5 * 0.94, NOTE.G4 * 2, NOTE.E5],
      [NOTE.D5, NOTE.B4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.G4 * 2, NOTE.E5],
      [NOTE.E5, NOTE.G4 * 2, NOTE.A5, NOTE.G4 * 2, NOTE.E5, NOTE.D5, NOTE.B4, NOTE.A4],
      [NOTE.B4, NOTE.D5, NOTE.E5, NOTE.G4 * 2, NOTE.A5, NOTE.G4 * 2, NOTE.E5, NOTE.D5],
    ],
  },
  // arena de lava: lá frígio, lento e pesado
  lava: {
    bpm: 118, root: NOTE.A2 / 2,
    drone: [NOTE.A2 / 2, NOTE.E2],
    bass: [[0, NOTE.A2], [6, NOTE.A2], [8, NOTE.A2 * 1.06], [14, NOTE.E2 * 2]],
    don: [0, 6, 8, 11, 14], ka: [4, 12], kaHot: [2, 10],
    melody: [
      [NOTE.A4, NOTE.A4 * 1.06, NOTE.C4 * 2, NOTE.A4 * 1.06, NOTE.A4, NOTE.E4, NOTE.A4, NOTE.E5],
      [NOTE.A4, NOTE.C4 * 2, NOTE.D5, NOTE.C4 * 2, NOTE.A4 * 1.06, NOTE.A4, NOTE.E4, NOTE.A4],
      [NOTE.E5, NOTE.D5, NOTE.C4 * 2, NOTE.A4 * 1.06, NOTE.A4, NOTE.C4 * 2, NOTE.D5, NOTE.E5],
      [NOTE.A5, NOTE.E5, NOTE.D5, NOTE.C4 * 2, NOTE.A4 * 1.06, NOTE.A4, NOTE.E4, NOTE.A4],
    ],
  },
};

// phonk: 808 com glide, cowbell frígio, hats em tercinas, palmas
const PHONK = {
  bpm: 140,
  kick: [0, 6, 10], clap: [4, 12],
  bass: [[0, 0], [6, 0], [10, -2], [14, 1]],
  bell: [[0, 7], [2, 7], [3, 8], [6, 7], [8, 5], [10, 3], [11, 5], [14, 0]],
};

const Music = {
  on: true, style: 'auto', // 'auto' (gravada do cenário, senão sintetizada), 'synth' (sempre sintetizada) ou 'phonk'
  playing: false, song: null, songId: null,
  next: 0, step: 0, bar: 0, intensity: 1,
  gain: null, duckLevel: 1,

  bus() {
    if (!Sound.ready) return null;
    if (!this.gain) {
      this.gain = Sound.ac.createGain();
      this.gain.gain.value = 1;
      this.gain.connect(Sound.X.mus);
    }
    return this.gain;
  },

  start(stageId) {
    if (!this.on || !Sound.ready) { this.pending = stageId; return; }
    // tema gravado do Bastidor (src/audio/stage-audio.js) assume no lugar da síntese; a ambiência toca nos dois casos
    if (typeof StageAudio !== 'undefined' && StageAudio.start(stageId, this.style)) {
      this.songId = stageId; this.playing = false; this.pending = null;
      if (this.gain) { const t = Sound.ac.currentTime; this.gain.gain.cancelScheduledValues(t); this.gain.gain.setValueAtTime(0.0001, t); }
      return;
    }
    const X = Sound.X, g = this.bus();
    this.songId = stageId;
    this.song = this.style === 'phonk' ? PHONK : (SONGS[stageId] || SONGS.temple);
    this.phonk = this.style === 'phonk';
    this.playing = true;
    this.step = 0; this.bar = 0;
    this.next = Sound.ac.currentTime + 0.08;
    g.gain.cancelScheduledValues(this.next);
    g.gain.setValueAtTime(0.0001, Sound.ac.currentTime);
    g.gain.linearRampToValueAtTime(this.duckLevel, Sound.ac.currentTime + 0.6);
    // pré-gera as cordas para não engasgar no meio da luta
    if (!this.phonk) for (const ph of this.song.melody) for (const f of ph) { ksBuffer(X, f, 1.2, 0.6); ksBuffer(X, f * 2, 1.2, 0.6); }
    this.pending = null;
  },

  stop(hard) {
    if (typeof StageAudio !== 'undefined') StageAudio.stop(hard);
    this.playing = false;
    if (!this.gain || !Sound.ready) return;
    const t = Sound.ac.currentTime;
    this.gain.gain.cancelScheduledValues(t);
    this.gain.gain.setValueAtTime(this.gain.gain.value, t);
    this.gain.gain.linearRampToValueAtTime(0.0001, t + (hard ? 0.06 : 1.2));
  },

  duck(level, secs) {
    this.duckLevel = level;
    if (typeof StageAudio !== 'undefined') StageAudio.duck(level, secs);
    if (!this.gain || !Sound.ready || !this.playing) return;
    const t = Sound.ac.currentTime;
    this.gain.gain.cancelScheduledValues(t);
    this.gain.gain.setValueAtTime(this.gain.gain.value, t);
    this.gain.gain.linearRampToValueAtTime(Math.max(0.0001, level), t + secs);
  },

  // agenda os próximos passos com antecedência (chamado todo quadro)
  update() {
    if (this.pending && Sound.ready) this.start(this.pending);
    if (typeof StageAudio !== 'undefined') StageAudio.update(this.intensity);
    if (!this.playing || !Sound.ready) return;
    const ac = Sound.ac, st = 60 / this.song.bpm / 4;
    if (this.next < ac.currentTime - 0.3) this.next = ac.currentTime + 0.05; // aba voltou do segundo plano
    while (this.next < ac.currentTime + 0.22) {
      if (this.phonk) this.phonkStep(this.next, this.step, this.bar);
      else this.taikoStep(this.next, this.step, this.bar);
      this.next += st;
      this.step++;
      if (this.step >= 16) { this.step = 0; this.bar++; }
    }
  },

  taikoStep(t, i, bar) {
    const X = Sound.X, S = this.song, I = this.intensity, d = this.bus();
    if (S.voice) { S.voice(X, t, i, bar, I, d, this); return; } // cenário com voz própria, sem o taiko
    const hot = I >= 2;
    if (i === 0 && bar % 4 === 0) this.drone(t, 60 / S.bpm * 16 * 4, S.drone, hot ? 0.13 : 0.09);
    if (S.don.includes(i)) don(X, t, (i === 0 || i === 8 ? 0.85 : 0.5) * (hot ? 1.1 : 1), i === 0 && bar % 2 === 0, d);
    if (hot && i === 9) don(X, t, 0.45, false, d);
    if (S.ka.includes(i)) ka(X, t, 0.75, d);
    if (hot && S.kaHot.includes(i)) ka(X, t, 0.35, d);
    if (i % 2 === 0) shakerTo(X, t, i % 4 ? 0.6 : 1, d);
    // rufar no fim de cada 4 compassos quando esquenta
    if (hot && bar % 4 === 3 && i >= 12) don(X, t + 60 / S.bpm / 8, 0.35, false, d);
    for (const [s, f] of S.bass) if (s === i) pluck(X, t, f, 0.2, { dur: 1.2, bright: 0.35, dest: d });
    if (I >= 1) {
      const ph = S.melody[bar % S.melody.length];
      if (i % 2 === 0) pluck(X, t, ph[i / 2], 0.09 * (hot ? 1.2 : 1), { dur: 1.2, bright: 0.6, pan: i % 4 ? 0.35 : -0.35, dest: d });
      if (hot && i % 2 === 1) pluck(X, t, ph[(i - 1) / 2] * 2, 0.05, { dur: 1.2, bright: 0.6, pan: 0.5, dest: d });
    }
  },

  drone(t, dur, notes, g) {
    const X = Sound.X, d = this.bus();
    for (const f of notes) {
      for (const det of [-6, 6]) {
        const o = X.ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
        const lp = X.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.8;
        const gg = X.ac.createGain();
        gg.gain.setValueAtTime(0.0001, t);
        gg.gain.linearRampToValueAtTime(g * 0.5, t + 1.2);
        gg.gain.setValueAtTime(g * 0.5, t + dur - 1);
        gg.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(lp); lp.connect(gg); gg.connect(d);
        o.start(t); o.stop(t + dur + 0.05);
      }
    }
  },

  phonkStep(t, i, bar) {
    const X = Sound.X, P = this.song, d = this.bus(), hot = this.intensity >= 2;
    const base = 49; // sol grave
    if (P.kick.includes(i)) {
      aTone(X, t, { f: 150, f1: 42, ft: 0.08, d: 0.28, peak: 0.95, a: 0.001 }, d);
    }
    for (const [s, semi] of P.bass) {
      if (s !== i) continue;
      const o = X.ac.createOscillator(); o.type = 'sine';
      const f = base * Math.pow(2, semi / 12);
      o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      if (hot && s === 14) o.frequency.exponentialRampToValueAtTime(f * 0.75, t + 0.4);
      const ws = shaper(X.ac, hot ? 4 : 2.5), gg = X.ac.createGain();
      o.connect(ws); ws.connect(gg); gg.connect(d);
      aEnv(gg, t, 0.004, 0.42, 0.5, 0.05);
      o.start(t); o.stop(t + 0.6);
    }
    if (P.clap.includes(i)) {
      aNoise(X, t, 0.12, { type: 'bandpass', f: 1500, q: 1.2, a: 0.001, peak: 0.55, d: 0.11 }, d);
      aNoise(X, t + 0.012, 0.1, { type: 'bandpass', f: 1200, q: 1.2, a: 0.001, peak: 0.4, d: 0.09 }, d);
    }
    // hats: semicolcheias com tercinas no fim do compasso
    aNoise(X, t, 0.03, { type: 'highpass', f: 8000, q: 0.7, a: 0.001, peak: i % 4 === 2 ? 0.16 : 0.09, d: 0.025, pan: 0.2 }, d);
    if ((hot || bar % 2 === 1) && i >= 12) for (let k = 1; k < 3; k++) aNoise(X, t + k * (60 / P.bpm / 12), 0.02, { type: 'highpass', f: 8500, q: 0.7, a: 0.001, peak: 0.07, d: 0.02, pan: 0.3 }, d);
    for (const [s, semi] of P.bell) {
      if (s !== i || (bar % 4 === 3 && s > 8)) continue;
      const f = 540 * Math.pow(2, semi / 12);
      for (const m of [1, 1.48]) {
        const o = X.ac.createOscillator(); o.type = 'square'; o.frequency.value = f * m;
        const bp = X.ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 2.4;
        const gg = X.ac.createGain();
        o.connect(bp); bp.connect(gg); gg.connect(d);
        aEnv(gg, t, 0.002, 0.09 * (hot ? 1.2 : 1), 0.28);
        o.start(t); o.stop(t + 0.32);
      }
    }
  },
};

function shakerTo(X, t, g, dest) {
  aNoise(X, t, 0.05, { type: 'highpass', f: 6500, q: 0.7, a: 0.006, peak: 0.07 * g, d: 0.04, pan: -0.3 }, dest);
}
