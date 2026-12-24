// Roux: a vista. As máscaras 3D de todo o elenco (montam no Node e são diferentes entre si), as máscaras em órbita e no
// rosto, os cinco poderes em 3D sobre a simulação de verdade, o pano, os efeitos, a Galeria, o HUD e os sons.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const FX = ['src/fx/roux.js', 'src/fx/roux-combo.js', 'src/fx/roux-cine.js', 'src/fx/roux-extra.js'];
const MOVES = ['roux', 'roux-special', 'roux-plus', 'roux-combos', 'roux-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const DRAW = ['roux-rig', 'roux', 'roux-motion', 'roux-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const ALLFX = FX.map(read).join('\n'), SFXJS = read('src/audio/sfx-roux.js');
const avisos = [];
let corEstrita = true; // desligada só onde quem pinta é o desenho de outro lutador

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
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { if (corEstrita && /Style$/.test(k)) assert.doesNotMatch(String(v), /NaN|undefined/, `cor ${v}`); o[k] = v; return true; } });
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
    ruxRecipe, ruxRecipeKey, ruxMaskGeo, ruxMask3D, ruxPick, ruxFace2D, ruxHudState, RUX_GX, RUX_DEF, RUX_X_GODS, RuxFlap })`).runInContext(ctx);
  K.buildRoster(); K.MatrixView.buildScene(K.THREE);
  return Object.assign(K, { sons });
}
const K = viewCtx(true), V = K.MatrixView, C = K.CHARS, ids = Object.keys(C).filter(id => id !== 'roux');
const env = (G, alpha = 1) => ({ time: G.M.frame / 60, frame: G.M.frame, alpha, M: G.M, V: { x: 0, y: 0, w: 1280, h: 720 }, cam: { x: 0, y: -160, s: 1.6, ox: 0, oy: 0 }, skels: G.views.map(v => v.S) });

// a partida inteira com a apresentação: simulação, vistas, 3D, eventos e efeitos desenhados em tela falsa
function palco(p2 = 'monk', dist = 300, o = {}) {
  V.reset(); K.Effects.list.length = 0; V.gl = o.gl !== false;
  const M = K.createMatch(Object.assign({ p1: 'roux', p2, seed: 5, skipIntro: true }, o.match)), [A, B] = M.fighters, G = { M, views: M.fighters.map((F, i) => K.makeFighterView(F, i)), drawOrder: [1, 0] };
  A.x = -dist / 2; B.x = dist / 2; const ctx = mockCtx();
  const step = (a = 0, b = 0) => {
    K.stepMatch(M, [a, b]); K.mxSyncViews(G);
    G.views.forEach((v, i) => v.step(M.fighters[i], M.hitstop > 0));
    for (const e of M.events) {
      if (K.FXP.events[e.type]) K.FXP.events[e.type](e, G);
      if (e.type === 'mvfx' && K.FXP.moves[e.name]) K.FXP.moves[e.name](M.fighters[e.slot], G.views[e.slot], e);
      if ((e.type === 'hit' || e.type === 'cineHit') && K.FXP.hitTypes[e.fx]) K.FXP.hitTypes[e.fx](e.px, e.py, 1, e.big || 0, e.dmg || 30, e);
      if (e.type === 'cinefx' && K.Supreme.extra[e.name]) K.Supreme.extra[e.name](e, G);
    }
    V.step(1 / 60, G);
    V.place(G, 0.5, G.views.map(v => v.S));
    K.Effects.time = M.frame / 60;
    const E = env(G);
    for (const e of K.Effects.list.slice()) { const D = K.FXD[e.type], age = K.Effects.time - (e.t0 || 0); if (!/^rux/.test(e.type) || !D || age > e.life) continue; ctx.save(); D.draw(ctx, e, Math.max(0, age), E); ctx.restore(); }
  };
  step(); A.x = -dist / 2; B.x = dist / 2;
  const give = list => { A.ruxM = list.map((q, i) => ({ c: q[0], mv: K.ruxPick(q[0], q[1] || 'SN'), n: 2, id: 90 + i })); };
  return { G, M, A, B, step, give, ctx, run(n, f) { for (let i = 0; i < n; i++) { step(); if (f) f(i); } } };
}
const finito = obj => obj.traverse(o => {
  for (const v of [o.position.x, o.position.y, o.position.z, o.scale.x, o.rotation.y]) assert.ok(Number.isFinite(v), 'transformação não finita');
  const p = o.geometry && o.geometry.attributes.position; if (p) for (const v of p.array) if (!Number.isFinite(v)) assert.fail('vértice não finito');
});
const limpo = () => assert.deepEqual(avisos.filter(a => /rux|roux|Galeria|3DMatrix/i.test(a)), []);

test('máscaras: cada lutador do elenco monta a sua em 3D, sem número ruim', () => {
  for (const id of ids) {
    const A = V.make(id, k => ({ m: K.ruxMask3D(k, id, { framed: true }) }));
    assert.ok(!A.bad, `${id}: ${avisos.join('\n')}`);
    const g = K.ruxMaskGeo(V.kit, id, true); g.computeBoundingSphere();
    assert.ok(g.attributes.position.count > 5000 && g.boundingSphere.radius < 3, id);
    assert.equal(g.attributes.color.count, g.attributes.position.count);
    for (const v of g.attributes.position.array) if (!Number.isFinite(v)) assert.fail(id);
    let draws = 0; A.root.traverse(o => { if (o.isMesh) draws++; }); assert.ok(draws <= 4, `${id}: ${draws} desenhos`);
    V.drop(A);
  }
});

test('máscaras: nenhuma se repete (receita e geometria)', () => {
  const recipes = new Map(), geos = new Map();
  for (const id of ids) {
    const k = K.ruxRecipeKey(K.ruxRecipe(id)); assert.ok(!recipes.has(k), `${id} = ${recipes.get(k)}`); recipes.set(k, id);
    const g = K.ruxMaskGeo(V.kit, id, false).attributes; let h = 7;
    for (const a of [g.position.array, g.color.array]) for (let i = 0; i < a.length; i += 31) h = (h * 31 + Math.round(a[i] * 4096)) | 0;
    assert.ok(!geos.has(h), `${id} tem a mesma peça de ${geos.get(h)}`); geos.set(h, id);
  }
  const ctx = mockCtx(); for (const id of ids) K.ruxFace2D(ctx, K.ruxRecipe(id), 1); assert.ok(ctx.n > ids.length * 6);
});

test('órbita, roubo e transformação: a máscara vai ao rosto do dono e a vista vira o corpo dele', () => {
  avisos.length = 0; const P = palco(); P.give([['tide'], ['ronin'], ['destiny']]); P.run(20);
  const body = [...V.bodies.values()].find(b => b.id === 'roux'); assert.equal(body.st.m.size, 3);
  const f = P.A.face; for (const q of body.st.m.values()) assert.ok((q.obj.position.x - P.A.x) * f < 20, 'a órbita fica atrás do perfil');
  K.startMove(P.M, P.A, 'SN', 0); let worn = 0;
  P.run(26, () => { const q = body.st.m.get('face'); if (P.A.mxHost && q && body.st.worn.age > 0.14) { worn++; const h = P.G.views[0].S.head; assert.ok(Math.hypot(q.obj.position.x - h[0], q.obj.position.y + h[1]) < 40, 'a máscara está no rosto'); assert.ok(P.G.views[0].outline, 'contorno carmesim'); } });
  assert.ok(worn > 8, `${worn} quadros com a máscara no rosto`); assert.ok(P.sonsOk !== false);
  P.run(220); assert.ok(!P.A.mxHost); assert.ok(!body.st.m.has('face'), 'a máscara do rosto quebrou'); finito(body.root); limpo();
});

test('os poderes 3D acompanham a simulação e têm traço para jogar sem WebGL', () => {
  avisos.length = 0;
  for (const [id, up] of [['SN', 0], ['SU', 0], ['SD', 0], ['HD', 0], ['SB', 0], ['HB', 0], ['SF', 0], ['JS', 190], ['JSD', 190]]) {
    const P = palco('monk', 230); P.A.ruxM = []; P.step(); if (up) { P.A.y = -up; P.A.ground = false; K.setState(P.A, 'air'); }
    K.startMove(P.M, P.A, id, 0);
    P.run(60, () => { for (const E of K.mxAll(P.M)) { const D = K.MXV_ACTORS[E.kind]; assert.ok(D.wire, E.kind); for (const L of D.wire(E, P.M)) for (const p of L) for (const v of p) assert.ok(Number.isFinite(v), E.kind); assert.ok(V.actors.has(E.id)); finito(V.actors.get(E.id).root); } });
    for (const X of V.list) assert.ok(!X.bad, X.name);
  }
  limpo();
});

test('fusão, Panteão e máscara caída: efeitos e peças montam sem erro', () => {
  avisos.length = 0; let P = palco('koi', 260); P.give([['ronin'], ['kane']]); P.run(4); K.startMove(P.M, P.A, 'SD', 0); let choque = 0; P.run(150, () => { if (V.list.some(x => x.name === 'ruxChoque')) choque++; }); assert.ok(choque > 15);
  P = palco('koi', 500); P.give([['ronin'], ['kane'], ['tide']]); P.run(4); K.startMove(P.M, P.A, 'HD', 0); P.run(40); assert.ok(P.A.ruxPan > 0); assert.equal([...V.bodies.values()].find(b => b.id === 'roux').st.pan, 1); P.run(380); assert.equal(P.A.ruxM.length, 0);
  P = palco('koi', 260); P.give([['ronin'], ['kane']]); P.step(); K.setState(P.A, 'down'); P.run(30); assert.ok(K.mxAll(P.M).some(E => E.kind === 'ruxCaida'), 'a máscara caiu'); P.run(260); limpo();
});

test('A Galeria: os três deuses e o próprio rival entram em cena, com e sem WebGL, nos dois lados', () => {
  for (const gl of [true, false]) for (const swap of [false, true]) {
    avisos.length = 0; const P = palco('monk', 200, { gl }); P.give([['tide'], ['ronin'], ['destiny']]); if (swap) { P.A.x = 100; P.B.x = -100; P.A.face = -1; P.B.face = 1; }
    P.A.meter = 300; P.step(); K.startMove(P.M, P.A, 'X', 0); let vistos = 0, sala = 0;
    P.run(420, () => { if (P.M.cine) { vistos = Math.max(vistos, K.RUX_GX.gods.filter(Boolean).length); if (V.list.some(x => x.name === 'ruxSala' && !x.bad)) sala++; } });
    assert.equal(vistos, 4, `quatro corpos de verdade ${gl} ${swap} ${avisos.join('\n')}`); assert.deepEqual(JSON.parse(JSON.stringify(K.RUX_GX.cast.map(q => q[0]))), ['tide', 'ronin', 'destiny', 'monk']);
    assert.equal(sala > 200, gl); assert.ok(!V.list.some(x => x.name === 'ruxSala'), 'o corredor fecha'); limpo();
  }
});

test('A Galeria com qualquer elenco: todo lutador desenha como deus sem derrubar a cena', () => {
  corEstrita = false; avisos.length = 0; const P = palco('monk', 200), draw = K.FXD.ruxGods.draw;
  for (let i = 0; i < ids.length; i += 3) {
    Object.assign(K.RUX_GX, { slot: 0, cx: 0, side: 1, gods: [], cast: [0, 1, 2].map(j => { const c = ids[(i + j) % ids.length]; return [c, K.ruxPick(c, 'SN')]; }).concat([['monk', 'SN']]) });
    for (const g of K.RUX_X_GODS) for (const q of [4, 14, 24, 34]) { P.M.cine = { id: 'ruxGaleria', f: g + q, a: 0 }; draw(P.ctx, { life: 9 }, 0, env(P.G)); }
    K.RUX_GX.gods.slice(0, 3).forEach((g, j) => assert.ok(g, `${K.RUX_GX.cast[j][0]} não entrou: ${avisos.slice(-1)}`));
  }
  P.M.cine = null; corEstrita = true;
});

test('corpo: todos os golpes e reações desenham finitos; o pano não estica; os dois pés ficam no chão', () => {
  const P = palco('tide', 420), ctx = mockCtx(), moves = Object.keys(C.roux.moves);
  P.run(30); const S0 = P.G.views[0].S; assert.ok(Math.abs(Math.max(S0.fF[1], S0.fB[1]) - P.A.y) < 14, `pé a ${Math.max(S0.fF[1], S0.fB[1])}`);
  for (const id of moves) { const Q = palco('tide', 180), air = C.roux.moves[id].air; Q.A.ruxM = []; Q.step(); if (air) { Q.A.y = -170; Q.A.ground = false; K.setState(Q.A, 'air'); } K.startMove(Q.M, Q.A, id, 0); Q.run(34, i => { if (i % 3) return; const v = Q.G.views[0]; for (const j of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(v.S[j].slice(0, 2).every(Number.isFinite), `${id} ${j}`); for (const w of [v.extra.near, v.extra.far]) { assert.ok(w.max <= 1.15, `${id}: pano ${w.max}`); } K.drawFighter(ctx, v, v.S, env(Q.G)); }); }
  for (const st of ['hitstun', 'down', 'juggle', 'ko', 'victory']) { const Q = palco('tide', 300); Q.step(); K.setState(Q.A, st); for (let i = 0; i < 12; i++) { Q.G.views[0].step(Q.A, false); K.drawFighter(ctx, Q.G.views[0], Q.G.views[0].S, env(Q.G)); } }
  assert.ok(ctx.n > 5000);
});

test('menus: o boneco sem luta desenha com as três máscaras padrão', () => {
  V.reset(); const F = { char: 'roux', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 }, v = K.makeFighterView(F, 0), B = V.bodyOf(v, F), c = V.ctx(null), ctx = mockCtx();
  for (const an of Object.keys(C.roux.anims).filter(a => /idle|intro|victory|walk|taunt|ready/i.test(a))) { F.anim = an; F.aseq++; for (F.af = 0; F.af < 40; F.af++) { v.step(F, false); B.def.step(B.st, F, c); B.def.pose(B.st, F, v.S, c); } K.drawFighter(ctx, v, v.S, { time: 1, frame: 60, alpha: 1, M: null }); }
  assert.equal(B.st.m.size, 3); finito(B.root);
});

test('HUD: os cinco estados, nos dois lados', () => {
  const P = palco(), ctx = mockCtx(), L = K.RUX_DEF.look, seen = new Set();
  for (const n of [0, 1, 2, 3, 4]) { P.give([['tide'], ['ronin'], ['kane']].slice(0, n)); P.A.ruxPan = n === 4 ? 200 : 0; const l = L.hudLabel(P.M, P.A); seen.add(l.text); for (const side of [-1, 1, 'left', 'right']) L.hudDraw(ctx, P.M, P.A, { x: 40, y: 660, w: 300, h: 12, K: 0.7, side }); }
  assert.equal(seen.size, 5);
});

test('referências: impactos, efeitos, eventos e sons citados existem; globais com prefixo; mecânica pura', () => {
  const ctx = vm.createContext({}), uniq = (s, re) => [...new Set([...s.matchAll(re)].map(m => m[1]))];
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-roux.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx);
  for (const mv of Object.values(C.roux.moves)) { for (const h of mv.hits || []) { if (/^rux/.test(h.fx || '')) assert.ok(K.FXP.hitTypes[h.fx], `impacto ${h.fx}`); if (/^rux/.test(h.sfx || '')) assert.ok(SFX[h.sfx], `som ${h.sfx}`); } for (const e of mv.ev || []) if (/^rux/.test(e[1])) assert.ok(K.FXP.moves[e[1]], `efeito ${e[1]}`); }
  for (const n of uniq(MOVES, /emit\(M, '(rux\w+)'/g)) assert.ok(K.FXP.events[n], `evento ausente: ${n}`);
  for (const n of uniq(MOVES + ALLFX, /(?:sfx: |sfx\(|: \[)'(rux\w+)'/g)) assert.ok(SFX[n], `som ausente: ${n}`);
  for (const n of uniq(ALLFX, /spawn\('(rux\w+)'/g)) assert.ok(K.FXD[n], `efeito 2D ausente: ${n}`);
  for (const n of uniq(ALLFX, /(?:ruxFx3|MatrixView\.fx)\('(rux\w+)'/g)) assert.ok(K.MXV_FX[n], `efeito 3D ausente: ${n}`);
  const mech = MOVES.replace(/\/\/.*$/gm, ''); for (const bad of ['Math.random', 'Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.pow', '**', 'new Map', 'Date.', 'performance.', 'Effects.', 'Sound.', 'Kairos', 'MatrixView']) assert.ok(!mech.includes(bad), `mecânica: ${bad}`);
  for (const n of uniq(MOVES + DRAW + ALLFX + SFXJS + read('src/fighters/roux.js'), /^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)) assert.match(n, /^(rux|RUX|Rux)/, `global sem prefixo: ${n}`);
});

test('todos os sons SFX.rux* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 }, ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-roux.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx), names = Object.keys(SFX).filter(k => k.startsWith('rux'));
  assert.ok(names.length >= 28, `${names.length} sons`); for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
