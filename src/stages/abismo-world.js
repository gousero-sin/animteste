// Abismo Violeta, a física do cenário: ilhas, rochas e cacos em órbita, pontes de corda, corvos, pilares rúnicos, a
// borda que esfarela e a falha de gravidade. Só apresentação: nada aqui entra na simulação, e o único sorteio é a
// semente própria do mundo. Tudo mora em coordenadas da camada de paralaxe a que a peça pertence.
'use strict';

const ABISMO_SEED = 4177;
const ABISMO_P = { far: 0.08, mid: 0.22, near: 0.42, rocks: 0.62, close: 0.82, fore: 1.4 };
const ABISMO_CHUNK = 'abismoChunk';

// molas: frequência (Hz) e amortecimento de cada tipo de peça
const ABISMO_HZ = { isle: 0.28, rock: 0.45, shard: 0.7, fore: 0.3 };
const ABISMO_ZETA = 0.35;
const ABISMO_SOFT = 0.72;          // quanto a mola afrouxa quando a gravidade falha
const ABISMO_SPIN_DECAY = 1.2;
const ABISMO_FLASH_DECAY = 5;

// reações aos eventos: força do empurrão, raio (mundo) e clarão nos cacos
const ABISMO_REACT = {
  tap: { power: 70, r: 260, flash: 0 },
  mid: { power: 260, r: 560, flash: 0.55 },
  big: { power: 560, r: 980, flash: 1 },
  wall: { power: 460, r: 760, flash: 0.8 },
  ground: { power: 300, r: 620, flash: 0.45 },
  summon: { power: -220, r: 900, flash: 0.7 },
};

// falha de gravidade
const ABISMO_FAIL_SECS = 2.6;
const ABISMO_LIFT_IN = 3, ABISMO_LIFT_OUT = 2.2;
const ABISMO_ROPE_FLOAT = -300;    // gravidade das cordas no auge
const ABISMO_RISE_GRAV = -170;     // lascas sobem: terminal de ~180 unidades/s com o arrasto de `floats`
const ABISMO_EMIT_EVERY = 0.09;
const ABISMO_CLOTH_LIFT = 42;
const ABISMO_PAN = 26;             // a câmera desce um pouco: o mundo inteiro sobe na tela

// pontes
const ABISMO_ROPE_GRAV = 1100, ABISMO_ROPE_DAMP = 0.992;
const ABISMO_SWAY = 34;
const ABISMO_SNAP_DECAY = 6;
const ABISMO_FORE_VIS = 0.26;      // fração da altura da tela que a ponte da frente ocupa, em qualquer zoom
const ABISMO_MIN_PLANKS = 0.45;
const ABISMO_FORE_CLEAR = 34;      // folga entre o topo das rochas da frente e o chão: nunca tapam os pés nem quem caiu

// corvos
const ABISMO_CROW_MAX = 340;
const ABISMO_CROW_LAND = 9;
const ABISMO_CROW_LOOP_X = 480, ABISMO_CROW_LOOP_Y = -470;

// plataforma
const ABISMO_LIP_X = 1040, ABISMO_LIP_STEP = 40, ABISMO_LIP_DEPTH = 300, ABISMO_LIP_MIN = 0.4;
const ABISMO_BITE_R = 90;
// o Kairos escurece a cor (espaço linear): estes tons claros aparecem como pedra lilás média
const ABISMO_CHUNK_COLORS = [0xc9b8ea, 0xb6a3df, 0xdccff2, 0xa893d4];

// pilares
const ABISMO_PILLAR_TOP = -1500, ABISMO_PILLAR_FLOAT = -34;
const ABISMO_PILLAR_HZ = 1.1, ABISMO_PILLAR_ZETA = 0.3;
const ABISMO_PILLAR_LIFT = 15;

const AbismoWorld = { chunkKind: ABISMO_CHUNK };

const abismoQ = p => 0.45 + 0.55 * p;
// de coordenada da camada para o mundo (ver parallaxLayer): acerta a posição na tela, em qualquer zoom
const abismoWorldX = (lx, p, cam) => (lx - cam.x * p) * abismoQ(p) + cam.x;
const abismoWorldY = (ly, p) => ly * abismoQ(p);
// na luta vale a câmera do passo atual; no teste, a que vier em G
const abismoCam = G => (G && typeof Camera !== 'undefined' ? Camera : (G && G.cam) || { x: 0, y: -280, s: 1 });

// ---------- construção ----------
function abismoRockPts(rr, r, stretch) {
  const n = 7 + ((rr() * 3) | 0), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, k = r * (0.72 + rr() * 0.42);
    pts.push(Math.cos(a) * k * stretch, Math.sin(a) * k / stretch);
  }
  return pts;
}

function abismoShardPts(rr, r) {
  const w = r * (0.34 + rr() * 0.2);
  return [0, -r, w, -r * (0.1 + rr() * 0.3), w * 0.5, r * (0.6 + rr() * 0.4), -w * 0.8, r * (0.05 + rr() * 0.4)];
}

// ilha: topo quase plano da esquerda para a direita; embaixo, estalactites
function abismoIslePts(rr, w, h) {
  const top = [], bottom = [], nTop = 5 + ((rr() * 3) | 0), nBot = 6 + ((rr() * 3) | 0);
  for (let i = 0; i <= nTop; i++) top.push(-w / 2 + (w * i) / nTop, -h * 0.05 * rr());
  for (let i = 1; i < nBot; i++) {
    const u = i / nBot, tooth = i % 2 ? 1 : 0.55 + rr() * 0.2;
    bottom.push(w / 2 - w * u + (rr() - 0.5) * w * 0.05, h * Math.pow(Math.sin(Math.PI * u), 0.8) * tooth * (0.7 + rr() * 0.3));
  }
  return { pts: top.concat(bottom), top };
}

function abismoTopAt(top, x) {
  for (let i = 0; i + 2 < top.length; i += 2) if (x <= top[i + 2]) return lerp(top[i + 1], top[i + 3], clamp((x - top[i]) / (top[i + 2] - top[i]), 0, 1));
  return top[top.length - 1];
}

function abismoBody(rr, o) {
  const b = Object.assign({
    kind: 'rock', p: 1, hx: 0, hy: 0, r: 20, pts: null, oa: 0, ob: 0, os: 0, op: rr() * TAU,
    rot: rr() * TAU, w: 0, spin: 0, dx: 0, dy: 0, vx: 0, vy: 0, mass: 1, rise: 40, flash: 0, depth: 0, x: 0, y: 0,
  }, o);
  abismoPlaceBody(b, 0);
  return b;
}

function abismoPlaceBody(b, t) {
  const th = t * b.os + b.op;
  b.depth = Math.sin(th);
  b.x = b.hx + Math.cos(th) * b.oa + b.dx;
  b.y = b.hy + Math.sin(th) * b.ob + b.dy;
}

// [x, y, largura, altura] de cada ilha, por camada
const ABISMO_ISLES = {
  far: [[-820, -560, 420, 170], [-300, -430, 220, 100], [930, -440, 360, 150], [-1340, -860, 520, 200], [1580, -920, 560, 220], [-1240, -140, 300, 130], [1190, 60, 360, 150], [-60, -1180, 420, 180]],
  mid: [[-640, -500, 420, 190], [660, -570, 380, 170], [-1190, -830, 520, 230], [1250, -780, 440, 190], [-40, -1020, 360, 170], [-1030, 110, 420, 190], [560, 190, 380, 170], [1410, -300, 300, 140]],
  near: [[-590, -440, 440, 180], [-130, -760, 300, 150], [570, -480, 420, 180], [1130, -250, 340, 170], [-1180, -760, 520, 230]],
};
// ruínas sobre as ilhas próximas: [ilha, tipo, x, altura]
const ABISMO_RUINS = [[0, 'arch', -70, 112], [0, 'col', 130, 74], [2, 'col', -130, 96], [2, 'col', -86, 54], [2, 'arch', 90, 92], [4, 'arch', -120, 140], [4, 'col', 150, 100]];

function abismoBuildIsles(rr, W) {
  const isles = { far: [], mid: [], near: [] };
  for (const layer of Object.keys(ABISMO_ISLES)) {
    for (const [hx, hy, w, h] of ABISMO_ISLES[layer]) {
      const shape = abismoIslePts(rr, w, h), near = layer === 'near';
      isles[layer].push(abismoBody(rr, {
        kind: 'isle', p: ABISMO_P[layer], hx, hy, r: w / 2, w0: w, h0: h, pts: shape.pts, top: shape.top, oa: 6 + rr() * 8, ob: 7 + rr() * 10, os: 0.16 + rr() * 0.14,
        rot: (rr() - 0.5) * 0.05, mass: near ? 7 : 16, rise: 60 + rr() * 90, ruins: [],
      }));
    }
  }
  for (const [i, kind, x, h] of ABISMO_RUINS) isles.near[i].ruins.push({ kind, x, h, y: abismoTopAt(isles.near[i].top, x) });
  W.isles = isles;
}

// aglomerados em órbita: uma rocha grande no centro e satélites com cacos à volta
const ABISMO_CLUSTERS = [[-430, -350, 38, 5, 2], [450, -400, 32, 5, 2], [30, -570, 28, 4, 2], [-1020, -640, 54, 5, 2], [1060, -620, 48, 5, 2]];

function abismoBuildSwarm(rr, W) {
  const rocks = [], close = [], fore = [];
  for (const [hx, hy, big, nSat, nShard] of ABISMO_CLUSTERS) {
    rocks.push(abismoBody(rr, { p: ABISMO_P.rocks, hx, hy, r: big, pts: abismoRockPts(rr, big, 1.25), oa: 8, ob: 10, os: 0.3, spin: 0.05, mass: big / 10, rise: 90 + rr() * 50 }));
    const n = nSat + nShard;
    for (let i = 0; i < n; i++) {
      const shard = i >= nSat, r = shard ? 18 + rr() * 12 : 8 + rr() * 12, oa = big * 1.5 + 22 + rr() * 80;
      const base = { p: ABISMO_P.rocks, hx, hy, r, oa, ob: oa * (0.3 + rr() * 0.14), os: (0.3 + rr() * 0.28) * (rr() < 0.15 ? -1 : 1), op: (i / n) * TAU + rr() * 0.5 };
      rocks.push(abismoBody(rr, shard
        ? { ...base, kind: 'shard', pts: abismoShardPts(rr, r), spin: 0.5 + rr() * 0.7, mass: 0.7, rise: 70 + rr() * 90 }
        : { ...base, pts: abismoRockPts(rr, r, 1.1), spin: (rr() - 0.5) * 1.1, mass: r / 14, rise: 60 + rr() * 90 }));
    }
  }
  // soltas no plano perto da luta: claras e pequenas, para não competir com os lutadores
  for (let i = 0; i < 14; i++) {
    const shard = i % 2 === 0, r = shard ? 16 + rr() * 16 : 7 + rr() * 9;
    const hx = -1040 + (i / 13) * 2080 + (rr() - 0.5) * 90, hy = -270 - rr() * 300;
    close.push(abismoBody(rr, shard
      ? { kind: 'shard', p: ABISMO_P.close, hx, hy, r, pts: abismoShardPts(rr, r), oa: 12 + rr() * 22, ob: 10 + rr() * 16, os: 0.35 + rr() * 0.4, spin: 0.4 + rr() * 0.6, mass: 0.6, rise: 60 + rr() * 80 }
      : { p: ABISMO_P.close, hx, hy, r, pts: abismoRockPts(rr, r, 1.1), oa: 10 + rr() * 18, ob: 8 + rr() * 14, os: 0.3 + rr() * 0.4, spin: (rr() - 0.5) * 1.4, mass: 0.8, rise: 50 + rr() * 90 }));
  }
  // rochas escuras abaixo da plataforma, em primeiro plano: enquadram a cena sem tapar os pés
  for (const [hx, r] of [[-350, 92], [392, 104], [-900, 150], [970, 170]]) {
    fore.push(abismoBody(rr, { kind: 'fore', p: ABISMO_P.fore, hx, hy: r * 0.95 + ABISMO_FORE_CLEAR, r, pts: abismoRockPts(rr, r, 1.5), oa: 10, ob: 6, os: 0.22, rot: 0, mass: 12, rise: 0 }));
  }
  W.rocks = rocks; W.close = close; W.fore = fore;
  W.bodies = [...W.isles.far, ...W.isles.mid, ...W.isles.near, ...rocks, ...close, ...fore];
}

function abismoBridge(rr, o) {
  const n = o.n || 10;
  const mk = () => new PhysRope(n, o.len, { grav: ABISMO_ROPE_GRAV, damp: ABISMO_ROPE_DAMP, floor: 1e7 });
  return Object.assign({
    front: false, ropes: [mk(), mk()], n, snap: 0, phase: rr() * TAU, planks: Array.from({ length: n }, (_, i) => i > 0 && rr() > 0.16), side: [12, -7],
  }, o);
}

function abismoBuildBridges(rr, W) {
  const near = W.isles.near, p = ABISMO_P.near;
  // [ilha, âncora x, âncora y, comprimento] pontes partidas: uma ponta solta balançando
  const broken = [[0, 212, 4, 230], [2, -202, 4, 200], [3, -162, 4, 190], [1, 142, 0, 170], [4, 250, 4, 260]];
  W.bridges = broken.map(([i, ox, oy, len]) => abismoBridge(rr, { p, isle: near[i], ox, oy, len }));
  // uma ainda inteira, frouxa, entre duas ilhas
  W.bridges.push(abismoBridge(rr, { p, isle: near[1], ox: -140, oy: 2, isleB: near[4], oxB: 190, oyB: 0, len: 900, n: 16 }));
  // pedaços pendurados no primeiro plano, descendo do alto da tela
  for (const [fx, len] of [[-372, 300], [318, 270], [980, 300], [-1040, 280]]) {
    W.bridges.push(abismoBridge(rr, { p: ABISMO_P.fore, front: true, fx, len, n: 11, side: [24, -10] }));
  }
  for (const br of W.bridges) abismoSettleBridge(br, W);
}

function abismoAnchors(br, W, out) {
  if (br.front) {
    const fg = W.fg;
    out[0] = br.fx; out[1] = fg.top + fg.vis - br.len;
  } else {
    out[0] = br.isle.x + br.ox; out[1] = br.isle.y + br.oy;
    if (br.isleB) { out[2] = br.isleB.x + br.oxB; out[3] = br.isleB.y + br.oyB; }
  }
  return out;
}

function abismoSettleBridge(br, W) {
  const a = abismoAnchors(br, W, []);
  br.ropes.forEach((r, k) => {
    r.reset(a[0] + br.side[0] * k, a[1] + br.side[1] * k);
    for (let i = 0; i < 40; i++) abismoStepRope(br, r, k, a, true);
  });
}

function abismoStepRope(br, r, k, a, live) {
  const ax = [a[0] + br.side[0] * k, a[1] + br.side[1] * k];
  const bx = br.isleB ? [a[2] + br.side[0] * k, a[3] + br.side[1] * k] : null;
  r.step(ax, bx, live);
}

function abismoBuildCrows(rr, W) {
  const near = W.isles.near, crows = [];
  const add = (isle, n, a, b) => {
    for (let i = 0; i < n; i++) {
      const ox = lerp(a, b, (i + rr() * 0.6) / n);
      const c = {
        isle, ox, oy: abismoTopAt(isle.top, ox) - 4, mode: 0, x: 0, y: 0, vx: 0, vy: 0, timer: 0,
        flap: rr() * TAU, rate: 15 + rr() * 8, dir: rr() < 0.5 ? -1 : 1, size: 12 + rr() * 5, seed: rr() * TAU,
      };
      c.x = isle.x + ox; c.y = isle.y + c.oy;
      crows.push(c);
    }
  };
  add(near[0], 7, -190, 190); add(near[2], 6, -180, 180); add(near[1], 3, -120, 120); add(near[4], 5, -220, 220);
  W.crows = crows;
  W.idleCrowT = 5 + rr() * 5;
}

function abismoBuildLip(rr, W) {
  const xs = [], base = [], floor = [];
  for (let x = -ABISMO_LIP_X; x <= ABISMO_LIP_X + 1e-6; x += ABISMO_LIP_STEP) {
    const prof = 1 - Math.pow(Math.abs(x) / ABISMO_LIP_X, 1.5);
    const tooth = xs.length % 2 ? 0.62 + rr() * 0.26 : 0.9 + rr() * 0.35;
    const d = 22 + prof * ABISMO_LIP_DEPTH * tooth;
    xs.push(x); base.push(d); floor.push(Math.max(16, d * ABISMO_LIP_MIN));
  }
  // rachaduras que descem pela face: guardadas em fração da profundidade, acompanham a erosão
  const cracks = [];
  for (let i = 0; i < 16; i++) {
    const x = -ABISMO_LIP_X * 0.9 + rr() * ABISMO_LIP_X * 1.8, line = [x, 0];
    let px = x;
    for (let k = 1; k <= 4; k++) { px += (rr() - 0.5) * 34; line.push(px, k / 5 * (0.5 + rr() * 0.45)); }
    cracks.push(line);
  }
  W.lip = { xs, depth: base.slice(), floor, base, cracks };
}

function abismoBuildPillars(rr, W) {
  W.pillars = [-1, 1].map(() => {
    const blocks = [];
    let bottom = ABISMO_PILLAR_FLOAT;
    while (bottom > ABISMO_PILLAR_TOP) {
      const h = 120 + rr() * 80, w = 170 + rr() * 34;
      const runes = [];
      for (let k = 0, n = 3 + ((rr() * 3) | 0); k < n; k++) {
        const cx = 36 + rr() * (Math.min(w, 96) - 44), cy = (rr() - 0.5) * (h - 46), line = [];
        for (let j = 0; j < 3 + ((rr() * 2) | 0); j++) line.push(cx + (rr() - 0.5) * 30, cy + (j - 1.5) * (9 + rr() * 7));
        runes.push(line);
      }
      blocks.push({ y0: bottom - h / 2, h, w, ox: rr() * 8, dx: 0, dy: 0, vx: 0, vy: 0, rot: 0, vr: 0, flash: 0, bobA: 2 + rr() * 3, bobP: rr() * TAU, tilt: (rr() - 0.5) * 0.08, runes });
      bottom -= h + 15 + rr() * 16;
    }
    return blocks;
  });
}

function abismoBuildMotes(rr, W) {
  W.motes = Array.from({ length: 34 }, (_, i) => ({ x: rr() * 2600, y: -rr() * 1200, s: 1.6 + rr() * 3.4, v: 8 + rr() * 22, ph: rr() * TAU, dark: i % 3 === 0 }));
}

// recomeça o mundo inteiro a partir da semente (começo de cada partida e carregamento do arquivo)
function abismoWorldReset() {
  const W = AbismoWorld, rr = rng(ABISMO_SEED);
  W.rr = rr; W.t = 0; W.lift = 0; W.failT = 0; W.pending = null; W.emitT = 0; W.ring = { x: 0, a: 0 };
  W.fg = { top: -1000, vis: 240 };
  abismoBuildIsles(rr, W);
  abismoBuildSwarm(rr, W);
  abismoBuildBridges(rr, W);
  abismoBuildCrows(rr, W);
  abismoBuildLip(rr, W);
  abismoBuildPillars(rr, W);
  abismoBuildMotes(rr, W);
}

// ---------- passo ----------
function abismoStepBody(b, dt, L, t) {
  const w = TAU * ABISMO_HZ[b.kind], k = w * w * (1 - ABISMO_SOFT * L), c = 2 * ABISMO_ZETA * w;
  b.vx += (-k * b.dx - c * b.vx) * dt;
  b.vy += (-k * (b.dy + b.rise * L) - c * b.vy) * dt;
  b.dx += b.vx * dt; b.dy += b.vy * dt;
  b.w *= Math.exp(-ABISMO_SPIN_DECAY * dt);
  b.rot += (b.spin * (1 + L * 2.5) + b.w + (b.kind === 'isle' ? 0 : L * 0.25 * Math.sign(b.spin || 1))) * dt;
  b.flash *= Math.exp(-ABISMO_FLASH_DECAY * dt);
  abismoPlaceBody(b, t);
}

function abismoStepBridges(W, dt) {
  const a = [0, 0, 0, 0], L = W.lift;
  for (const br of W.bridges) {
    abismoAnchors(br, W, a);
    br.snap *= Math.exp(-ABISMO_SNAP_DECAY * dt);
    br.ropes.forEach((r, k) => {
      r.grav = lerp(ABISMO_ROPE_GRAV, ABISMO_ROPE_FLOAT, L);
      const sway = Math.sin(W.t * 0.8 + br.phase) * ABISMO_SWAY * dt;
      for (let i = 1; i < r.n; i++) r.old[i][0] -= sway * (i / r.n);
      abismoStepRope(br, r, k, a, true);
    });
  }
}

function abismoStepCrow(c, W, cx, cy, dt, i) {
  if (c.mode === 0) {
    c.x = c.isle.x + c.ox; c.y = c.isle.y + c.oy;
    return;
  }
  c.flap += c.rate * dt;
  if (c.mode === 1) {
    // fugindo: o bando dá voltas largas na parte alta do quadro, cada um com o seu desvio
    const th = W.t * 0.9 + c.seed;
    const tx = lerp(cx, Math.cos(W.t * 0.55) * ABISMO_CROW_LOOP_X, 0.5), ty = lerp(cy, ABISMO_CROW_LOOP_Y + Math.sin(W.t * 0.8) * 70, 0.7);
    c.vx += ((tx - c.x) * 0.8 + Math.cos(th) * 190) * dt;
    c.vy += ((ty - c.y) * 0.8 + Math.sin(th) * 130 - W.lift * 240) * dt;
    c.timer -= dt;
    if (c.timer <= 0) c.mode = 2;
  } else {
    const hx = c.isle.x + c.ox, hy = c.isle.y + c.oy, dx = hx - c.x, dy = hy - c.y, d = Math.hypot(dx, dy) || 1;
    const want = Math.min(ABISMO_CROW_MAX * 0.8, d * 1.6 + 30);
    c.vx += (dx / d * want - c.vx) * 3 * dt;
    c.vy += (dy / d * want - c.vy) * 3 * dt;
    if (d < ABISMO_CROW_LAND + 6) { c.mode = 0; c.vx = c.vy = 0; c.dir = i % 2 ? 1 : -1; return; }
  }
  const sp = Math.hypot(c.vx, c.vy);
  if (sp > ABISMO_CROW_MAX) { c.vx *= ABISMO_CROW_MAX / sp; c.vy *= ABISMO_CROW_MAX / sp; }
  c.x += c.vx * dt; c.y += c.vy * dt;
  if (Math.abs(c.vx) > 20) c.dir = c.vx > 0 ? 1 : -1;
}

function abismoStepCrows(W, dt) {
  let cx = 0, cy = 0, n = 0;
  for (const c of W.crows) if (c.mode === 1) { cx += c.x; cy += c.y; n++; }
  if (n) { cx /= n; cy /= n; } else { cx = 0; cy = ABISMO_CROW_LOOP_Y; }
  W.crows.forEach((c, i) => abismoStepCrow(c, W, cx, cy, dt, i));
  // de vez em quando uns poucos saem para uma volta: o céu nunca fica parado
  W.idleCrowT -= dt;
  if (W.idleCrowT > 0) return;
  W.idleCrowT = 7 + W.rr() * 9;
  const perched = W.crows.filter(c => c.mode === 0);
  for (let i = 0; i < 3 && perched.length; i++) {
    const c = perched.splice((W.rr() * perched.length) | 0, 1)[0];
    abismoLaunchCrow(c, W, 0.5, 2 + W.rr() * 2);
  }
}

function abismoLaunchCrow(c, W, k, secs) {
  c.mode = 1; c.timer = secs;
  const a = -Math.PI / 2 + (W.rr() - 0.5) * 2.2;
  c.vx += Math.cos(a) * ABISMO_CROW_MAX * k;
  c.vy += Math.sin(a) * ABISMO_CROW_MAX * k;
}

function abismoStepPillars(W, dt) {
  const w = TAU * ABISMO_PILLAR_HZ, k = w * w, c = 2 * ABISMO_PILLAR_ZETA * w, L = W.lift;
  W.pillars.forEach(blocks => blocks.forEach((b, i) => {
    b.vx += (-k * b.dx - c * b.vx) * dt;
    b.vy += (-k * (b.dy + L * ABISMO_PILLAR_LIFT * (i + 1)) - c * b.vy) * dt;
    b.vr += (-k * (b.rot - L * b.tilt * 2) - c * b.vr) * dt;
    b.dx += b.vx * dt; b.dy += b.vy * dt; b.rot += b.vr * dt;
    b.flash *= Math.exp(-2.4 * dt);
  }));
}

function abismoStepMotes(W, dt) {
  for (const m of W.motes) {
    m.y -= m.v * (1 + W.lift * 7) * dt;
    m.x += Math.sin(W.t * 0.6 + m.ph) * 9 * dt;
    if (m.y < -1200) m.y = 120;
  }
}

// a falha de gravidade: as lascas se soltam da plataforma e sobem; os panos dos lutadores flutuam junto
function abismoStepFail(W, G, dt) {
  const L = W.lift, rate = W.failT > 0 ? ABISMO_LIFT_IN : ABISMO_LIFT_OUT;
  W.failT = Math.max(0, W.failT - dt);
  W.lift = L + ((W.failT > 0 ? 1 : 0) - L) * (1 - Math.exp(-rate * dt));
  if (G && G.views && L > 0.02) {
    for (const v of G.views) if (v.cloths) for (const cl of v.cloths) clothGust(cl, 0, -ABISMO_CLOTH_LIFT * L);
  }
  W.emitT -= dt;
  if (W.failT <= 0 || L < 0.25 || W.emitT > 0) return;
  W.emitT = ABISMO_EMIT_EVERY;
  abismoRisingChips(W, G, 2);
}

function abismoRisingChips(W, G, n) {
  if (typeof Kairos === 'undefined') return;
  const rr = W.rr, wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  const x = clamp(abismoCam(G).x + (rr() - 0.5) * 1600, -wall + 10, wall - 10);
  Kairos.debris(ABISMO_CHUNK, x, 8 + rr() * 26, n, { dir: -90, spread: 50, speed: 90, size: 5 + rr() * 9, life: 2.8, colors: ABISMO_CHUNK_COLORS, z: 70, vz: 30, grav: ABISMO_RISE_GRAV, floats: true });
}

// efeitos do instante da falha: entram no passo, depois das respostas automáticas do Kairos a este mesmo evento,
// e a cor do vazio fica por cima da cor do KO
function abismoFlushFail(W, G) {
  const { x, y } = W.pending;
  W.pending = null;
  if (typeof Kairos !== 'undefined') {
    Kairos.grade('void', ABISMO_FAIL_SECS + 0.7, 0.95);
    Kairos.wave(x, y, { amp: 30, r: 860, life: 1.2 });
    Kairos.light(x, y, [186, 130, 255], 640, 2.4, 0.85);
    Kairos.light(x, 30, [130, 90, 230], 980, 2.8, 0.6);
    Kairos.bloom(0.5, 1.8);
    Kairos.shot({ dur: 3, panY: [[0, 0], [1.2, ABISMO_PAN], [3, 0]] });
  }
  for (let i = 0; i < 7; i++) abismoRisingChips(W, G, 2);
  if (typeof StageFX !== 'undefined') StageFX.flash = Math.max(StageFX.flash, 0.5);
  if (typeof Sound !== 'undefined') Sound.sfx('abismoFail', 1);
  for (const c of W.crows) abismoLaunchCrow(c, W, 0.5, 3.5 + W.rr() * 3);
}

// de onde as pontes da frente descem: sempre acima da tela, sempre mostrando a mesma fração dela
function abismoAimFore(W) {
  if (typeof Camera === 'undefined' || typeof Display === 'undefined') return;
  const V = Display.view, p = ABISMO_P.fore, sc = Camera.s * abismoQ(p);
  W.fg.top = (-V.h / 2 + Camera.y * Camera.s) / sc;
  W.fg.vis = (V.h * ABISMO_FORE_VIS) / sc;
}

function abismoWorldStep(dt, G) {
  const W = AbismoWorld;
  if (W.pending) abismoFlushFail(W, G);
  if (G && G.M && G.M.hitstop > 0) return; // no hitstop o mundo congela junto com os lutadores
  W.t += dt;
  if (G) abismoAimFore(W);
  abismoStepFail(W, G, dt);
  for (const b of W.bodies) abismoStepBody(b, dt, W.lift, W.t);
  abismoStepBridges(W, dt);
  abismoStepCrows(W, dt);
  abismoStepPillars(W, dt);
  abismoStepMotes(W, dt);
  W.ring.a *= Math.exp(-2.6 * dt);
}

// ---------- reações ----------
function abismoBlast(W, wx, wy, re, G) {
  const cam = abismoCam(G), rr = W.rr;
  for (const b of W.bodies) {
    const bx = abismoWorldX(b.x, b.p, cam), by = abismoWorldY(b.y, b.p), dx = bx - wx, dy = by - wy;
    const d = Math.hypot(dx, dy) || 1, k = 1 - d / re.r;
    if (k <= 0) continue;
    const imp = re.power * k * k / b.mass;
    b.vx += (dx / d) * imp; b.vy += (dy / d) * imp - Math.abs(imp) * 0.2;
    b.w += (rr() - 0.5) * re.power * k * 0.016 / b.mass;
    if (b.kind === 'shard' && re.flash > 0) {
      // cada caco está virado para um lado: uns pegam o clarão em cheio, outros de raspão
      const facing = 0.45 + 0.55 * Math.abs(Math.cos(b.rot * 1.7 + b.op));
      b.flash = Math.max(b.flash, re.flash * facing * Math.min(1, 0.4 + k));
    }
  }
}

function abismoSnapBridges(W, power, dir, G) {
  const rr = W.rr;
  for (const br of W.bridges) {
    br.snap = 1;
    const k = br.front ? 1 : 0.7;
    for (const r of br.ropes) {
      const m = r.pts[r.n >> 1];
      r.kick(m[0], m[1], dir * power * k * (0.7 + rr() * 0.6), -power * 0.3 * k, br.len * 1.6);
    }
    if (br.front && rr() < 0.45) abismoDropPlank(br, W, G);
  }
  if (typeof Sound !== 'undefined') Sound.sfx('abismoRope', Math.min(1, 0.4 + power / 900));
}

// uma tábua da ponte da frente se solta e despenca
function abismoDropPlank(br, W, G) {
  const left = br.planks.filter(Boolean).length;
  if (left <= br.n * ABISMO_MIN_PLANKS) return;
  let i = 1 + ((W.rr() * (br.n - 1)) | 0);
  while (!br.planks[i]) i = 1 + (i % (br.n - 1));
  br.planks[i] = false;
  if (typeof Kairos === 'undefined') return;
  const cam = abismoCam(G), P = br.ropes[0].pts[i];
  Kairos.debris('plank', abismoWorldX(P[0], br.p, cam), abismoWorldY(P[1], br.p), 1, { speed: 90, spread: 120, dir: 90, size: 13, life: 1.9, color: 0x8d7da8, z: 110, vz: 90, grav: 1500, floats: true });
}

function abismoScareCrows(W, wx, wy, radius, G) {
  const cam = abismoCam(G);
  for (const c of W.crows) {
    if (radius > 0) {
      const d = Math.hypot(abismoWorldX(c.x, ABISMO_P.near, cam) - wx, abismoWorldY(c.y, ABISMO_P.near) - wy);
      if (d > radius) continue;
    }
    abismoLaunchCrow(c, W, 0.9 + W.rr() * 0.4, 3 + W.rr() * 3);
  }
  if (typeof Sound !== 'undefined') Sound.sfx('abismoCrows', 0.7);
}

// a borda perde rocha perto de x e o pedaço cai no vazio
function abismoBite(W, x, amount, n) {
  const L = W.lip, rr = W.rr;
  for (let i = 0; i < L.xs.length; i++) {
    const u = (L.xs[i] - x) / ABISMO_BITE_R;
    L.depth[i] = Math.max(L.floor[i], L.depth[i] - amount * Math.exp(-u * u) * (0.6 + rr() * 0.6));
  }
  if (typeof Kairos === 'undefined') return;
  const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  Kairos.debris(ABISMO_CHUNK, clamp(x, -wall + 4, wall - 4), 26 + rr() * 34, n, { dir: 90, spread: 80, speed: 240, size: 17, life: 2.3, colors: ABISMO_CHUNK_COLORS, z: 90, vz: 150, grav: 1500, floats: true });
}

function abismoPillarHit(W, s, y, power) {
  const blocks = W.pillars[s > 0 ? 1 : 0], rr = W.rr;
  for (const b of blocks) {
    const u = (b.y0 - y) / 150, k = Math.exp(-u * u);
    b.vx += power * Math.max(k, 0.06);
    b.vr += s * k * (0.5 + rr()) * 1.1 * (rr() < 0.5 ? -1 : 1);
    b.vy += (rr() - 0.5) * power * 0.25 * k;
    b.flash = Math.max(b.flash, k);
  }
}

// falha de gravidade pedida: fica pendente até o próximo passo (ver abismoFlushFail)
function abismoFail(W, x, y) {
  W.failT = ABISMO_FAIL_SECS;
  W.pending = { x, y };
}

function abismoOnHit(W, e, G) {
  const big = e.big || 0, dir = e.dir || 1;
  if (e.ko) { abismoBlast(W, e.px, e.py, ABISMO_REACT.big, G); abismoSnapBridges(W, 420, dir, G); abismoFail(W, e.px, e.py); return; }
  if (big >= 2) {
    abismoBlast(W, e.px, e.py, ABISMO_REACT.big, G);
    abismoSnapBridges(W, 300, dir, G);
    abismoScareCrows(W, e.px, e.py, 0, G);
  } else if (big === 1) {
    abismoBlast(W, e.px, e.py, ABISMO_REACT.mid, G);
    abismoScareCrows(W, e.px, e.py, 640, G);
  } else abismoBlast(W, e.px, e.py, ABISMO_REACT.tap, G);
}

function abismoWorldEvent(e, G) {
  const W = AbismoWorld;
  switch (e.type) {
    case 'hit': abismoOnHit(W, e, G); break;
    case 'wallBounce': {
      const s = e.side || 1, wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
      abismoBlast(W, s * wall, e.y - 100, ABISMO_REACT.wall, G);
      abismoPillarHit(W, s, e.y - 100, 420);
      abismoSnapBridges(W, 360, -s, G);
      abismoScareCrows(W, s * wall, e.y - 100, 0, G);
      abismoBite(W, s * (wall - 30 - W.rr() * 110), 40, 6);
      if (typeof Sound !== 'undefined') Sound.sfx('abismoCrack', 0.9);
      break;
    }
    case 'groundBounce':
    case 'koLand':
      abismoBlast(W, e.x, -4, ABISMO_REACT.ground, G);
      abismoSnapBridges(W, 170, e.x >= 0 ? 1 : -1, G);
      abismoBite(W, e.x, 16, 3);
      W.ring.x = e.x; W.ring.a = 1;
      break;
    case 'guardBreak': abismoBlast(W, e.px, e.py, ABISMO_REACT.mid, G); abismoSnapBridges(W, 220, 1, G); break;
    case 'parry': abismoBlast(W, e.px, e.py, ABISMO_REACT.tap, G); break;
    case 'superFlash': abismoBlast(W, e.x, (e.y || 0) - 110, ABISMO_REACT.summon, G); abismoSnapBridges(W, 200, 1, G); break;
    case 'cineHit': abismoBlast(W, e.px, e.py, (e.big || 0) >= 1 ? ABISMO_REACT.big : ABISMO_REACT.mid, G); break;
    case 'cineFinal': abismoBlast(W, e.px, e.py, ABISMO_REACT.big, G); abismoSnapBridges(W, 420, e.dir || 1, G); abismoFail(W, e.px, e.py); break;
    case 'roundStart': W.failT = 0; W.pending = null; break;
    default: break;
  }
}

abismoWorldReset();
