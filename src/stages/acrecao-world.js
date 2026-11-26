// Disco de Acreção, a física do cenário: o buraco negro e o disco em perspectiva, destroços em órbitas de Kepler (pela
// anomalia média, sem integrar força: não deriva nem explode), pedras dos pilares que caem em espiral e somem no buraco
// em três voltas, poeira e brasas que caem para o buraco, a maré no pano dos lutadores e o "engolir" do KO.
// Só apresentação: nada aqui entra na simulação, e o único sorteio é a semente própria do mundo.
'use strict';

const ACR_SEED = 6113;
const ACR_CHUNK = 'acrChunk';
const ACR_MAX_BODIES = 60;   // destroços + pedras dos pilares em órbita
const ACR_MAX_PARTS = 40;    // brasas + poeira vivas
const ACR_EMBERS = 16;

// camadas do céu: p = profundidade de paralaxe (0 longe, 1 plano da luta); y = 0 é sempre a linha do chão
const ACR_P = { sky: 0.02, far: 0.1, near: 0.26 };
const ACR_SKY_SC = 0.6;      // escala do céu numa tela de 1080 px com o zoom de referência
const ACR_ZREF = 1.6;        // zoom de referência (escala da câmera numa tela de 1080 px)
const ACR_ZRESP = 0.35;      // o céu acompanha o zoom só um pouco: o buraco fica sempre no alto da tela
const ACR_REF_V = { x: 0, y: 0, w: 1920, h: 1080 };
const ACR_REF_CAM = { x: 0, y: -162, s: 2, ox: 0, oy: 0 };

// buraco (na camada do céu) e o disco em perspectiva: o ponto do plano no raio r e ângulo th fica à profundidade
// w = 1 + r·sin(th) (1 no centro do buraco) e aparece em X = HX + f·r·cos(th)/w, Y = y0 + A/w. th cresce no sentido
// da rotação: a metade de cima (sin > 0) passa atrás do buraco; a de baixo, na frente, descendo até a luta.
const ACR_HOLE = { x: 380, y: -900, R: 190 };   // baixo o bastante para não ficar atrás da barra de vida
const ACR_DISC = { A: 296, f: 1400, rIn: 0.2, rOut: 0.95 };
ACR_DISC.y0 = ACR_HOLE.y - ACR_DISC.A;   // horizonte do plano do disco
ACR_DISC.rH = ACR_HOLE.R / ACR_DISC.f;   // horizonte de eventos, em raio do plano

// gravidade: pedras e riscos do disco usam o raio do plano; os destroços, unidades da camada do céu
const ACR_GM = 4 * Math.PI * Math.PI * Math.pow(ACR_DISC.rIn, 3);   // período de 1 s na borda de dentro do disco
const ACR_GM_DEBRIS = 6.7e6;                                       // período de ~45 s a 700 unidades
const ACR_DISC_SLOW = 0.5;   // os riscos correm na metade da velocidade de Kepler (o disco é largo demais para a tela)

// pedras dos pilares: caem do pilar para a órbita baixa e descem em espiral até o horizonte
const ACR_STONES_PER_HIT = 4;
const ACR_STONE_ORBIT = 0.42;
const ACR_STONE_DROP = 0.9;
const ACR_STONE_TURNS = 3;
const ACR_CRACKS = 6;

// engolir (KO e final do supremo)
const ACR_SWALLOW_SECS = 2;
const ACR_SWALLOW_SPEED = 5;   // o relógio das órbitas corre até 6 vezes mais rápido
const ACR_SWALLOW_PULL = 0.12; // e as órbitas encolhem um pouco
const ACR_LIGHT_DIP = 0.5;
const ACR_PULSE_DECAY = 2.4;

// lascas da laje no golpe forte: sobem em espiral para o fundo
const ACR_SPIRAL_SECS = 0.42, ACR_SPIRAL_EVERY = 0.06;
// o Kairos escurece a cor (espaço linear): estes tons aparecem como obsidiana com brasa
const ACR_CHUNK_COLORS = [0xa8969c, 0x8e7c84, 0xe0a070, 0xc4b0b4];

// maré no pano: sopro fraco para o buraco, mais forte no alto
const ACR_TIDE = 8, ACR_TIDE_HIGH = 18, ACR_TIDE_CHEST = 140;
// brasas e poeira
const ACR_EMBER_PULL = 46;
const ACR_DUST_N = 12, ACR_DUST_RISE = 80, ACR_DUST_LIFE = 2.6;

const AcrecaoWorld = { chunkKind: ACR_CHUNK };

// ---------- enquadramento ----------
// como o parallaxLayer, mas a escala do céu segue o zoom só de leve; em p = 1 é o plano da luta
function acrFrame(cam, V, p) {
  const k = V.h / 1080, z = cam.s / k;
  const sky = k * ACR_SKY_SC * Math.pow(z / ACR_ZREF, ACR_ZRESP);
  const sc = sky + (cam.s - sky) * p;
  return { sc, gx: V.x + V.w / 2 + (cam.ox || 0) * p - cam.x * p * sc, gy: V.y + V.h / 2 + (cam.oy || 0) * p - cam.y * cam.s };
}

// quanto cada faixa de destroços amplia as coordenadas do céu no zoom de referência (o centro das órbitas)
const ACR_BAND_K = (() => {
  const c = { x: 0, y: 0, s: ACR_ZREF, ox: 0, oy: 0 }, sky = acrFrame(c, ACR_REF_V, ACR_P.sky).sc;
  return { far: sky / acrFrame(c, ACR_REF_V, ACR_P.far).sc, near: sky / acrFrame(c, ACR_REF_V, ACR_P.near).sc };
})();

// na luta vale a câmera do passo atual; no teste, a que vier em G; no menu, a de referência
function acrView(G) {
  const cam = G && typeof Camera !== 'undefined' && Camera.ready ? Camera : (G && G.cam) || ACR_REF_CAM;
  const V = typeof Display !== 'undefined' && Display.view ? Display.view : ACR_REF_V;
  return { cam, V };
}

function acrToLayer(wx, wy, cam, V, p, out) {
  const f = acrFrame(cam, V, p);
  out[0] = (V.x + V.w / 2 + (wx - cam.x) * cam.s - f.gx) / f.sc;
  out[1] = (V.y + V.h / 2 + (wy - cam.y) * cam.s - f.gy) / f.sc;
  return out;
}

function acrToWorld(lx, ly, cam, V, p, out) {
  const f = acrFrame(cam, V, p);
  out[0] = cam.x + (f.gx + lx * f.sc - V.x - V.w / 2) / cam.s;
  out[1] = cam.y + (f.gy + ly * f.sc - V.y - V.h / 2) / cam.s;
  return out;
}

// onde o buraco está no mundo, nesta câmera (para a onda do Kairos, a maré e as brasas)
function acrHoleWorld(G) {
  const { cam, V } = acrView(G);
  return acrToWorld(ACR_HOLE.x, ACR_HOLE.y, cam, V, ACR_P.sky, [0, 0]);
}

// ---------- disco em perspectiva ----------
function acrProject(r, th, out) {
  const D = ACR_DISC, w = 1 + r * Math.sin(th);
  out[0] = ACR_HOLE.x + D.f * r * Math.cos(th) / w;
  out[1] = D.y0 + D.A / w;
  out[2] = w;
  return out;
}

function acrUnproject(X, Y, out) {
  const D = ACR_DISC;
  const w = clamp(D.A / Math.max(1, Y - D.y0), 0.1, 1.9);
  const c = (X - ACR_HOLE.x) * w / D.f, s = w - 1;
  out[0] = Math.min(D.rOut - 0.02, Math.hypot(c, s));
  out[1] = Math.atan2(s, c);
  return out;
}

const acrOmega = r => Math.sqrt(ACR_GM / (r * r * r));

// ---------- Kepler ----------
const acrPeriod = a => TAU * Math.sqrt((a * a * a) / ACR_GM_DEBRIS);

// posição no tempo t pela anomalia média: out = [x, y] na tela do céu (relativo ao buraco), [X, Z] no plano da órbita
function acrKepler(b, t, out) {
  const M = b.M0 + (TAU / acrPeriod(b.a)) * t;
  let E = M + b.e * Math.sin(M);
  for (let i = 0; i < 6; i++) E -= (E - b.e * Math.sin(E) - M) / (1 - b.e * Math.cos(E));
  const px = b.a * (Math.cos(E) - b.e), pz = b.a * Math.sqrt(1 - b.e * b.e) * Math.sin(E);
  const co = Math.cos(b.om), so = Math.sin(b.om);
  const X = px * co - pz * so, Z = px * so + pz * co;
  out[0] = X; out[1] = -Z * b.k; out[2] = X; out[3] = Z;
  return out;
}

// ---------- construção ----------
function acrRockPts(rr, r) {
  const n = 6 + ((rr() * 3) | 0), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, k = r * (0.7 + rr() * 0.45);
    pts.push(Math.cos(a) * k * 1.15, Math.sin(a) * k * 0.87);
  }
  return pts;
}

function acrBody(rr, o) {
  return Object.assign({ kind: 'rock', band: 'far', a: 800, e: 0, om: 0, M0: 0, k: 0.2, size: 10, rot: rr() * TAU, spin: (rr() - 0.5) * 0.7, pts: null, x: 0, y: 0, far: false }, o);
}

function acrBuildBodies(rr, W) {
  const B = [];
  const orbit = (a, emax, k0, k1) => ({ a, e: rr() * emax, om: rr() * TAU, M0: rr() * TAU, k: k0 + rr() * (k1 - k0) });
  for (let i = 0; i < 16; i++) {
    const size = 6 + rr() * 10;
    B.push(acrBody(rr, { band: 'far', ...orbit(460 + i * 56 + rr() * 40, 0.3, 0.14, 0.26), size, pts: acrRockPts(rr, size) }));
  }
  for (let i = 0; i < 10; i++) {
    const size = 10 + rr() * 15;
    B.push(acrBody(rr, { band: 'near', ...orbit(820 + i * 86 + rr() * 50, 0.24, 0.1, 0.2), size, pts: acrRockPts(rr, size) }));
  }
  B.push(acrBody(rr, { kind: 'column', band: 'near', ...orbit(1220, 0.15, 0.14, 0.18), size: 66, spin: 0.09 }));
  B.push(acrBody(rr, { kind: 'hull', band: 'near', ...orbit(1580, 0.22, 0.12, 0.16), size: 112, spin: -0.05 }));
  W.bodies = B;
}

// riscos de matéria no disco: cada um num raio, correndo pela velocidade daquele raio
function acrBuildStreaks(rr, W) {
  W.streaks = Array.from({ length: 26 }, () => ({ r: 0.24 + rr() * 0.62, th0: rr() * TAU, len: 0.16 + rr() * 0.36, w: 1.4 + rr() * 2.6, a: 0.22 + rr() * 0.34 }));
}

function acrSpawnEmber(W, p, cam, V, fresh) {
  const rr = W.rr, half = V.w / 2 / cam.s;
  p.x = cam.x + (rr() * 2 - 1) * half * 1.1;
  p.y = fresh ? -rr() * 500 : 6 - rr() * 24;
  p.z = rr() * 1.2 - 0.3;   // abaixo de 0: na frente da luta
  p.vx = (rr() - 0.5) * 30; p.vy = -20 - rr() * 40;
  p.size = 1.6 + rr() * 2.4; p.heat = rr(); p.age = 0;
}

function acrBuildEmbers(W) {
  W.parts = [];
  for (let i = 0; i < ACR_EMBERS; i++) {
    const p = { kind: 'ember', x: 0, y: 0, z: 0, vx: 0, vy: 0, size: 2, heat: 0, age: 0, life: 0 };
    acrSpawnEmber(W, p, ACR_REF_CAM, ACR_REF_V, true);
    W.parts.push(p);
  }
}

// recomeça o mundo inteiro a partir da semente (começo de cada partida e carregamento do arquivo)
function acrWorldReset() {
  const W = AcrecaoWorld, rr = rng(ACR_SEED);
  W.rr = rr; W.t = 0; W.clock = 0; W.discClock = 0; W.pulse = 0;
  W.swallow = 0; W.swallowT = 0; W.light = 1; W.pending = false;
  W.swallowed = 0; W.lastTurns = 0; W.spiral = null; W.stones = [];
  W.pillars = [0, 1].map(() => ({ cracks: [], flash: 0, shake: 0 }));
  W.tmp = [0, 0, 0, 0];
  acrBuildBodies(rr, W);
  acrBuildStreaks(rr, W);
  acrBuildEmbers(W);
  acrPlaceBodies(W);
}

// ---------- passo ----------
function acrPlaceBodies(W) {
  const o = W.tmp, sq = 1 - ACR_SWALLOW_PULL * W.swallow;
  for (const b of W.bodies) {
    acrKepler(b, W.clock, o);
    const K = ACR_BAND_K[b.band];
    b.x = (ACR_HOLE.x + o[0] * sq) * K;
    b.y = (ACR_HOLE.y + o[1] * sq) * K;
    b.far = o[3] > 0;
  }
}

function acrStepStones(W, dt, mul) {
  const D = ACR_DISC, end = ACR_STONE_TURNS * TAU;
  for (let i = W.stones.length - 1; i >= 0; i--) {
    const s = W.stones[i], dth = acrOmega(s.r) * dt * mul;
    s.th += dth;
    s.rot += s.spin * dt * mul;
    if (s.phase === 0) {
      s.tT -= dt * mul;
      const u = 1 - Math.max(0, s.tT) / ACR_STONE_DROP;
      s.r = lerp(s.r0, s.rT, u * u * (3 - 2 * u));
      if (s.tT <= 0) { s.phase = 1; s.rS = s.r; s.phi = 0; }
      continue;
    }
    s.phi += dth;
    s.r = Math.max(D.rH, s.rS - (s.rS - D.rH) * Math.min(1, s.phi / end));
    if (s.phi >= end) {
      W.stones.splice(i, 1);
      W.swallowed++;
      W.lastTurns = s.phi / TAU;
    }
  }
}

function acrStepEmber(W, p, hx, hy, cam, V, dt) {
  const dx = hx - p.x, dy = hy - p.y, d = Math.hypot(dx, dy) || 1, acc = ACR_EMBER_PULL * (1 + 3 * W.swallow);
  p.vx += (dx / d) * acc * dt; p.vy += (dy / d) * acc * dt;
  const drag = Math.exp(-0.4 * dt);
  p.vx *= drag; p.vy *= drag;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.z += dt * (0.07 + 0.3 * W.swallow);
  p.age += dt;
  if (d < 50 || p.z > 1 || p.y < hy - 160 || p.age > 16) acrSpawnEmber(W, p, cam, V, false);
}

function acrStepParts(W, G, dt) {
  const { cam, V } = acrView(G), H = acrToWorld(ACR_HOLE.x, ACR_HOLE.y, cam, V, ACR_P.sky, [0, 0]);
  for (let i = W.parts.length - 1; i >= 0; i--) {
    const p = W.parts[i];
    if (p.kind === 'ember') { acrStepEmber(W, p, H[0], H[1], cam, V, dt); continue; }
    p.age += dt;
    if (p.age >= p.life) { W.parts.splice(i, 1); continue; }
    p.vy -= ACR_DUST_RISE * (1 + W.swallow) * dt;
    p.vx *= Math.exp(-1.4 * dt);
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.size += 14 * dt;
  }
}

function acrChips(W, x, dir, n) {
  if (typeof Kairos === 'undefined') return;
  const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  Kairos.debris(ACR_CHUNK, clamp(x, -wall + 6, wall - 6), -6, n, {
    dir, spread: 26, speed: 230, size: 8 + W.rr() * 6, life: 2.6, colors: ACR_CHUNK_COLORS, z: 30, vz: -260, grav: -240, floats: true,
  });
}

function acrStartSpiral(W, x) {
  W.spiral = { x, t: ACR_SPIRAL_SECS, k: 0, next: ACR_SPIRAL_EVERY };
  acrChips(W, x, -90, 3);
}

// as lascas saem em fila, com a direção girando: de longe, uma espiral subindo
function acrStepSpiral(W, dt) {
  const s = W.spiral;
  if (!s) return;
  s.t -= dt; s.next -= dt;
  while (s.next <= 0 && s.t > 0) {
    s.next += ACR_SPIRAL_EVERY;
    s.k++;
    const a = s.k * 1.25;
    acrChips(W, s.x + Math.cos(a) * 60, -90 + Math.sin(a) * 40, 1);
  }
  if (s.t <= 0) W.spiral = null;
}

function acrStepSwallow(W, dt) {
  if (W.swallowT > 0) {
    W.swallowT = Math.max(0, W.swallowT - dt);
    W.light = 1 - ACR_LIGHT_DIP * Math.sin(Math.PI * (1 - W.swallowT / ACR_SWALLOW_SECS));
  } else W.light += (1 - W.light) * (1 - Math.exp(-4 * dt));
  const on = W.swallowT > 0 ? 1 : 0;
  W.swallow += (on - W.swallow) * (1 - Math.exp(-(on ? 5 : 2.2) * dt));
}

// maré: o pano de cada lutador é puxado para o buraco; quanto mais alto o lutador, mais forte
function acrTideVec(F, hx, hy) {
  const dx = hx - F.x, dy = Math.min(-120, hy - (F.y - ACR_TIDE_CHEST)), d = Math.hypot(dx, dy) || 1;
  const k = ACR_TIDE + ACR_TIDE_HIGH * clamp(-F.y / 400, 0, 1.5);
  return [(dx / d) * k, (dy / d) * k];
}

function acrStepTide(W, G) {
  if (!G.views || !G.M || !G.M.fighters || typeof clothGust === 'undefined') return;
  const [hx, hy] = acrHoleWorld(G), m = 1 + W.swallow * 1.5;
  G.views.forEach((v, i) => {
    const F = G.M.fighters[i];
    if (!v || !v.cloths || !F) return;
    const [vx, vy] = acrTideVec(F, hx, hy);
    for (const cl of v.cloths) clothGust(cl, vx * m, vy * m);
  });
}

// efeitos do instante do engolir: entram no passo, depois das respostas automáticas do Kairos a este mesmo evento
function acrFlushSwallow(W, G) {
  W.pending = false;
  const [hx, hy] = acrHoleWorld(G);
  if (typeof Kairos !== 'undefined') {
    Kairos.wave(hx, hy, { amp: -34, r: 980, life: ACR_SWALLOW_SECS });
    if (Kairos.ramp) Kairos.ramp(0.45, 0.6);
  }
  if (typeof Sound !== 'undefined') Sound.sfx('acrSwallow', 1);
}

function acrWorldStep(dt, G) {
  const W = AcrecaoWorld;
  if (W.pending) acrFlushSwallow(W, G);
  if (G && G.M && G.M.hitstop > 0) return; // no hitstop o mundo congela junto com os lutadores
  W.t += dt;
  acrStepSwallow(W, dt);
  const mul = 1 + ACR_SWALLOW_SPEED * W.swallow;
  W.clock += dt * mul;
  W.discClock += dt * (1 + 2 * W.swallow);
  acrPlaceBodies(W);
  for (const b of W.bodies) b.rot += b.spin * dt * mul;
  acrStepStones(W, dt, mul);
  acrStepParts(W, G, dt);
  acrStepSpiral(W, dt);
  for (const P of W.pillars) { P.flash *= Math.exp(-2.2 * dt); P.shake *= Math.exp(-9 * dt); }
  W.pulse *= Math.exp(-ACR_PULSE_DECAY * dt);
  if (G) acrStepTide(W, G);
}

// ---------- reações ----------
function acrAddStone(W, wx, wy, side, G) {
  const { cam, V } = acrView(G), rr = W.rr;
  const L = acrToLayer(wx, wy, cam, V, ACR_P.sky, [0, 0]), P = acrUnproject(L[0], L[1], [0, 0]);
  const w = 1 + P[0] * Math.sin(P[1]), sc = acrFrame(cam, V, ACR_P.sky).sc;
  W.stones.push({
    side, r: P[0], th: P[1], r0: P[0], rT: ACR_STONE_ORBIT * (0.9 + rr() * 0.25), tT: ACR_STONE_DROP, phase: 0, phi: 0, rS: 0,
    size: clamp(((9 + rr() * 8) * cam.s * w) / sc, 3, 40), rot: rr() * TAU, spin: (rr() - 0.5) * 6, pts: acrRockPts(rr, 1),
  });
  while (W.bodies.length + W.stones.length > ACR_MAX_BODIES) W.stones.shift();
}

function acrPillarHit(W, s, y, G) {
  const P = W.pillars[s > 0 ? 1 : 0], rr = W.rr;
  P.flash = 1; P.shake = 1;
  if (P.cracks.length < ACR_CRACKS) {
    // rachadura em coordenadas da coluna: x medido da face da parede para fora, y do mundo
    let cx = 10 + rr() * 50, cy = clamp(y, -1000, -60);
    const pts = [cx, cy];
    for (let k = 0; k < 5; k++) { cx = clamp(cx + (rr() - 0.5) * 44, 4, 80); cy += (k % 2 ? 1 : -1) * (24 + rr() * 46); pts.push(cx, cy); }
    P.cracks.push(pts);
  }
  const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  for (let i = 0; i < ACR_STONES_PER_HIT; i++) acrAddStone(W, s * (wall + 20 + rr() * 60), clamp(y + (rr() - 0.5) * 160, -800, -20), s, G);
  if (typeof Sound !== 'undefined') Sound.sfx('acrPillar', 0.9);
}

// anel de poeira que sobe em vez de assentar
function acrDustRing(W, x, k) {
  const rr = W.rr;
  for (let i = 0; i < ACR_DUST_N; i++) {
    const a = (i / ACR_DUST_N) * TAU + rr() * 0.3;
    W.parts.push({
      kind: 'dust', x: x + Math.cos(a) * 18, y: -2 - Math.abs(Math.sin(a)) * 4, z: Math.sin(a) * 0.2,
      vx: Math.cos(a) * (110 + rr() * 60) * k, vy: -(25 + rr() * 30) * k, size: 6 + rr() * 4, heat: rr(), age: 0, life: ACR_DUST_LIFE,
    });
  }
  while (W.parts.length > ACR_MAX_PARTS) W.parts.splice(W.parts.findIndex(p => p.kind === 'dust'), 1);
}

function acrSwallowStart(W, x) {
  acrStartSpiral(W, x);
  W.swallowT = ACR_SWALLOW_SECS;
  W.pending = true;
  W.pulse = 1;
}

function acrOnHit(W, e) {
  const big = e.big || 0;
  if (e.ko) { acrSwallowStart(W, e.px || 0); return; }
  if (big >= 2) {
    acrStartSpiral(W, e.px || 0);
    W.pulse = 1;
    if (typeof Sound !== 'undefined') { Sound.sfx('acrChunk', 0.9); Sound.sfx('acrDisc', 0.5); }
  } else if (big === 1) W.pulse = Math.max(W.pulse, 0.25);
}

function acrWorldEvent(e, G) {
  const W = AcrecaoWorld;
  switch (e.type) {
    case 'hit': acrOnHit(W, e); break;
    case 'wallBounce': acrPillarHit(W, e.side || 1, (e.y || 0) - 100, G); break;
    case 'groundBounce':
      acrDustRing(W, e.x || 0, 1);
      if (typeof Sound !== 'undefined') Sound.sfx('acrDust', 0.8);
      break;
    case 'koLand': acrDustRing(W, e.x || 0, 0.7); break;
    case 'guardBreak': W.pulse = Math.max(W.pulse, 0.5); break;
    case 'superFlash':
      W.pulse = Math.max(W.pulse, 0.8);
      if (typeof Sound !== 'undefined') Sound.sfx('acrDisc', 0.8);
      break;
    case 'cineHit': W.pulse = Math.max(W.pulse, 0.3 + (e.big || 0) * 0.15); break;
    case 'cineFinal': acrSwallowStart(W, e.px || 0); break;
    case 'roundStart': W.swallowT = 0; W.pending = false; break;
    default: break;
  }
}

// impressão digital do estado (testes: reset devolve o começo; hitstop não mexe em nada)
function acrFingerprint() {
  const W = AcrecaoWorld, r = v => Math.round(v * 1e4) / 1e4;
  return JSON.stringify({
    t: r(W.t), clock: r(W.clock), disc: r(W.discClock), pulse: r(W.pulse), sw: [r(W.swallow), r(W.swallowT), r(W.light), W.pending],
    bodies: W.bodies.map(b => [r(b.x), r(b.y), r(b.rot)]), stones: W.stones.map(s => [r(s.r), r(s.th), s.phase]),
    parts: W.parts.map(p => [p.kind, r(p.x), r(p.y), r(p.z)]), pillars: W.pillars.map(P => [P.cracks.length, r(P.flash), r(P.shake)]),
    swallowed: W.swallowed, spiral: W.spiral ? r(W.spiral.t) : null,
  });
}

acrWorldReset();
