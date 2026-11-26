// The Ocean Dawn · cenário Recife na Maré Baixa (id recife, regra pvvTide): carrega sem DOM (vm, Kairos e Sound de
// mentira, contexto 2D falso) junto com o Espelho, o Relógio, o Molhado e a regra Maré; desenha em três câmeras e em três
// momentos do Relógio; aguenta 3 600 passos com eventos sorteados; reage aos eventos da luta e aos da regra; congela no
// hitstop; sem regra não desenha aviso; e a linha d'água desenhada segue a fundura d(x) da regra (docs/plano-ocean-dawn.md §5.4).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OWN = ['src/stages/recife-world.js', 'src/stages/recife-art.js', 'src/stages/recife-floor.js', 'src/stages/recife.js'];
const SCENE = ['src/scene/biombo.js', 'src/scene/espelho.js', 'src/scene/alvorada.js', 'src/scene/molhado.js'];
const FILES = ['src/engine/math.js', 'src/engine/stage.js', 'src/audio/synth.js', 'src/audio/music.js', ...SCENE, 'src/rules/mare.js', ...OWN];
const STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const ROUND_TIME = 99 * 60;
  const STAGE_RULES = {};
  function defineStageRule(def) { STAGE_RULES[def.id] = def; return def; }
  const SFX = {};
  const calls = { light: [], debris: [], kinds: [], sfx: [] };
  const Kairos = {
    grade() {}, wave() {}, shot() {}, bloom() {}, ramp() {}, gust() {}, light: (...a) => calls.light.push(a),
    debris: (...a) => calls.debris.push(a), defineKind: (n, f) => calls.kinds.push([n, f]),
  };
  const Sound = { sfx: (n, g) => calls.sfx.push(n), ready: false };
  const Debris = { kinds: { rock: { items: [] } } };   // as peças 3D do Kairos (só a lista das pedras)
`;
const API = `\n;({ STAGES, STAGE_ORDER, STAGE_ART, WALL_ART, SONGS, SFX, calls, W: RecifeWorld, reset: rcfWorldReset, DT, WALL_FACE,
  STAGE_RULES, Alvorada, Molhado, print: rcfFingerprint, edge: rcfEdge, SHELL: RCF_SHELL, ROWS: RCF_ROWS, MAX: { fish: RCF_MAX_FISH,
  prints: RCF_MAX_PRINTS, grains: RCF_MAX_GRAINS, chips: RCF_MAX_CHIPS, scars: RCF_MAX_SCARS }, DECO: RCF_DECO, EBB: RCF_EBB, WARN: RCF_WARN, Debris })`;
const code = STUBS + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
const sandbox = { console, Math };
const S = vm.runInContext(code, vm.createContext(sandbox), { filename: 'recife-bundle.js' });
const st = S.STAGES.recife, W = S.W, RULE = S.STAGE_RULES.pvvTide;
const KINDS_AT_LOAD = S.calls.kinds.map(k => k[0]);

// contexto 2D falso; com `points`, anota cada ponto desenhado
function fakeCtx(points) {
  const grad = { addColorStop() {} };
  const note = (x, y) => points && points.push([x, y]);
  const rec = { moveTo: note, lineTo: note, fillRect: (x, y, w, h) => { note(x, y); note(x + w, y + h); } };
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (points && k in rec) return rec[k];
      return (...a) => (String(k).startsWith('create') ? grad : String(k) === 'measureText' ? { width: 10 } : undefined);
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}
function fakeAudio() {
  const freqs = [];
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const node = () => ({ connect() {}, start() {}, stop() {}, frequency: param(), gain: param(), detune: param(), Q: param(), pan: param(), buffer: null, playbackRate: param(), type: '' });
  const ac = new Proxy({}, {
    get: (t, k) => {
      if (k === 'createBuffer') return (c, len) => ({ getChannelData: () => new Float32Array(len) });
      if (k === 'currentTime') return 0;
      if (k === 'sampleRate') return 8000;
      if (k === 'createOscillator') return () => { const n = node(); n.frequency.setValueAtTime = v => freqs.push(v); return n; };
      return node;
    },
  });
  return { ac, nb: { duration: 2 }, bb: { duration: 2 }, SR: 8000, R: () => 0.5, mus: {}, sfx: {}, ks: {}, freqs };
}

const V = { x: 0, y: 0, w: 1920, h: 1080 };
const CAMS = {
  padrao: { x: 0, y: -162, s: 2, ox: 0, oy: 0, rot: 0 },
  aberta: { x: 0, y: -361, s: 0.9, ox: 0, oy: 0, rot: 0 },
  parede: { x: 700, y: -203, s: 1.6, ox: 4, oy: -3, rot: 0.01 },
};
const cloth = () => ({ ready: true, cols: 1, rows: 2, x: new Float32Array(2), y: new Float32Array(2), px: new Float32Array(2), py: new Float32Array(2) });
const skel = (x, down = true) => ({ fF: [x + 12, down ? 0 : -40], fB: [x - 12, down ? 0 : -40] });
const ruleS = (level = 0, mark = 0) => ({ level, mark, guard: [0, 0] });
const makeG = (o = {}) => ({
  M: { hitstop: 0, round: 1, wins: [0, 0], winsNeeded: 2, timer: 99 * 60, training: false, ruleId: 'pvvTide', ruleS: ruleS(o.level || 0, o.mark || 0),
    fighters: [{ x: -300, y: 0, vx: 0, vy: 0, face: 1 }, { x: 300, y: 0, vx: 0, vy: 0, face: -1 }], ...(o.M || {}) },
  views: [{ cloths: [cloth()], S: skel(-300) }, { cloths: [cloth()], S: skel(300) }], cam: CAMS.padrao, frame: 0, time: 0,
});
const run = (G, n) => { for (let i = 0; i < n; i++) { st.step(S.DT, G); G.frame++; } };
const hit = (o = {}) => ({ type: 'hit', px: 120, py: -110, big: 2, dir: 1, ko: false, ...o });
const clearCalls = () => { for (const k in S.calls) if (k !== 'kinds') S.calls[k].length = 0; };
const fresh = (o) => { S.reset(); S.Alvorada.fixed = null; clearCalls(); const G = makeG(o); run(G, 1); clearCalls(); return G; };
const setLevel = (G, L, mark) => { G.M.ruleS.level = L; G.M.ruleS.mark = mark !== undefined ? mark : Math.floor(L * 4 + 1e-9); };
function allFinite(v, at = 'mundo') {
  if (typeof v === 'number') { assert.ok(Number.isFinite(v), `valor não finito em ${at}: ${v}`); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => allFinite(x, `${at}[${i}]`)); return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) allFinite(v[k], `${at}.${k}`);
}
// anda com o lutador 0 para a direita: os pés se alternam no chão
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
test('registro: campos, regra, ordem, funções e scripts entre o Kairos e a interface', () => {
  assert.equal(st.id, 'recife');
  assert.equal(st.name, 'Recife na Maré Baixa');
  assert.equal(st.glyph, '礁');
  assert.equal(st.rule, 'pvvTide');
  assert.equal(st.sky.length, 2);
  assert.equal(st.ink.length, 3);
  assert.ok(S.STAGE_ORDER.includes('recife'));
  assert.equal(typeof S.STAGE_ART.recife, 'function');
  assert.equal(typeof S.WALL_ART.recife, 'function');
  for (const fn of ['art', 'wall', 'floor', 'front', 'step', 'onEvent', 'reset']) assert.equal(typeof st[fn], 'function', fn);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const at = f => html.indexOf(`src="${f}"`);
  for (const f of OWN) {
    assert.ok(at(f) > 0, `${f} no index.html`);
    assert.ok(at(f) > at('src/v4/kairos.js'), `${f} depois do Kairos`);
    assert.ok(at(f) < at('src/ui/kit.js'), `${f} antes da interface`);
  }
  for (let i = 1; i < OWN.length; i++) assert.ok(at(OWN[i - 1]) < at(OWN[i]), 'mundo, arte, chão, registro');
  const sim = simFiles();
  for (const f of OWN) assert.ok(!sim.includes(f), `${f} fora da simulação`);
});

// 2. forma própria
test('a craca do Kairos é registrada ao carregar', () => {
  assert.ok(KINDS_AT_LOAD.includes('rcfShell'));
  assert.equal(typeof S.calls.kinds.find(k => k[0] === 'rcfShell')[1], 'function');
});

// 3. música e sons
test('música própria: 96 bpm em ré, voz própria; a zabumba dobra com a vida baixa e o pífano só toca com o sol', () => {
  const M = S.SONGS.recife;
  assert.equal(M.bpm, 96);
  assert.equal(typeof M.voice, 'function');
  assert.ok([73.42, 146.83, 293.66].some(f => Math.abs(M.root - f) < 0.01), 'ré');
  assert.ok(Array.isArray(M.melody) && M.melody.length >= 2);
  for (const ph of M.melody) for (const f of ph) assert.ok(f > 60 && f < 5000, `nota ${f}`);
  for (const f of M.drone) assert.ok(f > 20 && f < 200);
  const play = I => {
    const X = fakeAudio(), bus = {};
    const music = { song: M, intensity: I, bus: () => bus, drone() {} };
    for (let bar = 0; bar < 4; bar++) for (let i = 0; i < 16; i++) M.voice(X, 1 + bar, i, bar, I, bus, music);
    return X.freqs;
  };
  const zab = fr => fr.filter(f => f === 96).length, fife = fr => fr.filter(f => f > 500 && f < 1000).length;
  sandbox.G = undefined;
  const calm = play(1), hot = play(2), intro = play(0);
  assert.ok(calm.length > 0 && zab(calm) > 0, 'toca');
  assert.ok(zab(hot) > zab(calm), 'a zabumba dobra com a vida baixa');
  assert.equal(zab(intro), 0, 'na apresentação só o violão');
  assert.equal(fife(calm), 0, 'sem sol, sem pífano');
  sandbox.G = { stage: { id: 'recife' }, M: { round: 3, timer: 1000, wins: [1, 1], winsNeeded: 2 } };
  assert.ok(fife(play(1)) > 0, 'com o sol o pífano entra');
  sandbox.G = undefined;
});

test('sons do cenário: os oito existem e rodam sem erro', () => {
  const names = Object.keys(S.SFX).filter(k => k.startsWith('rcf'));
  for (const n of ['rcfStep', 'rcfWade', 'rcfSplash', 'rcfShell', 'rcfFish', 'rcfTideMark', 'rcfEbb', 'rcfSwell']) assert.ok(names.includes(n), n);
  const X = fakeAudio();
  for (const n of names) S.SFX[n](X, 1, 1);
});

// 4. desenho
test('art, wall, floor e front rodam no contexto falso em três câmeras, em três momentos do Relógio e no cartão', () => {
  const G = fresh();
  const ctx = fakeCtx();
  st.art(ctx, CAMS.padrao, { x: 10, y: 20, w: 640, h: 360 }, 3, st); // cartão: câmera que não é a da luta
  for (const k of [0, 0.5, 1]) {
    S.Alvorada.fixed = k;
    for (const [L, cam] of [[0, CAMS.padrao], [0.4, CAMS.aberta], [1, CAMS.parede]]) {
      setLevel(G, L); G.cam = cam;
      run(G, 4);
      st.art(ctx, cam, V, 3, st);
      for (const s of [-1, 1]) st.wall(ctx, s, s * S.WALL_FACE, 3, st.ink);
      st.floor(ctx, 3, cam, V);
      st.front(ctx, 3, cam, V, { time: 3, cam, V, alpha: 0.5 });
    }
  }
  S.Alvorada.fixed = null;
  walk(G, 6);
  st.onEvent(hit({ ko: true }), G);
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -120 }, G);
  st.onEvent({ type: 'groundBounce', x: 40, y: 0, slot: 1, v: 1400 }, G);
  run(G, 90);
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
    () => ({ type: 'groundBounce', x: (R() - 0.5) * 1800, y: 0, v: 1400, slot: 1 }),
    () => ({ type: 'koLand', x: (R() - 0.5) * 1800, y: 0, v: 900, slot: 0 }),
    () => ({ type: 'land', x: (R() - 0.5) * 1800, y: 0, v: R() * 2600, slot: 0 }),
    () => ({ type: 'jump', x: (R() - 0.5) * 1800, y: 0, slot: 1 }),
    () => ({ type: 'dash', x: (R() - 0.5) * 1800, y: 0, slot: 0, dir: 1, face: 1 }),
    () => ({ type: 'cineFinal', px: (R() - 0.5) * 1000, py: -100 }),
    () => ({ type: 'pvvTideMark', mark: 1 + ((R() * 4) | 0), level: 0.5, x: 0, y: 0, slot: 0 }),
    () => ({ type: 'superFlash', slot: 0, x: 0, y: 0 }), () => ({ type: 'roundStart', round: 2 }), () => ({ type: 'desconhecido' }),
  ];
  const max = { fish: 0, prints: 0, grains: 0, chips: 0, scars: 0, drops: 0 };
  let seen = 0;
  for (let i = 0; i < 3600; i++) {
    if (R() < 0.06) st.onEvent(kinds[(R() * kinds.length) | 0](), G);
    setLevel(G, (i % 1200) / 1200);
    const F = G.M.fighters[0];
    F.x = Math.sin(i * 0.01) * 900; F.vx = Math.cos(i * 0.01) * 540; F.y = i % 300 < 40 ? -200 : 0;
    G.views[0].S = { fF: [F.x + 12, (i >> 3) % 2 ? F.y : F.y - 30], fB: [F.x - 12, (i >> 3) % 2 ? F.y - 30 : F.y] };
    G.M.hitstop = R() < 0.05 ? 3 : 0;
    st.step(S.DT, G); G.frame++;
    max.fish = Math.max(max.fish, W.fish.length); max.prints = Math.max(max.prints, W.prints.length);
    max.grains = Math.max(max.grains, W.grains.length); max.chips = Math.max(max.chips, W.chips.length);
    max.scars = Math.max(max.scars, W.scars[-1].length, W.scars[1].length); max.drops = Math.max(max.drops, W.agua.count().drops);
    if (W.schools.some(s => s.seen > 0.5)) seen++;
  }
  allFinite(JSON.parse(S.print()), 'impressão');
  allFinite(W.fish.map(f => [f.x, f.y, f.vx, f.vy]));
  allFinite(W.crabs.map(c => [c.x, c.t, c.leg]));
  allFinite(Array.from(W.agua.h).concat(Array.from(W.agua.v)), 'espelho');
  assert.ok(max.fish <= S.MAX.fish && S.MAX.fish <= 36, `peixes: ${max.fish}`);
  assert.ok(max.prints <= S.MAX.prints && S.MAX.prints <= 40, `pegadas: ${max.prints}`);
  assert.ok(max.drops <= 80, `respingos: ${max.drops}`);
  assert.ok(max.grains <= S.MAX.grains && max.chips <= S.MAX.chips && max.scars <= S.MAX.scars);
  assert.ok(max.prints >= 20 && seen > 100 && max.chips > 0, 'pegadas, peixes e cracas apareceram de verdade');
});

// 6. reações
test('golpe forte no seco: areia levantada e caranguejos correndo para a toca; golpe leve não muda nada', () => {
  const G = fresh();
  run(G, 10);
  const before = S.print();
  st.onEvent(hit({ big: 0 }), G); st.onEvent(hit({ big: 1 }), G);
  assert.equal(S.print(), before, 'golpe leve não muda nada');
  assert.equal(S.calls.sfx.length + S.calls.debris.length, 0);
  const near = W.crabs.reduce((a, c) => (Math.abs(c.x - 120) < Math.abs(a.x - 120) ? c : a));
  near.st = 'out';
  st.onEvent(hit({ big: 2, px: near.x + 40 }), G);
  assert.equal(near.st, 'run', 'o caranguejo perto corre');
  assert.ok(W.grains.length >= 10, 'areia levantada');
  run(G, 90);
  assert.equal(near.st, 'in', 'chegou na toca');
  assert.ok(Math.abs(near.x - near.hx) < 1);
});

test('golpe forte na água: respingo em vez de areia, e o cardume foge', () => {
  const G = fresh();
  setLevel(G, 0.5); run(G, 200);
  const school = W.schools.find(s => s.seen > 0.5);
  assert.ok(school, 'há um cardume visível na água');
  const e0 = W.agua.energy(), n0 = W.grains.length;
  st.onEvent(hit({ big: 2, px: school.cx + 60 }), G);
  assert.ok(W.agua.energy() > e0 && W.agua.count().drops > 0, 'respingou');
  assert.equal(W.grains.length, n0, 'sem areia na água');
  assert.ok(school.fear > 0.9 && Math.sign(school.vx) === -1, 'foge para longe do golpe');
  assert.ok(S.calls.sfx.includes('rcfSplash') && S.calls.sfx.includes('rcfFish'));
});

for (const side of [-1, 1]) {
  test(`quique na parede (${side > 0 ? 'direita' : 'esquerda'}): o bloco de recife solta cracas`, () => {
    const G = fresh();
    st.onEvent({ type: 'wallBounce', side, x: side * 960, y: -160 }, G);
    assert.ok(W.chips.length >= 5 && W.chips.every(c => Math.sign(c.x) === side), 'lascas do lado certo');
    assert.equal(W.scars[side].length, 1); assert.equal(W.scars[-side].length, 0);
    const shells = S.calls.debris.filter(c => c[0] === S.SHELL);
    assert.equal(shells.length, 1, 'peças 3D de craca');
    const o = shells[0][4];
    assert.ok(o.size <= 4 && o.z <= 6 && o.vz <= 20, `do tamanho das cracas pintadas e rente ao plano da luta: ${JSON.stringify(o)}`);
    assert.ok(Math.sin((o.dir * Math.PI) / 180) > 0 && Math.sign(Math.cos((o.dir * Math.PI) / 180)) === -side, 'caem para baixo e para fora do bloco');
    assert.equal(typeof o.onLand, 'function', 'afundam na água');
    assert.ok(S.calls.sfx.includes('rcfShell'));
    run(G, 120);
    assert.ok(W.chips.every(c => c.rest || c.y < c.floor), 'as lascas caem e assentam');
  });
}

test('cracas e pedra soltas pegam a luz do momento e afundam na água', () => {
  const G = fresh();
  const lum = c => c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;
  const at = k => { S.Alvorada.fixed = k; run(G, 2); clearCalls(); st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -160 }, G); return { ink: st.ink.slice(), shell: S.calls.debris.find(c => c[0] === S.SHELL)[4].colors }; };
  const noite = at(0), dia = at(1);
  S.Alvorada.fixed = null;
  assert.ok(lum(noite.ink) < lum(dia.ink) * 0.75, `pedra do Kairos (stage.ink) mais escura de noite: ${noite.ink} contra ${dia.ink}`);
  assert.ok(noite.shell.every(c => Array.isArray(c) && lum(c) < 150), `cracas de noite sem o creme aceso: ${JSON.stringify(noite.shell)}`);
  assert.ok(Math.max(...noite.shell.map(lum)) < Math.max(...dia.shell.map(lum)), 'de dia mais claras');
  const land = S.calls.debris.find(c => c[0] === S.SHELL)[4].onLand;
  setLevel(G, 0.9); run(G, 30);
  const molhada = { age: 0.2, life: 1.5 }, seca = { age: 0.2, life: 1.5 };
  const e0 = W.agua.energy();
  land(940, molhada);
  assert.equal(molhada.age, molhada.life, 'na água a craca afunda');
  assert.ok(W.agua.energy() > e0, 'com um respingo');
  setLevel(G, 0); run(G, 400);
  land(0, seca);
  assert.equal(seca.age, 0.2, 'na areia fica');
});

test('as pedras automáticas do Kairos no quique viram lascas de arenito rentes ao plano da luta e afundam', () => {
  const G = fresh();
  const rocks = S.Debris.kinds.rock.items;
  rocks.length = 0;
  const pedra = (x, o = {}) => ({ x, y: 300, z: 40, vx: -300, vy: 200, vz: 300, size: 12, age: 0, life: 1.5, onLand: null, ...o });
  const antiga = pedra(900);
  rocks.push(antiga);
  st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -160 }, G);
  const nova = pedra(986), outroLado = pedra(-600);   // o Kairos põe as dele depois do onEvent do cenário
  rocks.push(nova, outroLado);
  run(G, 1);
  assert.ok(nova.size <= 5.5 && nova.z <= 4 && nova.vz <= 20, `lasca pequena e rente: ${JSON.stringify(nova)}`);
  assert.equal(typeof nova.onLand, 'function', 'afunda na água');
  assert.equal(antiga.size, 12, 'a que já existia fica como estava');
  assert.equal(outroLado.size, 12, 'só as do lado da parede');
  run(G, 1);
  assert.ok(nova.size > 4, 'mexe uma vez só');
  // quique no chão dentro d'água: as pedras daquele ponto somem (o respingo é a reação); no seco ficam
  rocks.length = 0;
  setLevel(G, 0.9); run(G, 60);
  st.onEvent({ type: 'groundBounce', x: -900, y: 0, slot: 1, v: 1500 }, G);
  const n1 = pedra(-900), longe = pedra(300);
  rocks.push(n1, longe);
  run(G, 1);
  assert.equal(n1.age, n1.life, 'pedra na água some');
  assert.equal(longe.age, 0, 'só as do ponto do quique');
  const G2 = fresh();
  rocks.length = 0;
  st.onEvent({ type: 'groundBounce', x: 0, y: 0, slot: 1, v: 1500 }, G2);
  const seca = pedra(0);
  rocks.push(seca);
  run(G2, 1);
  assert.ok(seca.age === 0 && seca.size === 12, 'no seco a pedra do motor fica');
  rocks.length = 0;
});

test('quique no chão: corpo jogado na água respinga e molha; no seco levanta areia', () => {
  const G = fresh();
  setLevel(G, 0.6); run(G, 60);
  st.onEvent({ type: 'groundBounce', x: -600, y: 0, slot: 1, v: 1500 }, G);
  assert.ok(W.agua.count().drops > 10 && W.agua.count().crowns > 0, 'respingo de corpo');
  assert.ok(S.Molhado.level(1) > 0.5, 'molhou o lutador');
  const G2 = fresh();
  st.onEvent({ type: 'groundBounce', x: 0, y: 0, slot: 1, v: 1500 }, G2);
  assert.ok(W.grains.length >= 15 && W.agua.count().drops === 0, 'areia, sem água');
});

for (const [nome, ev] of [['KO', hit({ ko: true })], ['supremo que nocauteia', { type: 'cineFinal', px: 80, py: -110, dir: 1, ko: true }]]) {
  test(`${nome}: a água recua de uma vez e volta numa onda mansa`, () => {
    const G = fresh();
    setLevel(G, 0.6); run(G, 60);
    assert.equal(W.level, 0.6);
    st.onEvent(ev, G);
    run(G, Math.round(S.EBB.out * 60) + 2);
    assert.ok(W.level < 0.6 * 0.2, `recuou: ${W.level}`);
    assert.ok(S.calls.sfx.includes('rcfEbb'));
    run(G, Math.round(S.EBB.hold * 60) + 30);
    assert.ok(W.level > 0.6 * 0.15 && W.level < 0.6, 'voltando');
    assert.ok(S.calls.sfx.includes('rcfSwell'), 'som da onda que volta');
    run(G, Math.round(S.EBB.back * 60) + 5);
    assert.equal(W.level, 0.6, 'de volta ao nível da regra');
    assert.equal(W.ebb, null);
  });
}

test('supremo que não nocauteia: sem refluxo, a água desenhada fica no nível da regra (que segue freando)', () => {
  const G = fresh({ level: 0.8 });
  setLevel(G, 0.8, 3); run(G, 150);
  st.onEvent({ type: 'cineFinal', px: 80, py: -110, dir: 1, ko: false, target: 1 }, G);
  assert.equal(W.ebb, null, 'nada de refluxo');
  for (let f = 0; f < 240; f++) {
    run(G, 1);
    assert.equal(W.level, G.M.ruleS.level, `quadro ${f}: desenhado ${W.level} contra a regra ${G.M.ruleS.level}`);
    for (const x of [-900, -500, 0, 500, 900]) assert.ok(Math.abs(W.agua.depth(x) - RULE.depth(G.M.ruleS.level, x)) < 1e-9, `fundura em x=${x}`);
  }
});

test('round novo já em luta (skipIntro: demonstração e ?skip): a água desenhada vai direto ao nível da regra', () => {
  const G = fresh({ M: { phase: 'fight' } });
  setLevel(G, 0.95, 3); run(G, 400);
  assert.equal(W.level, 0.95);
  G.M.ruleS = ruleS(0.002, 0);   // startRound: estado novo da regra e beginFight na hora, sem roundStart
  run(G, 1);
  assert.equal(W.level, 0.002, 'sem dreno de 1,4 s com a regra já agindo');
  assert.equal(W.trans, false);
  // KO no round anterior, refluxo ainda correndo quando o round novo começa já em luta: acaba ali
  setLevel(G, 0.7, 2); run(G, 30);
  st.onEvent(hit({ ko: true }), G);
  run(G, 20);
  assert.ok(W.ebb, 'refluxo do KO');
  G.M.ruleS = ruleS(0.01, 0);
  run(G, 1);
  assert.equal(W.ebb, null, 'o refluxo acaba com o round novo');
  assert.equal(W.level, 0.01);
});

test('marca da maré (pvvTideMark): ondulação nas pontas, régua acesa e o búzio', () => {
  const G = fresh();
  setLevel(G, 0.25, 1); run(G, 30);
  const e0 = W.agua.energy();
  st.onEvent({ type: 'pvvTideMark', mark: 1, level: 0.25, x: 0, y: 0, slot: 0 }, G);
  assert.equal(W.flash, 1);
  assert.ok(W.agua.energy() > e0);
  assert.ok(S.calls.sfx.includes('rcfTideMark'));
  run(G, 120);
  assert.ok(W.flash < 0.1, 'a régua apaga');
});

test('aviso um segundo antes de cada marca: a ondulação entra pelas pontas e a seta da régua pisca', () => {
  const G = fresh();
  setLevel(G, 0.25 - 80 / 4200, 0); run(G, 2);
  assert.equal(W.warn, 0, 'longe da marca, sem aviso');
  setLevel(G, 0.25 - (S.WARN - 1) / 4200, 0); run(G, 1);
  assert.ok(W.warn > 0.9 && W.swell && W.swell.mark === 1, 'aviso a 60 quadros');
  assert.ok(S.calls.sfx.includes('rcfSwell'));
  const ctx = fakeCtx();
  G.cam = CAMS.padrao;
  st.floor(ctx, 1, CAMS.padrao, V); st.front(ctx, 1, CAMS.padrao, V, {});
  assert.ok(W.drawn.ruler > 0 && W.drawn.preview > 0, 'régua e aviso no chão desenhados');
});

// 7. hitstop e reset
test('hitstop congela o mundo e a água; reset devolve a impressão digital do começo', () => {
  S.reset();
  const start = S.print();
  const G = makeG({ level: 0.3 });
  run(G, 30);
  st.onEvent(hit({ big: 2 }), G);
  run(G, 2);
  const frozen = makeG({ level: 0.3, M: { hitstop: 5 } });
  frozen.M.fighters = G.M.fighters; frozen.M = Object.assign(G.M, { hitstop: 5 });
  const before = S.print();
  run(frozen, 20);
  assert.equal(S.print(), before, 'nada se mexe no hitstop');
  G.M.hitstop = 0;
  run(G, 3);
  assert.notEqual(S.print(), before);
  walk(G, 8);
  st.onEvent(hit({ ko: true }), G); st.onEvent({ type: 'wallBounce', side: -1, x: -960, y: -60 }, G);
  run(G, 200);
  st.reset();
  assert.equal(S.print(), start, 'mesma impressão digital do começo');
});

test('mesma sequência, mesmo mundo (semente própria, sem Math.random)', () => {
  const play = () => {
    const G = fresh({ level: 0.2 });
    run(G, 40); st.onEvent(hit(), G); walk(G, 6); st.onEvent({ type: 'wallBounce', side: 1, x: 960, y: -60 }, G); run(G, 40);
    setLevel(G, 0.5); st.onEvent(hit({ ko: true }), G); run(G, 200);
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
test('sem regra (G.M.ruleS nulo): roda sem erro, a água de enfeite fica junto às paredes e nenhum aviso é desenhado', () => {
  const G = fresh();
  G.M.ruleS = null; G.M.ruleId = null;
  run(G, 600);
  assert.ok(W.level <= S.DECO + 0.02, `nível de enfeite: ${W.level}`);
  assert.equal(W.agua.depth(0), 0, 'o centro seco');
  assert.equal(W.agua.depth(700), 0, 'o banco seco');
  assert.ok(W.agua.depth(-1200) > 0, 'um fio d\'água além das paredes');
  W.drawn.ruler = W.drawn.preview = 0;
  const ctx = fakeCtx();
  for (const cam of Object.values(CAMS)) {
    G.cam = cam;
    st.art(ctx, cam, V, 3, st); st.floor(ctx, 3, cam, V); st.front(ctx, 3, cam, V, {});
    st.onEvent({ type: 'pvvTideMark', mark: 1, level: 0.25, x: 0, y: 0, slot: 0 }, G);
    run(G, 30);
  }
  assert.equal(W.drawn.ruler, 0, 'sem régua');
  assert.equal(W.drawn.preview, 0, 'sem aviso no chão');
  assert.equal(W.warn, 0);
  // outra regra forçada no recife (?regra=pvvList): a Maré não é desenhada
  G.M.ruleId = 'pvvList'; G.M.ruleS = { t: 0, a: 0, rail: [3, 3], cool: [0, 0], ob: [0, 0], safe: [0, 0], guard: [0, 0] };
  run(G, 30);
  assert.ok(W.level <= S.DECO + 0.02 && !W.ruled);
});

// 9. próprio do recife
test('a linha d\'água desenhada em cada x bate com d(x) da regra (as pontas enchem antes do centro)', () => {
  const G = fresh();
  const xs = [-1300, -986, -900, -700, -500, -300, -100, 0, 150, 400, 650, 900, 986, 1300];
  for (const L of [0, 0.1, 0.2, 0.25, 0.35, 0.5, 0.75, 1]) {
    setLevel(G, L); run(G, 90);
    assert.equal(W.level, L);
    for (const x of xs) {
      const d = RULE.depth(L, x), A = W.agua;
      assert.ok(Math.abs(A.depth(x) - d) < 1e-9, `fundura em x=${x}, nível ${L}: ${A.depth(x)} contra ${d}`);
      if (d <= 0) assert.equal(A.surfaceY(x), A.y, `seco em x=${x}`);
      else assert.ok(A.surfaceY(x) < A.y, `água em x=${x}`);
    }
    if (L > 0 && L < 0.346) assert.ok(RULE.depth(L, 950) > 0 && RULE.depth(L, 0) === 0, 'pontas antes do centro');
    // a beira desenhada (onde a água começa) é a da regra
    const e = S.edge(L);
    if (e > 5 && e < 990) { assert.ok(W.agua.depth(e + 3) > 0); assert.equal(W.agua.depth(e - 3), 0); }
  }
  // e a linha d'água desenhada de verdade (drawFront): nenhum ponto da água fora de onde d(x) > 0
  setLevel(G, 0.2); run(G, 120);
  const pts = [];
  W.agua.drawFront(fakeCtx(pts), CAMS.aberta, V, 1, 1);
  const water = pts.filter(([x, y]) => y < -1 && Math.abs(x) < 1000);
  assert.ok(water.length > 10, 'desenhou a linha');
  for (const [x] of water) assert.ok(RULE.depth(0.2, x) > 0 || RULE.depth(0.2, x + 30) > 0 || RULE.depth(0.2, x - 30) > 0, `linha d'água em x=${x.toFixed(0)} onde a regra diz seco`);
});

test('a água do fundo sobe com a maré e cobre o recife; round novo esvazia devagar', () => {
  const G = fresh();
  const yw = L => S.ROWS.map(r => r.water(L));
  assert.ok(yw(1).every((y, i) => y < yw(0)[i]), 'mais alta com a maré cheia');
  assert.ok(S.ROWS[0].rows.every(R => R.top > yw(1)[0]), 'a laje baixa some na cheia');
  setLevel(G, 0.9); run(G, 400);
  G.M.ruleS = ruleS(0, 0); G.M.phase = 'intro';   // apresentação do round: a regra ainda parada
  st.onEvent({ type: 'roundStart', round: 2 }, G);
  run(G, 10);
  assert.ok(W.level > 0.5, 'não some de uma vez');
  run(G, 120);
  assert.equal(W.level, 0, 'chegou ao nível do round novo');
});

test('pegadas no seco, uma por pisada, e a água que chega as apaga', () => {
  const G = fresh();
  G.M.fighters[0].x = -150;
  walk(G, 8);
  const n = W.prints.length;
  assert.ok(n >= 6 && n <= 9, `uma por pisada: ${n}`);
  run(G, 300);
  assert.equal(W.prints.length, n, 'ficam no seco');
  setLevel(G, 1); run(G, 30);
  assert.ok(W.prints.length > 0 && W.prints.some(p => p.wash > 0), 'a água chegando começa a apagar');
  run(G, 120);
  assert.equal(W.prints.length, 0, 'a maré apagou');
});
