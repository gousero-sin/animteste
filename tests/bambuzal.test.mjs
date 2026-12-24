// Bambuzal sob Chuva (cenário novo do Bastidor, F5): catálogo e zonas na simulação, luta determinística, lutas dos
// cenários antigos idênticas com e sem as fichas de src/palco/, e a vista registrada e desenhando sem DOM.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const arr = a => Array.from(a, v => v);
const ID = 'bambuzal';
const KINDS = ['bmbColmo', 'bmbPedra', 'bmbChapeu'];

// ---------- simulação ----------
const SIM_API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, STAGE_PROPS, ARENA, PAL_HALF, palcoOf, palZonesAt })`;

function simBundle({ withPalco = true } = {}) {
  const files = simFiles().filter(f => withPalco || !f.startsWith('src/palco/'));
  const S = vm.runInContext(files.map(read).join('\n;\n') + SIM_API, vm.createContext({ console }), { filename: `${ID}-sim.js` });
  S.buildRoster();
  return S;
}

function fingerprint(S, { stage, p1 = 'tide', p2 = 'monk', seed = 7, frames = 1500 } = {}) {
  const M = S.createMatch({ p1, p2, seed, stage, skipIntro: true });
  const a = S.createAI(0, 'aggressive', 11, 6), b = S.createAI(1, 'defensive', 23, 6);
  let h = 2166136261;
  const mix = v => { h = Math.imul(h ^ (Math.round(v * 100) | 0), 16777619) >>> 0; };
  const kinds = new Set();
  for (let f = 0; f < frames && M.phase !== 'matchEnd'; f++) {
    S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
    for (const F of M.fighters) { mix(F.x); mix(F.y); mix(F.hp); }
    for (const pr of M.props) { mix(pr.x); mix(pr.y); mix(pr.hp); mix(pr.id); kinds.add(pr.kind); }
    mix(M.events.length);
  }
  return { h, M, kinds };
}

test('a ficha do bambuzal carrega na simulação logo depois do Bastidor', () => {
  const f = simFiles(), i = f.indexOf(`src/palco/${ID}.js`);
  assert.ok(i > 0, 'src/palco/bambuzal.js está no pacote da simulação');
  // depois do Bastidor (definePalco) e do sim.js (ARENA), como todas as fichas de src/palco/
  assert.ok(i > f.indexOf('src/engine/bastidor.js') && i > f.indexOf('src/engine/sim.js'), 'depois do Bastidor e do sim.js');
  assert.ok(!f.some(x => x.includes('stages/bambuzal')), 'a vista fica fora da simulação');
});

test('PAL_HALF (validação das zonas antes de sim.js) é igual a ARENA.half', () => {
  const S = simBundle();
  assert.equal(S.PAL_HALF, S.ARENA.half);
});

test('catálogo próprio: três props, um de cada uso que faz sentido, um metálico', () => {
  const S = simBundle(), P = S.palcoOf(ID);
  assert.equal(P.propsMode, 'replace');
  assert.deepEqual(arr(P.props.map(p => p.kind)), KINDS);
  assert.deepEqual(arr(P.props.map(p => p.use)), ['swing', 'throw', 'shield']);
  assert.deepEqual(arr(P.props.map(p => p.mat)), ['wood', 'stone', 'metal']);
  assert.ok(P.props.some(p => p.metal), 'ao menos um metálico');
  assert.deepEqual(arr(S.STAGE_PROPS[ID].map(p => p.kind)), KINDS);
});

test('zonas declaradas: duas poças (water) e dois colmos cortáveis (fixture)', () => {
  const S = simBundle(), Z = S.palcoOf(ID).zones;
  assert.deepEqual(arr(Z.map(z => `${z.kind}:${z.name}`)), ['water:poca', 'water:poca', 'fixture:colmo', 'fixture:colmo']);
  assert.equal(S.palZonesAt(ID, -620, 'water')[0].slip, 0.5);
  assert.equal(S.palZonesAt(ID, 260, 'water').length, 1);
  assert.equal(S.palZonesAt(ID, 590, 'fixture')[0].drop, 'bmbColmo');
  assert.equal(S.palZonesAt(ID, 0).length, 0, 'o meio da arena é chão firme');
});

test('luta no bambuzal: determinística e só com props do próprio catálogo', () => {
  const a = fingerprint(simBundle(), { stage: ID }), b = fingerprint(simBundle(), { stage: ID });
  assert.equal(a.h, b.h, 'mesma semente, mesma luta');
  assert.ok(a.kinds.size > 0, 'nasceram props');
  for (const k of a.kinds) assert.ok(KINDS.includes(k), `prop de fora do catálogo: ${k}`);
  const M = simBundle().createMatch({ p1: 'tide', p2: 'monk', seed: 3, stage: ID, skipIntro: true });
  assert.ok(M.props.some(pr => pr.metal), 'nasce ao menos um metálico');
});

test('as lutas dos cenários antigos não mudam com as fichas de src/palco/', () => {
  const sem = simBundle({ withPalco: false }), com = simBundle();
  for (const stage of ['temple', 'storm', 'conves', 'beco', undefined]) {
    assert.equal(fingerprint(com, { stage }).h, fingerprint(sem, { stage }).h, `cenário ${stage}`);
  }
});

// ---------- vista ----------
const VIEW_FILES = ['src/engine/math.js', 'src/engine/stage.js', 'src/scene/biombo.js', 'src/audio/synth.js', 'src/audio/music.js',
  'src/scene/bastidor-view.js', 'src/scene/paredes.js', 'src/scene/paredes-mats.js', 'src/scene/paredes-mats2.js', 'src/audio/stage-audio.js',
  'src/stages/bambuzal-art.js', 'src/stages/bambuzal-world.js', 'src/stages/bambuzal-draw.js', 'src/stages/bambuzal-props.js', 'src/stages/bambuzal.js'];
const VIEW_STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const SFX = {};
  const PRP_INK = '#141418';
  const PRP_ART = {};
  function prpPoly() {} function prpRect() {}
  const Sound = { ready: true, vol: { master: 1, music: 0.5, sfx: 1 }, ac: { currentTime: 0 }, played: [], sfx(n) { this.played.push(n); } };
`;
const VIEW_API = `\n;({ STAGES, STAGE_ORDER, WALL_ART, SONGS, SFX, PRP_ART, StageFX, Sound, drawStageBack, drawWalls, Bmb })`;

function loadView() {
  const code = VIEW_STUBS + VIEW_FILES.map(read).join('\n;\n') + VIEW_API;
  return vm.runInContext(code, vm.createContext({ console, Math }), { filename: `${ID}-view.js` });
}

function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, k) { if (k in t) return t[k]; return (...a) => (String(k).startsWith('create') ? grad : undefined); },
    set(t, k, v) { t[k] = v; return true; },
  });
}

const CAM = { x: 0, y: -162, s: 2, ox: 0, oy: 0, rot: 0 };
const VIEWPORT = { x: 0, y: 0, w: 1920, h: 1080 };

function fakeG() {
  const pose = x => ({ hip: [x, -100], neck: [x, -170], head: [x, -200], sh: [x, -165], eF: [x + 20, -140], hF: [x + 40, -130], eB: [x - 20, -140], hB: [x - 30, -120], kF: [x + 10, -50], fF: [x + 15, 0], kB: [x - 10, -50], fB: [x - 15, 0] });
  return { M: { hitstop: 0, frame: 0, fighters: [{ x: -200, y: 0, vx: 0, vy: 0 }, { x: 200, y: 0, vx: 0, vy: 0 }] }, views: [{ S: pose(-200) }, { S: pose(200) }], time: 0 };
}

test('vista: cenário do Bastidor registrado com nome, glifo, música própria e arte dos props', () => {
  const V = loadView(), st = V.STAGES[ID];
  assert.ok(st && st.bastidor, 'registrado pelo defineStage2');
  assert.ok(V.STAGE_ORDER.includes(ID), 'aparece no carrossel');
  assert.equal(st.name, 'Bambuzal sob Chuva');
  assert.equal(st.glyph, '竹');
  assert.equal(st.weather, 'rain');
  assert.ok(V.WALL_ART[ID], 'parede (plain por ora)');
  assert.ok(!('audio' in st), 'sem bloco de áudio gravado ainda');
  assert.ok(V.SONGS[ID] && typeof V.SONGS[ID].voice === 'function', 'música sintetizada de reserva');
  for (const s of ['bmbCorte', 'bmbQueda', 'bmbOco']) assert.equal(typeof V.SFX[s], 'function', s);
  for (const k of KINDS) assert.equal(typeof V.PRP_ART[k], 'function', `arte do prop ${k}`);
  for (const k of KINDS) assert.doesNotThrow(() => V.PRP_ART[k](fakeCtx(), 1.2, {}), k);
});

test('vista: desenha fundo, parede, chão e frente sem DOM e reage aos eventos sem lançar', () => {
  const V = loadView(), st = V.STAGES[ID], G = fakeG();
  st.reset();
  assert.doesNotThrow(() => V.drawStageBack(fakeCtx(), st, CAM, VIEWPORT, 1.5));
  assert.doesNotThrow(() => V.drawWalls(fakeCtx(), st));
  for (let i = 0; i < 90; i++) st.step(1 / 60, G);
  const events = [
    { type: 'hit', px: 120, py: -120, big: 1, dir: 1 }, { type: 'hit', px: 560, py: -130, big: 2, dir: 1 },
    { type: 'block', px: 0, py: -100 }, { type: 'parry', px: 0, py: -100 }, { type: 'guardBreak', px: -380, py: -110, dir: -1 },
    { type: 'land', x: 260, v: 1200 }, { type: 'dash', x: -620 }, { type: 'knockdown', x: 260, v: 900 },
    { type: 'wallBounce', side: 1, y: -100 }, { type: 'superFlash', x: 0, y: -100 }, { type: 'cineHit', px: 0, py: -100 },
    { type: 'cineFinal', px: 0, py: -100, dir: 1 }, { type: 'hit', px: -200, py: -120, big: 2, ko: true, dir: -1 }, { type: 'koLand', x: -200, v: 900 },
  ];
  for (const e of events) assert.doesNotThrow(() => st.onEvent(e, G), e.type);
  for (let i = 0; i < 240; i++) st.step(1 / 60, G);
  assert.doesNotThrow(() => st.floor(fakeCtx(), 3, CAM, VIEWPORT));
  assert.doesNotThrow(() => st.front(fakeCtx(), 3, CAM, VIEWPORT, { M: G.M }));
  const d = st.debug();
  assert.ok(d.cuts >= 1 && d.cuts <= 5, `colmos cortados: ${d.cuts}`);
  assert.ok(d.stalks.some(s => s.cut > 0), 'ao menos um toco');
  assert.ok(V.Sound.played.includes('bmbCorte'), 'o corte tem som');
  st.reset();
  assert.equal(st.debug().cuts, 0, 'a partida nova recomeça com o bosque inteiro');
});
