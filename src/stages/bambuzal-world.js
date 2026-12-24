// Bambuzal sob Chuva: a física do cenário (só apresentação; a simulação nunca lê nada daqui). Colmos em duas molas
// (base e ponta, com chicote) que um golpe forte corta, pedaços que caem girando, folhas, respingos de chuva, poças com
// onda 1D, névoa rasteira empurrada pelos lutadores e o shishi-odoshi que enche, tomba e bate na pedra.
'use strict';

// colmos do plano da luta (p = 1) e da fileira logo atrás (p = 0.86, na folha da lanterna)
const BMB_STALKS = [
  { x: -940, h: 1320, w: 30 }, { x: -902, h: 1180, w: 24 }, { x: -770, h: 1400, w: 29 },
  { x: -414, h: 1260, w: 27 }, { x: -382, h: 1380, w: 32 }, { x: -205, h: 1300, w: 26 },
  { x: 108, h: 1240, w: 25 }, { x: 452, h: 1350, w: 29 }, { x: 574, h: 1420, w: 32 }, { x: 606, h: 1190, w: 24 },
  { x: 880, h: 1300, w: 30 },
].map((d, i) => ({ ...d, p: 1, i }));
const BMB_BACK = [
  { x: -1130, h: 1300, w: 15 }, { x: -1010, h: 1180, w: 13 }, { x: -640, h: 1350, w: 16 }, { x: -470, h: 1250, w: 13 },
  { x: -60, h: 1300, w: 15 }, { x: 250, h: 1200, w: 14 }, { x: 740, h: 1380, w: 16 }, { x: 1080, h: 1260, w: 15 },
].map((d, i) => ({ ...d, p: 0.86, i: 100 + i }));

const BMB_K1 = 26, BMB_C1 = 2.0;       // mola da base: devagar e pesada
const BMB_K2 = 60, BMB_C2 = 3.4;       // mola da ponta: rápida, chicoteia atrás da base
const BMB_MAX1 = 0.11, BMB_MAX2 = 0.22;
const BMB_KICK_R = 640;
const BMB_CUT_R = 260;                 // golpe forte corta o colmo em pé mais perto até essa distância
const BMB_CUT_MAX = 5;                 // colmos cortados por partida
const BMB_GRAV = 1900;
const BMB_PIECE_REST = 2.6, BMB_PIECE_FADE = 1.1;

const BMB_PUDDLES = [{ x: -620, y: 26, rx: 104, ry: 15 }, { x: 260, y: 30, rx: 94, ry: 16 }];
const BMB_WAVE_COLS = 24, BMB_WAVE_C2 = 0.2, BMB_WAVE_DAMP = 0.982, BMB_WAVE_LEVEL = 0.03;
const BMB_RING_CAP = 6;
const BMB_FOOT_DOWN = -7;

const BMB_LEAF_CAP = 56;
const BMB_SPLASH_CAP = 44;
const BMB_FOG_BACK = 9, BMB_FOG_FRONT = 6, BMB_FOG_SPAN = 1300;
const BMB_FOG_PUSH_R = 230, BMB_FOG_PUSH = 1400, BMB_FOG_SPRING = 2.2, BMB_FOG_DRAG = 2.6;
const BMB_WIND = -46;                  // a chuva e as folhas vão para a esquerda

const BMB_SHISHI_FILL = 6.5;           // segundos para encher a bica
const BMB_SHISHI_TIP = 0.55;

function bmbMakeStalk(d) {
  return { ...d, a1: 0, v1: 0, a2: 0, v2: 0, ph: d.i * 1.7, cut: 0, cutDir: 1, lean: ((d.i * 37) % 11 - 5) * 0.004 };
}

const Bmb = {
  stalks: [], back: [], pieces: [], leaves: [], splashes: [], puddles: [], fog: [], drips: [], feet: {},
  shishi: null, cuts: 0, still: 0, glow: 0, fgShake: [0, 0], fgV: [0, 0], time: 0, frame: 0, G: null, leafT: 0, made: false,

  ready() { if (!this.made) this.reset(); },

  reset() {
    this.made = true;
    this.stalks = BMB_STALKS.map(bmbMakeStalk);
    this.back = BMB_BACK.map(bmbMakeStalk);
    this.pieces = []; this.leaves = []; this.splashes = []; this.drips = [];
    this.puddles = BMB_PUDDLES.map(d => ({ ...d, h: new Float32Array(BMB_WAVE_COLS), v: new Float32Array(BMB_WAVE_COLS), rings: [] }));
    const rr = rng(2727);
    this.fog = [];
    for (let i = 0; i < BMB_FOG_BACK + BMB_FOG_FRONT; i++) {
      const front = i >= BMB_FOG_BACK;
      this.fog.push({ hx: (rr() * 2 - 1) * BMB_FOG_SPAN, x: 0, y: front ? -18 - rr() * 30 : -30 - rr() * 60, dx: 0, dy: 0, vx: 0, vy: 0,
        drift: (front ? -26 : -14) * (0.6 + rr() * 0.8), w: front ? 230 + rr() * 160 : 300 + rr() * 260, h: front ? 44 + rr() * 30 : 70 + rr() * 50,
        a: front ? 0.32 + rr() * 0.18 : 0.42 + rr() * 0.2, front });
    }
    for (const q of this.fog) q.x = q.hx;
    this.shishi = { a: -0.36, v: 0, fill: 0.4, phase: 'fill' };
    this.feet = {};
    this.cuts = 0; this.still = 0; this.glow = 0; this.fgShake = [0, 0]; this.fgV = [0, 0]; this.leafT = 0;
    for (let i = 0; i < 22; i++) bmbSpawnLeaf((rr() * 2 - 1) * 1000, -80 - rr() * 620, 0, 0, rr);
  },
};

// ---------- colmos ----------
// ângulos dos três gomos: a base gira com a1; a ponta dobra a2 por cima (curva de chicote)
function bmbSegAngles(S) { return [S.a1 + S.lean, S.a1 + S.lean + S.a2 * 0.42, S.a1 + S.lean + S.a2]; }

function bmbStepStalk(S, dt, t) {
  const wind = Math.sin(t * 0.61 + S.ph) * 0.006 + Math.sin(t * 1.7 + S.ph * 2.3) * 0.0025;
  const acc1 = -BMB_K1 * (S.a1 - wind) - BMB_C1 * S.v1;
  const acc2 = -BMB_K2 * S.a2 - BMB_C2 * S.v2 - 0.85 * acc1;
  S.v1 += acc1 * dt; S.v2 += acc2 * dt;
  S.a1 = clamp(S.a1 + S.v1 * dt, -BMB_MAX1, BMB_MAX1);
  S.a2 = clamp(S.a2 + S.v2 * dt, -BMB_MAX2, BMB_MAX2);
}

// empurra os colmos para longe do baque; power em rad/s no colmo colado ao impacto
function bmbKickStalks(x, power, list) {
  for (const S of list) {
    const w = clamp(1 - Math.abs(S.x - x) / BMB_KICK_R, 0, 1);
    if (w <= 0) continue;
    const dir = Math.sign(S.x - x) || 1, k = power * w * w;
    S.v1 += dir * k * (S.cut ? 0.4 : 1);
    S.v2 += dir * k * 1.5;
  }
}

function bmbKickAll(x, power) {
  Bmb.ready();
  bmbKickStalks(x, power, Bmb.stalks);
  bmbKickStalks(x, power * 0.7, Bmb.back);
}

// corta o colmo em pé mais perto de x (até `reach`) na altura do impacto; devolve o colmo ou null
function bmbCutNearest(x, y, dir, reach = BMB_CUT_R) {
  Bmb.ready();
  if (Bmb.cuts >= BMB_CUT_MAX) return null;
  let best = null, bd = reach;
  for (const S of Bmb.stalks) {
    const d = Math.abs(S.x - x);
    if (!S.cut && d < bd) { bd = d; best = S; }
  }
  if (!best) return null;
  bmbCut(best, y, dir);
  return best;
}

function bmbCut(S, y, dir) {
  Bmb.cuts++;
  S.cut = clamp(-y + 10, 70, 240);
  // perto da parede ele cai para dentro da arena
  S.cutDir = Math.abs(S.x) > 700 ? -Math.sign(S.x) : (dir || Math.sign(S.x) || 1);
  const ang = bmbSegAngles(S)[0];
  const bx = S.x + Math.sin(ang) * S.cut, by = -Math.cos(ang) * S.cut;
  Bmb.pieces.push({ S, x: bx, y: by, vx: S.cutDir * 70, vy: -40, a: ang + S.cutDir * 0.06, va: S.cutDir * 0.95, len: S.h - S.cut, age: 0, rest: 0, landed: false });
  S.v1 -= S.cutDir * 0.6;
  for (let i = 0; i < 10; i++) bmbSpawnLeaf(S.x + (Math.random() - 0.5) * 160, -360 - Math.random() * 380, S.cutDir * 120, -60);
  bmbSound('bmbCorte', 0.85);
  if (typeof Kairos !== 'undefined') {
    Kairos.debris('plank', bx, by, 4, { dir: S.cutDir > 0 ? -40 : -140, spread: 60, speed: 420, size: 7, colors: [0xd6e2a0, 0x86a45c], life: 1.2 });
  }
}

function bmbStepPieces(dt) {
  const L = Bmb.pieces;
  for (let i = L.length - 1; i >= 0; i--) {
    const P = L[i];
    P.age += dt;
    if (P.landed) {
      P.rest += dt;
      if (P.rest > BMB_PIECE_REST + BMB_PIECE_FADE) L.splice(i, 1);
      continue;
    }
    // vara girando em torno da ponta de baixo, que escorrega do toco e cai até o chão
    const alpha = (3 * BMB_GRAV / (2 * Math.max(200, P.len * 0.7))) * Math.sin(P.a);
    P.va += alpha * dt;
    P.a += P.va * dt;
    if (P.y < 0) { P.vy += BMB_GRAV * dt; P.y = Math.min(0, P.y + P.vy * dt); P.x += P.vx * dt; }
    if (Math.abs(P.a) >= Math.PI / 2 - 0.04) {
      P.a = Math.sign(P.a) * (Math.PI / 2 - 0.04);
      P.y = 0;
      P.landed = true;
      const tipX = P.x + Math.sin(P.a) * P.len;
      bmbSound('bmbQueda', 0.8);
      bmbRipple(tipX, 5);
      bmbSplashAt(lerp(P.x, tipX, 0.5), 10);
      if (typeof Camera !== 'undefined' && Camera.shake) Camera.shake(5, 0.25);
      for (let k = 0; k < 8; k++) bmbSpawnLeaf(lerp(P.x, tipX, Math.random()), -20, (Math.random() - 0.5) * 300, -260 - Math.random() * 160);
    }
  }
}

// ---------- folhas ----------
function bmbSpawnLeaf(x, y, vx = 0, vy = 0, rr = Math.random) {
  if (Bmb.leaves.length >= BMB_LEAF_CAP) Bmb.leaves.shift();
  Bmb.leaves.push({ x, y, vx, vy, a: rr() * TAU, va: (rr() - 0.5) * 4, s: 0.7 + rr() * 0.6, ph: rr() * TAU,
    z: rr() < 0.25 ? 1.25 + rr() * 0.35 : 1, tone: rr(), rest: 0 });
}

function bmbStepLeaves(dt, F) {
  for (const p of Bmb.leaves) {
    if (p.y >= 2 && p.vy >= 0) {
      p.y = 2; p.vx *= 0.8; p.vy = 0; p.va *= 0.7; p.rest += dt;
      if (F) for (const f of F) if (Math.abs(f.x - p.x) < 60 && Math.abs(f.vx) > 260) { p.vx += f.vx * 0.4; p.vy = -160 - Math.random() * 100; p.rest = 0; }
      if (p.rest > 5 * p.s) { p.x = (Math.random() * 2 - 1) * 1000; p.y = -760 - Math.random() * 200; p.vx = 0; p.vy = 0; p.rest = 0; }
      continue;
    }
    // a chuva derruba: folha molhada cai mais reta que folha seca
    p.vy += 260 * dt;
    p.vx += (BMB_WIND - p.vx) * 1.2 * dt + Math.sin(p.a * 2 + p.ph) * 160 * dt;
    p.vy *= 1 - 1.1 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.va += Math.sin(Bmb.time * 3 + p.ph) * 2 * dt;
    p.a += p.va * dt;
  }
}

// ---------- chuva no chão: coroas de respingo ----------
function bmbStepSplashes(dt, G) {
  const L = Bmb.splashes;
  for (let i = L.length - 1; i >= 0; i--) { L[i].age += dt; if (L[i].age >= L[i].life) L.splice(i, 1); }
  const cx = typeof Camera !== 'undefined' ? Camera.x : 0;
  for (let k = 0; k < 2 && L.length < BMB_SPLASH_CAP; k++) {
    L.push({ x: cx + (Math.random() * 2 - 1) * 900, y: 4 + Math.random() * 90, age: 0, life: 0.18 + Math.random() * 0.12, s: 0.6 + Math.random() * 0.7 });
  }
  void G;
}

function bmbSplashAt(x, n) {
  for (let k = 0; k < n && Bmb.splashes.length < BMB_SPLASH_CAP + 20; k++) {
    Bmb.splashes.push({ x: x + (Math.random() - 0.5) * 90, y: 4 + Math.random() * 26, age: 0, life: 0.3 + Math.random() * 0.2, s: 1.3 + Math.random() * 0.8 });
  }
  if (typeof Kairos !== 'undefined') Kairos.debris('drop', x, -4, Math.min(10, n), { speed: 360, spread: 120, size: 5, color: 0xd6e0dc, life: 0.7, vz: 120 });
}

// ---------- poças ----------
function bmbStepPuddles() {
  for (const P of Bmb.puddles) {
    const { h, v } = P, n = h.length;
    for (let i = 1; i < n - 1; i++) v[i] = (v[i] + (h[i - 1] + h[i + 1] - 2 * h[i]) * BMB_WAVE_C2 - h[i] * BMB_WAVE_LEVEL) * BMB_WAVE_DAMP;
    for (let i = 1; i < n - 1; i++) h[i] += v[i];
    for (let i = P.rings.length - 1; i >= 0; i--) { const R = P.rings[i]; R.age += DT; if (R.age >= R.life) P.rings.splice(i, 1); }
  }
  // chuva forte: uma gota numa poça a cada 3 quadros
  if (Bmb.frame % 3 === 0) {
    const P = Bmb.puddles[(Math.random() * Bmb.puddles.length) | 0];
    bmbTouchPuddle(P, P.x + (Math.random() * 2 - 1) * P.rx * 0.85, 0.45, 0.4);
  }
}

function bmbTouchPuddle(P, x, strength, life = 0.9) {
  const k = clamp(Math.round(((x - P.x) / P.rx + 1) * 0.5 * (BMB_WAVE_COLS - 1)), 1, BMB_WAVE_COLS - 2);
  for (let i = -2; i <= 2; i++) if (P.h[k + i] !== undefined) P.v[k + i] -= strength * (1 - Math.abs(i) * 0.3);
  if (P.rings.length >= BMB_RING_CAP) P.rings.shift();
  P.rings.push({ x: clamp(x, P.x - P.rx * 0.9, P.x + P.rx * 0.9), age: 0, life, amp: Math.min(1, strength / 5) });
}

function bmbRipple(x, strength) {
  let wet = false;
  for (const P of Bmb.puddles) {
    if (Math.abs(x - P.x) > P.rx + 24) continue;
    bmbTouchPuddle(P, x, strength);
    wet = true;
  }
  return wet;
}

function bmbWaveAt(x) {
  for (const P of Bmb.puddles) {
    if (Math.abs(x - P.x) > P.rx) continue;
    const u = ((x - P.x) / P.rx + 1) * 0.5 * (BMB_WAVE_COLS - 1), i = Math.min(BMB_WAVE_COLS - 2, u | 0);
    return lerp(P.h[i], P.h[i + 1], u - i);
  }
  return 0;
}

// cada pé que acaba de tocar o chão pisa na poça (e espirra água da terra encharcada)
function bmbFootsteps(G) {
  let k = 0;
  for (const view of G.views) {
    const S = view.S;
    if (!S) continue;
    for (const foot of ['fF', 'fB']) {
      const p = S[foot], key = foot + k;
      if (!p) continue;
      const down = p[1] > BMB_FOOT_DOWN;
      if (down && !Bmb.feet[key]) { if (bmbRipple(p[0], 2.2)) bmbSplashAt(p[0], 2); }
      Bmb.feet[key] = down;
    }
    k++;
  }
}

// ---------- névoa rasteira ----------
function bmbStepFog(F, dt) {
  const thin = 1 - Bmb.still * 0.6;
  for (const q of Bmb.fog) {
    q.hx += q.drift * dt;
    if (q.hx < -BMB_FOG_SPAN) q.hx += BMB_FOG_SPAN * 2;
    if (q.hx > BMB_FOG_SPAN) q.hx -= BMB_FOG_SPAN * 2;
    let ax = -q.dx * BMB_FOG_SPRING - q.vx * BMB_FOG_DRAG, ay = -q.dy * BMB_FOG_SPRING - q.vy * BMB_FOG_DRAG;
    if (F) for (const f of F) {
      const ddx = q.hx + q.dx - f.x, ddy = q.y + q.dy - (f.y - 60), d = Math.hypot(ddx, ddy * 0.7) || 1;
      const w = clamp(1 - d / BMB_FOG_PUSH_R, 0, 1);
      if (w <= 0) continue;
      ax += ((ddx || 1) / d) * BMB_FOG_PUSH * w + f.vx * 0.9 * w;
      ay += (ddy / d) * BMB_FOG_PUSH * 0.3 * w;
    }
    q.vx += ax * dt; q.vy += ay * dt;
    q.dx += q.vx * dt; q.dy += q.vy * dt;
    q.x = q.hx + q.dx;
    q.thin = thin;
  }
}

function bmbKickFog(x, y, power) {
  for (const q of Bmb.fog) {
    const ddx = q.x - x, ddy = q.y + q.dy - y, d = Math.hypot(ddx, ddy) || 1, w = clamp(1 - d / 720, 0, 1);
    q.vx += (ddx / d) * power * w; q.vy += (ddy / d) * power * 0.3 * w;
  }
}

// ---------- shishi-odoshi: enche, tomba, despeja, volta e bate na pedra ----------
function bmbStepShishi(dt) {
  const S = Bmb.shishi, rest = -BMB_SHISHI.back;
  if (S.phase === 'fill') {
    S.fill += dt / BMB_SHISHI_FILL;
    S.a = rest + Math.min(1, S.fill) * 0.1;
    if (S.fill >= 1) { S.phase = 'tip'; S.v = 1.5; }
  } else if (S.phase === 'tip') {
    S.v += 16 * dt; S.a += S.v * dt;
    if (S.a >= BMB_SHISHI_TIP) { S.a = BMB_SHISHI_TIP; S.phase = 'back'; S.v = 0; S.fill = 0; bmbShishiPour(); }
  } else {
    S.v -= 22 * dt; S.a += S.v * dt;
    if (S.a <= rest) {
      S.a = rest; S.phase = 'fill'; S.v = 0;
      bmbSound('bmbOco', 0.5);
    }
  }
}

function bmbShishiPour() {
  const x = BMB_SHISHI.pivot[0] + 50;
  for (let i = 0; i < 9; i++) Bmb.drips.push({ x: x + Math.random() * 10, y: -6, vx: -40 + Math.random() * 40, vy: -60 - Math.random() * 60, age: 0 });
}

function bmbStepDrips(dt) {
  for (let i = Bmb.drips.length - 1; i >= 0; i--) {
    const d = Bmb.drips[i];
    d.age += dt; d.vy += BMB_GRAV * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.y > 4 || d.age > 1) Bmb.drips.splice(i, 1);
  }
}

// um baque forte perto faz a bica tombar antes da hora
function bmbNudgeShishi(x, power) {
  const S = Bmb.shishi;
  if (S.phase === 'fill' && Math.abs(x - BMB_SHISHI.x) < 320 && power > 0.3) S.fill = Math.max(S.fill, 1);
}

// ---------- passo ----------
function bmbStep(dt, G) {
  Bmb.ready();
  Bmb.G = G;
  Bmb.frame++;
  Bmb.time += dt;
  const live = !(G && G.M && G.M.hitstop > 0);
  const F = G && G.M ? G.M.fighters : null;
  if (live) {
    for (const S of Bmb.stalks) bmbStepStalk(S, dt, Bmb.time);
    for (const S of Bmb.back) bmbStepStalk(S, dt, Bmb.time);
    bmbStepPieces(dt);
  }
  bmbStepLeaves(dt, F);
  bmbStepSplashes(dt, G);
  bmbStepPuddles();
  if (G && G.views) bmbFootsteps(G);
  bmbStepFog(F, dt);
  bmbStepShishi(dt);
  bmbStepDrips(dt);
  // folha avulsa caindo de vez em quando, mais quando o vento aperta
  Bmb.leafT -= dt;
  if (Bmb.leafT <= 0) {
    Bmb.leafT = 0.35 + Math.random() * 0.6;
    const cx = typeof Camera !== 'undefined' ? Camera.x : 0;
    bmbSpawnLeaf(cx + (Math.random() * 2 - 1) * 900, -720 - Math.random() * 120);
  }
  Bmb.still = Math.max(0, Bmb.still - dt * 0.55);
  Bmb.glow = Math.max(0, Bmb.glow - dt * 0.8);
  for (let s = 0; s < 2; s++) {
    Bmb.fgV[s] += (-Bmb.fgShake[s] * 90 - Bmb.fgV[s] * 6) * dt;
    Bmb.fgShake[s] += Bmb.fgV[s] * dt;
  }
}

function bmbSound(name, vol) { if (typeof Sound !== 'undefined' && Sound.sfx) Sound.sfx(name, vol); }
