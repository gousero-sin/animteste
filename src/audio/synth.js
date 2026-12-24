// Núcleo de síntese (de src/audio.js): envelopes, ruído filtrado, tons, reverb por resposta
// a impulso, saturação, corda dedilhada (Karplus-Strong) e percussão taiko.
'use strict';

const NOTE = {
  D2: 73.42, E2: 82.41, Fs2: 92.5, A2: 110, B2: 123.47, D3: 146.83, E3: 164.81, Fs3: 185, G3: 196, A3: 220, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392, A4: 440, B4: 493.88,
  D5: 587.33, E5: 659.26, Fs5: 739.99, A5: 880, B5: 987.77, D6: 1174.66,
};

function aEnv(g, t, a, peak, d, hold = 0) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + a);
  if (hold) g.gain.setValueAtTime(Math.max(0.0002, peak), t + a + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d);
}
// som com posição (Sound.place) anota até quando o último nó toca, para a cadeia espacial ser solta depois dele
function aSpan(X, end) {
  if (X.span && end > X.span.end) X.span.end = end;
}
function aOut(X, node, pan, dest) {
  if (pan && X.ac.createStereoPanner) {
    const p = X.ac.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1);
    node.connect(p); p.connect(dest);
  } else node.connect(dest);
}
function aNoise(X, t, dur, o, dest) {
  const src = X.ac.createBufferSource();
  src.buffer = o.brown ? X.bb : X.nb;
  let node = src;
  if (o.f) {
    const f = X.ac.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + (o.ft || dur));
    f.Q.value = o.q || 1;
    node.connect(f); node = f;
  }
  if (o.hp) {
    const f = X.ac.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = o.hp; f.Q.value = 0.7;
    node.connect(f); node = f;
  }
  const g = X.ac.createGain();
  node.connect(g);
  aEnv(g, t, o.a !== undefined ? o.a : 0.004, o.peak !== undefined ? o.peak : 0.5, o.d !== undefined ? o.d : dur, o.hold || 0);
  aOut(X, g, o.pan, dest);
  const len = dur + (o.hold || 0) + 0.3;
  src.start(t, X.R() * Math.max(0.01, X.nb.duration - len - 0.05));
  src.stop(t + len);
  aSpan(X, t + len);
}
function aTone(X, t, o, dest) {
  const osc = X.ac.createOscillator();
  osc.type = o.type || 'sine';
  osc.frequency.setValueAtTime(o.f, t);
  if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + (o.ft || o.d || 0.3));
  if (o.detune) osc.detune.value = o.detune;
  let node = osc;
  if (o.lp) {
    const f = X.ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.lq || 0.7;
    node.connect(f); node = f;
  }
  const g = X.ac.createGain();
  node.connect(g);
  const a = o.a !== undefined ? o.a : 0.003, d = o.d || 0.3;
  aEnv(g, t, a, o.peak !== undefined ? o.peak : 0.3, d, o.hold || 0);
  aOut(X, g, o.pan, dest);
  osc.start(t);
  osc.stop(t + a + (o.hold || 0) + d + 0.05);
  aSpan(X, t + a + (o.hold || 0) + d + 0.05);
  return osc;
}
function makeIR(ac, secs, R) {
  const len = Math.round(ac.sampleRate * secs);
  const ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) {
      const k = i / len;
      d[i] = (R() * 2 - 1) * Math.pow(1 - k, 3.2) * (i < 200 ? i / 200 : 1);
    }
  }
  return ir;
}
function shaper(ac, amt) {
  const ws = ac.createWaveShaper();
  const n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * amt) / Math.tanh(amt); }
  ws.curve = c;
  return ws;
}
function gong(X, t, g, dest, base = 92) {
  [1, 2.02, 2.94, 4.1, 5.33, 6.9].forEach((m, i) => {
    aTone(X, t, { f: base * m * (1 + 0.004 * i), f1: base * m * 0.992, ft: 3, d: 4.2 - i * 0.5, peak: 0.22 * g / (1 + i * 0.4), a: 0.01 + i * 0.01 }, dest);
  });
  aNoise(X, t, 0.3, { type: 'lowpass', f: 900, q: 0.7, a: 0.005, peak: 0.25 * g, d: 0.28 }, dest);
}

// corda dedilhada (guzheng) com cache de buffers
function ksBuffer(X, f, dur, bright) {
  const key = f.toFixed(2) + '|' + dur + '|' + bright;
  if (X.ks[key]) return X.ks[key];
  const SR = X.SR, N = Math.max(2, Math.floor(SR / f - 0.5)), len = Math.round(SR * dur);
  const buf = X.ac.createBuffer(1, len, SR), d = buf.getChannelData(0);
  const ring = new Float32Array(N);
  let lp = 0;
  for (let i = 0; i < N; i++) { const w = X.R() * 2 - 1; lp = lp + (w - lp) * bright; ring[i] = lp; }
  let idx = 0;
  for (let i = 0; i < len; i++) {
    const cur = ring[idx], nxt = ring[(idx + 1) % N];
    d[i] = cur;
    ring[idx] = 0.9975 * 0.5 * (cur + nxt);
    idx = (idx + 1) % N;
  }
  const res = { buf, rate: f * (N + 0.5) / SR };
  X.ks[key] = res;
  return res;
}
function pluck(X, t, f, g, opt = {}) {
  const ks = ksBuffer(X, f, opt.dur || 2.2, opt.bright || 0.55);
  const src = X.ac.createBufferSource();
  src.buffer = ks.buf;
  src.playbackRate.setValueAtTime(ks.rate, t);
  if (opt.bend) {
    src.playbackRate.setValueAtTime(ks.rate, t + 0.08);
    src.playbackRate.linearRampToValueAtTime(ks.rate * Math.pow(2, opt.bend / 12), t + 0.22);
  }
  const body = X.ac.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 520; body.gain.value = 5; body.Q.value = 1.2;
  const gg = X.ac.createGain(); gg.gain.value = g;
  src.connect(body); body.connect(gg);
  aOut(X, gg, opt.pan || 0, opt.dest || X.mus);
  src.start(t);
  aSpan(X, t + ks.buf.duration / ks.rate);
}
function don(X, t, g, big, dest) {
  const D = dest || X.mus;
  aTone(X, t, { f: big ? 74 : 96, f1: big ? 40 : 54, ft: big ? 0.35 : 0.2, d: big ? 1.0 : 0.42, peak: 0.85 * g, a: 0.003 }, D);
  aNoise(X, t, 0.22, { type: 'lowpass', f: 800, f1: 180, ft: 0.15, q: 0.8, a: 0.001, peak: 0.45 * g, d: 0.2 }, D);
  aNoise(X, t, 0.03, { type: 'bandpass', f: 1700, q: 1, a: 0.0005, peak: 0.18 * g, d: 0.03 }, D);
}
function ka(X, t, g, dest) {
  const D = dest || X.mus;
  aNoise(X, t, 0.04, { type: 'bandpass', f: 2700, q: 2.2, a: 0.0004, peak: 0.32 * g, d: 0.04, pan: 0.25 }, D);
  aTone(X, t, { f: 1250, d: 0.035, peak: 0.07 * g }, D);
}
function shaker(X, t, g) {
  aNoise(X, t, 0.05, { type: 'highpass', f: 6500, q: 0.7, a: 0.006, peak: 0.07 * g, d: 0.04, pan: -0.3 }, X.mus);
}
