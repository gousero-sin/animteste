// Foley por material (src/audio/som3d.js, SOM3D_MATS): passos, pouso, impulso do pulo, arrasto, queda e parede,
// montados em camadas (baque grave, contato filtrado, estalinhos, ressonância, respingo) com variação a cada toque.
// E também o coração da vida baixa e o tic do combo. Só apresentação.
'use strict';

// quanto de cada camada entra em cada tipo de som
const FOLEY_KIND = {
  Step:  { body: 0.55, hit: 0.6, grain: 0.55, ring: 0.35, wet: 0.55, slide: 0, len: 0.7, pitch: 1.12 },
  Land:  { body: 1, hit: 1, grain: 1, ring: 0.7, wet: 1, slide: 0, len: 1, pitch: 1 },
  Jump:  { body: 0.25, hit: 0.65, grain: 0.75, ring: 0.2, wet: 0.6, slide: 0.25, len: 0.6, pitch: 1.25 },
  Slide: { body: 0.2, hit: 0.3, grain: 1.2, ring: 0.15, wet: 0.8, slide: 1, len: 1, pitch: 1 },
  Fall:  { body: 1.3, hit: 1.25, grain: 1.6, ring: 0.8, wet: 1.4, slide: 0.35, len: 1.6, pitch: 0.78 },
  Wall:  { body: 1.1, hit: 1.1, grain: 1.1, ring: 1, wet: 0.6, slide: 0, len: 1.15, pitch: 0.9 },
};

function foleyMat(o) {
  return SOM3D_MATS[o && o.mat] || SOM3D_MATS.pedra;
}

// uma pisada/batida no material M; K = FOLEY_KIND; v = variação de altura
function foleyHit(X, t, g, M, K, v, o) {
  const R = X.R, dest = X.sfx, len = K.len;
  if (M.body && K.body) {
    const f = M.body[0] * K.pitch * v;
    aTone(X, t, { f, f1: f * 0.45, ft: 0.09 * len, d: 0.13 * len, peak: M.body[1] * g * K.body, a: 0.002 }, dest);
  }
  if (M.hit && K.hit) {
    const H = M.hit;
    aNoise(X, t, H.d * len + 0.02, { brown: !!M.brown && H.type === 'lowpass', type: H.type, f: H.f * v, f1: H.f * v * 0.7, ft: H.d * len, q: H.q, a: 0.0012, peak: H.g * g * K.hit, d: H.d * len }, dest);
    // estalo do contato nos materiais duros: a ponta de ataque que faz o som "encostar" no chão
    if (H.type !== 'lowpass') aNoise(X, t, 0.012, { type: 'highpass', f: 4200, q: 0.7, a: 0.0004, peak: 0.12 * g * K.hit, d: 0.01 }, dest);
  }
  if (M.grain && K.grain) {
    const Gr = M.grain, n = Math.max(1, Math.round(Gr.n * K.grain));
    for (let i = 0; i < n; i++) {
      const at = t + Math.pow(R(), 1.5) * Gr.spread * len;
      aNoise(X, at, 0.03, { type: 'bandpass', f: Gr.f[0] + R() * (Gr.f[1] - Gr.f[0]), q: Gr.q, a: 0.0006, peak: Gr.g * g * (0.5 + R() * 0.8), d: 0.006 + R() * 0.016, pan: (R() - 0.5) * 0.3 }, dest);
    }
  }
  if (M.ring && K.ring) {
    const Rg = M.ring, base = Rg.f * v * (0.96 + R() * 0.08);
    Rg.m.forEach((m, i) => aTone(X, t, { f: base * m * (1 + (R() - 0.5) * 0.01), d: Rg.d * (1 - i * 0.15) * (0.7 + 0.3 * len), peak: Rg.g * g * K.ring / (1 + i * 0.7), a: 0.001 }, dest));
  }
  if (M.wet && K.wet) foleyWet(X, t, g * M.wet.g * K.wet, len, v);
  if (M.slide && K.slide) foleySlide(X, t, g * K.slide, M, len * 0.8, v);
  void o;
}

// respingo: tapa de água, borrifo e algumas bolhas que sobem de tom
function foleyWet(X, t, g, len, v) {
  const R = X.R, dest = X.sfx;
  aNoise(X, t, 0.2 * len, { type: 'bandpass', f: 2200 * v, f1: 650, ft: 0.14 * len, q: 0.9, a: 0.003, peak: 0.7 * g, d: 0.17 * len }, dest);
  aNoise(X, t + 0.01, 0.3 * len, { type: 'highpass', f: 3000, q: 0.6, a: 0.015, peak: 0.25 * g, d: 0.25 * len }, dest);
  const n = 2 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) {
    const f = (500 + R() * 800) * v;
    aTone(X, t + 0.02 + R() * 0.1 * len, { f, f1: f * (1.6 + R() * 0.6), ft: 0.035, d: 0.05, peak: 0.12 * g, a: 0.002 }, dest);
  }
}

// arrasto: ruído que desce de banda + aspereza em grãos
function foleySlide(X, t, g, M, dur, v) {
  const S = M.slide, R = X.R, dest = X.sfx;
  const d = 0.34 * dur + 0.06;
  aNoise(X, t, d + 0.05, { brown: !!M.brown, type: 'bandpass', f: S.f * v, f1: S.f1 * v, ft: d, q: S.q, a: 0.02, peak: S.g * g, d }, dest);
  const n = 5 + Math.floor(R() * 4);
  for (let i = 0; i < n; i++) {
    aNoise(X, t + R() * d * 0.9, 0.03, { type: 'bandpass', f: S.f * v * (0.8 + R() * 0.9), q: 3, a: 0.0008, peak: 0.25 * S.g * g * (0.5 + R()), d: 0.012 + R() * 0.02 }, dest);
  }
}

function foleyVar(X, o) {
  return (0.92 + X.R() * 0.16) * (o && o.foot ? 1.035 : 1);
}

Object.assign(SFX, {
  foleyStep(X, t, g, o = {}) { foleyHit(X, t, g, foleyMat(o), FOLEY_KIND.Step, foleyVar(X, o) * (o.run ? 1.04 : 1), o); },
  foleyLand(X, t, g, o = {}) { foleyHit(X, t, g, foleyMat(o), FOLEY_KIND.Land, foleyVar(X, o), o); },
  foleyJump(X, t, g, o = {}) { foleyHit(X, t, g, foleyMat(o), FOLEY_KIND.Jump, foleyVar(X, o), o); },
  foleySlide(X, t, g, o = {}) { foleyHit(X, t, g, foleyMat(o), FOLEY_KIND.Slide, foleyVar(X, o), o); },
  foleyFall(X, t, g, o = {}) {
    const M = foleyMat(o), v = foleyVar(X, o);
    foleyHit(X, t, g, M, FOLEY_KIND.Fall, v, o);
    // o corpo assenta: um segundo contato menor logo depois
    foleyHit(X, t + 0.08 + X.R() * 0.05, g * 0.35, M, FOLEY_KIND.Step, v * 1.05, o);
  },
  foleyWall(X, t, g, o = {}) { foleyHit(X, t, g, foleyMat(o), FOLEY_KIND.Wall, foleyVar(X, o), o); },

  // coração: "tum-tum" grave e abafado; o segundo vem mais perto quando bate rápido (o.rate > 1)
  heartbeat(X, t, g, o = {}) {
    const rate = o.rate || 1, gap = 0.17 / Math.pow(rate, 0.35);
    [[0, 1], [gap, 0.72]].forEach(([dt, k]) => {
      aTone(X, t + dt, { f: 62, f1: 40, ft: 0.12, d: 0.17, peak: 0.55 * g * k, a: 0.008 }, X.sfx);
      // um harmônico para aparecer em alto-falante pequeno
      aTone(X, t + dt, { f: 124, f1: 86, ft: 0.08, d: 0.09, peak: 0.12 * g * k, a: 0.006 }, X.sfx);
      aNoise(X, t + dt, 0.1, { brown: true, type: 'lowpass', f: 260, q: 0.7, a: 0.006, peak: 0.35 * g * k, d: 0.08 }, X.sfx);
    });
  },

  // tic do combo: bloco de madeira afinado que sobe um semitom por acerto seguido (o.step a partir de 0)
  comboTick(X, t, g, o = {}) {
    const f = 1180 * Math.pow(2, (o.step || 0) / 12);
    aNoise(X, t, 0.05, { type: 'bandpass', f, q: 9, a: 0.0005, peak: 0.5 * g, d: 0.045 }, X.sfx);
    aTone(X, t, { type: 'triangle', f, d: 0.06, peak: 0.07 * g, a: 0.001 }, X.sfx);
    aTone(X, t, { f: f * 2.71, d: 0.025, peak: 0.025 * g, a: 0.0008 }, X.sfx);
    aNoise(X, t, 0.012, { type: 'highpass', f: 5500, q: 0.7, a: 0.0003, peak: 0.12 * g, d: 0.01 }, X.sfx);
  },
});
