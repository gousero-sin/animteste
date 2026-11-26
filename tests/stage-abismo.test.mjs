// Cenário Abismo Violeta: carrega sem DOM, desenha em contexto falso e o mundo reage aos eventos da luta.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['src/engine/math.js', 'src/engine/stage.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/v4/phys.js', 'src/stages/abismo-world.js', 'src/stages/abismo-art.js', 'src/stages/abismo.js'];
const STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const SFX = {};
  const calls = { grade: [], wave: [], light: [], debris: [], kinds: [], shot: [], bloom: [], sfx: [] };
  const Kairos = {
    grade: (...a) => calls.grade.push(a), wave: (...a) => calls.wave.push(a), light: (...a) => calls.light.push(a),
    debris: (...a) => calls.debris.push(a), defineKind: (n) => calls.kinds.push(n), shot: (...a) => calls.shot.push(a),
    bloom: (...a) => calls.bloom.push(a),
  };
  const Sound = { sfx: (n) => calls.sfx.push(n), ready: false };
`;
const API = '\n;({ STAGES, STAGE_ORDER, STAGE_ART, WALL_ART, SONGS, SFX, calls, W: AbismoWorld, reset: abismoWorldReset, DT, WALL_FACE })';
const code = STUBS + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
const S = vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'abismo-bundle.js' });
const st = S.STAGES.abismo;

// contexto 2D falso: aceita qualquer método e propriedade; gradientes têm addColorStop
function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, k) { if (k in t) return t[k]; return (...a) => (String(k).startsWith('create') ? grad : a.length ? undefined : undefined); },
    set(t, k, v) { t[k] = v; return true; },
  });
}
const V = { x: 0, y: 0, w: 1920, h: 1080 };
const camera = (o = {}) => Object.assign({ x: 0, y: -280, s: 1.17, ox: 0, oy: 0, rot: 0 }, o);
const makeG = (over = {}) => ({ M: { hitstop: 0, fighters: [{ x: -200, y: 0 }, { x: 200, y: 0 }] }, views: [{ cloths: [{ ready: true, cols: 1, rows: 2, px: [0, 0], py: [0, 0] }] }, {}], cam: camera(), time: 0, ...over });
const run = (G, n) => { for (let i = 0; i < n; i++) st.step(S.DT, G); };
const hit = (o = {}) => ({ type: 'hit', px: 120, py: -110, big: 2, dir: 1, ko: false, ...o });
const clearCalls = () => { for (const k in S.calls) S.calls[k].length = 0; };
const fresh = () => { S.reset(); clearCalls(); return makeG(); };
const rocks = () => S.W.bodies.filter(b => b.kind === 'rock');
const shards = () => S.W.bodies.filter(b => b.kind === 'shard');
const finite = v => assert.ok(Number.isFinite(v), `valor inválido: ${v}`);

test('registro: nome, ordem, arte, parede e script antes de src/ui/kit.js', () => {
  assert.equal(st.id, 'abismo');
  assert.equal(st.name, 'Abismo Violeta');
  assert.ok(S.STAGE_ORDER.includes('abismo'));
  assert.equal(typeof S.STAGE_ART.abismo, 'function');
  assert.equal(typeof S.WALL_ART.abismo, 'function');
  for (const fn of ['art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.equal(typeof st[fn], 'function', fn);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const at = f => html.indexOf(`src="${f}"`);
  for (const f of ['src/stages/abismo-world.js', 'src/stages/abismo-art.js', 'src/stages/abismo.js']) {
    assert.ok(at(f) > at('src/v4/kairos.js'), `${f} depois do Kairos`);
    assert.ok(at(f) < at('src/ui/kit.js'), `${f} antes da interface`);
  }
});

test('forma própria das lascas registrada no Kairos ao carregar', () => {
  // a lista é zerada nos outros testes: o registro acontece só no carregamento, então confere por fonte e por nome exposto
  assert.equal(S.W.chunkKind, 'abismoChunk');
  assert.match(fs.readFileSync(path.join(root, 'src/stages/abismo.js'), 'utf8'), /Kairos\.defineKind\(/);
});

test('música própria: etérea com pulso grave, campos válidos', () => {
  const M = S.SONGS.abismo;
  assert.ok(M && M.bpm > 0 && M.bpm < 100, 'lenta');
  assert.equal(typeof M.voice, 'function', 'voz própria, sem taiko');
  for (const ph of M.melody) for (const f of ph) assert.ok(f > 60 && f < 3000, `nota ${f}`);
  for (const f of M.drone) assert.ok(f > 30 && f < 200);
});

test('art, wall, floor e front não lançam erro com contexto falso (luta e menu)', () => {
  const G = fresh();
  const ctx = fakeCtx(), cam = camera();
  st.art(ctx, cam, V, 3, st); // menu: câmera que não é a da luta
  for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, 3, st.ink);
  st.floor(ctx, 3, cam, V);
  st.front(ctx, 3, cam, V, { time: 3, cam, V });
  run(G, 30);
  st.onEvent(hit({ ko: true }), G);
  run(G, 60);
  st.art(ctx, cam, V, 4, st);
  st.floor(ctx, 4, cam, V);
  st.front(ctx, 4, cam, V, { time: 4, cam, V });
});

test('os eventos da luta não lançam erro e os valores seguem finitos', () => {
  const G = fresh();
  const events = [
    hit({ big: 0 }), hit({ big: 1 }), hit({ big: 2, counter: true }), hit({ ko: true }),
    { type: 'wallBounce', side: 1, x: 960, y: -120 }, { type: 'wallBounce', side: -1, x: -960, y: -40 },
    { type: 'groundBounce', x: 40, y: 0 }, { type: 'koLand', x: 10, y: 0, v: 900 }, { type: 'guardBreak', px: 0, py: -100 },
    { type: 'parry', px: 0, py: -100 }, { type: 'superFlash', slot: 0, x: 0, y: 0 }, { type: 'cineStart' },
    { type: 'cineHit', px: 0, py: -100, big: 1 }, { type: 'cineFinal', px: 0, py: -100, ko: false }, { type: 'cineEnd' }, { type: 'roundStart', round: 2 },
    { type: 'desconhecido' },
  ];
  for (const e of events) { st.onEvent(e, G); run(G, 12); }
  run(G, 300);
  for (const b of S.W.bodies) { finite(b.x); finite(b.y); finite(b.rot); }
  for (const c of S.W.crows) { finite(c.x); finite(c.y); }
  for (const br of S.W.bridges) for (const r of br.ropes) for (const p of r.pts) { finite(p[0]); finite(p[1]); }
});

test('golpe forte empurra rochas e cacos com inércia; depois eles voltam', () => {
  const G = fresh();
  run(G, 10);
  const R = rocks();
  assert.ok(R.every(b => Math.hypot(b.dx, b.dy) < 1), 'em repouso');
  st.onEvent(hit({ px: R[0].x, py: -200 }), G);
  run(G, 6);
  const moved = R.filter(b => Math.hypot(b.dx, b.dy) > 2).length;
  assert.ok(moved >= 4, `rochas empurradas: ${moved}`);
  assert.ok(shards().some(b => Math.hypot(b.dx, b.dy) > 2), 'cacos empurrados');
  run(G, 60 * 8);
  assert.ok(R.every(b => Math.hypot(b.dx, b.dy) < 2), 'voltaram');
});

test('os cacos refletem um clarão só no golpe forte', () => {
  const G = fresh();
  st.onEvent(hit({ big: 0 }), G);
  assert.ok(shards().every(b => b.flash < 0.2), 'golpe leve não clareia');
  st.onEvent(hit({ big: 2 }), G);
  assert.ok(shards().some(b => b.flash > 0.5), 'golpe forte clareia');
  run(G, 90);
  assert.ok(shards().every(b => b.flash < 0.05), 'o clarão apaga');
});

test('pontes de corda balançam e estalam com os baques', () => {
  const G = fresh();
  run(G, 120);
  assert.ok(S.W.bridges.length >= 4, 'pontes ao fundo e na frente');
  assert.ok(S.W.bridges.some(b => b.front) && S.W.bridges.some(b => !b.front));
  const br = S.W.bridges.find(b => !b.front), tip = () => br.ropes[0].pts[br.ropes[0].n - 1][0];
  const x0 = tip();
  clearCalls();
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G);
  assert.ok(S.W.bridges.every(b => b.snap > 0.5), 'estalo marcado');
  assert.ok(S.calls.sfx.includes('abismoRope'), 'som do estalo');
  run(G, 20);
  assert.ok(Math.abs(tip() - x0) > 1.5, 'a ponta balançou');
});

test('a revoada de corvos se assusta com golpe forte e volta a pousar', () => {
  const G = fresh();
  run(G, 5);
  assert.ok(S.W.crows.length >= 12);
  const flying = () => S.W.crows.filter(c => c.mode !== 0).length;
  const idle = flying();
  st.onEvent(hit({ big: 2 }), G);
  run(G, 20);
  assert.ok(flying() >= S.W.crows.length - 1, `voando: ${flying()} (antes ${idle})`);
  const y0 = S.W.crows[0].y;
  run(G, 40);
  assert.ok(S.W.crows[0].y < y0 + 40, 'sobem');
  S.W.idleCrowT = 1e6;
  run(G, 60 * 20);
  assert.equal(flying(), 0, 'pousaram');
});

test('baque na parede solta pedaços da borda no vazio, com forma própria e limite', () => {
  const G = fresh();
  const depth0 = S.W.lip.depth.reduce((a, b) => a + b, 0);
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G);
  const own = S.calls.debris.filter(c => c[0] === 'abismoChunk');
  assert.ok(own.length >= 1, 'lascas com forma própria');
  const [, x, , n, o] = own[0];
  assert.ok(x > 0 && Math.abs(x) <= S.WALL_FACE, 'no lado certo e dentro da parede');
  assert.ok(n >= 3);
  assert.equal(o.floats, true, 'atravessa o chão e cai no vazio');
  assert.ok(o.grav > 0, 'cai');
  const after = S.W.lip.depth.reduce((a, b) => a + b, 0);
  assert.ok(after < depth0, 'a borda perdeu rocha');
  for (let i = 0; i < 300; i++) st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G);
  S.W.lip.depth.forEach((d, i) => assert.ok(d >= S.W.lip.floor[i] - 1e-6, 'nunca some inteira'));
  S.reset();
  assert.ok(Math.abs(S.W.lip.depth.reduce((a, b) => a + b, 0) - depth0) < 1e-6, 'partida nova: plataforma inteira');
});

test('pilar rúnico recebe o baque: bloco sai do lugar, acende e volta', () => {
  const G = fresh();
  const P = S.W.pillars[1];
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -200 }, G);
  run(G, 4);
  const near = P.reduce((a, b) => (Math.abs(b.y0 + 300) < Math.abs(a.y0 + 300) ? b : a)); // o baque acontece 100 acima do y do lutador
  assert.ok(near.dx > 1, 'empurrado para fora');
  assert.ok(near.flash > 0.3, 'runa acesa');
  assert.ok(S.W.pillars[0].every(b => Math.abs(b.dx) < 0.01), 'o outro lado não mexe');
  run(G, 60 * 6);
  assert.ok(Math.abs(near.dx) < 1, 'voltou');
});

for (const [nome, ev] of [['KO', hit({ ko: true })], ['final de supremo', { type: 'cineFinal', px: 80, py: -110, ko: false }]]) {
  test(`${nome}: a gravidade falha, tudo sobe devagar e a cor do vazio entra por cima`, () => {
    const G = fresh();
    run(G, 30);
    const y0 = rocks().map(b => b.dy), tipY = () => S.W.bridges[0].ropes[0].pts.at(-1)[1], t0 = tipY();
    st.onEvent(ev, G);
    assert.equal(S.calls.grade.length, 0, 'a cor espera o passo: fica por cima da do Kairos');
    st.step(S.DT, G);
    assert.ok(S.calls.grade.some(g => g[0] === 'void'), 'grade void');
    assert.ok(S.calls.wave.length >= 1, 'onda');
    assert.ok(S.calls.light.length >= 1, 'luz');
    assert.ok(S.calls.sfx.includes('abismoFail'));
    run(G, 70);
    assert.ok(S.W.lift > 0.5, `gravidade falhando: ${S.W.lift}`);
    assert.ok(rocks().every((b, i) => b.dy < y0[i] - 4), 'rochas sobem');
    const r0 = rocks().map(b => Math.abs(b.vy));
    assert.ok(Math.max(...r0) < 400, 'devagar');
    assert.ok(tipY() < t0, 'as cordas sobem');
    assert.ok(G.views[0].cloths[0].py[1] > 0, 'os panos dos lutadores também flutuam');
    const rising = S.calls.debris.filter(c => c[0] === 'abismoChunk' && c[4].grav < 0);
    assert.ok(rising.length >= 2, 'lascas sobem');
    run(G, 60 * 12);
    assert.ok(S.W.lift < 0.02, 'a gravidade volta');
    assert.ok(rocks().every(b => Math.abs(b.dy) < 3), 'e tudo volta para a órbita');
  });
}

test('novo round corta a falha de gravidade', () => {
  const G = fresh();
  st.onEvent(hit({ ko: true }), G);
  run(G, 30);
  st.onEvent({ type: 'roundStart', round: 2 }, G);
  run(G, 60 * 4);
  assert.ok(S.W.lift < 0.05);
});

test('hitstop congela o mundo; a simulação não é tocada', () => {
  const G = makeG();
  S.reset();
  run(G, 10);
  const frozen = makeG({ M: Object.freeze({ hitstop: 5, fighters: Object.freeze([]) }) });
  const before = JSON.stringify(S.W.bodies.map(b => [b.x, b.y, b.rot]));
  st.onEvent(hit(), frozen);
  run(frozen, 10);
  assert.equal(JSON.stringify(S.W.bodies.map(b => [b.x, b.y, b.rot])), before);
  run(makeG(), 3);
  assert.notEqual(JSON.stringify(S.W.bodies.map(b => [b.x, b.y, b.rot])), before);
});

test('mesma sequência, mesmo mundo (semente própria, sem Math.random)', () => {
  const play = () => {
    const G = fresh();
    run(G, 40); st.onEvent(hit(), G); run(G, 40); st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -60 }, G); run(G, 40);
    st.onEvent(hit({ ko: true }), G); run(G, 100);
    return JSON.stringify([S.W.bodies.map(b => [b.x, b.y, b.rot]), S.W.crows.map(c => [c.x, c.y]), S.W.lip.depth, S.calls.debris.map(d => [d[0], d[1], d[2], d[3]])]);
  };
  const real = Math.random, spy = { n: 0 };
  Math.random = () => { spy.n++; return real(); };
  try {
    assert.equal(play(), play());
    assert.equal(spy.n, 0, 'o cenário não usa Math.random');
  } finally { Math.random = real; }
});
