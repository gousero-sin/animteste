// Tiamara: a vista. A hidra 3D de verdade (cinco caras esculpidas e diferentes), cada cabeça no lugar em que a simulação a
// põe, a ninhada presa às costas, o pano, as gigantes do supremo, os efeitos, o HUD, os menus e os sons.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const MOVES = ['levi', 'levi-special', 'levi-plus', 'levi-combos', 'levi-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const ALLFX = ['levi', 'levi-combo', 'levi-cine', 'levi-extra'].map(f => read(`src/fx/${f}.js`)).join('\n');
const DRAW = ['levi-rig', 'levi', 'levi-motion', 'levi-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFXJS = read('src/audio/sfx-levi.js'), avisos = [];

function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o, c) { check(o); assert.doesNotMatch(String(c), /NaN|undefined/); } });
  const target = {
    n: 0, canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 60 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null, getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    createLinearGradient(...a) { check(...a); return grad(); }, createRadialGradient(...a) { check(...a); return grad(); },
    moveTo(...a) { check(...a); }, lineTo(...a) { check(...a); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a, b) { check(x, y, r, a, b); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, a, b, c) { check(x, y, rx, ry, a, b, c); assert.ok(rx >= 0 && ry >= 0); },
    transform(...a) { check(...a); }, translate(...a) { check(...a); }, rotate(a) { check(a); }, scale(...a) { check(...a); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); }, strokeRect(...a) { check(...a); },
    fill() { target.n++; }, stroke() { target.n++; },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { if (/Style$/.test(k)) assert.doesNotMatch(String(v), /NaN|undefined/, `cor ${v}`); o[k] = v; return true; } });
}

function viewCtx(kairos) {
  const sons = [], noop = new Proxy({}, { get: () => () => {} });
  const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js|matrix\/mx-(shaders|kit|view)\.js/.test(f) && !simFiles().includes(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => avisos.push(a.map(x => (x && x.stack) || String(x)).join(' ')) }, document: { createElement: () => ({ width: 1, height: 1, getContext: () => mockCtx(), addEventListener() {} }), addEventListener() {} }, addEventListener() {}, location: { search: '?motor=5' }, URLSearchParams, performance,
    Camera: { shake() {}, kick() {} }, Music: { duck() {} },
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 }, W: 1280, H: 720 }, Sound: { sfx(n, v) { assert.ok(Number.isFinite(v), `volume de ${n}`); sons.push(n); } }, });
  if (kairos) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  const files = ['src/vendor/three.min.js', ...simFiles(), ...views, ...all.filter(f => /^src\/(fx|engine)\//.test(f) && !simFiles().includes(f) && !views.includes(f) && !/engine\/camera/.test(f)), 'src/audio/synth.js'];
  for (const f of files) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  new vm.Script('Particles.spawn = Particles.burst = () => {}; for (const k in Decals) if (typeof Decals[k] === "function") Decals[k] = () => {};').runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, makeFighterView, startMove, setState, playAnim, IN, drawFighter, FXD, FXP, Effects, Supreme, MVFX_SFX, MatrixView, THREE, mxAll, mxSyncViews, MXV_FX, MXV_ACTORS,
    V5: FighterViewV5, MOTION45, lvtWake, lvtFaceOf, lvtMakeHead, lvtGiantAt, lvtRoot, lvtIsAwake, LVT_DEF, LVT_X_BITES })`).runInContext(ctx);
  K.buildRoster(); K.MatrixView.buildScene(K.THREE);
  return Object.assign(K, { sons });
}
const K = viewCtx(true), V = K.MatrixView, C = K.CHARS;
const env = (G, alpha = 1) => ({ time: G.M.frame / 60, frame: G.M.frame, alpha, M: G.M, V: { x: 0, y: 0, w: 1280, h: 720 }, cam: { x: 0, y: -160, s: 1.6, ox: 0, oy: 0 }, skels: G.views.map(v => v.S) });

// a partida inteira com a apresentação: simulação, vistas, 3D, eventos e efeitos desenhados em tela falsa
const vistos = new Set();
function palco(p2 = 'monk', dist = 300, o = {}) {
  V.reset(); K.Effects.list.length = 0; V.gl = o.gl !== false;
  const M = K.createMatch(Object.assign({ p1: 'levi', p2, seed: 5, skipIntro: true }, o.match)), [A, B] = M.fighters, G = { M, views: M.fighters.map((F, i) => K.makeFighterView(F, i)), drawOrder: [1, 0] };
  A.x = -dist / 2; B.x = dist / 2; const ctx = mockCtx();
  const step = (a = 0, b = 0) => {
    K.stepMatch(M, [a, b]); K.mxSyncViews(G);
    G.views.forEach((v, i) => v.step(M.fighters[i], M.hitstop > 0));
    for (const e of M.events) {
      if (K.FXP.events[e.type]) K.FXP.events[e.type](e, G);
      if (e.type === 'mvfx' && K.FXP.moves[e.name]) K.FXP.moves[e.name](M.fighters[e.slot], G.views[e.slot], e);
      if ((e.type === 'hit' || e.type === 'cineHit') && K.FXP.hitTypes[e.fx]) K.FXP.hitTypes[e.fx](e.px, e.py, 1, e.big || 0, e.dmg || 30, e);
      if (e.type === 'cinefx' && K.Supreme.extra[e.name]) K.Supreme.extra[e.name](e, G, M.fighters[e.slot || 0], M.fighters[1 - (e.slot || 0)], G.views[e.slot || 0], G.views[1 - (e.slot || 0)]);
    }
    V.step(1 / 60, G);
    V.place(G, 0.5, G.views.map(v => v.S));
    K.Effects.time = M.frame / 60; if (o.shots) o.shots(G);
    const E = env(G);
    for (const e of K.Effects.list.slice()) { const D = K.FXD[e.type], age = K.Effects.time - (e.t0 || 0); if (/^lvt/.test(e.type)) vistos.add(e.type); if (!/^lvt/.test(e.type) || !D || age > e.life) continue; ctx.save(); D.draw(ctx, e, Math.max(0, age), E); ctx.restore(); }
  };
  step(); A.x = -dist / 2; B.x = dist / 2;
  return { G, M, A, B, step, ctx, run(n, f) { for (let i = 0; i < n; i++) { step(); if (f) f(i); } } };
}
const I = K.IN;
const finito = obj => obj.traverse(o => {
  for (const v of [o.position.x, o.position.y, o.position.z, o.scale.x, o.quaternion.x]) assert.ok(Number.isFinite(v), 'transformação não finita');
  const p = o.geometry && o.geometry.attributes.position; if (p) for (const v of p.array) if (!Number.isFinite(v)) assert.fail('vértice não finito');
});
const limpo = () => assert.deepEqual(avisos.filter(a => /lvt|levi|3DMatrix/i.test(a)), []);
const corpo = () => [...V.bodies.values()].find(b => b.id === 'levi');
const conta = o => { let n = 0; o.traverseVisible(q => { if (q.isMesh || q.isSprite || q.isPoints) n++; }); return n; };

test('cinco cabeças, cinco caras: geometria, proporção, olho e boca próprios', () => {
  const shapes = [0, 1, 2, 3, 4].map(k => {
    const A = K.lvtFaceOf(k), T = K.THREE, up = A.up.geo(T), jaw = A.jaw.geo(T); up.computeBoundingBox(); jaw.computeBoundingBox();
    for (const g of [up, jaw]) for (const v of g.attributes.position.array) if (!Number.isFinite(v)) assert.fail(`cabeça ${k}`);
    assert.ok(up.attributes.position.count > 700, `cabeça ${k} esculpida (${up.attributes.position.count})`);
    const s = up.boundingBox.getSize(new T.Vector3()), j = jaw.boundingBox.getSize(new T.Vector3());
    return [s.x / s.y, s.z / s.y, j.x / s.x, j.y / s.y, A.eyes[3] / s.y, up.attributes.position.count / 4000];
  });
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) assert.ok(Math.hypot(...shapes[a].map((v, i) => v - shapes[b][i])) > 0.25, `cabeças ${a} e ${b} parecidas demais`);
});

test('a cabeça 3D está onde a simulação a põe, e o pescoço sai das costas sem buraco', () => {
  avisos.length = 0;
  for (const id of ['SN', 'SD', 'SB', 'SU', 'SF']) {
    const P = palco('kane', 230); P.run(3); K.startMove(P.M, P.A, id, 0);
    let vi = 0;
    P.run(70, () => {
      const E = K.mxAll(P.M).find(e => e.kind === 'lvtBoca' && e.slot === 0); if (!E) return;
      const h = P.G.views[0].extra.hydra.H[E.c]; if (h.act < 1) return;
      vi++; assert.ok(Math.hypot(h.p[0] - E.x, h.p[1] - E.y, h.p[2] - E.z) < 1.5, `${id}: cabeça fora do lugar`);
      const n = h.N, r = n[0]; assert.ok(Math.hypot(r[0] - P.A.x, r[1] - P.A.y + 96) < 90, `${id}: raiz nas costas`);
      for (let i = 1; i < n.length; i++) assert.ok(Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1], n[i][2] - n[i - 1][2]) < 95, `${id}: buraco no pescoço`);
    });
    assert.ok(vi > 12, `${id}: ${vi} quadros`); finito(corpo().root);
  }
  limpo();
});

test('dormem pequenas de olhos fechados, acordam grandes de olhos abertos e giram com o tronco', () => {
  const P = palco('kane', 420); P.run(40);
  const H = P.G.views[0].extra.hydra.H;
  for (const h of H) { assert.ok(h.sc < 0.5 && h.lid > 0.9, `cabeça ${h.k} dormindo`); }
  K.lvtWake(P.M, P.A, 2); K.lvtWake(P.M, P.A, 4); P.run(50);
  for (const h of H) { const on = h.k === 2 || h.k === 4; assert.equal(h.sc > 0.9, on, `escala ${h.k}`); assert.equal(h.lid < 0.6, on, `olho ${h.k}`); }
  assert.ok(conta(corpo().root) <= 90, `${conta(corpo().root)} desenhos`);
  P.A.hp = 1; P.B.x = P.A.x + 90; P.B.face = -1; K.startMove(P.M, P.B, 'H', 0); P.run(110);
  for (const h of H) if (h.s < 0.1) assert.ok(h.p[1] > -90 && h.p[1] <= -14, `caída, a cabeça ${h.k} fica junto do corpo (${h.p[1].toFixed(0)})`);
  finito(corpo().root); limpo();
});

for (const p2 of ['kane', 'levi']) test(`partida inteira contra ${p2}: esqueleto, pano, hidra e efeitos finitos; pé plantado e pano no comprimento`, () => {
  avisos.length = 0;
  const P = palco(p2, 420), v = P.G.views[0], ex = v.extra; let max = 0;
  assert.ok(v instanceof K.V5 && K.MOTION45.levi);
  const botoes = ['LIGHT', 'HEAVY', 'KICK', 'SPECIAL', 'UP', 'DOWN', 'LEFT', 'RIGHT'].map(n => I[n]).filter(Boolean);
  for (let f = 0; f < 1500; f++) {
    const a = botoes[(f * 7 >> 4) % botoes.length] * (f % 5 < 2 ? 1 : 0) | (f % 90 < 40 ? I.RIGHT : 0), b = botoes[(f * 5 >> 4) % botoes.length] * (f % 7 < 2 ? 1 : 0) | (f % 80 < 40 ? I.LEFT : 0);
    P.step(a, b); max = Math.max(max, ex.front.max, ex.tail.max);
    if (f % 30 === 0) {
      for (const j of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(v.S[j].every(Number.isFinite), `${j} ${f}`);
      finito(corpo().root); K.drawFighter(P.ctx, v, v.S, env(P.G));
      C.levi.look.hudDraw(P.ctx, P.M, P.A, { x: 20, y: 660, w: 300, h: 18, K: 1, side: f % 60 ? 0 : 1 }); assert.ok(C.levi.look.hudLabel(P.M, P.A).text);
    }
  }
  assert.ok(max <= 1.15, `pano esticou ${max.toFixed(3)}`); limpo();
});

test('andando, o pé plantado não desliza', () => {
  const P = palco('kane', 1200), v = P.G.views[0], pin = {}; let pior = 0;
  P.A.x = -560; for (let i = 0; i < 140; i++) {
    P.step(I.RIGHT); if (i < 30) continue;
    for (const j of ['fF', 'fB']) { const p = v.S[j]; if (p[1] < -4.5) { pin[j] = null; continue; } if (!pin[j]) { pin[j] = { x: p[0], n: 0 }; continue; } if (++pin[j].n < 3) { pin[j].x = p[0]; continue; } pior = Math.max(pior, Math.abs(p[0] - pin[j].x)); }
  }
  assert.ok(pior < 1.5, `deriva ${pior.toFixed(2)}`);
});

test('os 49 golpes nos dois lados: todo efeito nasce, desenha e nada quebra; os poderes têm traço sem WebGL', () => {
  avisos.length = 0;
  for (const id of Object.keys(C.levi.moves)) for (const lado of [1, -1]) {
    if (lado < 0 && !/^(S|H|J|X|LC|KC)/.test(id)) continue;
    const mv = C.levi.moves[id], P = palco('monk', 150); if (lado < 0) { P.A.x = 75; P.B.x = -75; } P.step();
    if (/^(HD|HB|H|LC|KC)/.test(id)) for (const k of lado > 0 ? [0, 1, 2] : [3, 4, 0]) K.lvtWake(P.M, P.A, k);
    if (mv.air) { P.A.y = -190; P.A.ground = false; K.setState(P.A, 'air'); }
    P.A.meter = 100; K.startMove(P.M, P.A, id, 0);
    P.run(id === 'X' ? 330 : 100, i => { for (const E of K.mxAll(P.M)) { if (E.kind === 'lvtNinho' || !/^lvt/.test(E.kind)) continue; const D = K.MXV_ACTORS[E.kind]; assert.ok(D && D.wire, E.kind); if (i % 6 === 0) { for (const L of D.wire(E, P.M)) for (const p of L) for (const v of p) assert.ok(Number.isFinite(v), E.kind); if (V.actors.has(E.id)) finito(V.actors.get(E.id).root); } } });
    for (const X of V.list) assert.ok(!X.bad, X.name);
  }
  const G = palco('monk', 150).G;
  for (const [n, fn] of Object.entries(K.FXP.hitTypes)) if (n.startsWith('lvt')) for (const [d, b, dmg] of [[1, 0, 30], [-1, 2, 120]]) fn(40, -100, d, b, dmg);
  for (const [t, e] of [['lvtSleep', { k: 1, why: 'apanhou' }], ['lvtHeadHurt', { k: 3, dir: 1 }], ['lvtNest', { k: 4 }], ['lvtDrip', { target: 1 }], ['lvtFeast', { n: 3, ks: [0, 1, 2] }]]) K.FXP.events[t](Object.assign({ type: t, slot: 0, px: 0, py: -100 }, e), G);
  for (const n of ['land.levi', 'jump.levi', 'dash.levi']) K.FXP.moves[n](G.M.fighters[0], G.views[0], { v: 900 });
  for (const e of K.Effects.list) if (/^lvt/.test(e.type)) { vistos.add(e.type); for (const u of [0, 0.3, 0.6, 0.95]) K.FXD[e.type].draw(mockCtx(), e, e.life * u, env(G)); }
  assert.deepEqual(Object.keys(K.FXD).filter(n => n.startsWith('lvt') && !vistos.has(n)), [], 'efeitos nunca nascidos');
  assert.ok(K.MXV_FX.lvtGeyser); limpo();
});

for (const lado of [1, -1]) test(`supremo (lado ${lado}): as gigantes sobem, cada uma chega na hora da mordida e somem no fim`, () => {
  avisos.length = 0;
  const P = palco('tide', 200); if (lado < 0) { P.A.x = 100; P.B.x = -100; } P.step(); P.A.meter = 100; K.startMove(P.M, P.A, 'X', 0);
  let grande = 0, perto = new Set(), n = 0;
  P.run(340, () => {
    const c = P.M.cine; if (!c || c.id !== 'lvtBocas') return;
    n++; const b = corpo().st; if (c.f > 80 && c.f < 200) { grande = Math.max(grande, ...b.heads.map(h => h.g.scale.x)); assert.ok(conta(corpo().root) <= 90); }
    for (const [q, , k] of K.LVT_X_BITES) if (Math.abs(c.f - q) < 1) { const g = b.heads[k].g.position; if (Math.hypot(g.x - P.B.x, g.y - 105, g.z) < 420) perto.add(k); }
    if (c.f % 20 === 0) finito(corpo().root);
  });
  assert.ok(n > 180 && grande >= 4, `escala ${grande}`); assert.equal(perto.size, 5, `morderam: ${[...perto]}`); limpo();
  for (const h of corpo().st.heads) assert.ok(h.g.scale.x < 1.2, 'voltaram ao tamanho dela');
});

test('sem WebGL: a hidra em traço, e o supremo desenha as gigantes em 2D', () => {
  const P = palco('tide', 300, { gl: false }); for (const k of [0, 1, 2]) K.lvtWake(P.M, P.A, k);
  P.run(40); const a = P.ctx.n; K.drawFighter(P.ctx, P.G.views[0], P.G.views[0].S, env(P.G)); assert.ok(P.ctx.n - a > 60);
  P.B.x = P.A.x + 150; P.A.meter = 100; K.startMove(P.M, P.A, 'X', 0); P.run(300); V.gl = true; limpo();
});

test('boneco dos menus: todas as animações de cena, sem partida, com três cabeças de pé', () => {
  avisos.length = 0; V.reset();
  const F = { char: 'levi', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 }, view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of Object.keys(C.levi.anims).filter(a => /^(idle|intro|victory|timeLose|fid\.)/.test(a))) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 100; i++) { F.af++; view.step(F, false); const B = V.bodyOf(view, F), c = V.ctx(null); B.def.step(B.st, F, c); B.def.pose(B.st, F, view.S, c); if (i % 5 === 0) K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    assert.ok(view.S.head.every(Number.isFinite), anim); finito(V.bodyOf(view, F).root);
  }
  assert.ok(view.extra.hydra.H.filter(h => h.sc > 0.6 && h.lid < 0.6).length === 3); limpo();
});

// ---------- auditoria ----------
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
test('todo som, impacto, efeito e evento citado existe; global só com o prefixo; simulação pura', () => {
  const sfx = new Set(uniq(SFXJS, /^\s*(lvt\w+)\s*\(X, t, g/gm));
  for (const n of uniq(MOVES + ALLFX + DRAW, /(?:sfx: |Sound\.sfx\()'(lvt\w+)'(?=[,) }])(?! \+)/g).concat(uniq(ALLFX, /: \['(lvt\w+)', [\d.]+\]/g))) assert.ok(sfx.has(n), `som ausente: ${n}`);
  for (const mv of Object.values(C.levi.moves)) {
    for (const h of mv.hits || []) if (/^lvt/.test(h.fx || '')) assert.ok(K.FXP.hitTypes[h.fx], `impacto ausente: ${h.fx}`);
    for (const e of mv.ev || []) if (/^lvt/.test(e[1])) assert.ok(K.FXP.moves[e[1]] && K.MVFX_SFX[e[1]], `efeito ausente: ${e[1]} (${mv.id})`);
  }
  for (const n of uniq(MOVES, /emit\(M, '(lvt\w+)'/g)) assert.ok(K.FXP.events[n], `evento ausente: ${n}`);
  for (const n of uniq(MOVES, /'(lvtX(?:Sea|Rise|Lunge|Maw|Calm))'/g)) assert.ok(K.Supreme.extra[n], n);
  const mech = MOVES.replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'Effects.', 'Sound.', 'Camera.', 'Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.pow', '**', 'new Map']) assert.ok(!mech.includes(bad), `mecânica: ${bad}`);
  for (const n of uniq([MOVES, read('src/fighters/levi.js'), DRAW, ALLFX, SFXJS].join('\n'), /^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)) assert.match(n, /^(lvt|LVT_|Lvt)/, `global sem prefixo: ${n}`);
});
test('os sons sintetizam, e as cinco vozes são cinco timbres', () => {
  const log = [], param = () => ({ value: 0, setValueAtTime(v) { log.push(Math.round(v)); }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 }, ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-levi.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx), names = Object.keys(SFX).filter(k => k.startsWith('lvt'));
  assert.ok(names.length >= 24, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
  const voz = [0, 1, 2, 3, 4].map(k => { log.length = 0; SFX['lvtVoice' + k](X, 0, 1); return log.join(); });
  assert.equal(new Set(voz).size, 5);
});
