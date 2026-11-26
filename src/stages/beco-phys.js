// Beco do Pacto: física do cenário (só apresentação; a simulação nunca lê nada daqui). Lampiões em corda, poças com
// equação de onda, puffs de neblina empurrados pelos lutadores, papéis ao vento, fenda infernal, brasas e mãos de sombra.
'use strict';

const BECO_CABLE_Y = -520;
const BECO_LAMP_DEFS = [{ x: -860, len: 182 }, { x: -440, len: 152 }, { x: -20, len: 190 }, { x: 410, len: 158 }, { x: 850, len: 176 }];
const BECO_LAMP_NODES = 5;
const BECO_LAMP_DAMP = 0.994;
const BECO_LAMP_BREEZE = 2.2;      // brisa constante, em unidades por segundo somadas à ponta
const BECO_LAMP_MAX_SWING = 120;   // acima disso o impacto não soma mais velocidade
const BECO_KICK_RANGE = 1000;      // até onde um baque balança um lampião
const BECO_LIGHT_RANGE = 720;      // só o lampião perto do impacto pede luz do Kairos
const BECO_LIGHT_RGB = [255, 196, 118];
const BECO_LIGHT_R = 430;
const BECO_LIGHT_LIFE = 0.8;
const BECO_LIGHT_A = 0.5;
const BECO_DIM_DECAY = 1.5;        // por segundo: a chama volta depois de um susto

const BECO_PUDDLE_DEFS = [
  { x: -760, y: 23, rx: 124, ry: 15 }, { x: -430, y: 27, rx: 92, ry: 17 }, { x: -185, y: 23, rx: 150, ry: 16 },
  { x: 125, y: 30, rx: 112, ry: 19 }, { x: 385, y: 24, rx: 142, ry: 16 }, { x: 705, y: 26, rx: 102, ry: 17 },
];
const BECO_WAVE_COLS = 28;
const BECO_WAVE_C2 = 0.2;          // velocidade da onda ao quadrado, em colunas por quadro
const BECO_WAVE_DAMP = 0.982;
const BECO_WAVE_LEVEL = 0.03;      // a água volta ao nível: sem isso as gotas acumulam e a poça "sobe"
const BECO_RING_CAP = 5;
const BECO_RAIN_EVERY = 5;         // uma gota na poça a cada tantos quadros
const BECO_FOOT_DOWN = -7;         // pé abaixo disso está no chão

const BECO_FOG_BACK = 8, BECO_FOG_FRONT = 7;
const BECO_FOG_SPAN = 1350;
const BECO_FOG_PUSH_R = 240;       // raio da abertura em volta de cada lutador
const BECO_FOG_PUSH = 1500;
const BECO_FOG_SPRING = 2.2, BECO_FOG_DRAG = 2.6;

const BECO_PAPER_N = 18;
const BECO_PAPER_REST = 7;         // segundos no chão antes de outra folha cair
const BECO_WIND = -34;

const BECO_RIFT_NODES = 22;
const BECO_RIFT_STEP = 36;
const BECO_RIFT_BRANCHES = 12;
const BECO_OPEN_DECAY = 2.1;       // por segundo: abre num instante e fecha sozinha
const BECO_EMBER_CAP = 54;
const BECO_EMBER_RATE = 15;        // brasas por segundo com a fenda inteira
const BECO_HAND_CAP = 14;
const BECO_HANDS_ON_OPEN = 10;
const BECO_HAND_MIN_CRACK = 0.22;

// ---------- montagem: posições fixas por semente, velocidades zeradas ----------
function becoMakeRift() {
  const rr = rng(6660);
  const arms = [-1, 1].map(s => {
    const pts = [[0, 24]];
    for (let i = 1; i <= BECO_RIFT_NODES; i++) {
      const p = pts[i - 1];
      pts.push([p[0] + s * BECO_RIFT_STEP * (0.75 + rr() * 0.5), clamp(p[1] + (rr() - 0.5) * 22, 6, 62)]);
    }
    return pts;
  });
  const branches = [];
  for (let b = 0; b < BECO_RIFT_BRANCHES; b++) {
    const arm = b % 2, at = 2 + ((rr() * (BECO_RIFT_NODES - 4)) | 0), o = arms[arm][at];
    const pts = [[o[0], o[1]]];
    const n = 2 + ((rr() * 3) | 0), s = arm ? 1 : -1;
    for (let k = 1; k <= n; k++) pts.push([pts[k - 1][0] + s * (10 + rr() * 22), pts[k - 1][1] + 7 + rr() * 16]);
    branches.push({ arm, at, pts });
  }
  return { arms, branches };
}

function becoMakeLamp(d, i) {
  const rope = new PhysRope(BECO_LAMP_NODES, d.len, { grav: 1500, damp: BECO_LAMP_DAMP, floor: 1e6 });
  rope.reset(d.x, BECO_CABLE_Y);
  return { i, ax: d.x, ay: BECO_CABLE_Y, len: d.len, rope, x: d.x, y: BECO_CABLE_Y + d.len, ang: 0, dim: 0, handle: null };
}

function becoMakePuddle(d) {
  return Object.assign({}, d, { h: new Float32Array(BECO_WAVE_COLS), v: new Float32Array(BECO_WAVE_COLS), rings: [] });
}

function becoMakeFog(rr, front) {
  const hx = (rr() * 2 - 1) * BECO_FOG_SPAN;
  return {
    hx, x: hx, dx: 0, dy: 0, vx: 0, vy: 0, front,
    y: front ? -8 - rr() * 70 : -30 - rr() * 150,
    r: (front ? 150 : 150) + rr() * (front ? 110 : 130),
    a: front ? 0.2 + rr() * 0.16 : 0.26 + rr() * 0.26, dark: !front && rr() < 0.45,
    flat: 0.34 + rr() * 0.22, drift: (front ? -26 : -12) * (0.6 + rr() * 0.8),
  };
}

function becoMakePaper(rr, i) {
  return {
    leaf: i % 3 !== 0, x: (rr() * 2 - 1) * 950, y: -40 - rr() * 620, z: 1 + rr() * 0.3, vx: 0, vy: 0, a: rr() * TAU, va: 0,
    ph: rr() * TAU, s: 0.7 + rr() * 0.8, rest: 0, tone: rr(),
  };
}

const Beco = {
  lamps: [], puddles: [], fog: [], papers: [], rift: becoMakeRift(), feet: [], embers: [], hands: [],
  crack: 0, open: 0, openX: 0, pendingBlood: false, emberAcc: 0, handT: 2, frame: 0, time: 0, flap: [0, 0], flapV: [0, 0], G: null,

  reset() {
    const rr = rng(1888);
    this.lamps = BECO_LAMP_DEFS.map(becoMakeLamp);
    this.puddles = BECO_PUDDLE_DEFS.map(becoMakePuddle);
    this.fog = [];
    for (let i = 0; i < BECO_FOG_BACK; i++) this.fog.push(becoMakeFog(rr, false));
    for (let i = 0; i < BECO_FOG_FRONT; i++) this.fog.push(becoMakeFog(rr, true));
    this.papers = Array.from({ length: BECO_PAPER_N }, (_, i) => becoMakePaper(rr, i));
    this.feet = [false, false, false, false];
    this.embers = []; this.hands = [];
    this.crack = 0; this.open = 0; this.openX = 0; this.pendingBlood = false; this.emberAcc = 0;
    this.handT = 2; this.frame = 0; this.time = 0; this.flap = [0, 0]; this.flapV = [0, 0]; this.G = null;
  },

  ready() { if (!this.lamps.length) this.reset(); },
};

// ---------- lampiões ----------
function becoStepLamps(live, dt) {
  const breeze = Math.sin(Beco.time * 0.73) * BECO_LAMP_BREEZE;
  for (const L of Beco.lamps) {
    // no hitstop a corda nem relaxa: congela junto da luta, e o impacto guardado solta quando o tempo volta
    if (live) {
      L.rope.kick(L.x, L.y, (breeze + Math.sin(Beco.time * 1.1 + L.i * 2) * BECO_LAMP_BREEZE * 0.5) * dt * 60, 0, L.len);
      L.rope.step([L.ax, L.ay], null, true);
    }
    const n = L.rope.pts.length, tip = L.rope.pts[n - 1], prev = L.rope.pts[n - 2];
    L.x = tip[0]; L.y = tip[1];
    L.ang = Math.atan2(tip[0] - prev[0], tip[1] - prev[1]);
    L.dim = Math.max(0, L.dim - BECO_DIM_DECAY * dt);
    if (L.handle) {
      if (L.handle.age >= L.handle.life) L.handle = null;
      else { L.handle.x = L.x; L.handle.y = L.y; }
    }
  }
}

function becoKickLamps(x, power) {
  for (const L of Beco.lamps) {
    const w = clamp(1 - Math.abs(L.x - x) / BECO_KICK_RANGE, 0, 1);
    if (w <= 0 || Math.abs(L.x - L.ax) > BECO_LAMP_MAX_SWING) continue;
    const dir = Math.sign(L.x - x) || 1;
    L.rope.kick(L.x, L.y, dir * power * w * w, -power * 0.12 * w, L.len * 1.6);
  }
}

// só um pedido de luz por lampião: o motor tem poucas vagas e o pós custa enquanto há efeito
function becoLampLight(x) {
  if (typeof Kairos === 'undefined' || !Kairos.light || !Beco.lamps.length) return;
  const L = Beco.lamps.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
  if (Math.abs(L.x - x) > BECO_LIGHT_RANGE) return;
  if (L.handle) { L.handle.age = Math.min(L.handle.age, 0.1); return; }
  Kairos.light(L.x, L.y, BECO_LIGHT_RGB, BECO_LIGHT_R, BECO_LIGHT_LIFE, BECO_LIGHT_A);
  L.handle = Kairos.lights ? Kairos.lights[Kairos.lights.length - 1] : null;
}

// ---------- poças: onda 1D em cada uma, com anéis que abrem a partir do toque ----------
function becoStepPuddles() {
  for (const P of Beco.puddles) {
    const { h, v } = P, n = h.length;
    for (let i = 1; i < n - 1; i++) v[i] = (v[i] + (h[i - 1] + h[i + 1] - 2 * h[i]) * BECO_WAVE_C2 - h[i] * BECO_WAVE_LEVEL) * BECO_WAVE_DAMP;
    for (let i = 1; i < n - 1; i++) h[i] += v[i];
    for (let i = P.rings.length - 1; i >= 0; i--) {
      const R = P.rings[i];
      R.age += DT;
      if (R.age >= R.life) P.rings.splice(i, 1);
    }
  }
}

function becoTouchPuddle(P, x, strength, life = 0.9) {
  const k = clamp(Math.round(((x - P.x) / P.rx + 1) * 0.5 * (BECO_WAVE_COLS - 1)), 1, BECO_WAVE_COLS - 2);
  for (let i = -2; i <= 2; i++) if (P.h[k + i] !== undefined) P.v[k + i] -= strength * (1 - Math.abs(i) * 0.3);
  if (P.rings.length >= BECO_RING_CAP) P.rings.shift();
  P.rings.push({ x: clamp(x, P.x - P.rx * 0.9, P.x + P.rx * 0.9), age: 0, life, amp: Math.min(1, strength / 5) });
}

// toca toda poça que está sob x; devolve verdadeiro se alguma molhou
function becoRipple(x, strength) {
  let wet = false;
  for (const P of Beco.puddles) {
    if (Math.abs(x - P.x) > P.rx + 26) continue;
    becoTouchPuddle(P, x, strength);
    wet = true;
  }
  return wet;
}

function becoRain() {
  if (Beco.frame % BECO_RAIN_EVERY !== 0 || !Beco.puddles.length) return;
  const P = Beco.puddles[(Math.random() * Beco.puddles.length) | 0];
  becoTouchPuddle(P, P.x + (Math.random() * 2 - 1) * P.rx * 0.85, 0.5, 0.42);
}

// cada pé que acaba de tocar o chão pisa na poça, sem depender de evento da simulação
function becoFootsteps(G) {
  let k = 0;
  for (const view of G.views) {
    const S = view.S;
    for (const j of ['fF', 'fB']) {
      const foot = S && S[j], down = !!foot && foot[1] > BECO_FOOT_DOWN;
      if (down && !Beco.feet[k]) becoRipple(foot[0], 2.6);
      Beco.feet[k++] = down;
    }
  }
}

// ---------- neblina ----------
function becoStepFog(G, dt) {
  const F = G.M.fighters;
  for (const q of Beco.fog) {
    q.hx += q.drift * dt;
    if (q.hx < -BECO_FOG_SPAN) q.hx += BECO_FOG_SPAN * 2;
    if (q.hx > BECO_FOG_SPAN) q.hx -= BECO_FOG_SPAN * 2;
    let ax = -q.dx * BECO_FOG_SPRING - q.vx * BECO_FOG_DRAG, ay = -q.dy * BECO_FOG_SPRING - q.vy * BECO_FOG_DRAG;
    for (const f of F) {
      const ddx = q.hx + q.dx - f.x, ddy = q.y + q.dy - (f.y - 90), d = Math.hypot(ddx, ddy * 0.7) || 1;
      const w = clamp(1 - d / BECO_FOG_PUSH_R, 0, 1);
      if (w <= 0) continue;
      ax += ((ddx || 1) / d) * BECO_FOG_PUSH * w + f.vx * 0.9 * w;
      ay += (ddy / d) * BECO_FOG_PUSH * 0.35 * w + f.vy * 0.4 * w;
    }
    q.vx += ax * dt; q.vy += ay * dt;
    q.dx += q.vx * dt; q.dy += q.vy * dt;
    q.x = q.hx + q.dx;
  }
}

function becoKickFog(x, y, power) {
  for (const q of Beco.fog) {
    const ddx = q.x - x, ddy = q.y + q.dy - y, d = Math.hypot(ddx, ddy) || 1;
    const w = clamp(1 - d / 760, 0, 1);
    q.vx += (ddx / d) * power * w; q.vy += (ddy / d) * power * 0.4 * w;
  }
}

// ---------- papéis e folhas ----------
function becoLiftPaper(p, vx, vy) {
  p.rest = 0; p.vx += vx; p.vy += vy; p.va += vx * 0.012;
}

function becoStepPaper(p, F, dt) {
  const floorY = 2;
  if (p.y >= floorY && p.rest >= 0 && p.vy >= 0) {
    p.y = floorY; p.vx *= 0.82; p.vy = 0; p.va *= 0.8; p.rest += dt;
    for (const f of F) if (Math.abs(f.x - p.x) < 70 && Math.abs(f.vx) > 220) becoLiftPaper(p, f.vx * 0.5, -180 - Math.random() * 120);
    if (p.rest > BECO_PAPER_REST * p.s) {
      p.x = (Math.random() * 2 - 1) * 950; p.y = -720; p.vx = 0; p.vy = 0; p.rest = 0;
    }
    return;
  }
  // queda com arrasto e balanço de folha: o ar empurra de lado conforme ela gira
  p.vy += (150 + (p.leaf ? 0 : 70)) * dt;
  p.vx += (BECO_WIND - p.vx) * 1.1 * dt + Math.sin(p.a * 2 + p.ph) * 220 * dt;
  p.vy *= 1 - 1.4 * dt;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.va += Math.sin(Beco.time * 3 + p.ph) * 2.4 * dt;
  p.va *= 1 - 0.9 * dt;
  p.a += p.va * dt * 60 * 0.06;
  const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  if (Math.abs(p.x) > wall) { p.x = Math.sign(p.x) * wall; p.vx *= -0.5; }
}

function becoKickPapers(x, y, power) {
  for (const p of Beco.papers) {
    const ddx = p.x - x, d = Math.hypot(ddx, p.y - y) || 1, w = clamp(1 - d / 820, 0, 1);
    if (w > 0) becoLiftPaper(p, (ddx / d) * power * w, -power * 0.7 * w);
  }
}

// ---------- fenda, brasas, mãos ----------
function becoRiftPoint() {
  const arm = Beco.rift.arms[Math.random() < 0.5 ? 0 : 1];
  const reach = Math.max(2, Math.floor(becoRiftReach() * BECO_RIFT_NODES));
  return arm[1 + ((Math.random() * reach) | 0)] || arm[0];
}

// fração de cada braço da fenda já aberta; no instante do KO ela corre inteira
function becoRiftReach() { return clamp(Math.max(Math.pow(Beco.crack, 0.7), Beco.open * 1.2), 0, 1); }

function becoEmit(n, big) {
  for (let i = 0; i < n && Beco.embers.length < BECO_EMBER_CAP; i++) {
    const p = big ? [Beco.openX + (Math.random() - 0.5) * 420, 20] : becoRiftPoint();
    Beco.embers.push({
      x: p[0], y: p[1], vx: (Math.random() - 0.5) * 50, vy: -(big ? 380 : 90) - Math.random() * (big ? 420 : 120),
      age: 0, life: 1 + Math.random() * 1.5, size: 2 + Math.random() * 3, ph: Math.random() * TAU,
    });
  }
}

function becoStepEmbers(dt) {
  Beco.emberAcc += Math.pow(Beco.crack, 1.3) * BECO_EMBER_RATE * dt;
  if (Beco.crack > 0.05 && Beco.emberAcc >= 1) { const n = Beco.emberAcc | 0; Beco.emberAcc -= n; becoEmit(n, false); }
  const L = Beco.embers;
  for (let i = L.length - 1; i >= 0; i--) {
    const q = L[i];
    q.age += dt;
    if (q.age >= q.life) { L.splice(i, 1); continue; }
    q.vx += (BECO_WIND * 0.6 - q.vx + Math.sin(q.age * 6 + q.ph) * 90) * dt;
    q.vy *= 1 - 0.5 * dt;
    q.x += q.vx * dt; q.y += q.vy * dt;
  }
}

function becoSpawnHand(x, y, tall) {
  if (Beco.hands.length >= BECO_HAND_CAP) Beco.hands.shift();
  Beco.hands.push({
    x, y, age: 0, life: (tall ? 0.8 : 0.4) + Math.random() * 0.3, reach: (tall ? 170 : 80) + Math.random() * (tall ? 170 : 90),
    lean: (Math.random() - 0.5) * 0.9, ph: Math.random() * TAU, spread: 0.7 + Math.random() * 0.5,
    w: tall ? 1 + Math.random() * 0.6 : 0.62 + Math.random() * 0.25, tall,
  });
}

function becoStepHands(dt) {
  for (let i = Beco.hands.length - 1; i >= 0; i--) {
    Beco.hands[i].age += dt;
    if (Beco.hands[i].age >= Beco.hands[i].life) Beco.hands.splice(i, 1);
  }
  if (Beco.crack < BECO_HAND_MIN_CRACK) return;
  Beco.handT -= dt * (0.5 + Beco.crack);
  if (Beco.handT > 0) return;
  Beco.handT = 1 + Math.random() * 2.4;
  for (let k = 1 + ((Math.random() * 3) | 0); k > 0; k--) { const p = becoRiftPoint(); becoSpawnHand(p[0], p[1], false); }
}

function becoAddCrack(amount) { Beco.crack = clamp(Beco.crack + amount, 0, 1); }

// ---------- passo ----------
function becoStep(dt, G) {
  Beco.ready();
  Beco.G = G;
  Beco.frame++;
  Beco.time += dt;
  const live = !(G.M && G.M.hitstop > 0);
  if (Beco.pendingBlood) {
    // depois do frame do evento: a cor do KO entra antes e a de sangue fica por cima dela
    Beco.pendingBlood = false;
    if (typeof Kairos !== 'undefined') Kairos.grade('blood', 1.7, 1);
  }
  becoStepLamps(live, dt);
  becoStepPuddles();
  becoRain();
  if (G.views) becoFootsteps(G);
  if (G.M) {
    becoStepFog(G, dt);
    for (const p of Beco.papers) becoStepPaper(p, G.M.fighters, dt);
  }
  becoStepEmbers(dt);
  becoStepHands(dt);
  Beco.open = Beco.open < 0.002 ? 0 : Beco.open * Math.exp(-BECO_OPEN_DECAY * dt);
  for (let s = 0; s < 2; s++) {
    Beco.flapV[s] += (-Beco.flap[s] * 60 - Beco.flapV[s] * 5) * dt;
    Beco.flap[s] += Beco.flapV[s] * dt;
  }
}
