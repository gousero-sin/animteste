// Holy: a vista. As três rodas 3D onde a simulação as põe, as asas e as abas da estola, as poses, os efeitos com e sem
// WebGL e com e sem Kairos, a cinemática do supremo, os sons, o HUD e o boneco da seleção.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const FX = ['holy', 'holy-combo', 'holy-cine', 'holy-extra'].map(f => `src/fx/${f}.js`);
const MOVES_JS = ['holy', 'holy-special', 'holy-plus', 'holy-combos', 'holy-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const DRAW_JS = ['holy-rig', 'holy', 'holy-motion', 'holy-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const FX_JS = FX.map(read).join('\n'), SFX_JS = read('src/audio/sfx-holy.js');
const MX = ['src/v4/relevo.js', 'src/matrix/mx-shaders.js', 'src/matrix/mx-kit.js', 'src/matrix/mx-view.js'];

function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    n: 0, canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(...a) { check(...a); return grad(); }, createRadialGradient(...a) { check(...a); return grad(); },
    moveTo(...a) { check(...a); }, lineTo(...a) { check(...a); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a, b) { check(x, y, r, a, b); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, a, b, c) { check(x, y, rx, ry, a, b, c); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    transform(...a) { check(...a); }, translate(...a) { check(...a); }, rotate(a) { check(a); }, scale(...a) { check(...a); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
    fill() { target.n++; }, stroke() { target.n++; },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}

function viewCtx({ kairos = false, gl = true } = {}) {
  const calls = { sound: [], warn: [] }, noop = new Proxy({}, { get: () => () => {} });
  const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris|relevo)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => calls.warn.push(a.map(x => (x && x.stack) || String(x)).join(' ')) }, location: { search: '?motor=5' }, URLSearchParams, performance,
    Particles: { spawn() {}, burst() {} }, PT: {}, Camera: { shake() {}, kick() {} }, ScreenFX: noop, Music: { duck() {} }, Decals: noop,
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 } }, Sound: { sfx(n, v = 1) { assert.ok(Number.isFinite(v), `volume de ${n}`); calls.sound.push(n); } },
    FXP: { moves: {}, hitTypes: {}, events: {}, wallBounce() {} }, Supreme: { extra: {} }, MVFX_SFX: {}, ELEMENT_SFX: {} });
  if (kairos) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  const run = f => new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  for (const f of ['src/vendor/three.min.js', ...simFiles(), ...MX, ...views, 'src/fx/effects.js', ...FX]) run(f);
  const K = new vm.Script(`({ THREE: typeof THREE !== 'undefined' ? THREE : globalThis.THREE, buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, setState, IN, drawFighter, drawShadow, FXD, FXP, Effects, Supreme,
    MVFX_SFX, MatrixView, MXV_ACTORS, MXK, mxAll, mxSlice: typeof mxSlice === 'function' ? mxSlice : null, bhWake, bhW: F => F.bhW, pisoY })`).runInContext(ctx);
  K.buildRoster(); K.MatrixView.buildScene(K.THREE); K.MatrixView.gl = gl;
  calls.warn.length = 0;   // o aviso de versão do Three.js
  return Object.assign(K, { calls });
}
const K = viewCtx(), I = K.IN;

function scene(X = K, p2 = 'tide', dist = 700, p1 = 'holy') {
  X.MatrixView.reset(); X.Effects.clear();
  const M = X.createMatch({ p1, p2, seed: 5, skipIntro: true }), [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2;
  const G = { M, views: M.fighters.map((F, i) => X.makeFighterView(F, i)), frame: 0, alpha: 1, cam: { x: 0, y: -200, s: 1, ox: 640, oy: 520 } };
  const step = (a = 0, b = 0) => {
    X.stepMatch(M, [a, b]); G.frame++;
    for (const e of M.events) if (e.type === 'hit') G.views[e.target].impulse(e, e.dmg);
    G.views.forEach((v, i) => v.step(M.fighters[i], M.hitstop > 0));
    X.MatrixView.step(1 / 60, G);
    for (const v of G.views) X.MatrixView.stepBody(v, M.fighters[v.slot], X.MatrixView.ctx(G));
    X.MatrixView.place(G, 1, G.views.map(v => v.S));
  };
  return { M, A, B, G, views: G.views, step };
}
const finite3D = (V, label) => V.scene.traverse(o => {
  assert.ok([...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()].every(Number.isFinite), `${label}: transformação`);
});

test('as três rodas ficam onde a simulação diz, paradas, acordando e dormindo; e acordam uma por vez', () => {
  const { M, A, step, views } = scene();
  for (let i = 0; i < 30; i++) step();
  for (let i = 0; i < 3; i++) { K.bhWake(M, A, i, [0, 45, 90][i]); for (let k = 0; k < 40; k++) step(); finite3D(K.MatrixView, `roda ${i}`); }
  const lb = K.CHARS.holy.look.hudLabel(M, A).text;
  assert.match(lb, /CORO PRONTO/);
  // a raiz 3D da entidade cai no ponto da simulação (y espelhado)
  for (const E of K.mxAll(M)) { const p = K.MatrixView.poseOf(E).p; assert.ok(Math.hypot(p.x - E.x, p.y + E.y, p.z - E.z) < 1e-6); }
  for (let k = 0; k < 420; k++) step();
  assert.match(K.CHARS.holy.look.hudLabel(M, A).text, /DORMINDO/);
  assert.deepEqual(K.calls.warn, []);
  assert.equal(views[0].wounds.length, 0, 'porcelana não sangra');
});

test('corpo: andar, correr, pular, bloquear e apanhar só desenham valores finitos', () => {
  const { A, B, G, M, step, views } = scene(K, 'kane', 900), c = mockCtx();
  const seq = [[40, I.RIGHT], [40, I.LEFT], [6, I.RIGHT], [4, 0], [40, I.RIGHT], [30, 0], [4, I.UP], [40, I.RIGHT], [40, I.DOWN], [40, I.BLOCK || 0]];
  for (const [n, inp] of seq) for (let i = 0; i < n; i++) { step(inp, 0); K.drawShadow(c, views[0].S); K.drawFighter(c, views[0], views[0].S, { time: i / 60, frame: i, alpha: 1, M }); }
  A.x = 0; B.x = 90;
  for (const id of ['L1', 'H', 'HU']) { K.startMove(M, B, id, 0); for (let i = 0; i < 60; i++) { step(); K.drawFighter(c, views[0], views[0].S, { time: i / 60, frame: i, alpha: 1, M }); } }
  assert.ok(c.n > 5000); void G;
});

test('uma partida inteira de CPU contra CPU e contra si mesmo desenha com pano e penas no limite', () => {
  for (const p2 of ['ronin', 'holy']) {
    const { M, G, views, step } = scene(K, p2, 500), ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')], c = mockCtx(), look = K.CHARS.holy.look;
    for (let f = 0; f < 2400 && M.phase !== 'matchEnd'; f++) {
      step(K.aiInput(ai[0], M), K.aiInput(ai[1], M));
      for (const n of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(views[0].S[n].every(Number.isFinite), `${n} ${f}`);
      if (f % 9 === 0) {
        views.forEach((v, i) => { if (M.fighters[i].char === 'holy') { K.drawFighter(c, v, v.S, { time: f / 60, frame: f, alpha: 1, M }); look.hudDraw(c, M, M.fighters[i], { x: 20, y: 60, w: 300, h: 18, K: 1, side: i }); assert.ok(look.hudLabel(M, M.fighters[i]).text); } });
        K.MatrixView.drawMarks(c, G);
      }
    }
    finite3D(K.MatrixView, p2);
  }
  assert.deepEqual(K.calls.warn, []);
});

test('sem WebGL as rodas saem em traço, na luta e no menu', () => {
  const X = viewCtx({ gl: false }), { M, A, G, step, views } = scene(X), c = mockCtx();
  for (let i = 0; i < 3; i++) X.bhWake(M, A, i, 60 - 50 * i);
  for (let i = 0; i < 20; i++) step();
  const n = c.n; for (const l of ['back', 'front']) X.MatrixView.drawWire(c, G, G.cam, { w: 1280, h: 720 }, l);
  X.MatrixView.drawMarks(c, G); assert.ok(c.n > n + 6, 'nada em traço');
  X.drawFighter(c, views[0], views[0].S, { time: 1, frame: 60, alpha: 1, M });
});

test('o boneco da seleção (sem luta, env.M nulo) desenha todas as animações de cena', () => {
  for (const gl of [true, false]) {
    const X = gl ? K : viewCtx({ gl }), F = { char: 'holy', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0, hp: 1 };
    const view = X.makeFighterView(F, 0), ctx = mockCtx();
    for (const anim of Object.keys(X.CHARS.holy.anims).filter(a => /^(idle|intro|victory|timeLose|fid\.)/.test(a))) {
      F.anim = anim; F.af = 0; F.aseq++;
      for (let i = 0; i < 120; i++) { F.af++; view.step(F, false); if (i % 4 === 0) X.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
      assert.ok(view.S.head.every(Number.isFinite), anim);
    }
    assert.ok(ctx.n > 500);
  }
});

// ---------- efeitos ----------
function drawAll(X, G, seen) {
  const c = mockCtx();
  for (const e of X.Effects.list) {
    const d = X.FXD[e.type];
    assert.ok(d, `efeito sem desenho: ${e.type}`);
    seen.add(e.type);
    for (const k of [0, 0.25, 0.5, 0.75, 0.97]) { const age = k * e.life; if (d.step) d.step(e, age, G); d.draw(c, e, age, G); }
  }
  X.Effects.clear();
}
for (const [kairos, gl] of [[false, false], [true, true]]) test(`efeitos ${kairos ? 'com' : 'sem'} Kairos e ${gl ? 'com' : 'sem'} WebGL: impactos, os 49 golpes, eventos e a cinemática`, () => {
  const X = viewCtx({ kairos, gl }), seen = new Set(), called = new Set();
  for (const [n, fn] of Object.entries(X.FXP.hitTypes)) if (n.startsWith('bh')) {
    const { G } = scene(X);
    for (const [dir, big, dmg] of [[1, 0, 30], [-1, 2, 120]]) { fn(50, -110, dir, big, dmg); drawAll(X, G, seen); }
  }
  for (const id of Object.keys(X.CHARS.holy.moves)) for (const near of [1, 0]) {
    const { M, A, B, G, views, step } = scene(X, 'tide', near ? 120 : 460), mv = X.CHARS.holy.moves[id];
    const tick = () => {
      step();
      const cur = A.st === 'attack' && A.mv ? X.CHARS.holy.moves[A.mv] : null;
      if (cur && cur.ev) for (const e of cur.ev) if (e[0] === A.mf && X.FXP.moves[e[1]]) { X.FXP.moves[e[1]](A, views[0]); called.add(e[1]); }
      for (const e of M.events) if (X.FXP.events[e.type] && e.type.startsWith('bh')) { X.FXP.events[e.type](e, G); called.add(e.type); }
      if (X.FXP.moves['frame.holy']) X.FXP.moves['frame.holy'](A, views[0]);
    };
    tick(); A.meter = 100;
    if (id === 'HD') for (let i = 0; i < 3; i++) X.bhWake(M, A, i, 0);
    if (mv.air) { A.y = -190; X.setState(A, 'air'); }
    X.startMove(M, A, id, 0);
    for (let i = 0; i < 96; i++) { tick(); if (i % 9 === 4) drawAll(X, G, seen); }
    drawAll(X, G, seen); void B;
  }
  const { M, A, B, G, views, step } = scene(X); step();
  for (const n of ['land.holy', 'jump.holy', 'dash.holy']) if (X.FXP.moves[n]) X.FXP.moves[n](A, views[0], { v: 900 });
  drawAll(X, G, seen);
  for (const [t, e] of [['bhReady', {}], ['bhSleep', { i: 0, why: 'hurt' }], ['bhSleep', { i: 1, why: 'time' }], ['bhSig', { target: 1 }], ['bhAte', {}], ['bhBloom', {}]]) {
    X.FXP.events[t](Object.assign({ type: t, slot: 0, px: 40, py: -90 }, e), G); drawAll(X, G, seen);
  }
  // a cinemática inteira, dos dois lados
  for (const side of [1, -1]) {
    const S = scene(X, 'tide', 160 * side); S.step(); X.setState(S.A, 'idle'); S.A.meter = 100;
    X.startMove(S.M, S.A, 'X', 0);
    let max = 0; const c = mockCtx(), list = new Map();
    for (let f = 0; f < 420; f++) {
      S.step(); if (S.M.cine) max = Math.max(max, S.M.cine.f);
      for (const e of S.M.events) if (X.FXP.events[e.type] && e.type.startsWith('bh')) X.FXP.events[e.type](e, S.G);
      if (S.M.cine && f % 24 === 0) for (const [n, fn] of Object.entries(X.Supreme.extra)) if (n.startsWith('bhX')) fn({ name: n, o: {} }, S.G, S.A, S.B, S.views[0], S.views[1]);
      for (const e of X.Effects.list) { if (!list.has(e)) list.set(e, f); const age = (f - list.get(e)) / 60; if (age > e.life) continue; seen.add(e.type); const d = X.FXD[e.type]; if (d.step) d.step(e, age, S.G); if (f % 3 === 0) d.draw(c, e, age, S.G); }
      X.Effects.list.splice(0, X.Effects.list.length, ...X.Effects.list.filter(e => (f - list.get(e)) / 60 <= e.life));
    }
    assert.ok(max > 200, `a cinemática parou em ${max}`);
    if (gl) finite3D(X.MatrixView, 'supremo');
  }
  void B; void M;
  const mine = Object.keys(X.FXD).filter(n => n.startsWith('bh'));
  assert.deepEqual(mine.filter(n => !seen.has(n)), [], 'efeitos nunca nascidos');
  for (const n of ['bhWake', 'bhCutAt', 'bhChoir']) assert.ok(called.has(n), `${n} nunca saiu da simulação`);
  assert.deepEqual(X.calls.warn, []);
});

// ---------- auditoria ----------
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
test('todos os sons, impactos, efeitos de golpe e eventos referenciados existem', () => {
  const sfx = new Set(uniq(SFX_JS, /\b(bh\w+)\s*\(X/g)), all = MOVES_JS + FX_JS + DRAW_JS;
  for (const n of uniq(all, /(?:sfx: |Sound\.sfx\()'(bh\w+)'/g).concat(uniq(FX_JS, /: \['(bh\w+)', [\d.]+\]/g))) assert.ok(sfx.has(n), `som ausente: ${n}`);
  for (const mv of Object.values(K.CHARS.holy.moves)) {
    for (const h of mv.hits || []) if (/^bh/.test(h.fx || '')) assert.ok(K.FXP.hitTypes[h.fx], `impacto ausente: ${h.fx} (${mv.id})`);
    for (const e of mv.ev || []) if (/^bh/.test(e[1])) assert.ok(K.FXP.moves[e[1]] || K.MVFX_SFX[e[1]] || K.Supreme.extra[e[1]], `efeito ausente: ${e[1]} (${mv.id})`);
  }
  for (const n of uniq(MOVES_JS, /emit\(M, '(bh\w+)'/g)) assert.ok(K.FXP.events[n], `evento ausente: ${n}`);
});
test('pureza: a mecânica não usa acaso, relógio, tela nem trigonometria do JS; todo nome global com o prefixo', () => {
  const src = MOVES_JS.replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.', 'Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**', 'new Map']) assert.ok(!src.includes(bad), `mecânica: ${bad}`);
  for (const n of uniq(src + DRAW_JS + FX_JS + SFX_JS, /^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)) assert.match(n, /^(bh|BH|Bh)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.bh* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 }, ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-holy.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx), names = Object.keys(SFX).filter(k => k.startsWith('bh'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
