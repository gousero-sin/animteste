// Necrópole Dourada: carrega sem DOM, com o motor real de física (phys.js) e contexto falso. Confere o registro, a
// reação aos eventos (areia, etapas do obelisco, parede, hieróglifos, eclipse) e o modo da música.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['src/stages/necropole-glyphs.js', 'src/stages/necropole-art.js', 'src/stages/necropole-sand.js', 'src/stages/necropole-front.js', 'src/stages/necropole-ruin.js', 'src/stages/necropole-song.js', 'src/stages/necropole.js'];

// contexto de desenho falso: qualquer método existe; gradiente aceita paradas
function fakeCtx() {
  const calls = { n: 0 };
  const grad = { addColorStop() {} };
  return new Proxy({ calls }, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
      return () => { calls.n++; };
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

// máquina de sons falsa: os instrumentos só precisam conectar nós sem erro
function fakeAudio() {
  const param = { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
  const node = () => ({ connect() {}, start() {}, stop() {}, type: '', frequency: param, gain: param, detune: param, Q: param, pan: param, buffer: null, playbackRate: param });
  const ac = new Proxy({}, { get: (t, k) => (k === 'createBuffer' ? (c, len) => ({ getChannelData: () => new Float32Array(len) }) : node) });
  return { ac, nb: {}, bb: {}, ks: {}, SR: 44100, R: Math.random, mus: {}, sfx: {} };
}

function load() {
  const kairos = { calls: [], kinds: {} };
  for (const m of ['wave', 'debris', 'grade', 'light', 'bloom', 'gust', 'shot']) kairos[m] = (...a) => kairos.calls.push([m, ...a]);
  kairos.defineKind = (n, f) => { kairos.kinds[n] = f; };
  const ctx = vm.createContext({ console, Kairos: kairos, ARENA: { half: 1000, wallPad: 34 }, SONGS: {} });
  const math = fs.readFileSync(path.join(root, 'src/engine/math.js'), 'utf8');
  const stage = fs.readFileSync(path.join(root, 'src/engine/stage.js'), 'utf8');
  const phys = fs.readFileSync(path.join(root, 'src/v4/phys.js'), 'utf8');
  const synth = fs.readFileSync(path.join(root, 'src/audio/synth.js'), 'utf8');
  const code = [math, stage, phys, synth, ...FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8'))].join('\n;\n');
  const api = `\n;({ STAGES, STAGE_ORDER, STAGE_ART, WALL_ART, drawWalls, drawStageBack, NecroSand, NecroRuin, NecroEcl, NecroFg, NECRO_CRACK_AT, NECRO_HIJAZ, NECRO_OUD, NECRO_NEY, necroEclAmount, necroHz, NECRO_GRAINS, DT })`;
  return { S: vm.runInContext(code + api, ctx, { filename: 'necropole-bundle.js' }), kairos, ctx };
}

const V = { x: 0, y: 0, w: 1280, h: 720 };
const cam = { x: 0, y: -216, s: 1.6, ox: 0, oy: 0, rot: 0 };
const G = () => ({ timeScale: 1, M: { hitstop: 0, fighters: [{ x: -100, y: 0, vx: 400 }, { x: 100, y: -80, vx: 0 }] } });

function drawAll(S, st, time) {
  const c = fakeCtx();
  st.art(c, cam, V, time, st);
  st.wall(c, -1, -986, time, st.ink);
  st.wall(c, 1, 986, time, st.ink);
  st.floor(c, time, cam, V);
  st.front(c, time, cam, V, {});
  return c;
}

const stepN = (st, g, n) => { for (let i = 0; i < n; i++) st.step(1 / 60, g); };

test('registra o cenário com tudo que o guia pede', () => {
  const { S, kairos } = load();
  const st = S.STAGES.necropole;
  assert.ok(S.STAGE_ORDER.includes('necropole'));
  assert.equal(st.name, 'Necrópole Dourada');
  for (const k of ['art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.equal(typeof st[k], 'function', k);
  assert.equal(S.STAGE_ART.necropole, st.art);
  assert.ok(S.WALL_ART.necropole);
  assert.ok(kairos.kinds.necroBloco && kairos.kinds.necroEscaravelho, 'formas próprias das peças');
});

test('art, wall, floor, front, step e onEvent rodam com contexto falso, sem NaN', () => {
  const { S } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  const c = drawAll(S, st, 0);
  assert.ok(c.calls.n > 200, 'desenhou de verdade');
  const events = [
    { type: 'hit', px: 40, py: -120, big: 2, dir: 1 }, { type: 'hit', px: 40, py: -120, big: 1, dir: -1 }, { type: 'hit', px: 40, py: -120, dir: 1 },
    { type: 'groundBounce', x: 10, y: 0, v: 900 }, { type: 'knockdown', x: 10, y: 0, v: 900 }, { type: 'koLand', x: 10, y: 0, v: 900 }, { type: 'land', x: 0, y: 0, v: 900 },
    { type: 'dash', x: 0, y: 0, dir: 1 }, { type: 'wallBounce', side: 1, y: 0 }, { type: 'wallBounce', side: -1, y: -80 }, { type: 'wallHit', x: 900, py: -100 },
    { type: 'cineHit', px: 0, py: -100 }, { type: 'superFlash', x: 0, y: 0 }, { type: 'cineFinal', px: 0, py: -100, dir: 1 }, { type: 'hit', px: 0, py: -100, ko: true, dir: 1 },
    { type: 'tipoQueNaoExiste' },
  ];
  for (const e of events) { st.onEvent(e, g); stepN(st, g, 6); drawAll(S, st, 1); }
  stepN(st, g, 200);
  drawAll(S, st, 5);
  for (let i = 0; i < S.NECRO_GRAINS; i++) assert.ok(Number.isFinite(S.NecroSand.x[i]) && Number.isFinite(S.NecroSand.y[i]), 'grão ' + i);
  for (const s of S.NecroFg.strips) for (const p of s.rope.pts) assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]), 'pano');
});

test('a queda levanta areia: mais grãos no ar, cova e frente de choque', () => {
  const { S } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  stepN(st, g, 30);
  const flying = () => { let n = 0; for (let i = 0; i < S.NECRO_GRAINS; i++) if (S.NecroSand.y[i] < -80) n++; return n; };
  const before = flying();
  st.onEvent({ type: 'koLand', x: 0, y: 0, v: 1200 }, g);
  assert.ok(S.NecroSand.marks.length >= 1, 'cova');
  assert.ok(S.NecroSand.shocks.length >= 1, 'frente');
  assert.ok(S.NecroSand.puffs.length >= 5, 'nuvem');
  stepN(st, g, 8);
  assert.ok(flying() > before + 8, `areia subiu (${before} -> ${flying()})`);
});

test('o vento carrega a areia na direção dele', () => {
  const { S } = load();
  const st = S.STAGES.necropole;
  st.reset();
  stepN(st, null, 60);
  let sum = 0;
  for (let i = 0; i < S.NECRO_GRAINS; i++) sum += S.NecroSand.vx[i];
  assert.ok(sum / S.NECRO_GRAINS > 0, 'velocidade média a favor do vento');
});

test('o obelisco racha em etapas e a ponta cai até deitar na areia', () => {
  const { S, kairos } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  assert.equal(S.NecroRuin.stage, 0);
  const seen = [];
  for (let i = 0; i < 40 && !S.NecroRuin.tip; i++) {
    st.onEvent({ type: 'groundBounce', x: 300, y: 0, v: 1000 }, g);
    stepN(st, g, 4);
    if (seen[seen.length - 1] !== S.NecroRuin.stage) seen.push(S.NecroRuin.stage);
  }
  assert.ok(seen.length >= 3, `passou por etapas: ${seen}`);
  assert.equal(S.NecroRuin.stage, S.NECRO_CRACK_AT.length);
  assert.ok(kairos.calls.some(c => c[0] === 'debris' && c[1] === 'necroBloco'), 'solta bloco próprio');
  const T = S.NecroRuin.tip;
  assert.equal(T.state, 0);
  stepN(st, g, 240);
  assert.ok(T.state >= 1, 'bateu no chão');
  stepN(st, g, 240);
  assert.equal(T.state, 2, 'assentou');
  drawAll(S, st, 8);
  st.reset();
  assert.equal(S.NecroRuin.tip, null, 'começo de partida limpa');
});

test('golpe forte acende os hieróglifos numa frente, e eles apagam', () => {
  const { S } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  stepN(st, g, 2);
  const lit = () => [...S.NecroRuin.heatOb].filter(h => h > 0.05).length;
  assert.equal(lit(), 0);
  st.onEvent({ type: 'hit', px: 310, py: -200, big: 2, dir: 1 }, g);
  stepN(st, g, 20);
  assert.ok(lit() > 2, 'acendeu');
  stepN(st, g, 360);
  assert.equal(lit(), 0, 'apagou');
});

test('parede guarda a rachadura do lado certo', () => {
  const { S } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  st.onEvent({ type: 'wallBounce', side: 1, y: -30 }, g);
  assert.ok(S.NecroRuin.wall[1].length > 0);
  assert.equal(S.NecroRuin.wall[0].length, 0);
  assert.ok(S.NecroSand.pours.length > 0, 'verte areia');
});

test('baque move as cordas do primeiro plano', () => {
  const { S } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  drawAll(S, st, 0);
  stepN(st, g, 240);
  const R = S.NecroFg.censers[0].rope, x0 = R.pts[R.n - 1][0];
  st.onEvent({ type: 'koLand', x: 0, y: 0, v: 1400 }, g);
  let dev = 0;
  for (let i = 0; i < 40; i++) { st.step(1 / 60, g); dev = Math.max(dev, Math.abs(R.pts[R.n - 1][0] - x0)); }
  assert.ok(dev > 8, `incensário embalou ${dev.toFixed(1)}`);
});

test('nocaute e final do supremo disparam o eclipse com cor própria, e ele termina', () => {
  const { S, kairos } = load();
  for (const e of [{ type: 'hit', px: 0, py: -100, ko: true, dir: 1 }, { type: 'cineFinal', px: 0, py: -100, dir: 1 }]) {
    const st = S.STAGES.necropole, g = G();
    st.reset();
    kairos.calls.length = 0;
    st.onEvent(e, g);
    assert.equal(S.NecroEcl.on, true, e.type);
    stepN(st, g, 60);
    assert.ok(S.necroEclAmount(S.NecroEcl.u) > 0.9, 'totalidade');
    assert.ok(S.NecroSand.rise > 0.5, 'a areia sobe');
    assert.ok([...S.NecroRuin.heatOb].every(h => h > 0.5), 'tudo aceso');
    for (const m of ['grade', 'wave', 'light']) assert.ok(kairos.calls.some(c => c[0] === m), m);
    stepN(st, g, 240);
    assert.equal(S.NecroEcl.on, false, 'terminou');
  }
});

test('round novo recolhe o eclipse', () => {
  const { S } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  st.onEvent({ type: 'hit', px: 0, py: -100, ko: true, dir: 1 }, g);
  stepN(st, g, 60);
  st.onEvent({ type: 'roundStart', x: 0, y: 0 }, g);
  stepN(st, g, 90);
  assert.equal(S.NecroEcl.on, false);
});

test('a câmera lenta não atrasa o eclipse', () => {
  const { S } = load();
  const st = S.STAGES.necropole, g = G();
  st.reset();
  g.timeScale = 0.16;
  st.onEvent({ type: 'hit', px: 0, py: -100, ko: true, dir: 1 }, g);
  stepN(st, g, 12); // 12 passos a 0.16 ≈ 1.25 s de relógio
  assert.ok(S.necroEclAmount(S.NecroEcl.u) > 0.9, 'já em totalidade');
});

test('a música é maqam Hijaz de verdade, com a segunda aumentada e ritmo saidi', () => {
  const { S, ctx } = load();
  const song = vm.runInContext('SONGS.necropole', ctx);
  assert.deepEqual([...S.NECRO_HIJAZ], [0, 1, 4, 5, 7, 8, 10], 'D Eb F# G A Bb C');
  assert.equal(S.NECRO_HIJAZ[2] - S.NECRO_HIJAZ[1], 3, 'segunda aumentada');
  const allowed = new Set(S.NECRO_HIJAZ);
  for (const ph of S.NECRO_OUD) {
    assert.equal(ph.length, 8);
    for (const semi of ph) assert.ok(allowed.has(((semi % 12) + 12) % 12), `oud fora do modo: ${semi}`);
  }
  assert.ok(S.NECRO_NEY.some(n => n[2] % 1 !== 0), 'a ney toca um quarto de tom');
  assert.deepEqual([...song.don], [0, 6, 8]);
  assert.deepEqual([...song.ka], [2, 12]);
  assert.ok(Math.abs(S.necroHz(12) - 293.66) < 0.01);
});

test('os instrumentos da música rodam sem erro em todos os passos', () => {
  const { ctx } = load();
  ctx.necroTestX = fakeAudio();
  vm.runInContext(`
    const necroBusTest = {};
    for (const I of [0, 1, 2]) for (let bar = 0; bar < 8; bar++) for (let i = 0; i < 16; i++) {
      SONGS.necropole.voice(necroTestX, 1, i, bar, I, necroBusTest, { song: SONGS.necropole, intensity: I, bus: () => necroBusTest, drone() {} });
    }
  `, ctx);
});
