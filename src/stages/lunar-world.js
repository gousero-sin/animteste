// Mar da Serenidade, a física do cenário: sem ar. A poeira sobe em parábola limpa com 1/6 da gravidade e sem arrasto
// (o leque inteiro pousa no mesmo quadro), as pedras soltas quicam devagar e alto, a bandeira é um pêndulo de pano que
// só se mexe quando a luta a sacode e demora muito a parar, as pegadas ficam, a antena do módulo de pouso e a do jipe
// balançam sem freio, o pano dos lutadores ganha um sopro para cima e, no KO, caem micrometeoritos no chão do fundo.
// Só apresentação: nada aqui entra na simulação, e o único sorteio é a semente própria do mundo.
'use strict';

const LUN_SEED = 7351;
const LUN_FOIL = 'lunFoil';

// gravidade: a dos lutadores (a simulação não muda) e a da poeira, que é a da Lua
const LUN_FIGHT_G = 3400;
const LUN_G = LUN_FIGHT_G / 6;
const LUN_DEBRIS_GRAV = 1900 / 6;   // peças 3D do Kairos (o padrão dele é 1900)

// tetos da ficha
const LUN_MAX_GRAINS = 160, LUN_MAX_ROCKS = 12, LUN_MAX_PRINTS = 40;
const LUN_MAX_MARKS = 12, LUN_MAX_CRATERS = 24;

// profundidades: as três primeiras usam o enquadramento do céu (lunSkyFrame), o resto o de sempre (parallaxLayer)
const LUN_P = { sky: 0, far: 0.02, plain: 0.04, back: 0.2, mid: 0.3, flag: 0.5, fore: 1.35 };
const LUN_SKY_SC = 0.66;   // escala do céu numa tela de 1080 px no zoom de referência
const LUN_ZREF = 2;
const LUN_ZRESP = 0.5;     // o céu acompanha metade do zoom: no plano fechado o horizonte sobe junto com as cabeças
const LUN_REF_V = { x: 0, y: 0, w: 1920, h: 1080 };
const LUN_REF_CAM = { x: 0, y: -162, s: 2, ox: 0, oy: 0 };
const LUN_HORIZON = -720;  // na camada do céu
const LUN_EARTH = { x: 560, y: -935, R: 100 };   // abaixo da barra de vida em qualquer zoom
const LUN_EARTH_SPIN = 0.02;
const LUN_STATION_EVERY = 40, LUN_STATION_SECS = 9, LUN_STATION_PHASE = 25;

// peças do meio (camada LUN_P.mid) e a bandeira (LUN_P.flag): x, chão e o lado da parede que as sacode
const LUN_LANDER = { x: 760, base: -110, side: 1 };
const LUN_ROVER = { x: -900, base: -96, side: -1 };
const LUN_FLAG = { x: -430, base: -70, pole: 220, rod: 112, cloth: 74, nodes: 6 };
const LUN_FLAG_GRAV = 1500 / 6, LUN_FLAG_DAMP = 0.99985;
const LUN_FLAG_KICK = 0.4;   // fração do empurrão que chega ao pano (sem isso ele dá a volta na haste)

// molas sem ar: antena do módulo e antena do jipe
const LUN_SWAY_HZ = 0.9, LUN_SWAY_ZETA = 0.03;

// poeira
const LUN_STEP_DUST = 8;
const LUN_PRINT_GAP = 6;     // o mesmo pé parado não marca duas vezes
const LUN_FOOT_DOWN = -7;    // pé abaixo disso está no chão
const LUN_STEP_SFX_GAP = 0.13;

// pedras soltas
const LUN_ROCK_N = 10, LUN_ROCK_REACH = 460, LUN_ROCK_REST = 0.62, LUN_ROCK_SETTLE = 50;

// pano dos lutadores: sopro para cima que compensa parte do peso. O clothGust soma LIFT·DT à velocidade de cada
// subpasso do tecido (2 por quadro), uma aceleração de ~120·LIFT: 840 contra os 1500 de gravidade do pano (src/v3/cloth.js)
const LUN_CLOTH_LIFT = 7;

// micrometeoritos
const LUN_METEOR_FALL = 0.32, LUN_METEOR_GAP = 0.3;

const LunarWorld = { foilKind: LUN_FOIL };

// ---------- enquadramento ----------
// céu, montanhas e planície: como o parallaxLayer, mas a escala segue o zoom só de leve
function lunSkyFrame(cam, V, p) {
  const k = V.h / 1080, z = cam.s / k;
  const sky = k * LUN_SKY_SC * Math.pow(z / LUN_ZREF, LUN_ZRESP);
  const sc = sky + (cam.s - sky) * p;
  return { sc, gx: V.x + V.w / 2 + (cam.ox || 0) * p - cam.x * p * sc, gy: V.y + V.h / 2 + (cam.oy || 0) * p - cam.y * cam.s };
}

// na luta vale a câmera do passo atual; no teste, a que vier em G; no menu, a de referência
function lunView(G) {
  const cam = G && typeof Camera !== 'undefined' && Camera.ready ? Camera : (G && G.cam) || LUN_REF_CAM;
  const V = typeof Display !== 'undefined' && Display.view ? Display.view : LUN_REF_V;
  return { cam, V };
}

// de coordenada de uma camada de paralaxe comum (parallaxLayer) para o mundo
const lunQ = p => 0.45 + 0.55 * p;
const lunWorldX = (lx, p, cam) => cam.x + lunQ(p) * (lx - cam.x * p);
const lunWorldY = (ly, p) => ly * lunQ(p);

// ---------- construção ----------
function lunRockPts(rr, r) {
  const n = 6 + ((rr() * 3) | 0), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, k = r * (0.72 + rr() * 0.4);
    pts.push(Math.cos(a) * k * 1.2, Math.sin(a) * k * 0.85);
  }
  return pts;
}

function lunBuildRocks(rr, W) {
  W.rocks = [];
  for (let i = 0; i < LUN_ROCK_N; i++) {
    const r = 5 + rr() * 7, x = -880 + (i / (LUN_ROCK_N - 1)) * 1760 + (rr() - 0.5) * 120;
    W.rocks.push({ x, y: -r * 0.55, vx: 0, vy: 0, r, rot: rr() * TAU, w: 0, pts: lunRockPts(rr, r), air: false, bounces: 0 });
  }
}

function lunFlagAnchor() {
  return [LUN_FLAG.x + LUN_FLAG.rod, LUN_FLAG.base - LUN_FLAG.pole];
}

function lunBuildFlag(W) {
  const rope = new PhysRope(LUN_FLAG.nodes, LUN_FLAG.cloth, { grav: LUN_FLAG_GRAV, damp: LUN_FLAG_DAMP, floor: 1e7 });
  const [ax, ay] = lunFlagAnchor();
  rope.reset(ax, ay);
  W.flag = { rope, anchor: [ax, ay], sfxT: 0 };
}

// recomeça o mundo inteiro a partir da semente (começo de cada partida e carregamento do arquivo)
function lunWorldReset() {
  const W = LunarWorld, rr = rng(LUN_SEED);
  W.rr = rr; W.t = 0; W.earth = 0; W.pending = null; W.stepSfxT = 0;
  W.grains = []; W.prints = []; W.marks = []; W.craters = []; W.meteors = [];
  W.feet = null; W.lastPrint = [null, null, null, null];
  W.antenna = { a: 0, va: 0 }; W.dish = { a: 0, va: 0 };
  lunBuildRocks(rr, W);
  lunBuildFlag(W);
}

// ---------- poeira ----------
// um grão: p = 1 no plano da luta (mundo); menor que 1, numa camada do fundo (coordenadas dela). Pousa em `floor`.
function lunLaunchGrain(W, x, y, vx, vy, p, floor) {
  const g = { x, y, vx, vy, p: p || 1, floor: floor === undefined ? 0 : floor, s: 2 + W.rr() * 2 };
  W.grains.push(g);
  while (W.grains.length > LUN_MAX_GRAINS) W.grains.shift();
  return g;
}

// leque: todos com a mesma velocidade para cima e velocidades de lado diferentes (todos pousam juntos)
function lunFan(W, x, n, vy, spread, base, p, floor) {
  const y = (floor || 0) - 1;
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) - 0.5 : 0;
    lunLaunchGrain(W, x + u * 14, y, base + u * spread * 2 + (W.rr() - 0.5) * spread * 0.12, vy, p, floor);
  }
}

function lunStepGrains(W, dt) {
  const L = W.grains;
  for (let i = L.length - 1; i >= 0; i--) {
    const g = L[i];
    g.vy += LUN_G * dt;
    g.x += g.vx * dt; g.y += g.vy * dt;
    if (g.y >= g.floor && g.vy > 0) L.splice(i, 1);
  }
}

// ---------- pegadas ----------
// cada pé que acaba de tocar o chão deixa a marca (sem depender de evento da simulação) e levanta um pouco de poeira
function lunFootsteps(W, G) {
  if (!G || !G.views || !G.M || !G.M.fighters) return;
  const first = !W.feet;
  if (first) W.feet = [false, false, false, false];
  let k = 0;
  G.views.forEach((view, i) => {
    const F = G.M.fighters[i], S = view && view.S;
    for (const j of ['fF', 'fB']) {
      const foot = S && S[j], down = !!F && F.y > -4 && !!foot && foot[1] > LUN_FOOT_DOWN;
      if (down && !W.feet[k] && !first) lunStep(W, F, foot[0], i, k);
      W.feet[k++] = down;
    }
  });
}

function lunStep(W, F, x, slot, k) {
  const last = W.lastPrint[k];
  if (last && Math.abs(last.x - x) < LUN_PRINT_GAP && W.prints.includes(last)) return;
  const p = { x, slot, side: k % 2, face: F.face || (F.vx < 0 ? -1 : 1), age: 0 };
  W.prints.push(p);
  W.lastPrint[k] = p;
  while (W.prints.length > LUN_MAX_PRINTS) W.prints.shift();
  const sp = Math.min(900, Math.abs(F.vx || 0)), n = Math.min(LUN_STEP_DUST, 2 + ((sp / 110) | 0));
  lunFan(W, x, n, -(70 + sp * 0.12), 26 + sp * 0.12, -Math.sign(F.vx || 0) * 30, 1, 0);
  if (sp > 120 && W.stepSfxT <= 0 && typeof Sound !== 'undefined') {
    Sound.sfx('lunStep', clamp(sp / 1600, 0.08, 0.3));
    W.stepSfxT = LUN_STEP_SFX_GAP;
  }
}

function lunMark(W, x, w) {
  W.marks.push({ x, w });
  while (W.marks.length > LUN_MAX_MARKS) W.marks.shift();
}

// ---------- pedras soltas ----------
function lunKickRocks(W, x, power) {
  const rr = W.rr;
  let n = 0;
  for (const r of W.rocks) {
    const dx = r.x - x, d = Math.abs(dx);
    if (d > LUN_ROCK_REACH) continue;
    const k = (1 - d / LUN_ROCK_REACH) * power;
    r.vy = Math.min(r.air ? r.vy : 0, -(260 + 240 * k) * (0.85 + rr() * 0.3) * power);
    r.vx = (dx >= 0 ? 1 : -1) * (90 + 200 * k) * (0.7 + rr() * 0.6);
    r.w = (rr() - 0.5) * 9;
    r.air = true; r.bounces = 0;
    n++;
  }
  return n;
}

function lunStepRocks(W, dt) {
  const wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) - 12;
  for (const r of W.rocks) {
    if (!r.air) continue;
    r.vy += LUN_G * dt;
    r.x += r.vx * dt; r.y += r.vy * dt;
    r.rot += r.w * dt;
    if (Math.abs(r.x) > wall - r.r) { r.x = Math.sign(r.x) * (wall - r.r); r.vx = -r.vx * 0.5; }
    const rest = -r.r * 0.55;
    if (r.y < rest || r.vy < 0) continue;
    r.y = rest;
    r.bounces++;
    r.vy = -r.vy * LUN_ROCK_REST;
    r.vx *= 0.8; r.w *= -0.7;
    if (-r.vy < LUN_ROCK_SETTLE) { r.vy = 0; r.vx = 0; r.w = 0; r.air = false; }
    else if (r.bounces < 3) lunFan(W, r.x, 4, r.vy * 0.5, 30, r.vx * 0.3, 1, 0);
  }
}

// ---------- bandeira e antenas ----------
function lunFlagSwing() {
  const P = LunarWorld.flag.rope.pts;
  return P[P.length - 1][0] - LunarWorld.flag.anchor[0];
}

// sacode a bandeira: mais forte quanto mais perto do baque (no mundo, pela câmera do momento)
function lunShakeFlag(W, x, power, dir, G) {
  const { cam } = lunView(G), fx = lunWorldX(LUN_FLAG.x + LUN_FLAG.rod / 2, LUN_P.flag, cam);
  const k = clamp(1 - Math.abs(x - fx) / 1600, 0.25, 1) * power;
  const P = W.flag.rope.pts, m = P[P.length >> 1];
  W.flag.rope.kick(m[0], m[1], (dir || 1) * k * LUN_FLAG_KICK, -k * 0.06, 400);
  if (k > 90 && W.flag.sfxT <= 0 && typeof Sound !== 'undefined') { Sound.sfx('lunFlag', clamp(k / 400, 0.2, 0.6)); W.flag.sfxT = 1.2; }
}

function lunStepSway(s, dt) {
  const w = TAU * LUN_SWAY_HZ;
  s.va += (-w * w * s.a - 2 * LUN_SWAY_ZETA * w * s.va) * dt;
  s.a += s.va * dt;
}

// ---------- micrometeoritos ----------
function lunQueueMeteors(W, G) {
  const { cam, V } = lunView(G), rr = W.rr, p = LUN_P.back;
  const half = V.w / 2 / (cam.s * lunQ(p)); // meia largura da tela, em unidades da camada do fundo
  const n = 3 + ((rr() * 4) | 0);
  W.meteors = [];
  for (let i = 0; i < n; i++) {
    W.meteors.push({ delay: 0.25 + i * LUN_METEOR_GAP + rr() * 0.22, fall: 0, x: cam.x * p + (rr() * 2 - 1) * half * 0.8, y: -130 - rr() * 110, slant: 0.35 + rr() * 0.3 });
  }
}

function lunMeteorHit(W, m, G) {
  const p = LUN_P.back, rr = W.rr;
  W.craters.push({ x: m.x, y: m.y, r: 16 + rr() * 12, p, age: 0 });
  while (W.craters.length > LUN_MAX_CRATERS) W.craters.shift();
  lunFan(W, m.x, 12, -(150 + rr() * 60), 70, 0, p, m.y);
  const { cam } = lunView(G), wx = lunWorldX(m.x, p, cam), wy = lunWorldY(m.y, p);
  if (typeof Kairos !== 'undefined') {
    Kairos.light(wx, wy, [236, 238, 255], 260, 0.45, 0.55);
    Kairos.debris('rock', wx, wy, 3, { dir: -90, spread: 70, speed: 170, size: 5, life: 2.2, color: 0x9c9a96, z: -320, vz: -30, grav: LUN_DEBRIS_GRAV, floats: true });
  }
  lunShakeFlag(W, wx, 70, m.x > LUN_FLAG.x ? -1 : 1, G);
  if (typeof Sound !== 'undefined') Sound.sfx('lunMeteor', 0.55 + rr() * 0.3);
}

function lunStepMeteors(W, G, dt) {
  for (let i = W.meteors.length - 1; i >= 0; i--) {
    const m = W.meteors[i];
    if (m.delay > 0) { m.delay -= dt; continue; }
    m.fall += dt;
    if (m.fall < LUN_METEOR_FALL) continue;
    W.meteors.splice(i, 1);
    lunMeteorHit(W, m, G);
  }
}

// ---------- passo ----------
function lunStation(W) {
  const ph = (W.t + LUN_STATION_PHASE) % LUN_STATION_EVERY;
  if (ph >= LUN_STATION_SECS) return null;
  const u = ph / LUN_STATION_SECS;
  return [lerp(-2400, 2400, u), -1010 + u * 50];
}

function lunClothLift(G) {
  if (!G || !G.views || typeof clothGust === 'undefined') return;
  for (const v of G.views) if (v && v.cloths) for (const cl of v.cloths) clothGust(cl, 0, -LUN_CLOTH_LIFT);
}

function lunWorldStep(dt, G) {
  const W = LunarWorld;
  if (W.pending) { W.pending = null; lunQueueMeteors(W, G); }
  if (G && G.M && G.M.hitstop > 0) return; // no hitstop o mundo congela junto com os lutadores
  W.t += dt;
  W.earth += LUN_EARTH_SPIN * dt;
  W.stepSfxT -= dt; W.flag.sfxT -= dt;
  lunFootsteps(W, G);
  lunStepGrains(W, dt);
  lunStepRocks(W, dt);
  W.flag.rope.step(W.flag.anchor, null, true);
  lunStepSway(W.antenna, dt);
  lunStepSway(W.dish, dt);
  lunStepMeteors(W, G, dt);
  for (const c of W.craters) c.age += dt;
  lunClothLift(G);
}

// ---------- reações ----------
function lunBigHit(W, x, dir, G) {
  const n = lunKickRocks(W, x, 1);
  lunFan(W, x, 14, -260, 260, 0, 1, 0);
  lunShakeFlag(W, x, 260, dir, G);
  if (typeof Sound !== 'undefined') {
    Sound.sfx('lunDust', 0.5);
    if (n) Sound.sfx('lunRock', clamp(0.35 + n * 0.12, 0.35, 0.8));
  }
}

function lunWall(W, s, G) {
  const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986, x = s * (wall - 26);
  lunFan(W, x, 18, -300, 150, -s * 140, 1, 0);
  lunKickRocks(W, x, 0.8);
  lunShakeFlag(W, x, 220, -s, G);
  if (s === LUN_LANDER.side) {
    W.antenna.va += s * 1.3;
    const { cam } = lunView(G), lx = lunWorldX(LUN_LANDER.x, LUN_P.mid, cam), ly = lunWorldY(LUN_LANDER.base - 190, LUN_P.mid);
    if (typeof Kairos !== 'undefined') {
      Kairos.debris(LUN_FOIL, lx, ly, 6, { dir: -90, spread: 120, speed: 150, size: 9, life: 3.2, colors: [0xffd27a, 0xe8b04a, 0xfff2c0, 0xc8902e], z: -260, vz: 20, grav: LUN_DEBRIS_GRAV, floats: true });
    }
    if (typeof Sound !== 'undefined') Sound.sfx('lunFoil', 0.8);
  } else {
    W.dish.va += s * 1.3;
    if (typeof Sound !== 'undefined') Sound.sfx('lunRock', 0.7);
  }
}

function lunFall(W, x, n, vy, mark, G) {
  lunFan(W, x, n, vy, 340, 0, 1, 0);
  if (mark) lunMark(W, x, 60 + W.rr() * 30);
  lunKickRocks(W, x, 0.55);
  lunShakeFlag(W, x, 150, x > 0 ? -1 : 1, G);
  if (typeof Sound !== 'undefined') Sound.sfx('lunDust', 0.8);
}

function lunWorldEvent(e, G) {
  const W = LunarWorld;
  switch (e.type) {
    case 'hit':
      if (e.ko) { lunBigHit(W, e.px || 0, e.dir, G); W.pending = true; }
      else if ((e.big || 0) >= 2) lunBigHit(W, e.px || 0, e.dir, G);
      break;
    case 'wallBounce': lunWall(W, e.side || 1, G); break;
    case 'groundBounce': lunFall(W, e.x || 0, 28, -340, true, G); break;
    case 'koLand': lunFall(W, e.x || 0, 22, -300, true, G); break;
    case 'land': {
      const v = Math.min(2600, e.v || 600);
      lunFan(W, e.x || 0, 8 + Math.min(14, (v / 150) | 0), -(110 + v * 0.08), 120 + v * 0.05, 0, 1, 0);
      if (typeof Sound !== 'undefined') Sound.sfx('lunStep', clamp(v / 2600, 0.15, 0.45));
      break;
    }
    case 'jump': lunFan(W, e.x || 0, 6, -150, 70, 0, 1, 0); break;
    case 'guardBreak': lunShakeFlag(W, e.px || 0, 120, 1, G); break;
    case 'superFlash': lunShakeFlag(W, e.x || 0, 90, 1, G); break;
    case 'cineFinal': lunBigHit(W, e.px || 0, e.dir, G); W.pending = true; break;
    case 'roundStart': W.pending = null; W.meteors = []; break;
    default: break;
  }
}

// impressão digital do estado (testes: reset devolve o começo; hitstop não mexe em nada)
function lunFingerprint() {
  const W = LunarWorld, r = v => Math.round(v * 1e4) / 1e4;
  return JSON.stringify({
    t: r(W.t), earth: r(W.earth), pending: !!W.pending, feet: W.feet,
    grains: W.grains.map(g => [r(g.x), r(g.y), r(g.vy), g.p]), rocks: W.rocks.map(k => [r(k.x), r(k.y), r(k.rot), k.air, k.bounces]),
    prints: W.prints.map(p => [r(p.x), p.slot, p.side]), marks: W.marks.map(m => [r(m.x), r(m.w)]),
    craters: W.craters.map(c => [r(c.x), r(c.y), r(c.age)]), meteors: W.meteors.map(m => [r(m.delay), r(m.fall), r(m.x)]),
    flag: W.flag.rope.pts.map(p => [r(p[0]), r(p[1])]), sway: [r(W.antenna.a), r(W.antenna.va), r(W.dish.a), r(W.dish.va)],
  });
}

lunWorldReset();
