// Testes da vista de Lentera (motor 5.0): esqueleto e panos finitos numa partida inteira, desvio do golpe ativo, o boneco da
// seleção, a luz e a sombra (a silhueta desenhada enche exatamente a caixa que acerta), os impactos, o supremo e os sons.
// Rodar: node --test tests/lentera-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.lentera;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);
const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };

let ltrViewK = null;
function viewCtx() {
  if (ltrViewK) return ltrViewK;
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  for (const f of [...simFiles(), ...views]) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null,
    MG_DEV_MAX: typeof MG_DEV_MAX !== 'undefined' ? MG_DEV_MAX : 6 })`, { filename: 'lentera-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  ltrViewK = K;
  return K;
}
function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
const panos = ex => [ex.tail, ...ex.sash].filter(Boolean);
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  for (const R of panos(view.extra)) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: pano`);
}
const stretch = R => { let m = 0; for (let i = 1; i < R.n; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg); return m; };

test('vista 5.0: partida inteira contra a IA com esqueleto e panos finitos; nenhum pano estica além de 1,15×', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.lentera, 'perfil registrado');
  const M = K.createMatch({ p1: 'lentera', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.lentera.look;
  let f = 0, worst = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    for (const R of panos(vs[0].extra)) worst = Math.max(worst, stretch(R));
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: f % 30 ? 0 : 1 });
      assert.ok(L.hudLabel(M, M.fighters[0]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(worst <= 1.15, `um pano esticou ${worst.toFixed(3)}×`);
});

test('golpe ativo: o desenho fica a no máximo MG_DEV_MAX da pose das caixas nos 49 golpes', () => {
  const K = viewCtx(), CH = K.CHARS.lentera;
  let worst = 0, label = '', checked = 0;
  for (const id of VISIBLE.filter(x => x !== 'X')) {
    const M = K.createMatch({ p1: 'lentera', p2: 'tide', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -500; B.x = 500;
    const v = K.makeFighterView(A, 0);
    for (let i = 0; i < 12; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    if (AIR[id]) { K.stepMatch(M, [K.IN.UP, 0]); v.step(A, false); for (let i = 0; i < 8; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); } }
    K.startMove(M, A, id, 0);
    const mv = CH.moves[id];
    for (let i = 0; i < mv.s + mv.a + 2 && A.st === 'attack'; i++) {
      K.stepMatch(M, [0, 0]); v.step(A, false);
      const h = mv.hits.find(x => A.mf >= x.f && A.mf < x.f + x.n), Bd = v.body;
      if (!h || A.mv !== id || Bd.mode !== 'active' || !Bd.lastT) continue;
      const d = Bd.rig.deviation(Bd.lastT) / Bd.R.s;
      checked++;
      if (d > worst) { worst = d; label = `${id}@${A.mf}`; }
    }
  }
  assert.ok(checked > 150, `quadros ativos conferidos: ${checked}`);
  assert.ok(worst <= K.MG_DEV_MAX + 1e-6, `desvio ${worst.toFixed(2)} em ${label}`);
});

test('o boneco da seleção (sem partida, env.M null) desenha Lentera em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'lentera', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'timeLose', 'fid.ltrTalk', 'fid.ltrWick', 'walk', 'run', 'jump', 'jump2', 'jump2b', 'ko']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});

// ---------- os efeitos ----------
function fxCtx(K4) {
  const calls = { sound: 0 };
  const noop = new Proxy({}, { get: () => () => {} });
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const deco = mockCtx();
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Camera: { shake() {}, kick() {} }, ScreenFX: noop, Music: { duck() {} },
    Decals: { ctx: deco, begin() { return deco; }, skid() {}, crack() {} },
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 } }, Sound: { sfx() { calls.sound++; } },
    GAME: { G: null }, FXP: { moves: {}, hitTypes: {}, events: {}, wallBounce() {} }, Supreme: { extra: {} }, MVFX_SFX: {}, ELEMENT_SFX: {} });
  if (K4) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  const files = [...simFiles(), ...views, 'src/fx/effects.js', 'src/fx/lentera.js', 'src/fx/lentera-combo.js', 'src/fx/lentera-cine.js', 'src/fx/lentera-extra.js'];
  for (const f of files) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, makeFighterView, startMove, IN, FXD, PROJ_API: { ltrShadowBox, ltrShapePts, ltrAim, LTR_LEVELS, ltrInLeaf }, FXP, Effects, Supreme, MVFX_SFX, ELEMENT_SFX, setGame(g) { GAME.G = g.G; } })`, { filename: 'lentera-fx-api.js' }).runInContext(ctx);
  K.buildRoster();
  return { K, calls };
}
function drawAll(K, G) {
  const c = mockCtx(), seen = new Set();
  for (const e of K.Effects.list) {
    const d = K.FXD[e.type];
    seen.add(e.type);
    for (const k of [0, 0.3, 0.6, 0.97]) {
      const age = k * e.life;
      if (d.step) d.step(e, age, G);
      d.draw(c, e, age, G);
    }
  }
  K.Effects.clear();
  return seen;
}

function scene(K4, p2 = 'tide') {
  const { K, calls } = fxCtx(K4);
  const M = K.createMatch({ p1: 'lentera', p2, seed: 5, skipIntro: true }), [A, B] = M.fighters;
  A.x = -100; B.x = 100;
  const views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const G = { M, views, skels: views.map(v => v.S), frame: 0, time: 0, alpha: 1, cam: { x: 0, y: -200, s: 1 }, V: { x: 0, y: 0, w: 1280, h: 720 } };
  K.setGame({ G });
  const tick = (a = 0, b = 0) => { K.stepMatch(M, [a, b]); views.forEach((v, i) => v.step(M.fighters[i], false)); G.skels = views.map(v => v.S); G.frame = M.frame; G.time = M.frame / 60; for (let i = 0; i < 2; i++) { const f = K.FXP.moves['frame.' + M.fighters[i].char]; if (f && M.fighters[i].char === 'lentera') f(M.fighters[i], views[i]); } };
  for (let i = 0; i < 4; i++) tick();
  return { K, calls, M, A, B, views, G, tick };
}
test('a sombra desenhada enche exatamente a caixa que acerta, no chão e na parede, nos dois sentidos', () => {
  const { K } = fxCtx(false), P = K.PROJ_API;
  for (const id of ['SN', 'H', 'HF', 'HD', 'KC']) for (const m of [1, 2.3, 4]) for (const wall of [0, 1, -1]) for (const dir of [1, -1]) for (const sw of [0, 1]) {
    const sh = { id, m, wall, x: wall * 1000 || 120, y: wall ? 150 : 0, sw: wall ? 0 : sw }, [x, y, w, h] = P.ltrShadowBox(sh);
    const pts = P.ltrShapePts(sh, [x, y, w, h], dir).flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    for (const [a, b] of [[Math.min(...xs), x], [Math.max(...xs), x + w], [Math.min(...ys), y], [Math.max(...ys), y + h]]) assert.ok(Math.abs(a - b) < 0.01, `${id} m${m} parede ${wall}: ${a} ≠ ${b}`);
  }
});
test('a luz: uma camada por lutador e por partida; aviso, sombra a caminho, golpe, folha, chama apagada e espelho desenham sem valor não finito', () => {
  for (const foe of ['tide', 'lentera']) {
    const { K, M, A, B, G, tick } = scene(false, foe), ctx = mockCtx();
    const layers = () => K.Effects.list.filter(e => e.type === 'ltrScene');
    assert.equal(layers().length, foe === 'lentera' ? 2 : 1);
    for (const lv of [0, 1, 2]) for (const id of ['SN', 'HD', 'H', 'HB', 'KC']) {
      Object.assign(A, { ltrLv: lv, ltrLy: K.PROJ_API.LTR_LEVELS[lv], ltrLx: A.x - 150 * A.face, ltrLit: 1 });
      A.st = 'idle'; B.x = A.x + 600 * A.face; K.startMove(M, A, id, 0);
      for (let i = 0; i < 55; i++) { tick(); for (const e of layers()) K.FXD.ltrScene.draw(ctx, e, 0, G); }
    }
    A.ltrLit = 0; A.ltrOff = 100;
    for (let i = 0; i < 20; i++) { tick(); for (const e of layers()) K.FXD.ltrScene.draw(ctx, e, 0, G); }
    assert.equal(layers().length, foe === 'lentera' ? 2 : 1, 'sem camada repetida');
    const old = layers()[0]; G.M = K.createMatch({ p1: 'lentera', p2: foe, seed: 6, skipIntro: true });
    K.FXD.ltrScene.draw(ctx, old, 3, G); assert.equal(old.life, 3, 'a camada some com a partida');
  }
});
for (const K4 of [false, true]) test(`efeitos ${K4 ? 'com' : 'sem'} Kairos: impactos, gestos, eventos, entrada, vitória e a cena do supremo`, () => {
  const { K, calls, M, A, B, views, G, tick } = scene(K4), seen = new Set(['ltrScene']);
  const add = s => { for (const t of s) seen.add(t); };
  for (const k of ['ltrHand', 'ltrHide', 'ltrHorn', 'ltrFoot', 'ltrHeavy', 'ltrShade', 'ltrFlame', 'ltrFinal']) for (const [dir, big, dmg] of [[1, 0, 30], [-1, 2, 120]]) { K.FXP.hitTypes[k](B.x, -60, dir, big, dmg); add(drawAll(K, G)); }
  for (const id of VISIBLE.filter(x => x !== 'X')) {
    const m = K.CHARS.lentera.moves[id]; Object.assign(A, { st: 'attack', mv: id, mf: m.s });
    for (const e of m.ev || []) if (typeof e[1] === 'string' && K.FXP.moves[e[1]]) K.FXP.moves[e[1]](A, views[0], {});
    add(drawAll(K, G));
  }
  Object.assign(A, { st: 'idle', mv: null });
  for (const n of ['land.lentera', 'jump.lentera', 'dash.lentera']) { K.FXP.moves[n](A, views[0], { v: 900 }); add(drawAll(K, G)); }
  for (const anim of ['intro', 'victory', 'timeLose', 'fid.ltrTalk']) { A.anim = anim; for (let f = 0; f < 60; f++) { A.af = f; K.FXP.moves['frame.lentera'](A, views[0]); } add(drawAll(K, G)); }
  A.st = 'run'; A.af = 9; K.FXP.moves['frame.lentera'](A, views[0]); A.st = 'idle';
  for (const [name, fn] of Object.entries(K.FXP.events)) {
    if (!name.startsWith('ltr')) continue;
    for (const slot of [0, 1]) for (const e of [{ r: 'hit', far: true, how: 'up' }, { r: 'block', far: false, how: 'down' }]) { fn({ type: name, slot, px: 40, py: -90, m: 2, dir: 1, by: 'x', n: 1, ...e }, G); add(drawAll(K, G)); }
  }
  M.cine = { id: 'ltrCena', f: 0, a: 0, d: 1 };
  for (const n of ['ltrCenaAbre', 'ltrCenaSopro', 'ltrCenaFim', 'ltrCenaVenia']) K.Supreme.extra[n]({ name: n, o: {} }, G, A, B, views[0], views[1]);
  const c = mockCtx(), cena = K.Effects.list.filter(e => /^ltrX/.test(e.type));
  assert.equal(cena.length, 2);
  for (let f = 0; f < 252; f++) { M.cine.f = f; for (const e of cena) K.FXD[e.type].draw(c, e, f / 60, G); }
  M.cine = null;
  for (const e of cena) { seen.add(e.type); K.FXD[e.type].draw(c, e, 1, G); assert.equal(e.life, 1, `${e.type} apaga fora da cinemática`); }
  const missing = Object.keys(K.FXD).filter(n => n.startsWith('ltr') && !seen.has(n));
  assert.deepEqual(missing, [], 'efeitos nunca nascidos');
  assert.ok(calls.sound > 30, `os efeitos tocam som (${calls.sound})`);
});
test('todo som citado existe e toca com valores finitos', () => {
  const calls = [], ok = o => { for (const v of Object.values(o)) if (typeof v === 'number') assert.ok(Number.isFinite(v)); calls.push(o); };
  const ctx = vm.createContext({ SFX: {}, aTone: (X, t, o) => ok(o), aNoise: (X, t, d, o) => { assert.ok(d > 0); ok(o); } });
  const f = path.join(root, 'src/audio/sfx-lentera.js');
  new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }).runInContext(ctx);
  const src = ['fx/lentera', 'fx/lentera-combo', 'fx/lentera-extra', 'fx/lentera-cine', 'moves/lentera', 'moves/lentera-special', 'moves/lentera-extra'].map(x => read(`src/${x}.js`)).join('\n');
  const used = new Set([...src.matchAll(/Sound\.sfx\('(ltr\w+)'/g), ...src.matchAll(/sfx: ?'(ltr\w+)'/g), ...src.matchAll(/: \['(ltr\w+)', [\d.]+\]/g)].map(m => m[1]));
  assert.ok(used.size > 12);
  for (const n of used) assert.ok(ctx.SFX[n], `som ${n} não existe`);
  for (const [n, fn] of Object.entries(ctx.SFX)) for (const o of [undefined, { pitch: 1.3 }]) { const k = calls.length; fn({ sfx: {} }, 0, 1, o); assert.ok(calls.length > k, `${n} mudo`); }
});
