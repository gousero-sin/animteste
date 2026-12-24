// Emiscero, a vista: o corpo no motor 5.0, os atores 3D do furacão (Three.js no Node, sem WebGL) no lugar que a simulação
// diz, o traço 2D para quem não tem WebGL, os efeitos, a cinemática, os sons e o HUD.
// Rodar: node --test tests/emiscero-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const FX = ['', '-combo', '-cine', '-extra'].map(s => `src/fx/emiscero${s}.js`);
const MOVES_JS = ['', '-special', '-plus', '-combos', '-extra'].map(s => read(`src/moves/emiscero${s}.js`)).join('\n');
const FX_JS = FX.map(read).join('\n');
const DRAW_JS = ['-rig', '', '-motion', '-extra'].map(s => read(`src/fighters/draw-emiscero${s}.js`)).join('\n');
const SFX_JS = read('src/audio/sfx-emiscero.js');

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

function viewCtx(kairos = false) {
  const calls = { sound: [], warn: [] }, noop = new Proxy({}, { get: () => () => {} });
  const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|src\/matrix\/mx-(shaders|kit|view)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f));
  const con = { log() {}, error: console.error, warn: (...a) => calls.warn.push(a.map(x => (x && x.stack) || String(x)).join(' ')) };
  const ctx = vm.createContext({ console: con, location: { search: '?motor=5' }, URLSearchParams, performance: { now: () => 0 },
    Particles: { spawn() {}, burst() {} }, PT: {}, Camera: { x: 0, y: -200, s: 1, shake() {}, kick() {} }, ScreenFX: noop, Music: { duck() {} }, Decals: noop,
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 } }, Sound: { sfx(n, v = 1) { assert.ok(Number.isFinite(v), `volume de ${n}`); calls.sound.push(n); } },
    FXP: { moves: {}, hitTypes: {}, events: {}, wallBounce() {} }, Supreme: { extra: {} }, MVFX_SFX: {}, ELEMENT_SFX: {} });
  ctx.globalThis = ctx.self = ctx;
  if (kairos) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  const run = f => new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  run('src/vendor/three.min.js');
  for (const f of [...simFiles(), ...views, 'src/fx/effects.js', ...FX]) run(f);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, setState, IN, drawFighter, drawShadow, FXD, FXP, Effects, Supreme, MVFX_SFX, PROJ, THREE,
    V5: FighterViewV5, MOTION45, MatrixView, emsPlant, emsTor, emsSetLevel, mxAll, mxKill, mxOf, EMS_R, EMS_X, EMS_DEF, MXV: typeof MXV !== 'undefined' ? MXV : null })`).runInContext(ctx);
  K.buildRoster();
  K.MatrixView.buildScene(K.THREE);
  return Object.assign(K, { calls, setG(G) { ctx.G = G || undefined; } });
}
const K = viewCtx(), I = K.IN;
const C = K.CHARS.emiscero;

function scene(p2 = 'tide', dist = 500, X = K, seed = 5) {
  const M = X.createMatch({ p1: 'emiscero', p2, seed, skipIntro: true }), [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2;
  const views = M.fighters.map((F, i) => X.makeFighterView(F, i)), G = { M, views, frame: 0, alpha: 1, cam: { x: 0, y: -200, s: 1 } };
  X.setG(G); X.MatrixView.reset();
  const step = (n = 1, a = 0, b = 0, cb) => { for (let i = 0; i < n; i++) {
    X.stepMatch(M, [a, b]); G.frame++;
    for (const e of M.events) if (e.type === 'hit') views[e.target].impulse(e, e.dmg);
    views.forEach((v, j) => v.step(M.fighters[j], M.hitstop > 0));
    X.MatrixView.step(1 / 60, G); X.MatrixView.place(G, 1, views.map(v => v.S));
    if (cb) cb(i);
  } };
  step();
  return { M, A, B, views, v: views[0], G, step };
}
const finiteTree = (root, label) => root.traverse(o => { for (const q of [o.position, o.scale, o.quaternion]) assert.ok(q.toArray().every(Number.isFinite), `${label}: ${o.type}`); });
const actorOf = E => K.MatrixView.actors.get(E.id);
const noWarn = (X = K) => assert.deepEqual(X.calls.warn.filter(w => /ems|3DMatrix|Matrix/i.test(w)), []);

// ---------- os atores 3D ----------
test('furacão 3D: um ator por entidade, no lugar da simulação, em todos os níveis, e a casca cresce', () => {
  const { M, A, B, step } = scene('tide', 700);
  K.emsPlant(M, A, B, 90, 1);
  let before = 0;
  for (let lvl = 1; lvl <= 5; lvl++) {
    const E = K.emsTor(M, 0); K.emsSetLevel(M, A, B, E, lvl); E.hungry = 0;
    step(50, 0, 0, () => { E.hungry = 0; });
    const at = actorOf(E); assert.ok(at && !at.bad, K.calls.warn.join('\n'));
    finiteTree(at.root, `nível ${lvl}`);
    assert.ok(Math.abs(at.root.position.x - E.x) < 1, `centro ${at.root.position.x} ≠ ${E.x}`);
    assert.ok(E.R > before, `raio ${E.R}`); before = E.R;
    const rocks = K.mxOf(M, 0, 'emsPedra'); assert.equal(rocks.length, lvl);
    for (const P of rocks) { const r = actorOf(P); assert.ok(r, 'pedra com ator'); assert.ok(Math.hypot(r.root.position.x - P.x, r.root.position.y + P.y, r.root.position.z - P.z) < 1, 'pedra fora do lugar'); }
  }
  noWarn();
});

test('furacão morto some da tela mesmo com o mundo parado na cinemática', () => {
  const { M, A, B, step, G, views } = scene('tide', 700);
  const E = K.emsPlant(M, A, B, 90, 4); step(40);
  const at = actorOf(E); assert.ok(at.root.visible !== false);
  K.mxKill(M, E, 'olho');
  // só a vista anda: é o que acontece durante o supremo
  for (let i = 0; i < 30; i++) { K.MatrixView.step(1 / 60, G); K.MatrixView.place(G, 1, views.map(v => v.S)); }
  let shown = false; at.root.traverse(o => { if (o.isMesh) { let q = o, on = true; while (q) { if (!q.visible) on = false; q = q.parent; } shown ||= on; } });
  assert.equal(shown, false, 'a casca continuou acesa');
  step(80); assert.equal(K.MatrixView.actors.size, 0);
});

test('todos os golpes com o furacão no palco: atores sem erro, peças finitas, nada fica preso na cena', () => {
  for (const id of Object.keys(C.moves)) {
    const mv = C.moves[id], p2 = id.length % 2 ? 'tide' : 'emiscero'; if (mv.hidden) continue;
    const { M, A, B, step } = scene(p2, 150);
    K.emsPlant(M, A, B, id === 'SU' ? B.x : 140, 4); step(20);
    B.x = A.x + 120; if (mv.air) { A.y = -200; K.setState(A, 'air'); } if (mv.super) A.meter = 100;
    K.startMove(M, A, id, 0);
    step(90, 0, 0, i => { if (i % 6 === 0) for (const at of K.MatrixView.actors.values()) { assert.ok(!at.bad, `${id}: ${K.calls.warn.slice(-1)}`); finiteTree(at.root, id); } });
  }
  noWarn();
});

test('sem WebGL: cada entidade tem traço 2D e ele só desenha valores finitos', () => {
  const { M, A, B, step, G } = scene('tide', 200), kinds = new Set(), c = mockCtx();
  const cam = { x: 0, y: -200, s: 1, ox: 0, oy: 0 }, V = { x: 0, y: 0, w: 1280, h: 720 };
  const draw = () => { for (const layer of ['back', 'front']) K.MatrixView.drawWire(c, G, cam, V, layer); for (const E of K.mxAll(M)) kinds.add(E.kind); };
  K.emsPlant(M, A, B, 110, 5); step(20);
  for (const id of ['HB', 'HD', 'SN', 'SF', 'SU', 'SD', 'SB', 'LCU', 'KCB']) { B.x = A.x + 120; B.hp = B.hpMax; K.emsPlant(M, A, B, A.x + 110, 5); step(6); K.startMove(M, A, id, 0); step(80, 0, 0, i => { if (i % 5 === 0) draw(); }); }
  for (const k of ['emsFuracao', 'emsPedra', 'emsSolta', 'emsTromba', 'emsRodopio', 'emsLeva']) assert.ok(kinds.has(k), `${k} nunca nasceu`);
  assert.ok(c.n > 200, `${c.n} traços`);
});

// ---------- o corpo ----------
test('vista 5.0: partidas inteiras contra a IA (e o espelho) com corpo, HUD e atores finitos', () => {
  assert.ok(K.MOTION45.emiscero, 'perfil de movimento');
  for (const p2 of ['kane', 'emiscero']) {
    const { M, views, G } = scene(p2, 500, K, 11), look = C.look, ctx = mockCtx();
    assert.ok(views[0] instanceof K.V5, 'vista 5.0');
    const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')], labels = new Set();
    let f = 0;
    for (; M.phase !== 'matchEnd' && f < 60 * 240; f++) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]); G.frame++;
      for (const e of M.events) if (e.type === 'hit') views[e.target].impulse(e, e.dmg);
      views.forEach((v, i) => v.step(M.fighters[i], M.hitstop > 0));
      K.MatrixView.step(1 / 60, G);
      if (f % 3 === 0) for (const j of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(views[0].S[j].every(Number.isFinite), `${j} ${f}`);
      if (f % 12) continue;
      K.MatrixView.place(G, 1, views.map(v => v.S));
      views.forEach((v, i) => { if (M.fighters[i].char === 'emiscero') { K.drawShadow(ctx, v.S); K.drawFighter(ctx, v, v.S, { time: f / 60, frame: f, alpha: 1, M }); } });
      look.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 60, w: 300, h: 18, K: 1, side: f % 24 ? 0 : 1 }); labels.add(look.hudLabel(M, M.fighters[0]).text);
      const pts = K.EMS_DEF.cameraPoints(M.fighters[0]); if (pts) for (const p of pts) assert.ok(p.every(Number.isFinite));
    }
    assert.equal(M.phase, 'matchEnd'); assert.ok(labels.has('SEM FURACÃO') && labels.size >= 3, [...labels].join());
  }
  noWarn();
});

test('HUD: a seta aparece só quando o furacão sai da tela', () => {
  const { M, A, B, step } = scene('tide', 300), n = () => { const c = mockCtx(); C.look.hudDraw(c, M, A, { x: 20, y: 60, w: 300, h: 18, K: 1, side: 0 }); return c.n; };
  const E = K.emsPlant(M, A, B, 0, 3); step(30);
  const inside = n(); E.x = 1500; const right = n(); E.x = -1500; const left = n(); E.x = 0;
  assert.ok(right > inside && left > inside, `${inside} ${right} ${left}`);
});

test('o boneco da seleção (sem luta, env.M nulo) desenha todas as animações de cena', () => {
  const F = { char: 'emiscero', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  K.setG(null);
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of Object.keys(C.anims).filter(a => /^(idle|intro|victory|timeLose|fid\.)/.test(a))) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 120; i++) { F.af++; view.step(F, false); if (i % 4 === 0) K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    assert.ok(view.S.head.every(Number.isFinite), anim);
  }
  assert.equal(C.look.hudLabel(null, F).text, 'SEM FURACÃO'); assert.ok(ctx.n > 500);
});

// ---------- efeitos ----------
function drawAll(X, G, seen) {
  const c = mockCtx();
  for (const e of X.Effects.list) {
    const d = X.FXD[e.type]; assert.ok(d, `efeito sem desenho: ${e.type}`); seen.add(e.type);
    const life = e.life;
    for (const k of [0, 0.25, 0.5, 0.75, 0.97]) { if (d.step) d.step(e, k * life, G); d.draw(c, e, k * life, G); }
  }
  X.Effects.clear();
}
for (const kairos of [false, true]) test(`efeitos ${kairos ? 'com' : 'sem'} Kairos: impactos, golpes, eventos e a cinemática só desenham valores finitos`, () => {
  const X = kairos ? viewCtx(true) : K, seen = new Set(), called = new Set();
  for (const [name, fn] of Object.entries(X.FXP.hitTypes)) if (name.startsWith('ems')) {
    const { G } = scene('tide', 200, X);
    for (const [dir, big, dmg] of [[1, false, 30], [-1, true, 120]]) { fn(50, -110, dir, big, dmg); drawAll(X, G, seen); }
  }
  for (const id of Object.keys(X.CHARS.emiscero.moves)) {
    const p2 = kairos ? 'emiscero' : 'tide';
    const mv = X.CHARS.emiscero.moves[id]; if (mv.hidden) continue;
    const { M, A, B, views, G, step } = scene(p2, 150, X);
    const tick = i => {
      const cur = A.st === 'attack' && A.mv ? X.CHARS.emiscero.moves[A.mv] : null;
      if (cur && cur.ev) for (const e of cur.ev) if (e[0] === A.mf && X.FXP.moves[e[1]]) { X.FXP.moves[e[1]](A, views[0], e[2] || {}); called.add(e[1]); }
      for (const e of M.events) {
        if (/^ems/.test(e.type) && X.FXP.events[e.type]) { X.FXP.events[e.type](e, G); called.add(e.type); }
        if (e.name && X.Supreme.extra[e.name]) { X.Supreme.extra[e.name](e, G, A, B, views[0], views[1]); called.add(e.name); }
      }
      X.FXP.moves['frame.emiscero'](A, views[0]);
      if (i % 9 === 4) drawAll(X, G, seen);
    };
    X.emsPlant(M, A, B, id === 'SB' ? 420 : id === 'JS' ? A.x + 60 : id === 'SF' ? A.x + 110 : 150, 4); step(20, 0, 0, tick);
    B.x = A.x + 120; if (mv.air) { A.y = -200; X.setState(A, 'air'); } if (mv.super) A.meter = 100;
    X.startMove(M, A, id, 0); step(mv.super ? 330 : id === 'HB' ? 150 : 80, 0, 0, tick); drawAll(X, G, seen);
  }
  const { M, A, B, views, G } = scene('tide', 200, X);
  for (const n of ['land.emiscero', 'jump.emiscero', 'dash.emiscero']) { X.FXP.moves[n](A, views[0], { v: 1400 }); drawAll(X, G, seen); }
  for (const e of [{ type: 'emsNivel', lvl: 5, from: 4, px: 0, py: -60 }, { type: 'emsNivel', lvl: 1, from: 3, px: 0, py: -60 }, { type: 'emsDesvio', px: 9, py: -90 }]) { X.FXP.events[e.type](Object.assign({ slot: 0 }, e), G); drawAll(X, G, seen); }
  // a cinemática inteira em traço 2D e em 3D, e a cena que se apaga fora dela
  const active = X.MatrixView.active;
  for (const side of [1, -1]) {
    if (side > 0) X.MatrixView.active = () => true; else X.MatrixView.active = active; // de um lado com a cena 3D, do outro sem
    X.FXP.events.emsXSetup({ type: 'emsXSetup', slot: 0, target: 1, cx: 0, side, lvl: 3 }, G);
    const list = X.Effects.list.slice(), c = mockCtx(); M.cine = { id: 'emsOlho', f: 0, a: 0, d: 1 }; let most = 0;
    for (let f = 0; f < X.EMS_X.final + 30; f++) {
      M.cine.f = f; G.frame++; X.MatrixView.step(1 / 60, G); if (f % 3) continue;
      if (f % 30 === 0) for (const [n, fn] of Object.entries(X.Supreme.extra)) if (n.startsWith('ems')) fn({ name: n, o: {} }, G, A, B, views[0], views[1]);
      X.MatrixView.place(G, 1, views.map(v => v.S)); finiteTree(X.MatrixView.scene, `cinemática ${f}`); let n = 0; X.MatrixView.scene.traverseVisible(o => { if (o.isMesh) n++; }); most = Math.max(most, n);
      for (const e of list) { seen.add(e.type); X.FXD[e.type].draw(c, e, f / 60, G); }
    }
    M.cine = null; for (const e of list) X.FXD[e.type].draw(c, e, 5, G); X.Effects.clear();
    if (side > 0) assert.ok(most > 12, `a cena 3D do supremo não montou (${most})`);
    for (let i = 0; i < 20; i++) X.MatrixView.step(1 / 60, G);
  }
  const mine = Object.keys(X.FXD).filter(n => n.startsWith('ems'));
  assert.deepEqual(mine.filter(n => !seen.has(n)), [], 'efeitos nunca nascidos');
  assert.ok(X.calls.sound.length > 80, `sons pedidos: ${X.calls.sound.length}`);
  for (const n of ['emsNivel', 'emsVolta', 'emsPedrada', 'emsLargar', 'emsSoltar', 'emsAperto', 'emsSemear', 'emsMandar', 'emsAtravessar', 'emsChamar', 'emsMontar', 'emsQueda', 'emsXSetup']) assert.ok(called.has(n) || ['emsMandar', 'emsSemear'].includes(n), `${n} nunca saiu da simulação`);
  noWarn(X);
});

// ---------- auditoria ----------
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
test('todos os sons, impactos, efeitos de golpe e eventos referenciados existem', () => {
  const sfx = new Set(uniq(SFX_JS, /\b(ems\w+)\s*\(X/g));
  for (const n of uniq(MOVES_JS + FX_JS + DRAW_JS, /(?:sfx: |Sound\.sfx\()'(ems\w+)'/g).concat(uniq(FX_JS, /: \['(ems\w+)', [\d.]+\]/g))) assert.ok(sfx.has(n), `som ausente: ${n}`);
  for (const mv of Object.values(C.moves)) {
    for (const h of mv.hits || []) if (/^ems/.test(h.fx || '')) assert.ok(K.FXP.hitTypes[h.fx], `impacto ausente: ${h.fx} (${mv.id})`);
    for (const e of mv.ev || []) if (/^ems/.test(e[1])) assert.ok(K.FXP.moves[e[1]] || K.MVFX_SFX[e[1]], `efeito ausente: ${e[1]} (${mv.id})`);
  }
  for (const n of uniq(MOVES_JS, /emit\(M, '(ems\w+)'/g)) assert.ok(K.FXP.events[n], `evento ausente: ${n}`);
});
test('pureza: simulação sem acaso, relógio nem tela; todo nome global com o prefixo; nenhum resto do sistema antigo', () => {
  const sim = (MOVES_JS + read('src/fighters/emiscero.js')).replace(/\/\/.*$/gm, ''), mech = MOVES_JS.replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.', 'MatrixView']) assert.ok(!sim.includes(bad), `proibido: ${bad}`);
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**', 'new Map']) assert.ok(!mech.includes(bad), `mecânica: ${bad}`);
  for (const n of uniq(sim + DRAW_JS + FX_JS + SFX_JS, /^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)) assert.match(n, /^(ems|EMS|Ems)/, `global sem prefixo: ${n}`);
  for (const bad of ['emsMestre', 'Epicentro', 'Fulgurito', 'epicentro', 'fulgurito']) assert.ok(!(sim + FX_JS + DRAW_JS).includes(bad), `sobrou do antigo: ${bad}`);
});
test('todos os sons SFX.ems* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 }, ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-emiscero.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx), names = Object.keys(SFX).filter(k => k.startsWith('ems'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
void I;
