// Cenário Beco do Pacto: carrega em Node sem DOM, com stubs mínimos, e reage aos eventos da luta.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const becoFiles = scripts.filter(f => f.startsWith('src/stages/beco'));

// contexto 2D falso: todo método existe e não faz nada; gradientes aceitam paradas de cor
function fakeCtx() {
  const calls = { fill: 0, stroke: 0 };
  const grad = { addColorStop() {} };
  const target = { calls, globalAlpha: 1, createLinearGradient: () => grad, createRadialGradient: () => grad, fill() { calls.fill++; }, stroke() { calls.stroke++; } };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
}

function load() {
  const log = { grade: [], wave: [], debris: [], light: [], kinds: {}, stage: null };
  const Kairos = {
    lights: [],
    grade: (...a) => log.grade.push(a), wave: (...a) => log.wave.push(a), debris: (...a) => log.debris.push(a),
    light: (x, y, rgb, r, life, a) => { log.light.push({ x, y }); Kairos.lights.push({ x, y, rgb, r, life, a, age: 0 }); },
    defineKind: (name, build) => { log.kinds[name] = build; },
  };
  const NOTE = { D2: 73.42, A2: 110, D3: 146.83, A3: 220, D4: 293.66 };
  const ctx = vm.createContext({
    console, Math, Kairos, NOTE,
    SONGS: {}, STAGES: {}, WALL_FACE: 986, DT: 1 / 60, TAU: Math.PI * 2, DEG: Math.PI / 180,
    clamp: (v, a, b) => Math.min(b, Math.max(a, v)), lerp: (a, b, k) => a + (b - a) * k,
    rng: seed => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; },
    rgbStr: (c, a) => (a === undefined ? `rgb(${c})` : `rgba(${c},${a})`),
    parallaxLayer: (c, cam, V, p, fn) => fn(cam.s),
    fadeFill: () => ({ addColorStop() {} }),
    defineStage: def => { log.stage = def; return def; },
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'src/v4/phys.js'), 'utf8'), ctx);
  for (const f of becoFiles) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  return { ctx, log, st: log.stage, Kairos };
}

const CAM = { x: 0, y: -300, s: 2, ox: 0, oy: 0, rot: 0 };
const VIEW = { x: 0, y: 0, w: 1920, h: 1080 };

function skeleton(x) {
  const j = (dx, y) => [x + dx, y];
  return {
    hip: j(0, -90), neck: j(0, -170), sh: j(0, -160), head: j(0, -195), eF: j(20, -130), hF: j(40, -110), eB: j(-20, -130), hB: j(-40, -110),
    kF: j(16, -45), fF: j(30, 0), kB: j(-16, -45), fB: j(-30, 0), R: { lw: 11, tw: 14, s: 1 },
  };
}

function fakeG(hitstop = 0) {
  return {
    M: { hitstop, phase: 'fight', frame: 0, fighters: [{ x: -120, y: 0, vx: 200, vy: 0, st: 'run' }, { x: 120, y: 0, vx: 0, vy: 0, st: 'idle' }] },
    views: [{ S: skeleton(-120) }, { S: skeleton(120) }],
    time: 1, frame: 60,
  };
}

const run = (st, G, n) => { for (let i = 0; i < n; i++) st.step(1 / 60, G); };
const HIT = { type: 'hit', px: 40, py: -120, x: 40, y: 0, dir: 1, big: 2, dmg: 90, slot: 0 };

test('o cenário está registrado no index.html antes da interface e fora da simulação', () => {
  assert.ok(becoFiles.includes('src/stages/beco.js'));
  const kit = scripts.indexOf('src/ui/kit.js'), music = scripts.indexOf('src/audio/music.js'), stage = scripts.indexOf('src/engine/stage.js');
  for (const f of becoFiles) {
    const i = scripts.indexOf(f);
    assert.ok(i < kit, `${f} antes do kit`);
    assert.ok(i > music && i > stage, `${f} depois da música e do motor de cenário`);
  }
  for (const f of simFiles()) assert.ok(!f.startsWith('src/stages/'), 'a simulação não pode carregar cenário');
});

test('definição completa: nome, parede, chão, primeiro plano, física e reação', () => {
  const { st, log, ctx } = load();
  assert.equal(st.id, 'beco');
  assert.equal(st.name, 'Beco do Pacto');
  for (const k of ['art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.equal(typeof st[k], 'function', k);
  assert.equal(st.sky.length, 2);
  assert.ok(st.sky[0][0] < st.sky[1][0], 'escuro no alto, claro embaixo');
  assert.ok(log.kinds.becoBrick, 'tijolo com forma própria');
  assert.ok(vm.runInContext('Array.isArray(SONGS.beco.melody) && SONGS.beco.bpm <= 80', ctx), 'música própria, lenta');
});

test('art, wall, floor e front desenham com contexto falso, antes e depois da física, sem lançar erro', () => {
  const { st } = load();
  const c = fakeCtx();
  // a prévia da seleção de cenário chama art sem nunca ter rodado a física
  st.art(c, CAM, VIEW, 0, st);
  st.wall(c, 1, 986, 0, st.ink);
  st.wall(c, -1, -986, 0, st.ink);
  st.reset();
  st.floor(c, 0, CAM, VIEW);
  st.front(c, 0, CAM, VIEW, { time: 0, frame: 0, cam: CAM, alpha: 1, V: VIEW });
  const G = fakeG();
  run(st, G, 90);
  st.onEvent(HIT, G);
  st.onEvent({ type: 'hit', ko: true, px: 40, py: -120, x: 40, y: 0, dir: 1, big: 2, slot: 0 }, G);
  run(st, G, 10);
  st.art(c, CAM, VIEW, 1.5, st);
  st.floor(c, 1.5, CAM, VIEW);
  st.front(c, 1.5, CAM, VIEW, { time: 1.5, frame: 90, cam: CAM, alpha: 1, V: VIEW });
  assert.ok(c.calls.fill > 0 && c.calls.stroke > 0);
});

test('todos os eventos conhecidos passam sem erro, inclusive os sem coordenada', () => {
  const { st } = load();
  const G = fakeG();
  st.reset();
  for (const type of ['hit', 'block', 'parry', 'guardBreak', 'land', 'jump', 'dash', 'wallBounce', 'groundBounce', 'knockdown', 'koLand', 'superFlash', 'cineStart', 'cineHit', 'cineFinal', 'cineEnd', 'roundStart', 'roundKO', 'fight', 'qualquer']) {
    st.onEvent({ type }, G);
    st.onEvent({ type, x: 10, y: -5, v: 900, px: 12, py: -90, side: 1, big: 1, ko: false, slot: 1 }, G);
  }
  run(st, G, 30);
  const b = st.debug();
  for (const L of b.lamps) assert.ok(Number.isFinite(L.x) && Number.isFinite(L.y));
});

test('lampião balança com o impacto, a luz vai junto e depois ele assenta', () => {
  const { st, log, Kairos } = load();
  const G = fakeG();
  st.reset();
  run(st, G, 240);
  const near = st.debug().lamps.reduce((a, b) => (Math.abs(b.x - 40) < Math.abs(a.x - 40) ? b : a));
  const rest = near.x;
  st.onEvent(HIT, G);
  assert.ok(log.light.length > 0, 'pediu luz do Kairos no impacto');
  const handle = Kairos.lights[Kairos.lights.length - 1];
  let peak = 0;
  for (let i = 0; i < 40; i++) {
    st.step(1 / 60, G);
    const L = st.debug().lamps[near.i];
    peak = Math.max(peak, Math.abs(L.x - rest));
    assert.ok(Math.abs(handle.x - L.x) < 1e-6, 'a luz segue o lampião');
  }
  assert.ok(peak > 12, `balanço visível (${peak.toFixed(1)})`);
  run(st, G, 60 * 14);
  assert.ok(Math.abs(st.debug().lamps[near.i].x - rest) < 12, 'volta perto do repouso');
});

test('no hitstop o lampião congela junto da luta', () => {
  const { st } = load();
  st.reset();
  run(st, fakeG(), 60);
  st.onEvent(HIT, fakeG());
  const G = fakeG(8);
  const before = st.debug().lamps.map(L => L.x);
  run(st, G, 6);
  st.debug().lamps.forEach((L, i) => assert.ok(Math.abs(L.x - before[i]) < 0.01));
});

test('poça ondula com pisada e queda, com a física de onda dissipando depois', () => {
  const { st } = load();
  const G = fakeG();
  G.M.fighters[0].st = 'idle'; G.M.fighters[0].vx = 0;
  st.reset();
  const P = st.debug().puddles[0];
  const energy = () => st.debug().puddles[0].energy;
  st.onEvent({ type: 'knockdown', x: P.x, y: 0, v: 1400, slot: 0 }, G);
  run(st, G, 3);
  const e0 = energy();
  assert.ok(e0 > 0.1, `onda depois da queda (${e0})`);
  assert.ok(st.debug().puddles[0].rings > 0, 'anel visível');
  run(st, G, 60 * 6);
  assert.ok(energy() < e0, 'dissipa');
  assert.ok(Number.isFinite(energy()));
});

test('pisar numa poça, sem evento nenhum da simulação, também ondula', () => {
  const { st } = load();
  const G = fakeG();
  st.reset();
  const P = st.debug().puddles[0], S = G.views[0].S;
  run(st, G, 2);
  const before = st.debug().puddles[0].rings;
  S.fF = [P.x, -40]; st.step(1 / 60, G);
  S.fF = [P.x, 0]; st.step(1 / 60, G);
  assert.ok(st.debug().puddles[0].rings > before);
});

test('a fenda racha conforme os baques, solta brasas e abre no KO com luz vermelha e tijolos', () => {
  const { st, log } = load();
  const G = fakeG();
  st.reset();
  assert.equal(st.debug().crack, 0);
  for (let i = 0; i < 6; i++) { st.onEvent(HIT, G); st.onEvent({ type: 'groundBounce', x: 0, y: 0, v: 1400, slot: 1 }, G); }
  const c = st.debug().crack;
  assert.ok(c > 0.2 && c <= 1, `rachou (${c})`);
  run(st, G, 120);
  assert.ok(st.debug().embers > 0, 'brasas com a fenda rachada');
  assert.equal(st.debug().open, 0);
  log.grade.length = log.wave.length = log.debris.length = 0;
  st.onEvent({ type: 'hit', ko: true, px: 30, py: -110, x: 30, y: 0, dir: 1, big: 2, slot: 0 }, G);
  assert.ok(st.debug().open > 0.5, 'abriu');
  st.step(1 / 60, G);
  assert.ok(log.grade.some(a => a[0] === 'blood'), 'cor de sangue');
  assert.ok(log.wave.length > 0, 'onda');
  assert.ok(log.debris.some(a => a[0] === 'becoBrick'), 'tijolos');
  assert.ok(st.debug().hands > 0, 'mãos de sombra');
  run(st, G, 60 * 4);
  assert.ok(st.debug().open < 0.02, 'fecha depois de um instante');
});

test('o final do supremo também abre a fenda; final sem nocaute conta igual', () => {
  const { st } = load();
  const G = fakeG();
  st.reset();
  st.onEvent({ type: 'cineFinal', px: 0, py: -110, ko: false, slot: 0 }, G);
  assert.ok(st.debug().open > 0.5);
});

test('supremo com final.semFenda não abre a fenda, a não ser que nocauteie', () => {
  const { st, ctx } = load();
  ctx.CINE = { recibo: { final: { f: 200, semFenda: true } }, comum: { final: { f: 200 } } };
  const G = fakeG();
  G.M.cine = { id: 'recibo', a: 0, f: 200 };
  st.reset();
  st.onEvent({ type: 'cineFinal', px: 0, py: -110, ko: false, slot: 0 }, G);
  assert.ok(st.debug().open < 0.5, `fenda fechada no supremo marcado (${st.debug().open})`);
  st.onEvent({ type: 'cineFinal', px: 0, py: -110, ko: true, slot: 0 }, G);
  assert.ok(st.debug().open > 0.5, 'no KO a fenda abre como em qualquer luta');
  st.reset();
  G.M.cine = { id: 'comum', a: 0, f: 200 };
  st.onEvent({ type: 'cineFinal', px: 0, py: -110, ko: false, slot: 0 }, G);
  assert.ok(st.debug().open > 0.5, 'supremo sem a marca abre a fenda');
});

test('neblina abre em volta do lutador e os papéis voam com o impacto', () => {
  const { st } = load();
  const G = fakeG();
  st.reset();
  run(st, G, 60);
  const gapNear = st.debug().fogGap(G.M.fighters[0].x);
  assert.ok(gapNear > 20, `puffs afastados do lutador (${gapNear.toFixed(1)})`);
  const v0 = st.debug().paperSpeed;
  st.onEvent(HIT, G);
  assert.ok(st.debug().paperSpeed > v0, 'papéis sopram');
});

test('reset recomeça a partida do zero', () => {
  const { st } = load();
  const G = fakeG();
  st.reset();
  st.onEvent({ type: 'cineFinal', px: 0, py: -110, slot: 0 }, G);
  for (let i = 0; i < 10; i++) st.onEvent(HIT, G);
  st.reset();
  const d = st.debug();
  assert.equal(d.crack, 0); assert.equal(d.open, 0); assert.equal(d.hands, 0); assert.equal(d.embers, 0);
});

test('a música toca seus passos no gancho próprio, sem erro e com sino e batida', () => {
  const { ctx } = load();
  let tones = 0, drums = 0;
  Object.assign(ctx, {
    aTone: () => { tones++; }, aNoise: () => {}, don: () => { drums++; }, ka: () => {}, pluck: () => {},
    Music: { drone() {} },
  });
  const X = {};
  const play = vm.runInContext('SONGS.beco.voice', ctx);
  assert.equal(typeof play, 'function');
  for (const I of [0, 1, 2]) for (let bar = 0; bar < 8; bar++) for (let i = 0; i < 16; i++) play(X, bar + i / 16, i, bar, I, {});
  assert.ok(tones > 0 && drums > 0);
});
