// Mercado Noturno: estado e física do que se move (só apresentação; a simulação nunca lê nada daqui). Lanternas em
// pêndulo no varal do plano da luta, vapor que os corpos abrem, fogareiro, poça de óleo, fieira de bombinhas, papel
// vermelho no ar e fogos de artifício. O desenho fica em mercado.js. Ficha: docs/cenarios-update/fichas/mercado.md.
'use strict';

const MKT_CABLE_Y = -560, MKT_CABLE_SAG = 52;      // cabo de parede a parede; a barriga fica no meio da rua
const MKT_LAMP_DEFS = [{ x: -780, len: 150 }, { x: -520, len: 118 }, { x: -260, len: 160 }, { x: 0, len: 128 }, { x: 260, len: 164 }, { x: 520, len: 122 }, { x: 780, len: 146 }];
const MKT_LAMP_RX = 36, MKT_LAMP_RY = 31;
const MKT_GRAV = 1500;                            // u/s² no pêndulo (período ~1,8 s numa corda de 120)
const MKT_LAMP_DAMP = 0.55;                       // amortecimento por segundo
const MKT_LAMP_MAX = 1.25;                        // rad: acima disso o baque não soma mais
const MKT_KICK_RANGE = 900;
const MKT_POWER = { 0: 60, 1: 130, 2: 240 };       // força no varal por tamanho do golpe
const MKT_KO_POWER = 380;
const MKT_FLARE_DECAY = 2.4, MKT_DIM_DECAY = 2.2;  // por segundo

const MKT_FIRE_X = -680;                          // fogareiro (zona `fogareiro` em src/palco/mercado.js)
const MKT_FIRE_ZONE = [-760, -600];
const MKT_OIL = { x: 490, rx: 112, ry: 13, y: 26 }; // poça de óleo (zona `oleo`)
const MKT_CRACKER = { x: 884, top: -548, n: 26, step: 10 };
const MKT_CRACKER_RATE = 44;                       // bombinhas por segundo estourando em cadeia

const MKT_STEAM_N = 10, MKT_STEAM_SPAN = 1350, MKT_STEAM_PUSH_R = 230, MKT_STEAM_PUSH = 1300;
const MKT_STEAM_SPRING = 2.0, MKT_STEAM_DRAG = 2.4;
const MKT_PAPER_CAP = 150, MKT_SPARK_CAP = 60, MKT_SHELL_CAP = 8, MKT_RING_CAP = 8, MKT_SMOKE_CAP = 24;
const MKT_CRACKER_TILT = 0.12;                    // rad de inclinação da fieira por unidade de balanço
const MKT_FOOT_DOWN = -7;
const MKT_SHELL_EVERY = [7, 14];                   // segundos entre fogos no céu, fora dos momentos
const MKT_SHELL_HUES = [[255, 214, 120], [255, 110, 90], [140, 230, 170], [255, 160, 220], [170, 200, 255]];

function mktCableY(x) {
  const u = clamp(x / 986, -1, 1);
  return MKT_CABLE_Y + MKT_CABLE_SAG * (1 - u * u);
}

function mktMakeLamp(d, i) {
  const ay = mktCableY(d.x);
  return { i, ax: d.x, ay, len: d.len, th: 0, om: 0, x: d.x, y: ay + d.len + MKT_LAMP_RY, dim: 0, flare: 0, fall: null };
}

function mktMakeSteam(rr) {
  const hx = (rr() * 2 - 1) * MKT_STEAM_SPAN;
  return { hx, x: hx, dx: 0, dy: 0, vx: 0, vy: 0, y: -14 - rr() * 70, r: 150 + rr() * 120, a: 0.24 + rr() * 0.16, flat: 0.4 + rr() * 0.2, drift: 10 + rr() * 16 };
}

const Mercado = {
  lamps: [], steam: [], papers: [], sparks: [], shells: [], rings: [], pops: [], smoke: [], feet: [],
  fire: 0, cracker: { lit: false, idx: 0, acc: 0, sway: 0, swayV: 0 }, nextShell: 4, frame: 0, time: 0, G: null, ko: 0,

  reset() {
    const rr = rng(2026);
    this.lamps = MKT_LAMP_DEFS.map(mktMakeLamp);
    this.steam = Array.from({ length: MKT_STEAM_N }, (_, i) => ({ ...mktMakeSteam(rr), front: i % 2 === 1 }));
    this.papers = []; this.sparks = []; this.shells = []; this.rings = []; this.pops = []; this.smoke = [];
    this.feet = [false, false, false, false];
    this.fire = 0; this.ko = 0;
    this.cracker = { lit: false, idx: 0, acc: 0, sway: 0, swayV: 0 };
    this.nextShell = 4; this.frame = 0; this.time = 0; this.G = null;
  },
  ready() { if (!this.lamps.length) this.reset(); },
  // varal no lugar e sem fogo: a cada round a feira se arruma de novo
  rehang() {
    for (const L of this.lamps) { L.fall = null; L.th = 0; L.om = 0; L.dim = 0; }
    this.cracker = { lit: false, idx: 0, acc: 0, sway: 0, swayV: 0 };
    this.ko = 0;
  },
};

function mktSound(name, vol, o) { if (typeof Sound !== 'undefined') Sound.sfx(name, vol, o); }

// ---------- lanternas ----------
function mktStepLamp(L, live, dt) {
  if (L.fall) { mktStepFallen(L, live, dt); return; }
  if (live) {
    const breeze = Math.sin(Mercado.time * 0.9 + L.i * 1.3) * 0.25 + Math.sin(Mercado.time * 0.37) * 0.18;
    L.om += (-(MKT_GRAV / L.len) * Math.sin(L.th) - MKT_LAMP_DAMP * L.om + breeze) * dt;
    L.th += L.om * dt;
  }
  L.x = L.ax + Math.sin(L.th) * (L.len + MKT_LAMP_RY);
  L.y = L.ay + Math.cos(L.th) * (L.len + MKT_LAMP_RY);
  L.dim = Math.max(0, L.dim - MKT_DIM_DECAY * dt);
  L.flare = Math.max(0, L.flare - MKT_FLARE_DECAY * dt);
}

// lanterna que arrebentou a corda: cai, quica, rola e queima no chão
function mktStepFallen(L, live, dt) {
  const F = L.fall;
  if (!live) return;
  F.vy += 1800 * dt;
  F.x += F.vx * dt; F.y += F.vy * dt; F.rot += F.vr * dt;
  const floor = -MKT_LAMP_RY * 0.8;
  if (F.y > floor) {
    F.y = floor;
    if (F.vy > 240) { F.vy *= -0.32; F.vx *= 0.6; F.vr = F.vx / MKT_LAMP_RX; if (!F.lit) { F.lit = true; mktSound('mktChiado', 0.5); } }
    else { F.vy = 0; F.vx *= Math.pow(0.08, dt); F.vr = F.vx / MKT_LAMP_RX; }
  }
  const wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) - MKT_LAMP_RX;
  if (Math.abs(F.x) > wall) { F.x = Math.sign(F.x) * wall; F.vx *= -0.5; }
  if (F.lit) F.burn = Math.min(1, F.burn + dt / 2.6);
  L.x = F.x; L.y = F.y;
  if (F.lit && F.burn < 0.85 && Math.random() < 0.5) mktSpark(F.x + (Math.random() - 0.5) * 40, F.y - 20, 0.7);
}

function mktKickLamps(x, power) {
  for (const L of Mercado.lamps) {
    if (L.fall) continue;
    const w = clamp(1 - Math.abs(L.x - x) / MKT_KICK_RANGE, 0, 1);
    if (w <= 0 || Math.abs(L.th) > MKT_LAMP_MAX) continue;
    const dir = Math.sign(L.x - x) || (L.i % 2 ? 1 : -1);
    L.om += dir * power * w * w / L.len * 1.6;
  }
}

function mktFlareNear(x, range) {
  for (const L of Mercado.lamps) if (!L.fall && Math.abs(L.x - x) < range) L.flare = 1;
  if (typeof Kairos === 'undefined' || !Kairos.light || !Mercado.lamps.length) return;
  const L = Mercado.lamps.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
  if (!L.fall && Math.abs(L.x - x) < range) Kairos.light(L.x, L.y, [255, 150, 84], 400, 0.6, 0.45);
}

function mktDropLamp(x, dir) {
  const hang = Mercado.lamps.filter(L => !L.fall);
  if (!hang.length) return;
  const L = hang.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
  L.fall = { x: L.x, y: L.y, vx: (dir || 1) * 160 + L.om * 40, vy: -220, rot: L.th, vr: (dir || 1) * 4, lit: false, burn: 0 };
  mktSound('mktLanterna', 0.7);
}

// ---------- vapor rente ao chão (os corpos abrem caminho) ----------
function mktStepSteam(F, dt) {
  for (const q of Mercado.steam) {
    q.hx += q.drift * dt;
    if (q.hx > MKT_STEAM_SPAN) q.hx -= MKT_STEAM_SPAN * 2;
    let ax = -q.dx * MKT_STEAM_SPRING - q.vx * MKT_STEAM_DRAG, ay = -q.dy * MKT_STEAM_SPRING - q.vy * MKT_STEAM_DRAG;
    for (const f of F) {
      const ddx = q.hx + q.dx - f.x, ddy = q.y + q.dy - (f.y - 80), d = Math.hypot(ddx, ddy * 0.7) || 1;
      const w = clamp(1 - d / MKT_STEAM_PUSH_R, 0, 1);
      if (w <= 0) continue;
      ax += ((ddx || 1) / d) * MKT_STEAM_PUSH * w + f.vx * 0.8 * w;
      ay += (ddy / d) * MKT_STEAM_PUSH * 0.3 * w;
    }
    q.vx += ax * dt; q.vy += ay * dt; q.dx += q.vx * dt; q.dy += q.vy * dt;
    q.x = q.hx + q.dx;
  }
}

function mktGustSteam(x, y, power) {
  for (const q of Mercado.steam) {
    const ddx = q.x - x, ddy = q.y + q.dy - y, d = Math.hypot(ddx, ddy) || 1, w = clamp(1 - d / 700, 0, 1);
    q.vx += (ddx / d) * power * w; q.vy += (ddy / d) * power * 0.3 * w;
  }
}

// ---------- fogareiro, faíscas e óleo ----------
function mktSpark(x, y, k) {
  if (Mercado.sparks.length >= MKT_SPARK_CAP) Mercado.sparks.shift();
  Mercado.sparks.push({ x, y, vx: (Math.random() - 0.5) * 120 * k, vy: -(120 + Math.random() * 260) * k, age: 0, life: 0.5 + Math.random() * 0.7, s: 2 + Math.random() * 2.5 });
}

function mktFlareFire(power) {
  Mercado.fire = Math.min(1.6, Mercado.fire + power);
  for (let i = 0; i < 6 + power * 10; i++) mktSpark(MKT_FIRE_X + (Math.random() - 0.5) * 70, -70, 1 + power);
  mktSound('mktChiado', clamp(0.25 + power * 0.4, 0.2, 0.75));
}

function mktStepSparks(dt) {
  const L = Mercado.sparks;
  for (let i = L.length - 1; i >= 0; i--) {
    const s = L[i];
    s.age += dt;
    if (s.age >= s.life) { L.splice(i, 1); continue; }
    s.vy += 260 * dt; s.vx *= 1 - 1.2 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
  }
}

function mktRipple(x, amp) {
  if (Math.abs(x - MKT_OIL.x) > MKT_OIL.rx + 20) return;
  if (Mercado.rings.length >= MKT_RING_CAP) Mercado.rings.shift();
  Mercado.rings.push({ x: clamp(x, MKT_OIL.x - MKT_OIL.rx * 0.85, MKT_OIL.x + MKT_OIL.rx * 0.85), age: 0, life: 0.8, amp: Math.min(1, amp) });
}

function mktFootsteps(G) {
  let k = 0;
  for (const view of G.views) {
    const S = view.S;
    for (const j of ['fF', 'fB']) {
      const foot = S && S[j], down = !!foot && foot[1] > MKT_FOOT_DOWN;
      if (down && !Mercado.feet[k]) mktRipple(foot[0], 0.45);
      Mercado.feet[k++] = down;
    }
  }
}

// ---------- bombinhas e papel vermelho ----------
function mktPaper(x, y, vx, vy) {
  if (Mercado.papers.length >= MKT_PAPER_CAP) Mercado.papers.shift();
  Mercado.papers.push({ x, y, vx, vy, a: Math.random() * TAU, va: (Math.random() - 0.5) * 18, ph: Math.random() * TAU, s: 0.6 + Math.random() * 0.7, rest: 0, z: 0.9 + Math.random() * 0.25 });
}

function mktLightCracker() {
  const C = Mercado.cracker;
  if (C.lit) return;
  C.lit = true; C.idx = 0; C.acc = 0;
}

function mktStepCracker(dt, live) {
  const C = Mercado.cracker;
  if (live) { C.swayV += (-C.sway * 30 - C.swayV * 2.2) * dt; C.sway += C.swayV * dt; }
  if (C.lit && C.idx < MKT_CRACKER.n) {
    C.acc += MKT_CRACKER_RATE * dt;
    while (C.acc >= 1 && C.idx < MKT_CRACKER.n) {
      C.acc -= 1;
      const k = MKT_CRACKER.n - 1 - C.idx, d = 30 + k * MKT_CRACKER.step, tilt = C.sway * MKT_CRACKER_TILT;
      const x = MKT_CRACKER.x - Math.sin(tilt) * d, y = MKT_CRACKER.top + Math.cos(tilt) * d;
      Mercado.pops.push({ x: x + (Math.random() - 0.5) * 14, y, age: 0, life: 0.22 + Math.random() * 0.12, r: 18 + Math.random() * 16 });
      for (let p = 0; p < 3; p++) mktPaper(x, y, -80 - Math.random() * 260, -120 - Math.random() * 260);
      if (C.idx % 2 === 0) { if (Mercado.smoke.length >= MKT_SMOKE_CAP) Mercado.smoke.shift(); Mercado.smoke.push({ x, y, age: 0, life: 2.2 }); }
      C.swayV += (Math.random() - 0.5) * 3;
      if (C.idx % 3 === 0) mktSound('mktBombinhas', 0.55);
      C.idx++;
    }
  }
  for (const L of [Mercado.pops, Mercado.smoke]) for (let i = L.length - 1; i >= 0; i--) { L[i].age += dt; if (L[i].age >= L[i].life) L.splice(i, 1); }
}

function mktStepPapers(F, dt) {
  for (const p of Mercado.papers) {
    if (p.y >= 8 && p.vy >= 0) {
      p.y = 8 + p.ph; p.vx *= 0.8; p.vy = 0; p.va = 0; p.rest += dt;
      for (const f of F) if (Math.abs(f.x - p.x) < 60 && Math.abs(f.vx) > 260) { p.vx += f.vx * 0.4; p.vy = -160 - Math.random() * 140; p.y = 0; p.va = (Math.random() - 0.5) * 16; }
      continue;
    }
    p.vy += 220 * dt; p.vy *= 1 - 1.8 * dt;
    p.vx += (14 - p.vx) * 1.2 * dt + Math.sin(p.a * 2 + p.ph) * 160 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
  }
}

// ---------- fogos de artifício (unidades da camada mais funda, p 0.03) ----------
function mktShell(x, big) {
  if (Mercado.shells.length >= MKT_SHELL_CAP) Mercado.shells.shift();
  const hue = (Math.random() * MKT_SHELL_HUES.length) | 0;
  Mercado.shells.push({ x, y: -640 - Math.random() * 260, t: 0, rise: 0.7 + Math.random() * 0.3, life: 2.4, seed: (Math.random() * 1e6) | 0, hue, rgb: MKT_SHELL_HUES[hue], big: !!big, boomed: false });
}

function mktVolley(n, spread) {
  for (let i = 0; i < n; i++) {
    const x = (Math.random() * 2 - 1) * spread;
    mktShellLater(x, i * 0.28, i === n - 1);
  }
}

// a salva sai espaçada: cada foguete guarda o próprio atraso (sem timers do navegador)
function mktShellLater(x, delay, big) {
  mktShell(x, big);
  const S = Mercado.shells[Mercado.shells.length - 1];
  S.t = -delay;
}

function mktStepShells(dt) {
  Mercado.nextShell -= dt;
  if (Mercado.nextShell <= 0) {
    Mercado.nextShell = MKT_SHELL_EVERY[0] + Math.random() * (MKT_SHELL_EVERY[1] - MKT_SHELL_EVERY[0]);
    mktShell((Math.random() * 2 - 1) * 1500, false);
  }
  for (let i = Mercado.shells.length - 1; i >= 0; i--) {
    const S = Mercado.shells[i];
    S.t += dt;
    if (!S.boomed && S.t >= S.rise) { S.boomed = true; mktSound('mktFogos', S.big ? 0.5 : 0.22); }
    if (S.t >= S.rise + S.life) Mercado.shells.splice(i, 1);
  }
}

// ---------- momentos ----------
function mktImpact(x, y, power) {
  mktKickLamps(x, power);
  mktGustSteam(x, y, power * 2.4);
  Mercado.cracker.swayV += Math.sign(MKT_CRACKER.x - x) * power * clamp(1 - Math.abs(MKT_CRACKER.x - x) / 900, 0, 1) * 0.02;
  if (x > MKT_FIRE_ZONE[0] - 80 && x < MKT_FIRE_ZONE[1] + 80) mktFlareFire(power / 400);
}

// nocaute e final do supremo: bombinhas em cadeia, salva grande, chuva de papel; no KO a lanterna mais perto cai
function mktFinale(x, dir, ko) {
  mktImpact(x, -120, MKT_KO_POWER);
  mktLightCracker();
  mktVolley(ko ? 6 : 4, 1300);
  for (let i = 0; i < 40; i++) mktPaper(x + (Math.random() - 0.5) * 900, -520 - Math.random() * 160, (Math.random() - 0.5) * 120, Math.random() * 80);
  for (const L of Mercado.lamps) L.flare = 1;
  if (ko) { Mercado.ko = 1; mktDropLamp(x, dir); }
  if (typeof Kairos !== 'undefined') { Kairos.grade('gold', 1.6, 0.6); Kairos.light(x, -200, [255, 170, 90], 720, 1.2, 0.6); }
}

function mktOnEvent(e, G) {
  Mercado.ready();
  Mercado.G = G || Mercado.G;
  const x = Number.isFinite(e.px) ? e.px : Number.isFinite(e.x) ? e.x : 0;
  const y = Number.isFinite(e.py) ? e.py : Number.isFinite(e.y) ? e.y : -100;
  const fall = v => { const k = clamp(v / 1400, 0.4, 1.6); mktImpact(x, -20, 150 * k); mktRipple(x, k); if (x > MKT_FIRE_ZONE[0] && x < MKT_FIRE_ZONE[1]) mktFlareFire(0.9); };
  switch (e.type) {
    case 'hit':
      if (e.ko) { mktFinale(x, e.dir, true); break; }
      mktImpact(x, y, MKT_POWER[e.big || 0] || MKT_POWER[2]);
      if ((e.big || 0) >= 1) mktFlareNear(x, 420);
      break;
    case 'block': mktImpact(x, y, 40); break;
    case 'parry': mktImpact(x, y, 70); break;
    case 'guardBreak': mktImpact(x, y, 200); mktFlareNear(x, 500); break;
    case 'land': mktRipple(x, clamp((e.v || 500) / 900, 0.4, 1.2)); break;
    case 'dash': mktRipple(x, 0.6); break;
    case 'knockdown': case 'groundBounce': fall(e.v || 900); break;
    case 'koLand': fall((e.v || 900) + 500); break;
    case 'wallBounce': {
      const side = e.side || 1, wx = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) * side;
      mktImpact(wx, -160, 230);
      if (side > 0) Mercado.cracker.swayV += 6;
      break;
    }
    case 'superFlash': for (const L of Mercado.lamps) L.dim = 0.85; mktKickLamps(x, 110); mktVolley(4, 1400); break;
    case 'cineHit': mktImpact(x, y, 120); break;
    case 'cineFinal': mktFinale(x, e.dir, !!e.ko); break;
    case 'roundStart': Mercado.rehang(); break;
    // simulação (src/engine/fixos.js): fogareiro queima quem cai, lanternas acertadas, óleo que escorrega
    case 'fixBurn': mktFlareFire(1.3); break;
    case 'fixLantern': mktKickLamps(x, 320); mktFlareNear(x, 260); break;
    case 'fixSlip': mktRipple(x, 1.1); break;
    default: break;
  }
}

function mktStep(dt, G) {
  Mercado.ready();
  Mercado.G = G;
  Mercado.frame++;
  Mercado.time += dt;
  const live = !(G && G.M && G.M.hitstop > 0);
  for (const L of Mercado.lamps) mktStepLamp(L, live, dt);
  // depois do supremo as lanternas voltam acesas demais
  for (const L of Mercado.lamps) if (L.dim > 0 && L.dim < 0.3 && L.flare < 0.2) L.flare = 0.8;
  Mercado.fire = Math.max(0, Mercado.fire - dt * 0.9);
  if (Math.random() < 0.18 + Mercado.fire * 0.8) mktSpark(MKT_FIRE_X + (Math.random() - 0.5) * 50, -64, 0.6 + Mercado.fire);
  mktStepSparks(dt);
  for (let i = Mercado.rings.length - 1; i >= 0; i--) { Mercado.rings[i].age += dt; if (Mercado.rings[i].age >= Mercado.rings[i].life) Mercado.rings.splice(i, 1); }
  if (G && G.views) mktFootsteps(G);
  const F = G && G.M ? G.M.fighters : [];
  mktStepSteam(F, dt);
  mktStepCracker(dt, live);
  mktStepPapers(F, dt);
  mktStepShells(dt);
  Mercado.ko = Math.max(0, Mercado.ko - dt * 0.5);
}
