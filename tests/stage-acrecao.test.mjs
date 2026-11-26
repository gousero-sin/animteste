// Cenário Disco de Acreção: carrega sem DOM (vm, Kairos e Sound de mentira, contexto 2D falso), desenha em três câmeras,
// aguenta 3 600 passos com eventos sorteados, reage aos eventos da luta e cumpre a física própria (Kepler, pedras do
// pilar que somem no buraco, maré no pano).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OWN = ['src/stages/acrecao-world.js', 'src/stages/acrecao-art.js', 'src/stages/acrecao.js'];
const FILES = ['src/engine/math.js', 'src/engine/stage.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/v4/phys.js', 'src/scene/biombo.js', ...OWN];
const STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const SFX = {};
  const calls = { grade: [], wave: [], light: [], debris: [], kinds: [], shot: [], bloom: [], ramp: [], gust: [], sfx: [] };
  const Kairos = {
    grade: (...a) => calls.grade.push(a), wave: (...a) => calls.wave.push(a), light: (...a) => calls.light.push(a),
    debris: (...a) => calls.debris.push(a), defineKind: (n, f) => calls.kinds.push([n, f]), shot: (...a) => calls.shot.push(a),
    bloom: (...a) => calls.bloom.push(a), ramp: (...a) => calls.ramp.push(a), gust: (...a) => calls.gust.push(a),
  };
  const Sound = { sfx: (n) => calls.sfx.push(n), ready: false };
`;
const API = `\n;({ STAGES, STAGE_ORDER, STAGE_ART, WALL_ART, SONGS, SFX, calls, W: AcrecaoWorld, reset: acrWorldReset, DT, WALL_FACE,
  print: acrFingerprint, period: acrPeriod, kepler: acrKepler, tide: acrTideVec, holeWorld: acrHoleWorld, DISC: ACR_DISC, HOLE: ACR_HOLE,
  MAX_BODIES: ACR_MAX_BODIES, MAX_PARTS: ACR_MAX_PARTS, CHUNK: ACR_CHUNK })`;
const code = STUBS + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
const S = vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'acrecao-bundle.js' });
const st = S.STAGES.acrecao;
const KINDS_AT_LOAD = S.calls.kinds.map(k => k[0]);

function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, k) { if (k in t) return t[k]; return (...a) => (String(k).startsWith('create') ? grad : a.length ? undefined : undefined); },
    set(t, k, v) { t[k] = v; return true; },
  });
}
function fakeAudio() {
  const param = { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} };
  const node = () => ({ connect() {}, start() {}, stop() {}, type: '', frequency: param, gain: param, detune: param, Q: param, pan: param, buffer: null, playbackRate: param });
  const ac = new Proxy({}, { get: (t, k) => (k === 'createBuffer' ? (c, len) => ({ getChannelData: () => new Float32Array(len) }) : k === 'currentTime' ? 0 : node) });
  return { ac, nb: { duration: 2 }, bb: { duration: 2 }, SR: 44100, R: () => 0.5, mus: {}, sfx: {} };
}

const V = { x: 0, y: 0, w: 1920, h: 1080 };
const CAMS = {
  padrao: { x: 0, y: -162, s: 2, ox: 0, oy: 0, rot: 0 },
  aberta: { x: 0, y: -361, s: 0.9, ox: 0, oy: 0, rot: 0 },
  parede: { x: 700, y: -203, s: 1.6, ox: 4, oy: -3, rot: 0.01 },
};
const cloth = () => ({ ready: true, cols: 1, rows: 2, px: [0, 0], py: [0, 0] });
const makeG = (over = {}) => ({
  M: { hitstop: 0, fighters: [{ x: -600, y: 0 }, { x: 900, y: 0 }] },
  views: [{ cloths: [cloth()] }, { cloths: [cloth()] }], cam: CAMS.padrao, time: 0, ...over,
});
const run = (G, n) => { for (let i = 0; i < n; i++) st.step(S.DT, G); };
const hit = (o = {}) => ({ type: 'hit', px: 120, py: -110, big: 2, dir: 1, ko: false, ...o });
const clearCalls = () => { for (const k in S.calls) if (k !== 'kinds') S.calls[k].length = 0; };
const fresh = () => { S.reset(); clearCalls(); return makeG(); };
const own = () => S.calls.debris.filter(c => c[0] === S.CHUNK);
function allFinite(v, at = 'mundo') {
  if (typeof v === 'number') { assert.ok(Number.isFinite(v), `valor não finito em ${at}: ${v}`); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => allFinite(x, `${at}[${i}]`)); return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) allFinite(v[k], `${at}.${k}`);
}

// 1. registro
test('registro: campos, ordem, funções e scripts entre o Kairos e a interface', () => {
  assert.equal(st.id, 'acrecao');
  assert.equal(st.name, 'Disco de Acreção');
  assert.equal(st.glyph, '渦');
  assert.equal(st.sky.length, 2);
  assert.equal(st.ink.length, 3);
  assert.ok(S.STAGE_ORDER.includes('acrecao'));
  assert.equal(typeof S.STAGE_ART.acrecao, 'function');
  assert.equal(typeof S.WALL_ART.acrecao, 'function');
  for (const fn of ['art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.equal(typeof st[fn], 'function', fn);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const at = f => html.indexOf(`src="${f}"`);
  for (const f of OWN) {
    assert.ok(at(f) > 0, `${f} no index.html`);
    assert.ok(at(f) > at('src/v4/kairos.js'), `${f} depois do Kairos`);
    assert.ok(at(f) < at('src/ui/kit.js'), `${f} antes da interface`);
  }
  assert.ok(at(OWN[0]) < at(OWN[1]) && at(OWN[1]) < at(OWN[2]), 'mundo, arte, registro');
});

// 2. forma própria
test('a lasca própria é registrada no Kairos ao carregar', () => {
  assert.ok(KINDS_AT_LOAD.includes('acrChunk'));
  const [, build] = S.calls.kinds.find(k => k[0] === 'acrChunk');
  assert.equal(typeof build, 'function');
});

// 3. música e sons
test('música própria: 64 bpm em ré, voz própria, campos válidos e instrumentos sem erro', () => {
  const M = S.SONGS.acrecao;
  assert.equal(M.bpm, 64);
  assert.equal(typeof M.voice, 'function');
  assert.ok(Math.abs(M.root - 73.42) < 0.01 || Math.abs(M.root - 36.71) < 0.01, 'ré');
  assert.ok(Array.isArray(M.melody) && M.melody.length >= 2);
  for (const ph of M.melody) for (const f of ph) assert.ok(f > 60 && f < 5000, `nota ${f}`);
  for (const f of M.drone) assert.ok(f > 20 && f < 200);
  const X = fakeAudio(), bus = {};
  const music = { song: M, intensity: 0, bus: () => bus, drone() {} };
  for (const I of [0, 1, 2]) for (let bar = 0; bar < 9; bar++) for (let i = 0; i < 16; i++) M.voice(X, 1 + bar, i, bar, I, bus, music);
});

test('sons do cenário: os cinco existem e rodam sem erro', () => {
  const names = Object.keys(S.SFX).filter(k => k.startsWith('acr'));
  for (const n of ['acrChunk', 'acrPillar', 'acrDust', 'acrSwallow', 'acrDisc']) assert.ok(names.includes(n), n);
  const X = fakeAudio();
  for (const n of names) S.SFX[n](X, 1, 1);
});

// 4. desenho
test('art, wall, floor e front rodam no contexto falso em três câmeras e no cartão', () => {
  const G = fresh();
  const ctx = fakeCtx();
  st.art(ctx, CAMS.padrao, { x: 10, y: 20, w: 640, h: 360 }, 3, st); // cartão: câmera que não é a da luta
  for (const [nome, cam] of Object.entries(CAMS)) {
    G.cam = cam;
    run(G, 4);
    st.art(ctx, cam, V, 3, st);
    for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, 3, st.ink);
    st.floor(ctx, 3, cam, V);
    st.front(ctx, 3, cam, V, { time: 3, cam, V });
    assert.ok(nome);
  }
  st.onEvent(hit({ ko: true }), G);
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G);
  st.onEvent({ type: 'groundBounce', x: 40, y: 0 }, G);
  run(G, 90);
  st.art(ctx, CAMS.aberta, V, 4, st);
  for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, 4, st.ink);
  st.floor(ctx, 4, CAMS.aberta, V);
  st.front(ctx, 4, CAMS.aberta, V, {});
});

// 5. física finita
test('3 600 passos com eventos sorteados (semente fixa): tudo finito e dentro dos tetos', () => {
  const G = fresh();
  let seed = 991;
  const R = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const kinds = [
    () => hit({ big: (R() * 3) | 0, px: (R() - 0.5) * 1800, py: -R() * 300, dir: R() < 0.5 ? -1 : 1 }),
    () => hit({ ko: true, px: (R() - 0.5) * 1600 }),
    () => ({ type: 'wallBounce', side: R() < 0.5 ? -1 : 1, x: 960, y: -R() * 700 }),
    () => ({ type: 'groundBounce', x: (R() - 0.5) * 1800, y: 0 }),
    () => ({ type: 'koLand', x: (R() - 0.5) * 1800, y: 0, v: 900 }),
    () => ({ type: 'cineFinal', px: (R() - 0.5) * 1000, py: -100 }),
    () => ({ type: 'superFlash', slot: 0, x: 0, y: 0 }), () => ({ type: 'cineHit', px: 0, py: -100, big: 1 }),
    () => ({ type: 'guardBreak', px: 0, py: -100 }), () => ({ type: 'roundStart', round: 2 }), () => ({ type: 'desconhecido' }),
  ];
  let maxBodies = 0, maxParts = 0;
  for (let i = 0; i < 3600; i++) {
    if (R() < 0.06) st.onEvent(kinds[(R() * kinds.length) | 0](), G);
    G.M.fighters[0].y = -Math.abs(Math.sin(i * 0.03)) * 420;
    G.M.hitstop = R() < 0.05 ? 3 : 0;
    st.step(S.DT, G);
    maxBodies = Math.max(maxBodies, S.W.bodies.length + S.W.stones.length);
    maxParts = Math.max(maxParts, S.W.parts.length);
  }
  allFinite(JSON.parse(S.print()), 'impressão');
  allFinite(S.W.bodies.map(b => [b.x, b.y, b.rot]));
  allFinite(S.W.stones.map(s => [s.r, s.th, s.size]));
  allFinite(S.W.parts.map(p => [p.x, p.y, p.z, p.vx, p.vy, p.size]));
  allFinite(G.views.map(v => v.cloths[0].px.concat(v.cloths[0].py)));
  assert.ok(maxBodies <= S.MAX_BODIES && S.MAX_BODIES <= 60, `corpos em órbita: ${maxBodies}`);
  assert.ok(maxParts <= S.MAX_PARTS && S.MAX_PARTS <= 40, `partículas: ${maxParts}`);
  assert.ok(maxBodies > S.W.bodies.length, 'as pedras dos pilares entraram em órbita');
});

// 6. reações
test('golpe forte solta lascas que sobem para o fundo e o disco pulsa; golpe leve não', () => {
  const G = fresh();
  run(G, 10);
  st.onEvent(hit({ big: 0 }), G);
  run(G, 2);
  assert.equal(own().length, 0, 'golpe leve não solta lascas');
  assert.ok(S.W.pulse < 0.05, 'golpe leve não acende o disco');
  assert.equal(S.calls.sfx.length, 0);
  st.onEvent(hit({ big: 2, px: 300 }), G);
  assert.ok(S.W.pulse > 0.8, 'o disco pulsa');
  assert.ok(S.calls.sfx.includes('acrChunk'));
  run(G, 30);
  const chips = own();
  assert.ok(chips.length >= 4, `lascas em espiral: ${chips.length}`);
  for (const [, x, , n, o] of chips) {
    assert.ok(n >= 1 && Math.abs(x - 300) < 140, 'saem da laje perto do golpe');
    assert.ok(o.grav < 0, 'sobem');
    assert.ok(o.vz < 0, 'vão para o fundo');
    assert.equal(o.floats, true);
  }
  assert.ok(new Set(chips.map(c => Math.round(c[4].dir))).size >= 3, 'direções que giram: espiral');
  run(G, 200);
  assert.ok(S.W.pulse < 0.05, 'o pulso apaga');
});

for (const side of [-1, 1]) {
  test(`baque na parede (${side > 0 ? 'direita' : 'esquerda'}): o pilar racha e solta pedras em órbita`, () => {
    const G = fresh();
    const mine = S.W.pillars[side > 0 ? 1 : 0], other = S.W.pillars[side > 0 ? 0 : 1];
    st.onEvent({ type: 'wallBounce', side, x: side * 960, y: -140 }, G);
    assert.equal(mine.cracks.length, 1, 'racha');
    assert.ok(mine.flash > 0.9, 'acende');
    assert.equal(other.cracks.length, 0, 'o outro lado fica');
    assert.ok(S.W.stones.length >= 3, 'pedras soltas');
    assert.ok(S.W.stones.every(s => s.side === side));
    assert.ok(S.calls.sfx.includes('acrPillar'));
    // a pedra nasce na tela onde o pilar está: do lado certo do buraco e na metade de perto do disco
    assert.ok(S.W.stones.every(s => Math.sign(Math.cos(s.th)) === side), 'lado do pilar');
    assert.ok(S.W.stones.every(s => Math.sin(s.th) < 0), 'na frente do buraco');
    for (let i = 0; i < 20; i++) st.onEvent({ type: 'wallBounce', side, x: side * 960, y: -140 }, G);
    assert.ok(mine.cracks.length <= 6, 'rachaduras com teto');
    assert.ok(S.W.bodies.length + S.W.stones.length <= S.MAX_BODIES, 'pedras com teto');
  });
}

test('quique no chão: anel de poeira que sobe em vez de assentar', () => {
  const G = fresh();
  const n0 = S.W.parts.filter(p => p.kind === 'dust').length;
  st.onEvent({ type: 'groundBounce', x: 200, y: 0 }, G);
  const dust = S.W.parts.filter(p => p.kind === 'dust');
  assert.ok(dust.length >= n0 + 8, `poeira: ${dust.length}`);
  assert.ok(S.calls.sfx.includes('acrDust'));
  const xs = dust.map(p => p.vx);
  assert.ok(Math.min(...xs) < 0 && Math.max(...xs) > 0, 'abre em anel');
  run(G, 60);
  const up = S.W.parts.filter(p => p.kind === 'dust');
  assert.ok(up.length >= 8 && up.every(p => p.y < -20), 'subiu');
  assert.ok(up.every(p => p.vy < 0), 'e continua subindo');
});

for (const [nome, ev] of [['KO', hit({ ko: true })], ['final de supremo', { type: 'cineFinal', px: 80, py: -110, ko: false }]]) {
  test(`${nome}: o buraco engole por dois segundos e depois tudo volta`, () => {
    const calm = fresh();
    run(calm, 60);
    const clock0 = S.W.clock;
    run(calm, 60);
    const calmRate = S.W.clock - clock0;
    const G = fresh();
    run(G, 60);
    st.onEvent(ev, G);
    assert.equal(S.calls.wave.length, 0, 'os efeitos esperam o passo (ficam por cima das respostas do Kairos)');
    st.step(S.DT, G);
    const wave = S.calls.wave.find(w => w[2].amp < 0);
    assert.ok(wave, 'onda negativa');
    const [hx, hy] = S.holeWorld(G);
    assert.ok(Math.abs(wave[0] - hx) < 1 && Math.abs(wave[1] - hy) < 1, 'no centro do buraco');
    assert.ok(S.calls.ramp.length >= 1, 'câmera lenta curta');
    assert.ok(S.calls.ramp[0][1] <= 1, 'curta');
    assert.ok(S.calls.sfx.includes('acrSwallow'));
    const c1 = S.W.clock;
    run(G, 59);
    assert.ok(S.W.clock - c1 > calmRate * 2, 'os destroços aceleram');
    assert.ok(S.W.light < 0.75, `a luz do disco cai: ${S.W.light}`);
    run(G, 60 * 4);
    assert.ok(S.W.light > 0.97, 'e volta');
    assert.ok(S.W.swallow < 0.03);
  });
}

test('novo round corta o engolir', () => {
  const G = fresh();
  st.onEvent(hit({ ko: true }), G);
  run(G, 20);
  st.onEvent({ type: 'roundStart', round: 2 }, G);
  run(G, 60 * 2);
  assert.ok(S.W.swallow < 0.05 && S.W.light > 0.95);
});

// 7. hitstop e reset
test('hitstop congela o mundo e o pano; reset devolve a impressão digital do começo', () => {
  S.reset();
  const start = S.print();
  const G = makeG();
  run(G, 10);
  const frozen = makeG({ M: Object.freeze({ hitstop: 5, fighters: Object.freeze([{ x: -600, y: 0 }, { x: 900, y: 0 }]) }) });
  const before = S.print();
  run(frozen, 20);
  assert.equal(S.print(), before, 'nada se mexe no hitstop');
  assert.deepEqual(frozen.views[0].cloths[0].px, [0, 0], 'a maré também congela');
  run(G, 3);
  assert.notEqual(S.print(), before);
  st.onEvent(hit({ ko: true }), G); st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -60 }, G);
  st.onEvent({ type: 'groundBounce', x: 0, y: 0 }, G); st.onEvent(hit({ big: 2 }), G);
  run(G, 200);
  st.reset();
  assert.equal(S.print(), start, 'mesma impressão digital do começo');
});

test('mesma sequência, mesmo mundo (semente própria, sem Math.random)', () => {
  const play = () => {
    const G = fresh();
    run(G, 40); st.onEvent(hit(), G); run(G, 40); st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -60 }, G); run(G, 40);
    st.onEvent(hit({ ko: true }), G); run(G, 100);
    return S.print() + JSON.stringify(S.calls.debris.map(d => [d[0], d[1], d[2], d[3]]));
  };
  const real = Math.random, spy = { n: 0 };
  Math.random = () => { spy.n++; return real(); };
  try {
    assert.equal(play(), play());
    assert.equal(spy.n, 0, 'o cenário não usa Math.random');
  } finally { Math.random = real; }
});

// 8. próprio do Disco de Acreção
test('Kepler: o período cresce com o semieixo (T² / a³ constante) e a órbita fecha em um período', () => {
  S.reset();
  const B = [...S.W.bodies].sort((a, b) => a.a - b.a);
  assert.ok(B.length >= 20 && new Set(B.map(b => b.kind)).size === 3, 'rochas, coluna e casco');
  const k0 = S.period(B[0].a) ** 2 / B[0].a ** 3;
  for (let i = 1; i < B.length; i++) {
    assert.ok(S.period(B[i].a) >= S.period(B[i - 1].a), 'período cresce');
    assert.ok(Math.abs(S.period(B[i].a) ** 2 / B[i].a ** 3 / k0 - 1) < 1e-9, 'terceira lei');
  }
  assert.ok(S.period(B.at(-1).a) > 2 * S.period(B[0].a));
  for (const b of B) {
    assert.ok(b.e >= 0 && b.e < 0.5);
    const p = [], q = [];
    S.kepler(b, 3.7, p); S.kepler(b, 3.7 + S.period(b.a), q);
    assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6 * b.a, 'fecha');
  }
  // excêntrica: mais rápida no periastro (segunda lei)
  const e = B.find(b => b.e > 0.15);
  const at = t => { const o = []; S.kepler(e, t, o); return o; };
  const T = S.period(e.a), M0 = e.M0, n = 2 * Math.PI / T;
  const tp = -M0 / n, ta = (Math.PI - M0) / n, d = T * 1e-3;
  const sp = t => Math.hypot(at(t + d)[2] - at(t)[2], at(t + d)[3] - at(t)[3]);
  assert.ok(sp(tp) > sp(ta) * 1.2, 'periastro mais rápido');
});

test('pedra do pilar cai em órbita baixa e some no buraco em três voltas', () => {
  const G = fresh();
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -200 }, G);
  const n = S.W.stones.length, r0 = Math.max(...S.W.stones.map(s => s.r));
  let minR = 9, i = 0;
  while (S.W.stones.length && i++ < 60 * 30) { st.step(S.DT, G); for (const s of S.W.stones) minR = Math.min(minR, s.r); }
  assert.equal(S.W.stones.length, 0, 'sumiram');
  assert.equal(S.W.swallowed, n, 'todas no buraco');
  assert.ok(S.W.lastTurns > 2.95 && S.W.lastTurns < 3.1, `voltas: ${S.W.lastTurns}`);
  assert.ok(minR < S.DISC.rIn && minR < r0, 'desceram até o horizonte');
  assert.ok(i < 60 * 15, `rápido o bastante: ${(i / 60).toFixed(1)} s`);
});

test('a maré no pano aponta para o buraco e cresce com a altura', () => {
  const G = fresh();
  const [hx, hy] = S.holeWorld(G);
  const F = G.M.fighters;
  assert.ok(F[0].x < hx && F[1].x > hx, 'um de cada lado do buraco');
  const a = S.tide(F[0], hx, hy), b = S.tide(F[1], hx, hy);
  assert.ok(a[0] > 0 && b[0] < 0, 'lado do buraco');
  assert.ok(a[1] < 0 && b[1] < 0, 'para cima');
  const high = S.tide({ x: F[0].x, y: -400 }, hx, hy);
  assert.ok(Math.hypot(...high) > Math.hypot(...a) * 1.5, 'mais forte no alto');
  assert.ok(Math.hypot(...a) < 40, 'sopro fraco');
  st.step(S.DT, G);
  const c0 = G.views[0].cloths[0], c1 = G.views[1].cloths[0];
  assert.ok(c0.px[1] < 0 && c1.px[1] > 0, 'o pano anda para o lado do buraco');
  assert.ok(c0.py[1] > 0 && c1.py[1] > 0, 'e para cima');
  assert.equal(c0.px[0], 0, 'a raiz do pano fica');
});
