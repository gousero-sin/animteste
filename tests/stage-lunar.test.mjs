// Cenário Mar da Serenidade: carrega sem DOM (vm, Kairos e Sound de mentira, contexto 2D falso), desenha em três câmeras,
// aguenta 3 600 passos com eventos sorteados, reage aos eventos da luta e cumpre a física própria (poeira em 1/6 da
// gravidade e sem arrasto, bandeira que balança sem ar para frear, pegadas que ficam até 40).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OWN = ['src/stages/lunar-world.js', 'src/stages/lunar-art.js', 'src/stages/lunar.js'];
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
  const Sound = { sfx: (n, g) => calls.sfx.push(n), ready: false };
`;
const API = `\n;({ STAGES, STAGE_ORDER, STAGE_ART, WALL_ART, SONGS, SFX, calls, W: LunarWorld, reset: lunWorldReset, DT, WALL_FACE,
  print: lunFingerprint, launch: lunLaunchGrain, flagSwing: lunFlagSwing, station: lunStation, G_DUST: LUN_G, FIGHT_G: LUN_FIGHT_G,
  CLOTH_LIFT: LUN_CLOTH_LIFT, MAX_GRAINS: LUN_MAX_GRAINS, MAX_ROCKS: LUN_MAX_ROCKS, MAX_PRINTS: LUN_MAX_PRINTS,
  MAX_CRATERS: LUN_MAX_CRATERS, FOIL: LUN_FOIL, LANDER: LUN_LANDER, STATION_EVERY: LUN_STATION_EVERY })`;
const code = STUBS + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
const S = vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'lunar-bundle.js' });
const st = S.STAGES.lunar;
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
  const count = { osc: 0, saw: 0 };
  const node = () => {
    const n = { connect() {}, start() {}, stop() {}, frequency: param, gain: param, detune: param, Q: param, pan: param, buffer: null, playbackRate: param };
    let type = '';
    Object.defineProperty(n, 'type', { get: () => type, set: v => { type = v; if (v === 'sawtooth') count.saw++; } });
    return n;
  };
  const ac = new Proxy({}, {
    get: (t, k) => (k === 'createBuffer' ? (c, len) => ({ getChannelData: () => new Float32Array(len) })
      : k === 'currentTime' ? 0 : k === 'createOscillator' ? () => { count.osc++; return node(); } : node),
  });
  return { ac, nb: { duration: 2 }, bb: { duration: 2 }, SR: 44100, R: () => 0.5, mus: {}, sfx: {}, count };
}

const V = { x: 0, y: 0, w: 1920, h: 1080 };
const CAMS = {
  padrao: { x: 0, y: -162, s: 2, ox: 0, oy: 0, rot: 0 },
  aberta: { x: 0, y: -361, s: 0.9, ox: 0, oy: 0, rot: 0 },
  parede: { x: 700, y: -203, s: 1.6, ox: 4, oy: -3, rot: 0.01 },
};
const cloth = () => ({ ready: true, cols: 1, rows: 2, px: [0, 0], py: [0, 0] });
const feet = (x, down) => ({ fF: [x + 12, down ? 0 : -40], fB: [x - 12, down ? 0 : -40] });
const makeG = (over = {}) => ({
  M: { hitstop: 0, fighters: [{ x: -300, y: 0, vx: 0, vy: 0 }, { x: 300, y: 0, vx: 0, vy: 0 }] },
  views: [{ cloths: [cloth()], S: feet(-300, true) }, { cloths: [cloth()], S: feet(300, true) }], cam: CAMS.padrao, time: 0, ...over,
});
const run = (G, n) => { for (let i = 0; i < n; i++) st.step(S.DT, G); };
const hit = (o = {}) => ({ type: 'hit', px: 120, py: -110, big: 2, dir: 1, ko: false, ...o });
const clearCalls = () => { for (const k in S.calls) if (k !== 'kinds') S.calls[k].length = 0; };
const fresh = () => { S.reset(); clearCalls(); return makeG(); };
const air = () => S.W.rocks.filter(r => r.air).length;
function allFinite(v, at = 'mundo') {
  if (typeof v === 'number') { assert.ok(Number.isFinite(v), `valor não finito em ${at}: ${v}`); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => allFinite(x, `${at}[${i}]`)); return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) allFinite(v[k], `${at}.${k}`);
}
// anda com o lutador 0 para a direita: o pé de trás e o da frente se alternam no chão
function walk(G, steps, stride = 30) {
  const F = G.M.fighters[0], v = G.views[0];
  F.vx = 260;
  for (let i = 0; i < steps; i++) {
    F.x += stride / 2;
    v.S = { fF: [F.x + 12, i % 2 ? -30 : 0], fB: [F.x - 12, i % 2 ? 0 : -30] };
    run(G, 4);
  }
  F.vx = 0;
}

// 1. registro
test('registro: campos, ordem, funções e scripts entre o Kairos e a interface', () => {
  assert.equal(st.id, 'lunar');
  assert.equal(st.name, 'Mar da Serenidade');
  assert.equal(st.glyph, '月');
  assert.equal(st.sky.length, 2);
  assert.equal(st.ink.length, 3);
  assert.ok(S.STAGE_ORDER.includes('lunar'));
  assert.equal(typeof S.STAGE_ART.lunar, 'function');
  assert.equal(typeof S.WALL_ART.lunar, 'function');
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
test('a lasca de folha dourada é registrada no Kairos ao carregar', () => {
  assert.ok(KINDS_AT_LOAD.includes('lunFoil'));
  const [, build] = S.calls.kinds.find(k => k[0] === 'lunFoil');
  assert.equal(typeof build, 'function');
});

// 3. música e sons
test('música própria: 80 bpm em lá, voz própria, campos válidos; o pad de cordas só entra com a vida baixa', () => {
  const M = S.SONGS.lunar;
  assert.equal(M.bpm, 80);
  assert.equal(typeof M.voice, 'function');
  assert.ok([55, 110, 220].some(f => Math.abs(M.root - f) < 0.01), 'lá');
  assert.ok(Array.isArray(M.melody) && M.melody.length >= 2);
  for (const ph of M.melody) for (const f of ph) assert.ok(f > 60 && f < 5000, `nota ${f}`);
  assert.ok(M.melody.flat().some(f => Math.abs(f / 311.13 - Math.round(f / 311.13)) < 0.01 || Math.abs(f - 622.25) < 0.1), 'quarta aumentada (ré sustenido)');
  for (const f of M.drone) assert.ok(f > 20 && f < 200);
  const play = I => {
    const X = fakeAudio(), bus = {};
    const music = { song: M, intensity: I, bus: () => bus, drone() {} };
    for (let bar = 0; bar < 8; bar++) for (let i = 0; i < 16; i++) M.voice(X, 1 + bar, i, bar, I, bus, music);
    return X.count;
  };
  const calm = play(1), hot = play(2), intro = play(0);
  assert.ok(calm.osc > 0 && intro.osc > 0, 'toca');
  assert.equal(calm.saw, 0, 'sem cordas com a vida cheia');
  assert.ok(hot.saw > 0, 'cordas com a vida baixa');
});

test('sons do cenário: os seis existem e rodam sem erro', () => {
  const names = Object.keys(S.SFX).filter(k => k.startsWith('lun'));
  for (const n of ['lunStep', 'lunDust', 'lunRock', 'lunFoil', 'lunFlag', 'lunMeteor']) assert.ok(names.includes(n), n);
  const X = fakeAudio();
  for (const n of names) S.SFX[n](X, 1, 1);
});

// 4. desenho
test('art, wall, floor e front rodam no contexto falso em três câmeras e no cartão', () => {
  const G = fresh();
  const ctx = fakeCtx();
  st.art(ctx, CAMS.padrao, { x: 10, y: 20, w: 640, h: 360 }, 3, st); // cartão: câmera que não é a da luta
  for (const cam of Object.values(CAMS)) {
    G.cam = cam;
    run(G, 4);
    st.art(ctx, cam, V, 3, st);
    for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, 3, st.ink);
    st.floor(ctx, 3, cam, V);
    st.front(ctx, 3, cam, V, { time: 3, cam, V });
  }
  walk(G, 8);
  st.onEvent(hit({ ko: true }), G);
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G);
  st.onEvent({ type: 'groundBounce', x: 40, y: 0 }, G);
  run(G, 90);
  S.W.t = S.STATION_EVERY * 3 + 2; // a estação no céu
  st.art(ctx, CAMS.aberta, V, 4, st);
  for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, 4, st.ink);
  st.floor(ctx, 4, CAMS.aberta, V);
  st.front(ctx, 4, CAMS.aberta, V, {});
});

// 5. física finita
test('3 600 passos com eventos sorteados (semente fixa): tudo finito e dentro dos tetos', () => {
  const G = fresh();
  let seed = 4421;
  const R = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const kinds = [
    () => hit({ big: (R() * 3) | 0, px: (R() - 0.5) * 1800, py: -R() * 300, dir: R() < 0.5 ? -1 : 1 }),
    () => hit({ ko: true, px: (R() - 0.5) * 1600 }),
    () => ({ type: 'wallBounce', side: R() < 0.5 ? -1 : 1, x: 960, y: -R() * 700 }),
    () => ({ type: 'groundBounce', x: (R() - 0.5) * 1800, y: 0, v: 1400 }),
    () => ({ type: 'koLand', x: (R() - 0.5) * 1800, y: 0, v: 900 }),
    () => ({ type: 'land', x: (R() - 0.5) * 1800, y: 0, v: R() * 2600 }),
    () => ({ type: 'jump', x: (R() - 0.5) * 1800, y: 0, n: 1 }),
    () => ({ type: 'cineFinal', px: (R() - 0.5) * 1000, py: -100 }),
    () => ({ type: 'superFlash', slot: 0, x: 0, y: 0 }), () => ({ type: 'cineHit', px: 0, py: -100, big: 1 }),
    () => ({ type: 'guardBreak', px: 0, py: -100 }), () => ({ type: 'roundStart', round: 2 }), () => ({ type: 'desconhecido' }),
  ];
  let maxGrains = 0, maxRocks = 0, maxPrints = 0, maxCraters = 0;
  for (let i = 0; i < 3600; i++) {
    if (R() < 0.06) st.onEvent(kinds[(R() * kinds.length) | 0](), G);
    const F = G.M.fighters[0];
    F.x = Math.sin(i * 0.01) * 900; F.vx = Math.cos(i * 0.01) * 540; F.y = i % 300 < 40 ? -200 : 0;
    G.views[0].S = { fF: [F.x + 12, (i >> 3) % 2 ? F.y : F.y - 30], fB: [F.x - 12, (i >> 3) % 2 ? F.y - 30 : F.y] };
    G.M.hitstop = R() < 0.05 ? 3 : 0;
    st.step(S.DT, G);
    maxGrains = Math.max(maxGrains, S.W.grains.length);
    maxRocks = Math.max(maxRocks, S.W.rocks.length);
    maxPrints = Math.max(maxPrints, S.W.prints.length);
    maxCraters = Math.max(maxCraters, S.W.craters.length);
  }
  allFinite(JSON.parse(S.print()), 'impressão');
  allFinite(S.W.grains.map(g => [g.x, g.y, g.vx, g.vy]));
  allFinite(S.W.rocks.map(r => [r.x, r.y, r.vx, r.vy, r.rot]));
  allFinite(G.views.map(v => v.cloths[0].px.concat(v.cloths[0].py)));
  assert.ok(maxGrains <= S.MAX_GRAINS && S.MAX_GRAINS <= 160, `grãos: ${maxGrains}`);
  assert.ok(maxRocks <= S.MAX_ROCKS && S.MAX_ROCKS <= 12, `pedras: ${maxRocks}`);
  assert.ok(maxPrints <= S.MAX_PRINTS && S.MAX_PRINTS <= 40, `pegadas: ${maxPrints}`);
  assert.ok(maxCraters <= S.MAX_CRATERS, `crateras: ${maxCraters}`);
  assert.ok(maxGrains > 60 && maxPrints === 40, 'a poeira e as pegadas apareceram de verdade');
});

// 6. reações
test('golpe forte lança as pedras soltas por perto, levanta poeira e sacode a bandeira; golpe leve não', () => {
  const G = fresh();
  run(G, 10);
  const before = S.print();
  st.onEvent(hit({ big: 0 }), G); st.onEvent(hit({ big: 1 }), G);
  assert.equal(S.print(), before, 'golpe leve não muda nada');
  assert.equal(S.calls.sfx.length + S.calls.debris.length + S.calls.light.length, 0);
  const near = S.W.rocks.reduce((a, r) => (Math.abs(r.x - 120) < Math.abs(a.x - 120) ? r : a));
  const far = S.W.rocks.filter(r => Math.abs(r.x - 120) > 700);
  assert.ok(far.length >= 1, 'há pedras longe');
  st.onEvent(hit({ big: 2, px: near.x + 30 }), G);
  assert.ok(near.air && near.vy < 0, 'a pedra perto sobe');
  assert.ok(far.every(r => !r.air), 'as longe ficam');
  assert.ok(S.W.grains.length >= 10, 'leque de poeira');
  assert.ok(S.calls.sfx.includes('lunRock'));
  run(G, 30);
  assert.ok(Math.abs(S.flagSwing()) > 1.5, 'a bandeira balança');
});

for (const side of [-1, 1]) {
  test(`baque na parede (${side > 0 ? 'direita' : 'esquerda'})`, () => {
    const G = fresh();
    const lander = side === S.LANDER.side;
    st.onEvent({ type: 'wallBounce', side, x: side * 960, y: -140 }, G);
    const foil = S.calls.debris.filter(c => c[0] === S.FOIL);
    assert.ok(S.W.grains.length >= 10, 'cortina de poeira no pé da parede');
    assert.ok(S.W.grains.every(g => Math.sign(g.x) === side), 'do lado certo');
    if (lander) {
      assert.ok(foil.length >= 1, 'a folha dourada solta pedaços');
      for (const [, , , n, o] of foil) { assert.ok(n >= 3); assert.equal(o.floats, true); assert.ok(o.grav > 0 && o.grav < 400, 'caem em 1/6'); }
      assert.ok(Math.abs(S.W.antenna.va) > 0.5, 'a antena balança');
      assert.ok(S.calls.sfx.includes('lunFoil'));
    } else {
      assert.equal(foil.length, 0, 'sem folha do outro lado');
      assert.ok(Math.abs(S.W.dish.va) > 0.5, 'a antena do jipe balança');
      assert.equal(S.W.antenna.va, 0, 'o módulo fica');
    }
    run(G, 60 * 4);
    const sw = lander ? S.W.antenna : S.W.dish;
    assert.ok(Math.abs(sw.a) > 0.005, 'ainda oscila depois de 4 s (sem ar)');
  });
}

test('quique no chão: leque de poeira, marca de queda e pedras por perto', () => {
  const G = fresh();
  st.onEvent({ type: 'groundBounce', x: 200, y: 0, v: 1400 }, G);
  assert.ok(S.W.grains.length >= 20, `poeira: ${S.W.grains.length}`);
  const xs = S.W.grains.map(g => g.vx);
  assert.ok(Math.min(...xs) < 0 && Math.max(...xs) > 0, 'abre em leque');
  assert.equal(S.W.marks.length, 1, 'marca de queda');
  assert.ok(S.calls.sfx.includes('lunDust'));
  run(G, 60);
  assert.ok(S.W.grains.some(g => g.y < -20), 'subiu devagar e ainda está no ar 1 s depois');
});

for (const [nome, ev] of [['KO', hit({ ko: true })], ['final de supremo', { type: 'cineFinal', px: 80, py: -110, ko: false, dir: 1 }]]) {
  test(`${nome}: chuva de três a seis micrometeoritos no chão do fundo`, () => {
    const G = fresh();
    run(G, 30);
    st.onEvent(ev, G);
    assert.equal(S.W.craters.length, 0);
    run(G, 60 * 4);
    const n = S.W.craters.length;
    assert.ok(n >= 3 && n <= 6, `crateras: ${n}`);
    assert.ok(S.W.craters.every(c => c.p < 0.5), 'no fundo, nunca no plano da luta');
    assert.ok(S.calls.light.length >= n, 'um clarão por impacto');
    assert.ok(S.calls.sfx.filter(s => s === 'lunMeteor').length >= 1);
    assert.ok(S.calls.debris.some(d => d[4] && d[4].grav < 400), 'pedrinhas em 1/6');
    assert.ok(Math.abs(S.flagSwing()) > 0.5 || S.W.flag.rope.pts.some((p, i) => i && Math.abs(p[0] - S.W.flag.rope.pts[0][0]) > 0.5), 'a bandeira sentiu');
  });
}

test('novo round corta a chuva pendente', () => {
  const G = fresh();
  st.onEvent(hit({ ko: true }), G);
  run(G, 2);
  st.onEvent({ type: 'roundStart', round: 2 }, G);
  run(G, 60 * 4);
  assert.equal(S.W.craters.length, 0);
});

// 7. hitstop e reset
test('hitstop congela o mundo e o pano; reset devolve a impressão digital do começo', () => {
  S.reset();
  const start = S.print();
  const G = makeG();
  run(G, 10);
  st.onEvent(hit({ big: 2 }), G);
  run(G, 2);
  const frozen = makeG({ M: Object.freeze({ hitstop: 5, fighters: Object.freeze([{ x: -300, y: 0, vx: 0, vy: 0 }, { x: 300, y: 0, vx: 0, vy: 0 }]) }) });
  const before = S.print();
  run(frozen, 20);
  assert.equal(S.print(), before, 'nada se mexe no hitstop');
  assert.deepEqual(frozen.views[0].cloths[0].py, [0, 0], 'o pano também congela');
  run(G, 3);
  assert.notEqual(S.print(), before);
  walk(G, 10);
  st.onEvent(hit({ ko: true }), G); st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -60 }, G);
  st.onEvent({ type: 'groundBounce', x: 0, y: 0 }, G);
  run(G, 200);
  st.reset();
  assert.equal(S.print(), start, 'mesma impressão digital do começo');
});

test('mesma sequência, mesmo mundo (semente própria, sem Math.random)', () => {
  const play = () => {
    const G = fresh();
    run(G, 40); st.onEvent(hit(), G); walk(G, 6); st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -60 }, G); run(G, 40);
    st.onEvent(hit({ ko: true }), G); run(G, 200);
    return S.print() + JSON.stringify(S.calls.debris.map(d => [d[0], d[1], d[2], d[3]]));
  };
  const real = Math.random, spy = { n: 0 };
  Math.random = () => { spy.n++; return real(); };
  try {
    assert.equal(play(), play());
    assert.equal(spy.n, 0, 'o cenário não usa Math.random');
  } finally { Math.random = real; }
});

// 8. próprio do Mar da Serenidade
test('poeira em 1/6 da gravidade e sem arrasto: dois grãos lançados juntos pousam no mesmo quadro', () => {
  const G = fresh();
  assert.ok(Math.abs(S.G_DUST * 6 - S.FIGHT_G) < 1e-9, '1/6');
  assert.ok(S.FIGHT_G >= 3100 && S.FIGHT_G <= 3500, 'a gravidade de referência é a dos lutadores');
  const a = S.launch(S.W, -100, -2, 40, -300, 1), b = S.launch(S.W, -100, -2, 420, -300, 1);
  const land = new Map();
  let vy0 = a.vy, f = 0;
  st.step(S.DT, G);
  assert.ok(Math.abs((a.vy - vy0) / S.DT - S.G_DUST) < 1e-6, 'aceleração de 1/6');
  assert.equal(a.vx, 40, 'sem arrasto');
  while (land.size < 2 && f++ < 600) {
    for (const g of [a, b]) if (!land.has(g) && !S.W.grains.includes(g)) land.set(g, f);
    st.step(S.DT, G);
  }
  assert.equal(land.get(a), land.get(b), 'mesmo quadro');
  const t = land.get(a) / 60, expected = (2 * 300) / S.G_DUST;
  assert.ok(Math.abs(t - expected) < 0.05, `voo de ${t.toFixed(2)} s (parábola ${expected.toFixed(2)} s)`);
  assert.ok(t > 0.9, 'demora a cair');
  const ra = Math.abs(a.x + 100), rb = Math.abs(b.x + 100);
  assert.ok(rb > ra * 8, 'alcances proporcionais à velocidade horizontal');
});

test('a bandeira fica parada sozinha e, sacudida, ainda balança 10 segundos depois', () => {
  const G = fresh();
  run(G, 600);
  assert.ok(Math.abs(S.flagSwing()) < 0.01, 'nada balança sozinho');
  st.onEvent({ type: 'groundBounce', x: -300, y: 0, v: 1400 }, G);
  let amp0 = 0;
  for (let i = 0; i < 120; i++) { st.step(S.DT, G); amp0 = Math.max(amp0, Math.abs(S.flagSwing())); }
  run(G, 60 * 9);
  let amp10 = 0;
  for (let i = 0; i < 240; i++) { st.step(S.DT, G); amp10 = Math.max(amp10, Math.abs(S.flagSwing())); }
  assert.ok(amp0 > 6, `sacudida: ${amp0.toFixed(2)}`);
  assert.ok(amp10 > amp0 * 0.35, `10 s depois ainda balança: ${amp10.toFixed(2)} de ${amp0.toFixed(2)}`);
});

test('as pegadas ficam, uma por pisada, e param em 40 (a mais antiga sai)', () => {
  const G = fresh();
  walk(G, 6);
  const n6 = S.W.prints.length;
  assert.ok(n6 >= 5 && n6 <= 7, `uma por pisada: ${n6}`);
  run(G, 600);
  assert.equal(S.W.prints.length, n6, 'ficam');
  const first = S.W.prints[0];
  G.M.fighters[0].x = -900;
  walk(G, 70);
  assert.equal(S.W.prints.length, S.MAX_PRINTS);
  assert.ok(!S.W.prints.includes(first), 'a mais antiga saiu');
  // no ar não marca
  const F = G.M.fighters[0];
  F.y = -150; const k = S.W.prints.length;
  G.views[0].S = feet(F.x, false); run(G, 2); G.views[0].S = { fF: [F.x + 300, -150], fB: [F.x + 280, -150] }; run(G, 2);
  assert.equal(S.W.prints.length, k);
});

test('pedras soltas quicam devagar, alto e várias vezes', () => {
  const G = fresh();
  const r = S.W.rocks[0];
  st.onEvent(hit({ big: 2, px: r.x + 20 }), G);
  let peak = 0, frames = 0, last = r.bounces;
  while (r.air && frames++ < 60 * 20) { st.step(S.DT, G); peak = Math.max(peak, -r.y); }
  assert.ok(r.bounces >= 3, `quiques: ${r.bounces} (antes ${last})`);
  assert.ok(peak > 90, `alto: ${peak.toFixed(0)}`);
  assert.ok(frames > 60 * 2.5, `devagar: ${(frames / 60).toFixed(1)} s no ar`);
  assert.ok(!r.air, 'assenta');
});

test('pano em 1/6: sopro para cima, fraco e constante, menor que o peso do pano', () => {
  const G = fresh();
  st.step(S.DT, G);
  const c = G.views[0].cloths[0];
  assert.ok(c.py[1] > 0 && c.px[1] === 0, 'para cima, sem empurrar de lado');
  assert.equal(c.py[0], 0, 'a raiz do pano fica');
  assert.ok(S.CLOTH_LIFT * 120 < 1500 && S.CLOTH_LIFT * 120 > 400, 'compensa só parte do peso');
});

test('a Terra gira devagar e uma estação cruza o céu a cada 40 segundos', () => {
  const G = fresh();
  const e0 = S.W.earth;
  let seen = 0, was = false;
  for (let i = 0; i < 60 * 80; i++) {
    st.step(S.DT, G);
    const on = !!S.station(S.W);
    if (on && !was) seen++;
    was = on;
  }
  assert.ok(S.W.earth > e0 && S.W.earth - e0 < 3, 'gira, devagar');
  assert.equal(seen, 2, 'duas passagens em 80 s');
});
