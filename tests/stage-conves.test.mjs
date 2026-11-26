// The Ocean Dawn · cenário Convés ao Amanhecer (conves, regra pvvList): carrega sem DOM (vm, Kairos, Sound e HUD de
// mentira, contexto 2D falso), com o Espelho, o Relógio da Alvorada e o Molhado de verdade; desenha em três câmeras e
// nos três momentos do Relógio; aguenta 3 600 passos com eventos sorteados; reage aos eventos da luta e a cada evento
// pvv* da regra; congela no hitstop; sem a regra não desenha aviso nem toca em ninguém; o giro nunca passa de 2,5° e o
// horizonte inclina antes do convés; e joga uma partida de verdade da simulação com a regra ligada (docs/plano-ocean-dawn.md §5.4).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';
import { loadOcean } from './ocean-harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OWN = ['src/stages/conves-world.js', 'src/stages/conves-art.js', 'src/stages/conves-deck.js', 'src/stages/conves.js'];
const FILES = ['src/engine/math.js', 'src/engine/stage.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/v4/phys.js', 'src/scene/biombo.js',
  'src/scene/espelho.js', 'src/scene/alvorada.js', 'src/scene/molhado.js', ...OWN];
const STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const SFX = {};
  const calls = { grade: [], wave: [], light: [], debris: [], kinds: [], shot: [], bloom: [], sfx: [], ann: [] };
  const Kairos = {
    grade: (...a) => calls.grade.push(a), wave: (...a) => calls.wave.push(a), light: (...a) => calls.light.push(a),
    debris: (...a) => calls.debris.push(a), defineKind: (n, f) => calls.kinds.push([n, f]), shot: (...a) => calls.shot.push(a),
    bloom: (...a) => calls.bloom.push(a),
  };
  const Sound = { sfx: (n, g) => calls.sfx.push(n), ready: false };
  const HUD = { announce: (t) => calls.ann.push(t) };
  let G = null;
`;
const API = `\n;({ STAGES, STAGE_ORDER, STAGE_ART, WALL_ART, SONGS, SFX, calls, W: ConvesWorld, reset: cnvWorldReset, DT, WALL_FACE,
  print: cnvFingerprint, GEO: CNV_GEO, TILT_MAX: CNV_TILT_MAX, LEAD: CNV_LEAD, WARN: CNV_WARN, MAX_BODIES: CNV_MAX_BODIES,
  MAX_PARTS: CNV_MAX_PARTS, MAX_LOOSE: CNV_MAX_LOOSE, P: CNV_P, foreRig: cnvForeRig, RIG_MIN: CNV_RIG_MIN, depth: cnvWaterDepth,
  waterRuns: cnvWaterRuns, EDGE: CNV_EDGE, ray: cnvRay, Alvorada, Molhado, Espelho, Biombo, setG: g => { G = g; } })`;
const code = STUBS + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
const S = vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'conves-bundle.js' });
const st = S.STAGES.conves;
const KINDS_AT_LOAD = S.calls.kinds.map(k => k[0]);
const DEG = Math.PI / 180;

// contexto 2D falso; guarda o maior giro de setTransform (o desenho com transform próprio)
function fakeCtx(rec = { rot: 0 }) {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'setTransform') return (a, b) => { if (a || b) rec.rot = Math.max(rec.rot, Math.abs(Math.atan2(b, a))); };
      return (...a) => (String(k).startsWith('create') ? grad : a.length ? undefined : undefined);
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}
function fakeAudio() {
  const param = { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} };
  const count = { osc: 0, tri: 0 };
  const node = () => {
    const n = { connect() {}, start() {}, stop() {}, frequency: param, gain: param, detune: param, Q: param, pan: param, buffer: null, playbackRate: param };
    let type = '';
    Object.defineProperty(n, 'type', { get: () => type, set: v => { type = v; if (v === 'triangle') count.tri++; } });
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
  padrao: { x: 0, y: -142, s: 2.28, ox: 0, oy: 0, rot: 0 },
  aberta: { x: 0, y: -361, s: 0.9, ox: 0, oy: 0, rot: 0 },
  parede: { x: 650, y: -203, s: 1.6, ox: 4, oy: -3, rot: 0.01 },
};
function skel(x, face = 1, lift = 0) {
  const j = (dx, dy) => [x + dx * face, dy - lift];
  return { R: { s: 1, lw: 14, tw: 18, hr: 20 }, face, hip: j(0, -96), neck: j(4, -152), sh: j(4, -146), head: j(6, -178), eF: j(26, -122), hF: j(44, -134),
    eB: j(-18, -120), hB: j(-10, -100), kF: j(14, -48), fF: j(20, 0), kB: j(-12, -48), fB: j(-22, 0) };
}
function cloth(x) {
  const cols = 4, rows = 6, n = cols * rows, X = new Float32Array(n), Y = new Float32Array(n);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { X[r * cols + c] = x - 20 + c * 12; Y[r * cols + c] = -140 + r * 16; }
  return { ready: true, cols, rows, x: X, y: Y, px: Float32Array.from(X), py: Float32Array.from(Y) };
}
const ruleS = (o = {}) => Object.assign({ t: 0, a: 0, rail: [3, 3], cool: [0, 0], ob: [0, 0], safe: [0, 0], guard: [0, 0] }, o);
const makeG = (o = {}) => ({
  M: { hitstop: 0, ruleId: 'pvvList', ruleS: ruleS(), fighters: [{ x: -200, y: 0, vx: 0, slot: 0 }, { x: 200, y: 0, vx: 0, slot: 1 }] },
  views: [{ S: skel(-200), cloths: [cloth(-200)] }, { S: skel(200, -1), cloths: [] }], cam: CAMS.padrao, frame: 0, time: 0, ...o,
});
// um passo como o jogo dá: a regra anda (se há regra) e o cenário anda atrás dela
function run(G, n) {
  for (let i = 0; i < n; i++) {
    if (G.M.ruleS && G.M.hitstop <= 0) G.M.ruleS.t++;
    st.step(S.DT, G);
    G.frame++; G.time += S.DT;
  }
}
const hit = (o = {}) => ({ type: 'hit', px: 120, py: -110, big: 2, dir: 1, ko: false, ...o });
const clearCalls = () => { for (const k in S.calls) if (k !== 'kinds') S.calls[k].length = 0; };
const fresh = (o) => { S.Alvorada.fixed = 0.5; S.reset(); clearCalls(); S.setG(null); return makeG(o); };
function allFinite(v, at = 'mundo') {
  if (typeof v === 'number') { assert.ok(Number.isFinite(v), `valor não finito em ${at}: ${v}`); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => allFinite(x, `${at}[${i}]`)); return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) allFinite(v[k], `${at}.${k}`);
}
function drawAll(G, cam, k) {
  S.Alvorada.fixed = k;
  const ctx = fakeCtx();
  G.cam = cam; S.setG(G);
  const c = Object.assign({}, cam);
  G.cam = c;
  st.art(ctx, c, V, G.time, st);
  for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, G.time, st.ink);
  st.floor(ctx, G.time, c, V);
  st.front(ctx, G.time, c, V, { time: G.time, cam: c, V, alpha: 0.5, M: G.M });
  S.setG(null);
  return c;
}

// 1. registro
test('registro: campos, regra, ordem, funções e scripts entre o Kairos e a interface', () => {
  assert.equal(st.id, 'conves');
  assert.equal(st.name, 'Convés ao Amanhecer');
  assert.equal(st.glyph, '帆');
  assert.equal(st.rule, 'pvvList');
  assert.equal(st.sky.length, 2);
  assert.equal(st.ink.length, 3);
  assert.equal(st.ownSky, true);
  assert.ok(S.STAGE_ORDER.includes('conves'));
  assert.equal(typeof S.STAGE_ART.conves, 'function');
  assert.equal(typeof S.WALL_ART.conves, 'function');
  for (const fn of ['art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.equal(typeof st[fn], 'function', fn);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const at = f => html.indexOf(`src="${f}"`);
  for (const f of OWN) {
    assert.ok(at(f) > 0, `${f} no index.html`);
    assert.ok(at(f) > at('src/v4/kairos.js'), `${f} depois do Kairos`);
    assert.ok(at(f) > at('src/scene/molhado.js'), `${f} depois do Espelho, Alvorada e Molhado`);
    assert.ok(at(f) < at('src/ui/kit.js'), `${f} antes da interface`);
  }
  for (let i = 1; i < OWN.length; i++) assert.ok(at(OWN[i - 1]) < at(OWN[i]), 'mundo, arte, convés, registro');
  const sim = simFiles();
  for (const f of OWN) assert.ok(!sim.includes(f), `${f} fora da simulação`);
});

// 2. forma própria
test('a lasca de tábua (cnvPlank) é registrada no Kairos ao carregar', () => {
  assert.ok(KINDS_AT_LOAD.includes('cnvPlank'));
  assert.equal(typeof S.calls.kinds.find(k => k[0] === 'cnvPlank')[1], 'function');
  assert.equal(S.W.plankKind, 'cnvPlank');
});

// 3. música e sons
test('música própria: 72 bpm em mi dórico, voz própria; o coro de trabalho só entra com a vida baixa', () => {
  const M = S.SONGS.conves;
  assert.equal(M.bpm, 72);
  assert.equal(typeof M.voice, 'function');
  assert.ok([41.2, 82.41, 164.81].some(f => Math.abs(M.root - f) < 0.01), 'mi');
  assert.ok(Array.isArray(M.melody) && M.melody.length >= 4);
  for (const ph of M.melody) for (const f of ph) assert.ok(f > 60 && f < 5000, `nota ${f}`);
  assert.ok(M.melody.flat().some(f => Math.abs(f - 554.37) < 0.1 || Math.abs(f - 277.18) < 0.1), 'dó sustenido (a sexta maior do dórico)');
  assert.ok(!M.melody.flat().some(f => Math.abs(f - 523.25) < 0.5 || Math.abs(f - 261.63) < 0.5), 'nenhum dó natural');
  for (const f of M.drone) assert.ok(f > 20 && f < 200);
  const play = I => {
    const X = fakeAudio(), bus = {};
    const music = { song: M, intensity: I, bus: () => bus, drone() {} };
    for (let bar = 0; bar < 8; bar++) for (let i = 0; i < 16; i++) M.voice(X, 1 + bar, i, bar, I, bus, music);
    return X.count;
  };
  const calm = play(1), hot = play(2), intro = play(0);
  assert.ok(calm.osc > 0 && intro.osc > 0, 'toca');
  assert.equal(calm.tri, 0, 'sem coro com a vida cheia');
  assert.ok(hot.tri > 0, 'coro com a vida baixa');
});

test('sons do cenário: os dez da ficha (e o sino) existem e rodam sem erro', () => {
  const names = Object.keys(S.SFX).filter(k => k.startsWith('cnv'));
  for (const n of ['cnvCreak', 'cnvPlank', 'cnvRail', 'cnvRailBreak', 'cnvBarrel', 'cnvSail', 'cnvSplash', 'cnvRope', 'cnvGull', 'cnvWash', 'cnvBell']) assert.ok(names.includes(n), n);
  const X = fakeAudio();
  for (const n of names) S.SFX[n](X, 1, 1);
});

// 4. desenho
test('art, wall, floor e front rodam no contexto falso em três câmeras, nos três momentos do Relógio e no cartão', () => {
  const G = fresh();
  st.art(fakeCtx(), Object.assign({}, CAMS.padrao), { x: 10, y: 20, w: 640, h: 360 }, 3, st); // cartão: câmera fora da luta
  for (const k of [0, 0.5, 1]) for (const cam of Object.values(CAMS)) { run(G, 3); drawAll(G, cam, k); }
  // com tudo acontecendo: amurada rachada e quebrada, onda, Homem ao Mar, gaivotas no ar
  st.onEvent({ type: 'pvvRailCrack', side: -1, rail: 1, slot: 0 }, G);
  st.onEvent({ type: 'pvvRailCrack', side: 1, rail: 0, slot: 1 }, G); st.onEvent({ type: 'pvvRailBreak', side: 1, slot: 1 }, G);
  st.onEvent({ type: 'pvvOverboard', side: 1, dmg: 60, slot: 1, x: 966, y: -100 }, G);
  st.onEvent(hit({ ko: true }), G);
  run(G, 20);
  for (const k of [0, 0.5, 1]) for (const cam of Object.values(CAMS)) drawAll(G, cam, k);
  st.onEvent({ type: 'pvvBack', slot: 1, x: 300, y: 0 }, G);
  run(G, 10);
  drawAll(G, CAMS.aberta, 0.3);
  G.M.ruleS = null; G.M.ruleId = null;
  run(G, 10);
  drawAll(G, CAMS.parede, 0.8);
  S.Alvorada.fixed = null;
});

// 5. física finita
test('3 600 passos com eventos sorteados (semente fixa): tudo finito e dentro dos tetos', () => {
  const G = fresh();
  let seed = 4421;
  const R = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const side = () => (R() < 0.5 ? -1 : 1);
  const kinds = [
    () => hit({ big: (R() * 3) | 0, px: (R() - 0.5) * 1800, dir: side() }), () => hit({ ko: true, px: (R() - 0.5) * 1600, dir: side() }),
    () => ({ type: 'wallBounce', side: side(), x: 960, y: -R() * 700 }), () => ({ type: 'groundBounce', x: (R() - 0.5) * 1800, y: 0, v: 1400 }),
    () => ({ type: 'koLand', x: (R() - 0.5) * 1800, y: 0, v: 900 }), () => ({ type: 'land', x: (R() - 0.5) * 1800, y: 0, v: R() * 2600 }),
    () => ({ type: 'jump', x: (R() - 0.5) * 1800, y: 0 }), () => ({ type: 'dash', x: 0, y: 0, dir: 1, face: 1 }),
    () => ({ type: 'cineFinal', px: (R() - 0.5) * 1000, py: -100, dir: side() }), () => ({ type: 'superFlash', slot: 0, x: 0, y: 0 }),
    () => ({ type: 'roundStart', round: 2 }), () => ({ type: 'pvvTilt', dir: side(), x: 0, y: 0 }),
    () => ({ type: 'pvvRailCrack', side: side(), rail: (R() * 3) | 0, slot: 0 }), () => ({ type: 'pvvRailBreak', side: side(), slot: 1 }),
    () => ({ type: 'pvvOverboard', side: side(), dmg: 60, slot: R() < 0.5 ? 0 : 1, x: 966, y: -80 }), () => ({ type: 'pvvBack', slot: R() < 0.5 ? 0 : 1, x: 300, y: 0 }),
    () => ({ type: 'desconhecido' }),
  ];
  const max = { bodies: 0, parts: 0, loose: 0, drops: 0, foam: 0 };
  for (let i = 0; i < 3600; i++) {
    if (R() < 0.06) st.onEvent(kinds[(R() * kinds.length) | 0](), G);
    const F = G.M.fighters[0];
    F.x = Math.sin(i * 0.01) * 900; F.y = i % 300 < 40 ? -200 : 0;
    G.views[0].S = skel(F.x, 1, -F.y);
    G.M.hitstop = R() < 0.05 ? 3 : 0;
    run(G, 1);
    max.bodies = Math.max(max.bodies, S.W.bodies.length); max.parts = Math.max(max.parts, S.W.parts.length);
    max.loose = Math.max(max.loose, S.W.loose.length);
    const c = S.W.agua.count(); max.drops = Math.max(max.drops, c.drops); max.foam = Math.max(max.foam, c.foam);
  }
  allFinite(JSON.parse(S.print()), 'impressão');
  allFinite(S.W.sails.map(s => Array.from(s.x).concat(Array.from(s.y), Array.from(s.z))), 'velas');
  allFinite(S.W.gulls.map(g => [g.x, g.y, g.vx, g.vy]), 'gaivotas');
  allFinite(S.W.parts.map(p => [p.x, p.y, p.vx, p.vy]), 'partículas');
  allFinite(Array.from(G.views[0].cloths[0].px), 'pano');
  assert.ok(max.bodies <= S.MAX_BODIES && S.MAX_BODIES <= 6, `corpos: ${max.bodies}`);
  assert.ok(max.parts <= S.MAX_PARTS && S.MAX_PARTS <= 60, `partículas: ${max.parts}`);
  assert.ok(max.loose <= S.MAX_LOOSE, `cabos soltos: ${max.loose}`);
  assert.ok(max.drops <= S.Espelho.MAX.drops && max.foam <= S.Espelho.MAX.foam, 'tetos do Espelho');
  assert.ok(max.parts > 20, 'as partículas apareceram de verdade');
});

// 6. reações
test('golpe forte: lascas de tábua, gaivotas no ar, barris empurrados, velas sacudidas; golpe leve não muda nada', () => {
  const G = fresh();
  run(G, 10);
  const before = S.print();
  st.onEvent(hit({ big: 0 }), G); st.onEvent(hit({ big: 1 }), G);
  assert.equal(S.print(), before, 'golpe leve não muda nada');
  assert.equal(S.calls.sfx.length + S.calls.debris.length, 0);
  const b = S.W.bodies[3], v0 = b.v;
  st.onEvent(hit({ big: 2, px: b.x - 120 }), G);
  assert.ok(S.calls.debris.some(d => d[0] === 'cnvPlank'), 'lascas com forma própria');
  assert.ok(S.W.parts.some(p => p.kind === 'chip'), 'lascas 2D');
  assert.ok(S.W.gulls.every(g => g.mode === 1), 'as gaivotas levantam voo');
  assert.ok(b.v > v0 + 50, 'o barril perto é empurrado para longe do golpe');
  assert.ok(S.calls.sfx.includes('cnvPlank') && S.calls.sfx.includes('cnvGull'));
  run(G, 60 * 16);
  assert.ok(S.W.gulls.every(g => g.mode === 0), 'e voltam a pousar');
});

for (const side of [-1, 1]) {
  test(`baque na amurada ${side > 0 ? 'direita' : 'esquerda'}: ela treme, solta lascas e os barris daquele lado pulam`, () => {
    const G = fresh();
    st.onEvent({ type: 'wallBounce', side, x: side * 960, y: -140, slot: 1 }, G);
    const R = S.W.rail[side < 0 ? 0 : 1], O = S.W.rail[side < 0 ? 1 : 0];
    run(G, 3);
    assert.ok(Math.abs(R.shake) > 0.005, 'treme');
    assert.equal(O.shake, 0, 'o outro bordo fica');
    assert.ok(S.W.parts.some(p => Math.sign(p.x) === side), 'lascas do lado certo');
    assert.equal(R.hp, 3, 'sem a regra dizer, nenhum balaústre cai');
    assert.ok(S.calls.sfx.includes('cnvRail'));
  });
}

test('quique no chão: barris por perto pulam, a água do convés respinga e a tábua estala', () => {
  const G = fresh();
  const b = S.W.bodies[0];
  st.onEvent({ type: 'groundBounce', x: b.x + 40, y: 0, v: 1400, slot: 1 }, G);
  assert.ok(b.vy < 0, 'o barril pula');
  assert.ok(S.calls.sfx.includes('cnvPlank'));
  assert.ok(S.W.parts.length >= 2);
});

for (const [nome, ev] of [['KO', hit({ ko: true, dir: 1 })], ['final de supremo', { type: 'cineFinal', px: 80, py: -110, ko: false, dir: 1 }]]) {
  test(`${nome}: uma onda lava o convés de ponta a ponta e molha os dois`, () => {
    const G = fresh();
    run(G, 10);
    st.onEvent(ev, G);
    assert.ok(S.W.wash && S.W.wash.dir === 1 && S.W.wash.x < -S.WALL_FACE, 'entra pelo bordo de lá');
    assert.ok(S.calls.sfx.includes('cnvWash') && S.calls.wave.length >= 1);
    run(G, 80);
    assert.ok(S.W.wash.x > S.WALL_FACE, `atravessou: ${S.W.wash.x.toFixed(0)}`);
    assert.ok(S.Molhado.level(0) > 0.5 && S.Molhado.level(1) > 0.5, 'os dois molhados');
    assert.ok(S.depth(0) > 0.3, 'água no convés');
    run(G, 60 * 6);
    assert.equal(S.W.wash, null, 'escorreu');
    assert.ok(S.depth(0) < 0.05, 'convés de volta');
  });
}

test('eventos da regra: virada, racha, quebra, Homem ao Mar e a volta, cada um muda o que deve', () => {
  const G = fresh();
  st.onEvent({ type: 'pvvTilt', dir: -1, x: 0, y: 0, slot: 0 }, G);
  assert.ok(S.W.tiltFlash > 0.5 && S.calls.sfx.includes('cnvCreak'), 'virada: mostrador acende e o casco geme');
  clearCalls();
  st.onEvent({ type: 'pvvRailCrack', side: 1, rail: 2, slot: 1 }, G);
  assert.equal(S.W.rail[1].hp, 2, 'perde um balaústre');
  assert.ok(S.calls.debris.some(d => d[0] === 'cnvPlank') && S.calls.sfx.includes('cnvRail'));
  st.onEvent({ type: 'pvvRailCrack', side: 1, rail: 0, slot: 1 }, G);
  st.onEvent({ type: 'pvvRailBreak', side: 1, slot: 1 }, G);
  assert.equal(S.W.rail[1].hp, 0);
  assert.ok(S.W.rail[1].ropes && S.W.rail[1].ropes.length === 2, 'vão com dois cabos pendurados');
  assert.ok(S.calls.ann.includes('AMURADA QUEBRADA') && S.calls.sfx.includes('cnvRailBreak'));
  assert.equal(S.W.rail[0].hp, 3, 'o outro bordo inteiro');
  clearCalls();
  st.onEvent({ type: 'pvvOverboard', side: 1, dmg: 60, slot: 1, x: 966, y: -100 }, G);
  assert.ok(S.W.climb[1] && S.W.climb[1].side === 1, 'o cabo de volta');
  assert.ok(S.W.parts.some(p => p.kind === 'spray' && p.x > S.WALL_FACE), 'respingo do lado de fora');
  assert.equal(S.Molhado.level(1), 1, 'encharcado');
  assert.ok(S.calls.ann.includes('HOMEM AO MAR!') && S.calls.sfx.includes('cnvSplash'));
  run(G, 30);
  st.onEvent({ type: 'pvvBack', slot: 1, x: 300, y: 0 }, G);
  assert.equal(S.W.climb[1], null);
  assert.equal(S.W.loose.length, 1, 'o cabo solta e sobe');
  run(G, 60 * 4);
  assert.equal(S.W.loose.length, 0);
  st.onEvent({ type: 'roundStart', round: 2 }, G);
  assert.equal(S.W.rail[1].hp, 3, 'round novo: amurada inteira');
});

test('a amurada segue o estado da regra mesmo sem o evento (G.M.ruleS.rail)', () => {
  const G = fresh();
  G.M.ruleS.rail = [1, 3];
  run(G, 2);
  assert.equal(S.W.rail[0].hp, 1);
  G.M.ruleS.rail = [0, 3];
  run(G, 2);
  assert.ok(S.W.rail[0].ropes, 'quebrada');
  G.M.ruleS = ruleS();
  run(G, 2);
  assert.equal(S.W.rail[0].hp, 3, 'round novo da regra');
});

// 7. hitstop e reset
test('hitstop congela o mundo (e o pano); reset devolve a impressão digital do começo', () => {
  S.Alvorada.fixed = 0.5;
  S.reset();
  const start = S.print();
  const G = makeG();
  run(G, 10);
  st.onEvent(hit({ big: 2 }), G);
  run(G, 2);
  G.M.hitstop = 5;
  const before = S.print(), px = Array.from(G.views[0].cloths[0].px);
  run(G, 20);
  assert.equal(S.print(), before, 'nada se mexe no hitstop');
  assert.deepEqual(Array.from(G.views[0].cloths[0].px), px, 'o pano também congela');
  G.M.hitstop = 0;
  run(G, 3);
  assert.notEqual(S.print(), before);
  st.onEvent(hit({ ko: true }), G); st.onEvent({ type: 'pvvRailBreak', side: -1, slot: 0 }, G);
  st.onEvent({ type: 'pvvOverboard', side: -1, slot: 0, x: -966, y: -80 }, G);
  run(G, 200);
  st.reset();
  assert.equal(S.print(), start, 'mesma impressão digital do começo');
});

test('mesma sequência, mesmo mundo (semente própria, sem Math.random)', () => {
  const play = () => {
    const G = fresh();
    run(G, 40); st.onEvent(hit(), G); run(G, 40); st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -60 }, G); run(G, 40);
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

// 8. sem regra
test('sem regra (G.M.ruleS nulo): balança de enfeite, nenhum aviso desenhado e ninguém é tocado', () => {
  const G = fresh();
  G.M.ruleS = null; G.M.ruleId = null;
  G.M.fighters = Object.freeze(G.M.fighters.map(F => Object.freeze(F)));
  const snap = JSON.stringify(G.M.fighters);
  let maxA = 0;
  for (let i = 0; i < 600; i++) { run(G, 1); maxA = Math.max(maxA, Math.abs(S.W.a)); }
  for (const k of [0, 0.5, 1]) for (const cam of Object.values(CAMS)) drawAll(G, cam, k);
  assert.equal(S.W.rule, false);
  assert.equal(S.W.warnDraws, 0, 'nenhum desenho de aviso (inclinômetro, regueiros)');
  assert.equal(S.W.warn, 0);
  assert.ok(maxA > 0.3 && maxA < 0.5, `o convés balança, mais manso: ${maxA.toFixed(2)}`);
  assert.equal(JSON.stringify(G.M.fighters), snap, 'os lutadores não mudam');
  assert.ok(!S.calls.sfx.includes('cnvBell'), 'sem o sino do aviso');
  S.Alvorada.fixed = null;
});

test('a regra forçada é outra (?regra=pvvTide no convés): vale o enfeite', () => {
  const G = fresh();
  G.M.ruleId = 'pvvTide'; G.M.ruleS = { level: 0.4, mark: 0, guard: [0, 0] };
  run(G, 30);
  assert.equal(S.W.rule, false);
});

// 9. giro e aviso do horizonte
test('o giro do desenho nunca passa de 2,5° e o horizonte (com mastros e castelo) inclina 6 quadros antes do convés', () => {
  const G = fresh();
  const seen = [];
  let maxRot = 0;
  for (let i = 0; i < 560; i++) {
    run(G, 1);
    seen.push({ t: G.M.ruleS.t, a: S.W.a, aBg: S.W.aBg });
    maxRot = Math.max(maxRot, Math.abs(S.W.rot), Math.abs(S.W.rotBg), Math.abs(S.W.rotSea));
    if (i % 45 === 0) {
      const rec = { rot: 0 }, cam = Object.assign({}, CAMS.padrao);
      G.cam = cam; S.setG(G);
      st.art(fakeCtx(rec), cam, V, 1, st);
      st.front(fakeCtx(rec), 1, cam, V, { alpha: 1 });
      S.setG(null);
      assert.ok(Math.abs(cam.rot - S.W.rot) < 1e-12, 'o plano da luta gira junto com o convés');
      assert.ok(rec.rot <= 2.5 * DEG + 1e-9, `giro desenhado ${(rec.rot / DEG).toFixed(3)}°`);
      assert.ok(Math.abs(cam.rot) <= 2.5 * DEG + 1e-9);
    }
  }
  assert.ok(maxRot <= 2.5 * DEG + 1e-12 && maxRot > 2.4 * DEG, `máximo ${(maxRot / DEG).toFixed(3)}°`);
  assert.ok(Math.abs(S.TILT_MAX - 2.5 * DEG) < 1e-12);
  // o fundo de agora é o convés de daqui a 6 quadros
  for (let i = 0; i + S.LEAD < seen.length; i++) assert.ok(Math.abs(seen[i].aBg - seen[i + S.LEAD].a) < 1e-9, `quadro ${seen[i].t}`);
  // na virada: o convés ainda está de um lado e o horizonte já foi para o outro
  const turn = seen.find(s => s.t === 268);
  assert.ok(turn.a > 0 && turn.aBg < 0, 'o horizonte vira antes');
  assert.ok(Math.sign(S.W.rotSea) === -Math.sign(S.W.rotBg) || S.W.rotBg === 0, 'o mar gira ao contrário do navio');
});

test('aviso da virada um segundo antes: sino, seta do novo lado baixo e velas murchando', () => {
  const G = fresh();
  G.M.ruleS.t = 200;
  run(G, 9);
  assert.equal(S.W.warn, 0, 'antes da hora, nada');
  run(G, 2);    // t = 211: faltam 59 quadros para a virada de 270
  assert.ok(S.W.warn > 0, 'aviso aceso');
  assert.equal(S.W.warnDir, -1, 'o novo lado baixo é a esquerda');
  assert.equal(S.calls.sfx.filter(n => n === 'cnvBell').length, 1, 'o sino bate uma vez');
  run(G, 51);    // t = 262: no fim do aviso a vela já murchou
  const fillWarn = S.W.sails[0].fill;
  run(G, 8);
  assert.equal(S.W.warn, 0, 'virou: o aviso apaga');
  G.M.ruleS.t = 120; run(G, 20);
  assert.ok(S.W.sails[0].fill > fillWarn + 0.2, `a vela enche no fim do bordo (${S.W.sails[0].fill.toFixed(2)} contra ${fillWarn.toFixed(2)})`);
  const rec = { rot: 0 }, cam = Object.assign({}, CAMS.padrao);
  const d0 = S.W.warnDraws;
  G.cam = cam; S.setG(G); st.art(fakeCtx(rec), cam, V, 1, st); st.floor(fakeCtx(rec), 1, cam, V); S.setG(null);
  assert.ok(S.W.warnDraws > d0, 'com a regra, o inclinômetro e os regueiros aparecem');
});

// próprio do convés
test('barris rolam para o lado baixo, batem na amurada (som) e, com ela quebrada, vão ao mar até o round novo', () => {
  const G = fresh();
  G.M.ruleS.t = 100;
  const x0 = S.W.bodies.reduce((s, b) => s + b.x, 0);
  run(G, 120);
  const x1 = S.W.bodies.reduce((s, b) => s + b.x, 0);
  assert.ok(x1 > x0 + 300, `rolaram para a direita: ${(x1 - x0).toFixed(0)}`);
  assert.ok(S.calls.sfx.includes('cnvBarrel'), 'batem na amurada');
  assert.ok(S.W.bodies.every(b => Math.abs(b.x) < S.WALL_FACE), 'ficam dentro');
  G.M.ruleS.rail = [3, 0];
  st.onEvent({ type: 'pvvRailBreak', side: 1, slot: 0 }, G);
  G.M.ruleS.t = 30;
  run(G, 200);
  assert.ok(S.W.bodies.some(b => !b.on), 'algum foi ao mar pelo vão');
  st.onEvent({ type: 'roundStart', round: 2 }, G);
  assert.ok(S.W.bodies.every(b => b.on), 'round novo: de volta ao convés');
});

test('a água do convés escorre para o lado baixo', () => {
  const G = fresh();
  G.M.ruleS.t = 100;
  run(G, 120);
  assert.ok(S.depth(900) > 0.1 && S.depth(-900) === 0, 'poça no lado baixo (direita)');
  G.M.ruleS.t = 370;
  run(G, 120);
  assert.ok(S.depth(-900) > 0.1 && S.depth(900) === 0, 'e depois na esquerda');
});

test('lampiões acesos de noite apagam quando o dia passa de 0,6 (com fumacinha)', () => {
  const G = fresh();
  S.Alvorada.fixed = 0.3; run(G, 5);
  assert.equal(S.W.lit, 1);
  S.Alvorada.fixed = 0.8; run(G, 1);
  assert.equal(S.W.lit, 0);
  assert.ok(S.W.smoke > 0.9, 'fumacinha');
  S.Alvorada.fixed = null;
});

test('o lampião pendurado balança com o navio (pêndulo atrasado)', () => {
  const G = fresh();
  G.M.ruleS.t = 0;
  let amax = 0;
  for (let i = 0; i < 540; i++) { run(G, 1); amax = Math.max(amax, Math.abs(S.W.lamp.a)); }
  assert.ok(amax > 0.06 && amax < 0.6, `balanço ${amax.toFixed(3)}`);
});

test('primeiro plano: cabos e roldanas sempre acima do peito dos lutadores', () => {
  const q = 0.45 + 0.55 * S.P.fore;
  assert.ok(S.RIG_MIN <= -180);
  for (const a of [-1, 0, 1]) for (const time of [0, 3, 7.7]) {
    const rig = S.foreRig({ aBg: a, time });
    for (const r of rig) {
      for (const [, y] of r.pts) assert.ok(y * q < S.RIG_MIN, `cabo em ${(y * q).toFixed(0)}`);
      for (const [, y] of r.blocks) assert.ok((y + 72) * q < S.RIG_MIN, `roldana em ${((y + 72) * q).toFixed(0)}`);
    }
  }
});

// partidas da simulação de verdade, com a regra ligada, passando os eventos para o cenário como o jogo passa
// (stepMatch, depois onEvent de cada evento, depois step); o cenário nunca pode mexer na simulação
const SIM_EXTRA = 'STAGE_RULES.pvvList.__t = { go, lim: ARENA.half - ARENA.wallPad };';
function realMatch(seed) {
  const sim = loadOcean(undefined, SIM_EXTRA);
  const M = sim.createMatch({ p1: 'tide', p2: 'monk', seed, skipIntro: true, rule: 'pvvList' });
  S.Alvorada.fixed = null; S.reset(); clearCalls();
  const G = { M, views: [{ S: skel(0), cloths: [cloth(0)] }, { S: skel(0, -1), cloths: [] }], cam: CAMS.padrao, frame: 0, time: 0 };
  const log = [];   // [tipo, t da regra, quadro]
  const frame = inputs => {
    sim.stepMatch(M, inputs);
    const before = JSON.stringify(M.fighters.map(F => [F.x, F.y, F.vx, F.vy, F.hp, F.st]));
    for (const e of M.events) { log.push([e.type, M.ruleS.t, G.frame, e]); st.onEvent(e, G); }
    G.views.forEach((v, i) => { const F = M.fighters[i]; v.S = skel(F.x, F.face, -F.y); });
    st.step(S.DT, G);
    if (G.frame % 120 === 0) drawAll(G, CAMS.padrao, null);
    G.frame++; G.time += S.DT;
    assert.equal(JSON.stringify(M.fighters.map(F => [F.x, F.y, F.vx, F.vy, F.hp, F.st])), before, 'o cenário nunca mexe na simulação');
  };
  return { sim, M, G, log, frame };
}

test('partida de verdade: o aviso acende exatamente 60 quadros de regra antes de cada pvvTilt (e dura ≥ 1 s na tela)', () => {
  const { sim, M, log, frame } = realMatch(11);
  const ai = [sim.createAI(0, 'aggressive', 3, 6), sim.createAI(1, 'chaotic', 5, 6)];
  const rises = [];   // [t da regra, quadro] de cada aviso que acende
  let on = false;
  for (let f = 0; f < 60 * 40 && M.phase !== 'matchEnd'; f++) {
    frame([sim.aiInput(ai[0], M), sim.aiInput(ai[1], M)]);
    if (S.W.warnOn && !on) { rises.push([M.ruleS.t, f]); assert.equal(S.W.warnK, 1, 'o aviso nasce inteiro, não crescendo'); }
    on = S.W.warnOn;
  }
  const tilts = log.filter(l => l[0] === 'pvvTilt');
  assert.ok(tilts.length >= 4, `viradas: ${tilts.length}`);
  for (const [, t, f] of tilts) {
    const r = rises.find(([rt]) => rt === t - S.WARN);
    assert.ok(r, `aviso em t = ${t - S.WARN} para a virada de t = ${t} (avisos em ${rises.map(x => x[0]).join(', ')})`);
    assert.ok(f - r[1] >= S.WARN - 1, `na tela por ${f - r[1]} quadros antes da virada`);
  }
  assert.equal(S.calls.sfx.filter(n => n === 'cnvBell').length, rises.length, 'um sino por aviso');
  allFinite(JSON.parse(S.print()), 'impressão');
});

test('partida de verdade: três quiques reais na amurada direita a quebram e o quarto joga ao mar; o cabo desce e solta', () => {
  const { sim, M, log, frame } = realMatch(12);
  const T = sim.STAGE_RULES.pvvList.__t, B = M.fighters[1];
  const idle = n => { for (let i = 0; i < n; i++) frame([0, 0]); };
  // arremessa o monge contra a amurada direita como um golpe com quique de parede faria: em juggle, com wb
  const hurl = () => {
    B.x = T.lim - 60; B.y = -160; B.vx = 1500; B.vy = -120; B.wb = true; B.wbUsed = false;
    T.go(B, 'juggle', 'airHit'); B.stunT = 40;
  };
  idle(90);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const n0 = log.length;
    hurl();
    idle(4);
    const got = log.slice(n0).filter(l => l[0] === 'wallBounce' || l[0].startsWith('pvv') && l[0] !== 'pvvTilt').map(l => l[0]);
    assert.ok(got[0] === 'wallBounce', `quique ${i + 1} veio do motor: ${got.join(', ')}`);
    seen.push(...got);
    if (i < 3) assert.equal(S.W.rail[1].hp, 2 - i, `o desenho tem ${2 - i} balaústres`);
    if (i === 2) assert.ok(S.W.rail[1].ropes, 'vão aberto com os cabos');
    if (i === 3) assert.ok(S.W.climb[1] && S.W.climb[1].side === 1, 'o cabo desce até quem volta');
    idle(i === 3 ? 4 : 160);
  }
  assert.deepEqual(seen.filter(t => t.startsWith('pvv')), ['pvvRailCrack', 'pvvRailCrack', 'pvvRailCrack', 'pvvRailBreak', 'pvvOverboard']);
  assert.equal(S.W.rail[0].hp, 3, 'o outro bordo inteiro');
  let loose = 0;
  for (let i = 0; i < 200; i++) { idle(1); loose = Math.max(loose, S.W.loose.length); }
  assert.ok(log.some(l => l[0] === 'pvvBack'), 'pousou de volta');
  assert.equal(S.W.climb[1], null, 'o cabo soltou');
  assert.equal(loose, 1, 'e subiu balançando');
  assert.ok(S.calls.ann.includes('AMURADA QUEBRADA') && S.calls.ann.includes('HOMEM AO MAR!'));
  allFinite(JSON.parse(S.print()), 'impressão');
});

// a água do convés é uma lâmina deitada nas tábuas: nada da frente vira uma barra reta na altura do tornozelo
function recCtx() {
  const strokes = [], fills = [], styles = new Set();
  let path = [];
  const grad = { addColorStop() {} };
  const t = {};
  const ctx = new Proxy(t, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'beginPath') return () => { path = []; };
      if (k === 'moveTo' || k === 'lineTo') return (x, y) => { path.push([x, y]); };
      if (k === 'stroke') return () => { strokes.push(path.slice()); styles.add(o.strokeStyle); };
      if (k === 'fill') return () => { fills.push(path.slice()); styles.add(o.fillStyle); };
      return (...a) => (String(k).startsWith('create') ? grad : undefined);
    },
    set(o, k, v) { o[k] = v; return true; },
  });
  return { ctx, strokes, fills, styles };
}

test('água do convés: sem barra reta no tornozelo; a lâmina junta no lado baixo e segue as tábuas em perspectiva', () => {
  const G = fresh();
  G.M.ruleS.t = 100;
  run(G, 140);
  assert.ok(S.depth(900) > 0.15, 'poça na direita');
  const R = recCtx(), cam = Object.assign({}, CAMS.aberta);
  G.cam = cam; S.setG(G);
  st.front(R.ctx, G.time, cam, V, { alpha: 1 });
  S.setG(null);
  for (const p of R.strokes.concat(R.fills)) {
    if (p.length < 2) continue;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const ankle = ys.every(y => y > -45 && y < 12);
    assert.ok(!(ankle && w > 300 && h < 16), `faixa de ${w.toFixed(0)} × ${h.toFixed(0)} na altura do tornozelo`);
  }
  for (const fn of ['drawSkin', 'drawLine', 'drawBody', 'drawSheen']) assert.ok(Object.hasOwn(S.W.agua, fn), `${fn} trocado nesta instância`);
  const F = recCtx(), d0 = S.W.waterDraws || 0;
  G.cam = cam; S.setG(G); st.floor(F.ctx, G.time, cam, V); S.setG(null);
  assert.ok(S.W.waterDraws > d0, 'a lâmina foi desenhada');
  // a beira da água corre para o ponto de fuga das tábuas: no fundo do convés ela fica mais perto do meio que na frente
  const runs = S.waterRuns(0.03);
  assert.ok(runs.length === 1 && runs[0][1] === S.EDGE && runs[0][0] > 300, `trecho ${runs.map(r => r.map(x => x.toFixed(0)).join('…'))}`);
  assert.ok(Math.abs(S.ray(runs[0][0], -45)) < Math.abs(S.ray(runs[0][0], 400)), 'perspectiva');
});

test('cinemática e Reino do Sonho: o plano da luta nivela (Camera.toScreen não conhece o giro) e volta depois', () => {
  const G = fresh();
  G.M.ruleS.t = 110;
  run(G, 30);
  assert.ok(Math.abs(S.W.rot) > 2 * DEG, 'girado');
  G.M.cine = { id: 'x' };
  run(G, 10);
  const cam = Object.assign({}, CAMS.padrao);
  G.cam = cam; S.setG(G); st.art(fakeCtx(), cam, V, 1, st); S.setG(null);
  assert.equal(S.W.rot, 0, 'nivelado na cinemática');
  assert.equal(cam.rot, 0, 'a câmera da luta não gira');
  assert.ok(Math.abs(S.W.rotBg) > 1 * DEG, 'o fundo continua jogando');
  G.M.cine = null;
  run(G, 10);
  assert.ok(Math.abs(S.W.rot) > 2 * DEG, 'volta a girar');
  G.M.fighters[1].snoRealmT = 30;
  run(G, 10);
  assert.equal(S.W.rot, 0, 'nivelado no Reino do Sonho');
});

test('o aviso é forte desde o primeiro quadro: mostrador vermelho com divisas do novo lado, velas panejando, mar no costado', () => {
  const G = fresh();
  G.M.ruleS.t = 199;
  run(G, 10);   // t = 209: ainda não
  const draw = () => { const R = recCtx(), cam = Object.assign({}, CAMS.padrao); G.cam = cam; S.setG(G); st.art(R.ctx, cam, V, 1, st); S.setG(null); return R; };
  const before = draw(), fill0 = S.W.sails[0].fill, parts0 = S.W.parts.length;
  assert.ok(![...before.styles].some(c => /^rgba?\(232,50,40/.test(String(c))), 'sem vermelho de aviso antes');
  run(G, 1);    // t = 210: faltam 60
  assert.equal(S.W.warnK, 1, 'inteiro no primeiro quadro');
  const first = draw();
  assert.ok([...first.styles].some(c => /^rgba?\(232,50,40/.test(String(c))), 'divisas e arco vermelhos já no primeiro quadro');
  assert.ok(S.W.parts.filter(p => p.kind === 'spray' && p.x < -S.WALL_FACE).length >= 8 && S.W.parts.length > parts0, 'o mar bate no costado do novo lado baixo');
  assert.ok(S.W.sails[0].fill < fill0 - 0.25, `as velas panejam na hora (${fill0.toFixed(2)} → ${S.W.sails[0].fill.toFixed(2)})`);
});

test('memória: o convés é uma folha só (o Relógio entra ao vivo) e as folhas dos mastros só têm a largura da verga', () => {
  const G = fresh();
  const seen = new Map(), real = S.Biombo.sprite;
  S.Biombo.sprite = function (ctx, key, box, ...rest) { seen.set(key.replace(/@mini$/, ''), box); return real.call(this, ctx, key, box, ...rest); };
  try { for (const k of [0, 0.3, 0.7, 1]) drawAll(G, CAMS.padrao, k); } finally { S.Biombo.sprite = real; }
  const keys = [...seen.keys()];
  assert.ok(keys.includes('cnv:conves') && !keys.some(k => /^cnv:conves:/.test(k)), `folhas do convés: ${keys.filter(k => k.startsWith('cnv:conves'))}`);
  for (const k of keys.filter(k => /^cnv:(mestre|mezena):/.test(k))) assert.ok(seen.get(k)[2] <= 900, `${k} com ${seen.get(k)[2]} de largura`);
  S.Alvorada.fixed = null;
});
