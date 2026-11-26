// The Ocean Dawn · cenário Quebra-Mar (id quebramar, prefixo qbm, regra pvvBreak): carrega sem DOM (vm, Kairos e Sound
// de mentira, contexto 2D falso) com o Espelho, o Relógio e o Molhado; desenha em três câmeras e três momentos do
// Relógio; aguenta 3 600 passos com eventos sorteados; reage aos eventos da luta e aos da regra; sem regra não avisa
// nada na faixa da luta; e, numa partida de verdade com a regra ligada, desenha o lençol na posição da frente dela.
// Plano: docs/plano-ocean-dawn.md §5.3 e §5.4.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';
import { loadOcean } from './ocean-harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OWN = ['src/stages/quebramar-world.js', 'src/stages/quebramar-art.js', 'src/stages/quebramar.js'];
const FILES = ['src/engine/math.js', 'src/engine/stage.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/v4/phys.js', 'src/scene/biombo.js',
  'src/scene/espelho.js', 'src/scene/alvorada.js', 'src/scene/molhado.js', ...OWN];
const STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const SFX = {};
  const calls = { wave: [], light: [], debris: [], kinds: [], sfx: [], gust: [] };
  const Kairos = {
    wave: (...a) => calls.wave.push(a), light: (...a) => calls.light.push(a), debris: (...a) => calls.debris.push(a),
    defineKind: (n, f) => calls.kinds.push([n, f]), gust: (...a) => calls.gust.push(a), grade() {}, shot() {}, bloom() {},
  };
  const Sound = { sfx: (n, g) => calls.sfx.push(n), ready: false };
`;
const API = `\n;({ STAGES, STAGE_ORDER, STAGE_ART, WALL_ART, SONGS, SFX, calls, W: QuebramarWorld, reset: qbmWorldReset, DT, WALL_FACE,
  print: qbmFingerprint, Alvorada, Molhado, Espelho, CYC: QBM_CYC, IMPACT: QBM_IMPACT, MAX_PARTS: QBM_MAX_PARTS, MAX_SCARS: QBM_MAX_SCARS,
  wave: qbmWaveShape, big: qbmBigShape, rise: qbmRise, sheetAt: qbmSheetAt, WAVE_H: QBM_WAVE_H, STONE: QBM_STONE, SLIP_MAX: QBM_SLIP_MAX,
  PUDDLES: QBM_PUDDLES, BIG_RISE: QBM_BIG_RISE, EBB_HOLD: QBM_EBB_HOLD })`;
const code = STUBS + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
const S = vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'quebramar-bundle.js' });
const st = S.STAGES.quebramar;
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
  const count = { osc: 0, saw: 0, hp: 0 };
  const node = () => {
    const n = { connect() {}, start() {}, stop() {}, frequency: param, gain: param, detune: param, Q: param, pan: param, buffer: null, playbackRate: param };
    let type = '';
    Object.defineProperty(n, 'type', { get: () => type, set: v => { type = v; if (v === 'sawtooth') count.saw++; if (v === 'highpass') count.hp++; } });
    return n;
  };
  const ac = new Proxy({}, {
    get: (t, k) => (k === 'createBuffer' ? (c, len) => ({ getChannelData: () => new Float32Array(len) })
      : k === 'currentTime' ? 0 : k === 'createOscillator' ? () => { count.osc++; return node(); } : node),
  });
  return { ac, nb: { duration: 2 }, bb: { duration: 2 }, SR: 44100, R: () => 0.5, mus: {}, sfx: {}, count };
}

const V = { x: 0, y: 0, w: 1280, h: 720 };
const CAMS = {
  padrao: { x: 0, y: -142, s: 1.51, ox: 0, oy: 0, rot: 0 },
  aberta: { x: 0, y: -246, s: 0.88, ox: 0, oy: 0, rot: 0 },
  parede: { x: -714, y: -121, s: 1.73, ox: 4, oy: -3, rot: 0.01 },
};
const cloth = () => ({ ready: true, cols: 1, rows: 2, px: [0, 0], py: [0, 0] });
// G de mentira: ruleS = estado da regra (null = chave desligada)
const makeG = (ruleS = null, over = {}) => ({
  M: { hitstop: 0, phase: 'fight', ruleId: ruleS ? 'pvvBreak' : null, ruleS, fighters: [{ x: -300, y: 0, vx: 0, vy: 0 }, { x: 300, y: 0, vx: 0, vy: 0 }] },
  views: [{ cloths: [cloth()] }, { cloths: [cloth()] }], cam: CAMS.padrao, frame: 0, time: 0, ...over,
});
// estado da regra como o de src/rules/arrebentacao.js (init), andado à mão nos testes de desenho
const ruleState = (t = 0) => ({ t, next: S.CYC.first, front: null, hit: [0, 0], push: [0, 0], pv: [0, 0], kind: [0, 0], ch: [0, 0], guard: [0, 0], n: 0 });
function tickRule(R) {
  R.t++;
  const ev = [];
  if (R.t === R.next - S.CYC.warn) ev.push({ type: 'pvvBreakWarn', slot: 0, x: S.CYC.from, y: 0, at: R.next });
  if (R.t === R.next) { R.front = S.CYC.from; R.n++; R.next += S.CYC.every; ev.push({ type: 'pvvBreak', slot: 0, x: S.CYC.from, y: 0, n: R.n }); }
  if (R.front !== null) { R.front = Math.min(S.CYC.to, R.front + S.CYC.speed * S.DT); if (R.front >= S.CYC.to) R.front = null; }
  return ev;
}
const run = (G, n) => { for (let i = 0; i < n; i++) { G.frame++; st.step(S.DT, G); } };
const runRule = (G, n) => { for (let i = 0; i < n; i++) { for (const e of tickRule(G.M.ruleS)) st.onEvent(e, G); G.frame++; st.step(S.DT, G); } };
const hit = (o = {}) => ({ type: 'hit', px: 120, py: -110, big: 2, dir: 1, ko: false, ...o });
const clearCalls = () => { for (const k in S.calls) if (k !== 'kinds') S.calls[k].length = 0; };
const fresh = (ruleS = null) => { S.reset(); clearCalls(); S.Alvorada.fixed = null; return makeG(ruleS); };
function allFinite(v, at = 'mundo') {
  if (typeof v === 'number') { assert.ok(Number.isFinite(v), `valor não finito em ${at}: ${v}`); return; }
  if (Array.isArray(v) || ArrayBuffer.isView(v)) { Array.from(v).forEach((x, i) => allFinite(x, `${at}[${i}]`)); return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) allFinite(v[k], `${at}.${k}`);
}
function drawAll(G, cam, t = 3) {
  const ctx = fakeCtx();
  G.cam = cam;
  st.art(ctx, cam, V, t, st);
  for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, t, st.ink);
  st.floor(ctx, t, cam, V);
  st.front(ctx, t, cam, V, { time: t, cam, V, alpha: 0.5 });
}

// 1. registro
test('registro: campos, regra, ordem, funções e scripts entre o Kairos e a interface', () => {
  assert.equal(st.id, 'quebramar');
  assert.equal(st.name, 'Quebra-Mar');
  assert.equal(st.glyph, '浪');
  assert.equal(st.rule, 'pvvBreak');
  assert.equal(st.sky.length, 2);
  assert.equal(st.ink.length, 3);
  assert.equal(st.ownSky, true);
  assert.ok(S.STAGE_ORDER.includes('quebramar'));
  assert.equal(typeof S.STAGE_ART.quebramar, 'function');
  assert.equal(typeof S.WALL_ART.quebramar, 'function');
  for (const fn of ['art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.equal(typeof st[fn], 'function', fn);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const at = f => html.indexOf(`src="${f}"`);
  for (const f of OWN) {
    assert.ok(at(f) > 0, `${f} no index.html`);
    assert.ok(at(f) > at('src/v4/kairos.js'), `${f} depois do Kairos`);
    assert.ok(at(f) > at('src/rules/arrebentacao.js') && at(f) > at('src/scene/molhado.js'), `${f} depois da regra e da cena`);
    assert.ok(at(f) < at('src/ui/kit.js'), `${f} antes da interface`);
  }
  assert.ok(at(OWN[0]) < at(OWN[1]) && at(OWN[1]) < at(OWN[2]), 'mundo, arte, registro');
  for (const f of OWN) assert.ok(!simFiles().includes(f), `${f} fora da simulação`);
});

test('a regra pvvBreak existe na simulação e o relógio do cenário usa os números dela', () => {
  const sim = loadOcean();
  const R = sim.STAGE_RULES.pvvBreak;
  assert.equal(R.name, 'Arrebentação');
  const s0 = R.init();
  assert.equal(s0.next, S.CYC.first, 'primeira onda');
  assert.equal(S.CYC.every, 840); assert.equal(S.CYC.warn, 120); assert.equal(S.CYC.from, -1000); assert.equal(S.CYC.speed, 2600);
});

// 2. forma própria
test('a lasca de granito é registrada no Kairos ao carregar', () => {
  assert.ok(KINDS_AT_LOAD.includes('qbmStone'));
  const [, build] = S.calls.kinds.find(k => k[0] === 'qbmStone');
  assert.equal(typeof build, 'function');
});

// 3. música e sons
test('música própria: 132 bpm em lá, voz própria, tambor em 7 sobre a barra de 16, pratos só com a vida baixa', () => {
  const M = S.SONGS.quebramar;
  assert.equal(M.bpm, 132);
  assert.equal(typeof M.voice, 'function');
  assert.ok([55, 110, 220].some(f => Math.abs(M.root - f) < 0.01), 'lá');
  assert.ok(Array.isArray(M.melody) && M.melody.length >= 2);
  for (const ph of M.melody) for (const f of ph) assert.ok(f > 60 && f < 5000, `nota ${f}`);
  for (const f of M.drone) assert.ok(f > 20 && f < 200);
  const play = (I, bars = 8) => {
    const X = fakeAudio(), bus = {}, hits = [];
    const music = { song: M, intensity: I, bus: () => bus, drone() {} };
    for (let bar = 0; bar < bars; bar++) for (let i = 0; i < 16; i++) { const o = X.count.osc; M.voice(X, 1 + bar, i, bar, I, bus, music); if (X.count.osc > o) hits.push(bar * 16 + i); }
    return { count: X.count, hits };
  };
  const calm = play(1), hot = play(2), intro = play(0);
  assert.ok(calm.count.osc > 0 && intro.count.osc > 0, 'toca');
  assert.equal(calm.count.hp, 0, 'sem pratos com a vida cheia');
  assert.ok(hot.count.hp > 0, 'pratos com a vida baixa');
  // o tempo forte do tambor (passo 0 do ciclo de 14) cai em lugares diferentes da barra de 16
  const downs = intro.hits.filter(g => g % 14 === 0).map(g => g % 16);
  assert.ok(new Set(downs).size >= 4, `tempo forte andando: ${downs}`);
});

test('sons do cenário: os dez existem e rodam sem erro', () => {
  const names = Object.keys(S.SFX).filter(k => k.startsWith('qbm'));
  for (const n of ['qbmEbb', 'qbmRise', 'qbmBreak', 'qbmSheet', 'qbmHit', 'qbmSpray', 'qbmStone', 'qbmTetra', 'qbmHorn', 'qbmBig']) assert.ok(names.includes(n), n);
  const X = fakeAudio();
  for (const n of names) S.SFX[n](X, 1, 1);
});

// 4. desenho
test('art, wall, floor e front rodam no contexto falso em três câmeras e três momentos do Relógio, com e sem onda', () => {
  for (const k of [0, 0.5, 1]) {
    const G = fresh(ruleState());
    S.Alvorada.fixed = k;
    st.art(fakeCtx(), CAMS.padrao, { x: 10, y: 20, w: 640, h: 360 }, 3, st); // cartão: câmera que não é a da luta
    for (const cam of Object.values(CAMS)) { run(G, 4); drawAll(G, cam); }
    runRule(G, S.CYC.first - 50);                     // a onda subindo
    for (const cam of Object.values(CAMS)) drawAll(G, cam);
    runRule(G, 50 + S.IMPACT + 6);                    // quebrou e o lençol cruza
    for (const cam of Object.values(CAMS)) drawAll(G, cam);
    st.onEvent(hit({ ko: true }), G); run(G, 90);     // a onda do KO
    for (const cam of Object.values(CAMS)) drawAll(G, cam);
    st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G); st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -120 }, G);
    run(G, 30); drawAll(G, CAMS.parede);
  }
  S.Alvorada.fixed = null;
});

// 5. física finita
test('3 600 passos com eventos sorteados (semente fixa), com e sem regra: tudo finito e dentro dos tetos', () => {
  for (const ruled of [true, false]) {
    const G = fresh(ruled ? ruleState() : null);
    let seed = 7781;
    const R = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const kinds = [
      () => hit({ big: (R() * 3) | 0, px: (R() - 0.5) * 1800, dir: R() < 0.5 ? -1 : 1 }),
      () => hit({ ko: true, px: (R() - 0.5) * 1600 }),
      () => ({ type: 'wallBounce', side: R() < 0.5 ? -1 : 1, x: 960, y: -R() * 400 }),
      () => ({ type: 'groundBounce', x: (R() - 0.5) * 1800, y: 0, v: 1400 }),
      () => ({ type: 'koLand', x: (R() - 0.5) * 1800, y: 0, v: 900, slot: 1 }),
      () => ({ type: 'land', x: (R() - 0.5) * 1800, y: 0, v: R() * 2600, slot: 0 }),
      () => ({ type: 'cineFinal', px: (R() - 0.5) * 1000, py: -100 }),
      () => ({ type: 'pvvBreakHit', slot: R() < 0.5 ? 0 : 1, x: (R() - 0.5) * 1600, y: 0, dmg: 22, block: R() < 0.3 }),
      () => ({ type: 'roundStart', round: 2 }), () => ({ type: 'desconhecido' }),
    ];
    let maxParts = 0;
    for (let i = 0; i < 3600; i++) {
      if (R() < 0.05) st.onEvent(kinds[(R() * kinds.length) | 0](), G);
      G.M.hitstop = R() < 0.04 ? 3 : 0;
      if (ruled && !G.M.hitstop) for (const e of tickRule(G.M.ruleS)) st.onEvent(e, G);
      G.frame++;
      st.step(S.DT, G);
      maxParts = Math.max(maxParts, S.W.parts.length);
      if (i % 600 === 0) drawAll(G, CAMS.aberta);
    }
    allFinite(JSON.parse(S.print().replace(/"Infinity"/g, '0')), 'impressão');
    allFinite(S.W.sheet, 'lençol');
    allFinite(G.views.map(v => v.cloths[0].px.concat(v.cloths[0].py)), 'pano');
    assert.ok(maxParts <= S.MAX_PARTS && S.MAX_PARTS <= 120, `partículas: ${maxParts}`);
    assert.ok(maxParts > 30, 'os respingos apareceram de verdade');
    assert.ok(S.W.scars.length <= S.MAX_SCARS && S.W.veils.length <= 4);
    const c = S.W.agua.count();
    assert.ok(c.drops <= 80 && c.foam <= 64 && c.rings <= 16 && c.crowns <= 6, JSON.stringify(c));
  }
});

// 6. reações
test('golpe forte lasca a pedra e faz as poças tremerem; golpe leve não muda nada', () => {
  const G = fresh();
  run(G, 10);
  const before = S.print();
  st.onEvent(hit({ big: 0 }), G); st.onEvent(hit({ big: 1 }), G);
  assert.equal(S.print(), before, 'golpe leve não muda nada');
  assert.equal(S.calls.sfx.length + S.calls.debris.length + S.calls.light.length, 0);
  st.onEvent(hit({ big: 2, px: 150 }), G);
  assert.ok(S.W.parts.filter(q => q.kind === 2 && q.p === 1).length >= 5, 'lascas no chão da luta');
  assert.ok(S.calls.debris.some(d => d[0] === S.STONE), 'lasca 3D própria');
  assert.ok(S.calls.sfx.includes('qbmStone'));
  const near = S.PUDDLES.reduce((b, p, i) => (Math.abs(p[0] - 150) < Math.abs(S.PUDDLES[b][0] - 150) ? i : b), 0);
  assert.ok(S.W.pud[near].rip > 0.5, 'a poça perto treme');
});

test('parede do mar: o tetrápode solto escorrega (até três vezes); parede da terra: o farol solta reboco', () => {
  const G = fresh();
  for (let i = 0; i < 5; i++) { st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -120 }, G); run(G, 20); }
  assert.equal(S.W.slip.n, S.SLIP_MAX, 'três degraus');
  run(G, 120);
  assert.ok(Math.abs(S.W.slip.u - S.SLIP_MAX) < 0.05, `assenta no último: ${S.W.slip.u}`);
  assert.ok(S.calls.sfx.includes('qbmTetra'));
  assert.equal(S.W.scars.length, 0, 'sem reboco do lado do mar');
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G);
  assert.equal(S.W.scars.length, 1, 'marca no tambor');
  assert.ok(S.W.parts.some(q => q.kind === 3 && q.x > 900), 'reboco caindo do lado da terra');
  run(G, 120);
  assert.ok(S.W.parts.filter(q => q.kind === 3).every(q => q.y <= 0.01), 'o reboco assenta no chão');
});

test('quique no chão e KO no chão sacodem as poças', () => {
  const G = fresh();
  st.onEvent({ type: 'groundBounce', x: S.PUDDLES[2][0], y: 0, v: 1400 }, G);
  assert.ok(S.W.pud[2].rip > 0.8);
  run(G, 120);
  assert.ok(S.W.pud[2].rip < 0.4, `acalma (só as batidas do mar a mantêm tremendo): ${S.W.pud[2].rip}`);
});

for (const [nome, ev] of [['KO', hit({ ko: true })], ['final de supremo', { type: 'cineFinal', px: 80, py: -110 }]]) {
  test(`${nome}: a onda maior de todas sobe, quebra, cobre o farol e lava o chão`, () => {
    const G = fresh();
    run(G, 10);
    st.onEvent(ev, G);
    assert.ok(S.W.big, 'começou');
    assert.ok(S.calls.sfx.includes('qbmBig'));
    run(G, Math.round(S.BIG_RISE * 60) + 2);
    assert.ok(S.big(S.W).H > S.WAVE_H.rule, 'mais alta que a onda da regra');
    assert.ok(S.calls.wave.length >= 1, 'onda de choque no impacto');
    run(G, 20);
    assert.ok(S.sheetAt(S.W, -200) > 0.3, 'o chão lavado');
    run(G, 60 * 5);
    assert.equal(S.W.big, null, 'acaba');
    assert.ok(S.sheetAt(S.W, -200) < 0.05, 'a água escoa');
  });
}

test('eventos da regra: aviso (recua, apito), onda (lençol), acerto (respingo e encharcado) e defesa (menos molhado)', () => {
  const G = fresh(ruleState());
  runRule(G, S.CYC.first - S.CYC.warn - 1);
  clearCalls();
  runRule(G, 1);
  assert.ok(S.calls.sfx.includes('qbmEbb') && S.calls.sfx.includes('qbmHorn'), 'aviso com som de recuo e apito');
  const fill0 = S.W.pud[0].fill;
  runRule(G, 60);
  assert.ok(S.W.pud[0].fill < fill0 - 0.25, `as poças recuam: ${S.W.pud[0].fill}`);
  assert.ok(S.W.ebb > 0.3, 'o mar recua');
  runRule(G, 59);
  assert.ok(S.calls.sfx.includes('qbmRise'));
  clearCalls();
  runRule(G, 1);
  assert.equal(S.W.since, 0); assert.equal(S.W.sheetOn, 1);
  assert.ok(S.calls.sfx.includes('qbmSheet'));
  runRule(G, S.IMPACT);
  assert.ok(S.calls.sfx.includes('qbmBreak') && S.calls.wave.length >= 1, 'o lábio bate');
  S.Molhado.reset();
  st.onEvent({ type: 'pvvBreakHit', slot: 0, x: -300, y: 0, dmg: 22 }, G);
  assert.equal(S.Molhado.level(0), 1, 'encharcado');
  assert.equal(S.W.veils.length, 1);
  assert.ok(S.calls.sfx.includes('qbmHit'));
  st.onEvent({ type: 'pvvBreakHit', slot: 1, x: 300, y: 0, dmg: 0, block: true }, G);
  assert.ok(S.Molhado.level(1) > 0.5 && S.Molhado.level(1) < 1, 'defendendo: molhado, não encharcado');
});

// terceira checagem: a água está na onda em pé, então o mar continua recuado (ondulações afundadas, 1 − 0,85 × ebb
// abaixo de 0,35) até ela desmanchar, e só então volta; antes ele voltava 4 quadros depois da quebra
test('o mar fica recuado enquanto a onda está em pé e volta depois que ela desmancha', () => {
  const G = fresh(ruleState());
  runRule(G, S.CYC.first + S.IMPACT);
  assert.equal(S.W.since, S.IMPACT);
  assert.ok(S.W.ebb > 0.77, `recuado no impacto: ${S.W.ebb}`);
  runRule(G, S.EBB_HOLD - 1);
  assert.ok(S.W.ebb > 0.77, `ainda recuado com a onda em pé: ${S.W.ebb}`);
  runRule(G, 40);
  assert.ok(S.W.ebb < 0.5, `o mar volta depois que ela desmancha: ${S.W.ebb}`);
});

// 7. hitstop e reset
test('hitstop congela o mundo e o pano; reset devolve a impressão digital do começo', () => {
  S.reset();
  const start = S.print();
  const G = makeG(ruleState());
  runRule(G, 30);
  st.onEvent(hit({ big: 2 }), G);
  run(G, 2);
  const frozen = makeG(null, { M: Object.freeze({ hitstop: 5, phase: 'fight', ruleId: null, ruleS: null, fighters: Object.freeze([{ x: -300, y: 0 }, { x: 300, y: 0 }]) }) });
  const before = S.print();
  run(frozen, 20);
  assert.equal(S.print(), before, 'nada se mexe no hitstop');
  assert.deepEqual(frozen.views[0].cloths[0].py, [0, 0], 'o pano também congela');
  run(G, 3);
  assert.notEqual(S.print(), before);
  st.onEvent(hit({ ko: true }), G); st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -60 }, G);
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -60 }, G);
  runRule(G, 900);
  st.reset();
  assert.equal(S.print(), start, 'mesma impressão digital do começo');
});

test('mesma sequência, mesmo mundo (semente própria, sem Math.random)', () => {
  const play = () => {
    const G = fresh(ruleState());
    runRule(G, 40); st.onEvent(hit(), G); st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -60 }, G); runRule(G, 700);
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
test('sem regra (chave desligada): o relógio de enfeite quebra a onda atrás do paredão e nada avisa na faixa da luta', () => {
  const G = fresh(null);
  let maxH = 0, saw = false;
  for (let i = 0; i < S.CYC.first + S.CYC.every + 60; i++) {
    G.frame++; st.step(S.DT, G);
    const w = S.wave(S.W);
    if (w) { saw = true; maxH = Math.max(maxH, w.H); }
    if ((S.W.toNext <= S.CYC.warn + 2 || S.W.since < 60) && i % 3 === 0) st.floor(fakeCtx(), i / 60, CAMS.padrao, V);
    assert.equal(S.W.front, null);
    assert.equal(S.sheetAt(S.W, 0), 0, 'nada de água no chão');
  }
  assert.equal(S.W.warnDrawn, 0, 'nenhum desenho de aviso na faixa da luta');
  assert.ok(S.W.pud.every(p => p.fill >= 0.99), 'as poças não recuam');
  assert.ok(saw && maxH <= S.WAVE_H.decor, `a onda de enfeite: ${maxH}`);
  assert.ok(S.calls.sfx.includes('qbmBreak'), 'quebra atrás do paredão');
  assert.equal(S.W.n, 2, 'duas ondas no relógio de enfeite');
  // com a regra, o mesmo trecho desenha o aviso
  const R = fresh(ruleState());
  for (let i = 0; i < S.CYC.first; i++) { for (const e of tickRule(R.M.ruleS)) st.onEvent(e, R); R.frame++; st.step(S.DT, R); if (S.W.toNext <= S.CYC.warn + 2 && i % 3 === 0) st.floor(fakeCtx(), i / 60, CAMS.padrao, V); }
  assert.ok(S.W.warnDrawn >= S.CYC.warn / 3 - 2, `aviso desenhado com a regra: ${S.W.warnDrawn}`);
});

// 9. próprio do Quebra-Mar: o lençol na posição da frente da regra, numa partida de verdade
test('partida real com a regra: aviso visível 1 s antes e o lençol desenhado na frente da regra (erro de no máximo um quadro)', () => {
  const sim = loadOcean();
  const M = sim.createMatch({ p1: 'monk', p2: 'tide', seed: 5, skipIntro: true, rule: 'pvvBreak' });
  assert.equal(M.ruleId, 'pvvBreak');
  S.reset(); clearCalls();
  const G = { M, views: [{ cloths: [] }, { cloths: [] }], cam: CAMS.padrao, frame: 0, time: 0 };
  st.reset();
  const step = MAX => { sim.stepMatch(M, [0, 0]); for (const e of M.events) st.onEvent(e, G); G.frame++; st.step(S.DT, G); };
  let seenOneSec = false, crossings = 0, worst = 0;
  for (let f = 0; f < S.CYC.first + 120 && M.phase === 'fight'; f++) {
    step();
    const R = M.ruleS;
    assert.equal(S.W.toNext, R.next - R.t, 'o cenário lê o relógio da regra');
    if (R.next - R.t === 60 && R.front === null) {
      const w = S.wave(S.W);
      assert.ok(w && w.H > 0.6 * S.WAVE_H.rule, 'a parede d\'água já está alta 1 s antes');
      st.floor(fakeCtx(), 0, CAMS.padrao, V);
      assert.ok(S.W.warnDrawn > 0, 'e o aviso está no chão');
      seenOneSec = true;
    }
    if (R.front !== null) {
      st.floor(fakeCtx(), f / 60, CAMS.padrao, V);
      crossings++;
      worst = Math.max(worst, Math.abs(S.W.drawnFront - R.front));
    }
  }
  assert.ok(seenOneSec, 'passou pelo segundo antes da onda');
  assert.ok(crossings > 30, `a frente cruzou o palco: ${crossings} quadros`);
  assert.ok(worst <= S.CYC.speed / 60 + 1e-6, `lençol desenhado a ${worst.toFixed(1)} da frente da regra`);
  assert.ok(S.sheetAt(S.W, 400) > 0.2, 'o chão ficou molhado atrás da frente');
});

// 10. revisão: KO com a onda no meio do caminho. A regra para de contar no fim do round (sim.js só a roda na luta);
// a frente desenhada não pode ficar parada no chão: o mundo segue sozinho com as contas da regra, e a onda do KO
// também lava o chão (antes ela perdia para a frente congelada)
test('KO com a onda no meio do caminho: a frente segue até o porto, a onda do KO lava o chão e nada congela', () => {
  const R = ruleState();
  const G = makeG(R);
  S.reset(); st.reset(); clearCalls();
  while (!(R.front !== null && R.front >= -300)) { for (const e of tickRule(R)) st.onEvent(e, G); G.frame++; st.step(S.DT, G); }
  const frozenAt = R.front, sinceAt = S.W.since;
  G.M.phase = 'ko';
  st.onEvent({ type: 'hit', ko: true, px: 200, py: -100, slot: 0 }, G);
  const fronts = [], sinces = [];
  for (let i = 0; i < 200; i++) { G.frame++; st.step(S.DT, G); fronts.push(S.W.front); sinces.push(S.W.since); }
  assert.equal(R.front, frozenAt, 'a regra parou (no teste, como na sim)');
  assert.ok(sinces[0] > sinceAt && sinces[30] > sinces[0], 'o tempo da onda continua andando no desenho');
  assert.ok(fronts[0] > frozenAt && fronts[5] > fronts[0], 'a frente desenhada sai de onde a regra parou e anda');
  assert.ok(fronts.includes(null), 'a frente chega ao porto e some');
  const firstNull = fronts.indexOf(null);
  assert.ok(firstNull <= Math.ceil((S.CYC.to - frozenAt) / (S.CYC.speed / 60)) + 1, `chegou no tempo da regra (${firstNull} quadros)`);
  // a onda do KO quebrou e passou pelo chão inteiro (o lençol encheu do lado da terra depois que a frente da onda sumiu)
  assert.ok(S.W.big === null || S.W.big.hit, 'a onda do KO quebrou');
  st.floor(fakeCtx(), 0, CAMS.padrao, V);
  assert.ok(S.sheetAt(S.W, 800) > 0.05, 'o chão do lado do porto ficou molhado');
  // de volta à luta (round seguinte), lê a regra de novo
  G.M.phase = 'fight'; const R2 = ruleState(); G.M.ruleS = R2;
  for (const e of tickRule(R2)) st.onEvent(e, G); st.step(S.DT, G);
  assert.equal(S.W.toNext, R2.next - R2.t, 'no round seguinte o cenário lê a regra');
  assert.equal(S.W.front, null);
});

test('na cinemática do supremo a frente desenhada espera com a regra e a parede d\'água continua desmanchando', () => {
  const R = ruleState();
  const G = makeG(R);
  S.reset(); st.reset();
  while (!(R.front !== null && R.front >= -300)) { for (const e of tickRule(R)) st.onEvent(e, G); G.frame++; st.step(S.DT, G); }
  const at = R.front, f0 = S.wave(S.W).f;
  for (let i = 0; i < 60; i++) { G.frame++; st.step(S.DT, G); }   // fase 'fight', regra parada (cine)
  assert.equal(S.W.front, at, 'a frente desenhada é sempre onde a regra acerta');
  const w = S.wave(S.W);
  assert.ok(!w || w.f > f0 + 0.3, 'a parede d\'água continua desmanchando (não fica parada no meio da quebra)');
});

test('a onda do KO cobre a base do farol: cortina d\'água desenhada na parede da terra, atrás dos lutadores', () => {
  const G = makeG(null);
  S.reset(); st.reset();
  st.onEvent({ type: 'hit', ko: true, px: 0, py: -100, slot: 0 }, G);
  let maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const ctx = fakeCtx();
  ctx.lineTo = (x, y) => { maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); };
  for (let i = 0; i < Math.round((S.BIG_RISE + 0.6) * 60); i++) st.step(S.DT, G);
  st.floor(ctx, 0, CAMS.padrao, V);
  assert.ok(maxX > S.WALL_FACE + 300, 'a água passa por cima do farol (do lado da terra)');
  assert.ok(minY < -600 && maxY > -10, `cortina do alto da torre até o chão (${minY.toFixed(0)} → ${maxY.toFixed(0)})`);
});
