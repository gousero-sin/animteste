// Fundição a Vapor: a física do cenário (só apresentação; a simulação nunca lê nada daqui). Correntes com gancho em
// corda verlet presas ao trilho da ponte rolante, o cadinho pendurado (pêndulo que tomba no KO), faíscas que quicam,
// vapor em bolhas (das grades, das válvulas e do cano da frente), névoa quente que abre nos lutadores, engrenagens.
'use strict';

const FND_RAIL_Y = -700;
const FND_CHAINS = [{ x: -560, len: 360 }, { x: -150, len: 300 }, { x: 280, len: 340 }, { x: 880, len: 250 }];
const FND_CHAIN_NODES = 9;
const FND_CRUCIBLE = { x: 690, len: 300 };
const FND_JOINT_R = 38;                 // raio em que uma junta do lutador empurra a corrente
const FND_KICK_R = 700;
const FND_SPARK_CAP = 110;
const FND_PUFF_CAP = 70;
const FND_HAZE_BACK = 8, FND_HAZE_FRONT = 6, FND_HAZE_SPAN = 1300;
const FND_GEAR_SPEED = 0.35;            // rad/s do volante
// as grades sopram no ciclo da zona `vapor` de src/palco/fundicao.js (lido de lá quando a simulação está carregada)
const FND_JET_FALLBACK = [
  { x0: -470, x1: -370, period: 420, offset: 120, warn: 50, on: 36 },
  { x0: 330, x1: 430, period: 420, offset: 330, warn: 50, on: 36 },
];

function fndJetZones() {
  if (typeof palcoOf === 'function') {
    const P = palcoOf('fundicao');
    if (P && P.zones) { const z = P.zones.filter(q => q.kind === 'hazard' && q.name === 'vapor'); if (z.length) return z; }
  }
  return FND_JET_FALLBACK;
}

// fase do jato numa grade: 0 = quieta, 1 = chiando (aviso), 2 = soprando; k = 0..1 dentro da fase
function fndJetPhase(Z, frame, M) {
  // grade desligada pela alavanca (elemento fixo novo, src/engine/fixos-novos.js): sem vapor
  if (M && M.fixS && M.fixS.list.some(f => f.type === 'geiser' && f.dis && f.x0 === Z.x0)) return { ph: 0, k: 0 };
  const t = ((frame - Z.offset) % Z.period + Z.period) % Z.period;
  if (frame < Z.offset) return { ph: 0, k: 0 };
  if (t < Z.warn) return { ph: 1, k: t / Z.warn };
  if (t < Z.warn + Z.on) return { ph: 2, k: (t - Z.warn) / Z.on };
  return { ph: 0, k: 0 };
}

const Fnd = {
  chains: [], cru: null, sparks: [], puffs: [], haze: [], embers: [], spill: null,
  gear: 0, gearV: FND_GEAR_SPEED, boost: 0, heat: 0, whistle: 0, pipeHiss: 0, pipeT: 5, time: 0, frame: 0, G: null, made: false, jets: null,

  ready() { if (!this.made) this.reset(); },

  reset() {
    this.made = true;
    this.chains = FND_CHAINS.map((d, i) => {
      const rope = new PhysRope(FND_CHAIN_NODES, d.len, { grav: 1700, damp: 0.992, floor: 1e6 });
      rope.reset(d.x, FND_RAIL_Y);
      return { ...d, i, rope };
    });
    this.cru = { th: 0, w: 0, tip: 0, tipV: 0, pour: 0, spent: false };
    this.sparks = []; this.puffs = []; this.embers = []; this.spill = null;
    const rr = rng(3303);
    this.haze = [];
    for (let i = 0; i < FND_HAZE_BACK + FND_HAZE_FRONT; i++) {
      const front = i >= FND_HAZE_BACK;
      this.haze.push({ hx: (rr() * 2 - 1) * FND_HAZE_SPAN, x: 0, y: front ? -30 - rr() * 50 : -60 - rr() * 140, dx: 0, dy: 0, vx: 0, vy: 0,
        drift: (front ? 22 : 12) * (0.6 + rr() * 0.8), w: front ? 240 + rr() * 160 : 320 + rr() * 260, h: front ? 60 + rr() * 40 : 90 + rr() * 70,
        a: front ? 0.16 + rr() * 0.12 : 0.2 + rr() * 0.14, front });
    }
    for (const q of this.haze) q.x = q.hx;
    this.gear = 0; this.gearV = FND_GEAR_SPEED; this.boost = 0; this.heat = 0; this.whistle = 0; this.pipeHiss = 0; this.pipeT = 5;
    this.jets = null;
  },
};

// ---------- correntes ----------
function fndChainTip(C) { return C.rope.pts[C.rope.pts.length - 1]; }

function fndStepChains(live, G) {
  const sway = Math.sin(Fnd.time * 0.6) * 1.2;
  for (const C of Fnd.chains) {
    if (live) { C.rope.kick(fndChainTip(C)[0], fndChainTip(C)[1], sway * (C.i % 2 ? 1 : -1), 0, C.len); C.rope.step([C.x, FND_RAIL_Y], null, true); }
    if (G && G.views) fndPushChain(C, G.views);
  }
}

// as juntas dos lutadores empurram os elos (deslocar o ponto vira velocidade no verlet)
function fndPushChain(C, views) {
  const P = C.rope.pts;
  for (const view of views) {
    const S = view.S;
    if (!S) continue;
    for (const j of ['head', 'hF', 'hB', 'fF', 'fB', 'neck']) {
      const q = S[j];
      if (!q) continue;
      for (let i = 2; i < P.length; i++) {
        const dx = P[i][0] - q[0], dy = P[i][1] - q[1], d = Math.hypot(dx, dy);
        if (d >= FND_JOINT_R || d < 1e-3) continue;
        const k = (FND_JOINT_R - d) / d * 0.5;
        P[i][0] += dx * k; P[i][1] += dy * k * 0.4;
      }
    }
  }
}

function fndKickChains(x, power) {
  for (const C of Fnd.chains) {
    const tip = fndChainTip(C), w = clamp(1 - Math.abs(tip[0] - x) / FND_KICK_R, 0, 1);
    if (w <= 0) continue;
    const dir = Math.sign(tip[0] - x) || 1;
    C.rope.kick(tip[0], tip[1], dir * power * w * w, -power * 0.15 * w, C.len * 1.4);
  }
  const cu = Fnd.cru, w = clamp(1 - Math.abs(FND_CRUCIBLE.x - x) / FND_KICK_R, 0, 1);
  if (w > 0) cu.w += (Math.sign(FND_CRUCIBLE.x - x) || 1) * power * w * w * 0.0016;
}

// ---------- cadinho: pêndulo pesado; no KO tomba e derrama ----------
function fndCruciblePos() {
  const cu = Fnd.cru;
  return [FND_CRUCIBLE.x + Math.sin(cu.th) * FND_CRUCIBLE.len, FND_RAIL_Y + Math.cos(cu.th) * FND_CRUCIBLE.len];
}

// boca do cadinho (de onde o metal cai) no mundo
function fndCrucibleLip() {
  const [x, y] = fndCruciblePos(), a = Fnd.cru.th + Fnd.cru.tip;
  const lx = -44, ly = -34;
  return [x + lx * Math.cos(a) - ly * Math.sin(a), y + 20 + lx * Math.sin(a) + ly * Math.cos(a)];
}

function fndStepCrucible(live, dt) {
  const cu = Fnd.cru;
  if (live) {
    cu.w += (-(1700 / FND_CRUCIBLE.len) * Math.sin(cu.th) - cu.w * 0.6) * dt;
    cu.th = clamp(cu.th + cu.w * dt, -0.5, 0.5);
  }
  // tombo: mola para o ângulo pedido (pour > 0 inclina e derrama)
  const want = cu.pour > 0 ? -1.75 : 0;
  cu.tipV += ((want - cu.tip) * 14 - cu.tipV * 5) * dt;
  cu.tip += cu.tipV * dt;
  if (cu.pour > 0) {
    cu.pour = Math.max(0, cu.pour - dt);
    if (cu.pour === 0) cu.spent = true;     // esvaziou: daqui até o próximo round fica só a crosta
    if (cu.tip < -1.1) {
      const [lx, ly] = fndCrucibleLip();
      if (!Fnd.spill) Fnd.spill = { x: lx, r: 10, age: 0, heat: 1 };
      Fnd.spill.r = Math.min(150, Fnd.spill.r + 160 * dt);
      Fnd.spill.heat = 1;
      for (let k = 0; k < 3; k++) fndSpark(lx + (Math.random() - 0.5) * 40, -6, (Math.random() - 0.5) * 520, -260 - Math.random() * 520, 0.8);
      void ly;
    }
  }
  if (Fnd.spill) {
    Fnd.spill.age += dt;
    if (cu.pour <= 0) Fnd.spill.heat = Math.max(0, Fnd.spill.heat - dt * 0.18);
    if (Fnd.spill.heat <= 0) Fnd.spill = null;
  }
}

// ---------- faíscas ----------
function fndSpark(x, y, vx, vy, life = 0.7) {
  if (Fnd.sparks.length >= FND_SPARK_CAP) Fnd.sparks.shift();
  Fnd.sparks.push({ x, y, vx, vy, age: 0, life: life * (0.6 + Math.random() * 0.6), b: 0 });
}

function fndSparkShower(x, n, top) {
  for (let i = 0; i < n; i++) fndSpark(x + (Math.random() - 0.5) * 260, top + Math.random() * 30, (Math.random() - 0.5) * 240, 40 + Math.random() * 200, 1.4);
}

function fndSparkBurst(x, y, n, dir = 0) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2 + dir * 0.5, s = 300 + Math.random() * 700;
    fndSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, 0.6);
  }
}

function fndStepSparks(dt) {
  const L = Fnd.sparks;
  for (let i = L.length - 1; i >= 0; i--) {
    const s = L[i];
    s.age += dt;
    if (s.age >= s.life) { L.splice(i, 1); continue; }
    s.vy += 1500 * dt; s.vx *= 1 - 0.8 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.y > 4 && s.vy > 0) { s.y = 4; s.vy *= -0.32; s.vx *= 0.6; s.b++; if (s.b > 2) s.age = s.life; }
  }
}

// ---------- vapor ----------
function fndPuff(x, y, vx, vy, r, life, front = false, a = 0.75) {
  if (Fnd.puffs.length >= FND_PUFF_CAP) Fnd.puffs.shift();
  Fnd.puffs.push({ x, y, vx, vy, r, grow: r * 1.8, age: 0, life, front, a });
}

function fndStepPuffs(dt) {
  const L = Fnd.puffs;
  for (let i = L.length - 1; i >= 0; i--) {
    const q = L[i];
    q.age += dt;
    if (q.age >= q.life) { L.splice(i, 1); continue; }
    q.vx *= 1 - 1.6 * dt; q.vy *= 1 - 1.4 * dt; q.vy -= 40 * dt;
    q.x += q.vx * dt; q.y += q.vy * dt;
  }
}

// jatos das grades, no relógio da luta (M.frame): chiado de aviso, depois a coluna de vapor
function fndStepJets(G) {
  const M = G && G.M;
  if (!M) return;
  if (!Fnd.jets) Fnd.jets = fndJetZones().map(Z => ({ Z, ph: 0 }));
  for (const J of Fnd.jets) {
    const { ph, k } = fndJetPhase(J.Z, M.frame, M), cx = (J.Z.x0 + J.Z.x1) / 2, w = J.Z.x1 - J.Z.x0;
    if (ph === 1 && Fnd.frame % 6 === 0) fndPuff(cx + (Math.random() - 0.5) * w, 6, (Math.random() - 0.5) * 30, -90 - Math.random() * 60, 18 + k * 18, 0.7);
    if (ph === 2 && Fnd.frame % 2 === 0) {
      for (let n = 0; n < 2; n++) fndPuff(cx + (Math.random() - 0.5) * w * 0.8, 0, (Math.random() - 0.5) * 80, -900 - Math.random() * 500, 34 + Math.random() * 26, 0.9 + Math.random() * 0.4, Math.random() < 0.3);
    }
    if (ph === 1 && J.ph === 0) fndSound('fndVapor', 0.25);
    if (ph === 2 && J.ph !== 2) fndSound('fndVapor', 0.6);
    J.ph = ph;
  }
}

// rajada de vapor em todas as saídas (KO, golpe final do supremo)
function fndSteamAll(power) {
  // colunas altas nas grades (atrás dos lutadores) e baforadas laterais nas paredes, que não chegam ao centro
  for (const J of Fnd.jets || []) {
    const cx = (J.Z.x0 + J.Z.x1) / 2;
    for (let n = 0; n < 6 * power; n++) fndPuff(cx + (Math.random() - 0.5) * 100, 0, (Math.random() - 0.5) * 160, -700 - Math.random() * 700, 36 + Math.random() * 26, 1.2, false, 0.7);
  }
  for (let n = 0; n < 4 * power; n++) {
    const s = Math.random() < 0.5 ? -1 : 1;
    fndPuff(s * (960 + Math.random() * 60), -80 - Math.random() * 360, -s * (120 + Math.random() * 160), (Math.random() - 0.5) * 60, 40 + Math.random() * 24, 1.4, true, 0.4);
  }
  Fnd.pipeHiss = Math.max(Fnd.pipeHiss, 1.2 * power);
  Fnd.whistle = Math.max(Fnd.whistle, power);
}

// névoa quente rasteira: volta ao lugar por mola e abre nos lutadores
function fndStepHaze(F, dt) {
  for (const q of Fnd.haze) {
    q.hx += q.drift * dt;
    if (q.hx > FND_HAZE_SPAN) q.hx -= FND_HAZE_SPAN * 2;
    let ax = -q.dx * 2.2 - q.vx * 2.6, ay = -q.dy * 2.2 - q.vy * 2.6;
    if (F) for (const f of F) {
      const ddx = q.hx + q.dx - f.x, ddy = q.y + q.dy - (f.y - 80), d = Math.hypot(ddx, ddy * 0.7) || 1, w = clamp(1 - d / 240, 0, 1);
      if (w <= 0) continue;
      ax += ((ddx || 1) / d) * 1400 * w + f.vx * 0.9 * w;
      ay += (ddy / d) * 400 * w;
    }
    q.vx += ax * dt; q.vy += ay * dt; q.dx += q.vx * dt; q.dy += q.vy * dt;
    q.x = q.hx + q.dx;
  }
}

function fndKickHaze(x, y, power) {
  for (const q of Fnd.haze) {
    const ddx = q.x - x, ddy = q.y + q.dy - y, d = Math.hypot(ddx, ddy) || 1, w = clamp(1 - d / 700, 0, 1);
    q.vx += (ddx / d) * power * w; q.vy += (ddy / d) * power * 0.3 * w;
  }
}

// ---------- brasas subindo do forno ----------
function fndStepEmbers(dt) {
  const L = Fnd.embers;
  if (L.length < 40 && Math.random() < 0.4 + Fnd.heat) {
    const cx = typeof Camera !== 'undefined' ? Camera.x : 0;
    L.push({ x: cx + (Math.random() * 2 - 1) * 900, y: 10, vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 90, age: 0, life: 2.5 + Math.random() * 2, ph: Math.random() * TAU, z: Math.random() < 0.3 ? 1.3 : 1 });
  }
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i];
    e.age += dt;
    if (e.age >= e.life) { L.splice(i, 1); continue; }
    e.vx += Math.sin(e.age * 3 + e.ph) * 40 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
  }
}

// ---------- passo ----------
function fndStep(dt, G) {
  Fnd.ready();
  Fnd.G = G;
  Fnd.frame++;
  Fnd.time += dt;
  const live = !(G && G.M && G.M.hitstop > 0);
  fndStepChains(live, G);
  fndStepCrucible(live, dt);
  fndStepSparks(dt);
  fndStepPuffs(dt);
  fndStepJets(G);
  fndStepHaze(G && G.M ? G.M.fighters : null, dt);
  fndStepEmbers(dt);
  // engrenagens: engasgam no golpe forte e disparam no supremo, sempre voltando ao giro de regime
  const want = FND_GEAR_SPEED * (1 + Fnd.boost * 5);
  Fnd.gearV += (want - Fnd.gearV) * Math.min(1, dt * 1.6);
  Fnd.gear += Fnd.gearV * dt;
  Fnd.boost = Math.max(0, Fnd.boost - dt * 0.45);
  Fnd.heat = Math.max(0, Fnd.heat - dt * 0.4);
  Fnd.whistle = Math.max(0, Fnd.whistle - dt * 0.5);
  // o cano da frente chia sozinho de tempos em tempos (o jato é desenhado em tela, sem partículas)
  Fnd.pipeHiss = Math.max(0, Fnd.pipeHiss - dt);
  Fnd.pipeT -= dt;
  if (Fnd.pipeT <= 0) { Fnd.pipeT = 9 + Math.random() * 7; Fnd.pipeHiss = Math.max(Fnd.pipeHiss, 1.1); fndSound('fndVapor', 0.3); }
}

function fndSound(name, vol) { if (typeof Sound !== 'undefined' && Sound.sfx) Sound.sfx(name, vol); }
