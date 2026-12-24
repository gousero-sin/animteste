// Micélia na vista 5.0 (MoveGo): esqueleto e panos finitos numa partida inteira, véu e vestido sem esticar nem cruzar
// fileiras, poses sem osso enterrado (a causa do corpo cuspido para cima), pose e corpo juntos depois do golpe rente, HUD,
// boneco da seleção (sem estado de luta), tapete, Marcas e todos os efeitos, com um contexto de desenho que recusa valor
// não finito. A simulação está em micelia.test.mjs. Rodar: node --test tests/micelia-vista.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FX_FILES = ['src/fx/micelia.js', 'src/fx/micelia-combo.js', 'src/fx/micelia-extra.js', 'src/fx/micelia-cine.js'];

function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, globalAlpha: 1, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    createLinearGradient(...a) { check(...a); return grad(); }, createRadialGradient(...a) { check(...a); return grad(); },
    drawImage(img, ...a) { assert.ok(img); check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
  };
  for (const k of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'translate', 'rotate', 'scale', 'transform', 'fillRect', 'rect']) target[k] = (...a) => check(...a);
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => {} : undefined), set: (o, k, v) => { if (k === 'lineWidth' || k === 'globalAlpha') check(v); o[k] = v; return true; } });
}
// cada arquivo roda no próprio vm.Script com o nome real (a cobertura conta linha por arquivo)
function viewCtx(extra = [], stubs = {}) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const document = { createElement: () => { const c = { width: 0, height: 0 }, g = mockCtx(); c.getContext = () => g; return c; } };
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams, document,
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }), ...stubs });
  for (const f of [...simFiles(), ...views, ...extra]) new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, CHAR_DEFS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow, resolvePose, solvePose,
    V5: FighterViewV5, MOTION45, PROJ, mclPlant, mclKneeY, MCL_CLEAR, MCL_LEG_MAX })`, { filename: 'micelia-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  K.global = code => new vm.Script(code).runInContext(ctx);
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
}

test('vista 5.0: partida inteira contra a IA; véu e vestido nunca passam de 1,15× nem cruzam fileiras; nada dispara', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45.micelia, 'perfil de movimento registrado');
  const M = K.createMatch({ p1: 'micelia', p2: 'kane', seed: 11 }), vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')], ctx = mockCtx(), L = K.CHARS.micelia.look;
  let f = 0, stretch = 0, crossed = 0; const labels = new Set(), states = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0], ex = vs[0].extra;
    stretch = Math.max(stretch, ex.stretch()); crossed += ex.crossed();
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 }); L.hudDraw(ctx, M, F, { x: 900, y: 20, w: 300, h: 18, K: 0.6, side: 1 });
      const lb = L.hudLabel(M, F); assert.ok(lb && lb.text && lb.color); labels.add(lb.text); states.add(lb.state);
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(stretch > 0 && stretch <= 1.15, `pano esticou ${stretch.toFixed(3)}`);
  assert.equal(crossed, 0, 'fileiras cruzadas'); assert.equal(vs[0].extra.resets, 0, 'nenhum pano disparou');
  assert.ok(labels.size >= 4 && states.size >= 2, `rótulos: ${[...labels].join(', ')}`);
});

test('poses: nenhum joelho de pé plantado fica enterrado, e a perna cabe no comprimento', () => {
  const K = viewCtx(), poses = K.CHAR_DEFS.micelia.poses;
  assert.ok(Object.keys(poses).length > 60);
  for (const [name, q] of Object.entries(poses)) for (const f of ['fF', 'fB']) {
    if (!q.hip || !q[f] || q[f][1] < -12) continue;
    assert.ok(K.mclKneeY(q, f) <= -K.MCL_CLEAR + 0.01, `${name}: joelho ${f} a ${K.mclKneeY(q, f).toFixed(1)}`);
    assert.ok(Math.hypot(q[f][0] - q.hip[0], q[f][1] - q.hip[1]) <= K.MCL_LEG_MAX + 1, `${name}: perna ${f} longa demais`);
  }
});

test('golpes rentes: depois dos quadros ativos o corpo físico continua na pose (tronco a menos de 40°)', () => {
  const K = viewCtx(), lean = S => Math.atan2((S.neck[0] - S.hip[0]) * S.face, S.hip[1] - S.neck[1]) * 180 / Math.PI;
  for (const id of ['SF', 'HD', 'LD', 'LD2', 'KD', 'LCD', 'KCD']) {
    const M = K.createMatch({ p1: 'micelia', p2: 'tide', seed: 3, skipIntro: true }), [A, B] = M.fighters, v = K.makeFighterView(A, 0);
    A.x = -300; B.x = 300;
    for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    K.startMove(M, A, id, 0);
    for (let i = 0; i < 70 && (A.st === 'attack' || i < 3); i++) {
      K.stepMatch(M, [0, 0]); v.step(A, M.hitstop > 0);
      if (v.body.mode === 'recover') assert.ok(Math.abs(lean(v.S) - lean(v.body.lastT)) < 40, `${id} mf${A.mf}: tronco ${lean(v.S).toFixed(0)}° contra ${lean(v.body.lastT).toFixed(0)}°`);
    }
  }
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha Micélia em todas as animações de cena', () => {
  const K = viewCtx(), F = { char: 'micelia', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.mclListen', 'fid.mclSpore', 'fid.mclBrim']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 150; i++) { F.af++; view.step(F, false); if (i % 3 === 0) { K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); } }
    finite(view, anim);
  }
});

test('textura viva: dois passos por quadro, no máximo 96×96 células, e o campo segue entre 0 e 1', () => {
  const K = viewCtx(), T = K.global('new MclTexture(3)');
  const n = T.v.length; assert.ok(n <= 96 * 96, `${n} células`);
  for (let i = 0; i < 400; i++) T.step(i / 400);
  assert.ok(T.v.every(v => v >= 0 && v <= 1), 'campo fora de [0, 1]'); assert.ok(T.canvas());
});

test('efeitos: cada mvfx, impacto, evento, tapete, Marcas, projétil e a cinemática desenham sem erro', () => {
  const spawned = [], nop = new Proxy(function () {}, { get: (o, k) => (k === Symbol.toPrimitive ? () => 0 : nop), apply: () => nop });
  const FXD = {}, FXP = { moves: {}, hitTypes: {}, events: {}, move(n, F, v) { return FXP.moves[n] ? FXP.moves[n](F, v) : null; } }, live = [];
  const spawn = (t, o = {}) => { if (!FXD[t]) return null; const e = Object.assign({ type: t, t0: 0, life: FXD[t].life || 0.5, seed: 1 }, o); spawned.push(e); live.push(e); return e; };
  const stubs = { FXD, FXP, MVFX_SFX: {}, ELEMENT_SFX: {}, PROJ_SFX: {}, Supreme: { extra: {} }, Sound: { sfx() {} }, Music: nop, Camera: nop, ScreenFX: nop, Kairos: nop, PT: nop, Particles: nop,
    fxPos: (e, env) => (e.follow ? e.follow(env) : e.p), Effects: { list: live, time: 0, spawn } };
  const K = viewCtx(FX_FILES, stubs), ctx = mockCtx(), M = K.createMatch({ p1: 'micelia', p2: 'micelia', seed: 3, skipIntro: true }), [A, B] = M.fighters, G = { M, views: [], frame: 0 };
  K.global('g => { globalThis.G = g; }')(G);
  const views = G.views = M.fighters.map((F, i) => K.makeFighterView(F, i)), used = { mv: new Set(), ev: new Set(), fxd: new Set(), cine: new Set(), proj: new Set() };
  const keep = new Map(); // efeitos longos (tapete, Marcas, terra, bosques): um de cada tipo e lado segue vivo
  const drawAll = () => {
    const env = { M, alpha: 0.5, time: M.frame / 60, frame: M.frame };
    for (const e of spawned.splice(0)) {
      const d = FXD[e.type]; used.fxd.add(e.type);
      if (e.life > 2) keep.set(e.type + (e.slot || 0), e);
      for (const age of [0, e.life * 0.4, e.life * 0.9]) { if (d.step) d.step(e, age, env); if (d.draw) d.draw(ctx, e, age, env); }
    }
    for (const e of keep.values()) { const d = FXD[e.type]; if (d.step) d.step(e, 0.5, env); if (M.frame % 2 === 0) d.draw(ctx, e, 0.5, env); }
    live.length = 0; live.push(...keep.values());
  };
  const tick = (a = 0, b = 0) => {
    K.stepMatch(M, [a, b]); G.frame++;
    for (let i = 0; i < 2; i++) views[i].step(M.fighters[i], M.hitstop > 0);
    for (const e of M.events) {
      const F = M.fighters[e.slot], ext = stubs.Supreme.extra[e.name];
      if (e.type === 'mvfx' && FXP.moves[e.name]) { used.mv.add(e.name); FXP.moves[e.name](F, views[e.slot]); }
      if (e.type === 'hit' && FXP.hitTypes[e.fx]) for (const big of [0, 1, 2]) FXP.hitTypes[e.fx](e.px || 0, e.py || -100, e.dir || 1, big, e.dmg || 40);
      if (FXP.events[e.type]) { used.ev.add(e.type); FXP.events[e.type](e, G); }
      if (e.type === 'cinefx' && ext) { used.cine.add(e.name); ext(e, G, F, M.fighters[1 - e.slot], views[e.slot], views[1 - e.slot]); }
    }
    for (const n of ['frame.micelia', 'land.micelia', 'jump.micelia', 'dash.micelia']) if (FXP.moves[n] && (n[0] === 'f' || G.frame % 40 === 0)) FXP.moves[n](A, views[0]);
    for (const P of M.projectiles || []) if (/^mcl/.test(P.type) && K.PROJ[P.type].draw) { used.proj.add(P.type); K.PROJ[P.type].draw(ctx, P, P.x, P.y, G); }
    drawAll();
  };
  for (const id of Object.keys(K.CHARS.micelia.moves)) { // todos os golpes, um de cada vez, com colônia no chão
    A.x = -80; B.x = 80; A.y = B.y = A.vx = A.vy = B.vx = B.vy = 0; A.face = 1; B.face = -1; A.hp = B.hp = 900; A.meter = 100;
    for (let i = 0; i < 30 && !(A.st === 'idle' && B.st === 'idle'); i++) tick();
    K.mclPlant(M, A, 60, 5, 'teste');
    if (K.CHARS.micelia.moves[id].air) { A.y = -200; A.st = 'air'; }
    K.startMove(M, A, id, 0);
    for (let i = 0; i < (id === 'X' ? 460 : 70); i++) tick();
  }
  const ai = [K.createAI(0, 'chaotic', 7, 'mestre'), K.createAI(1, 'aggressive', 9, 'mestre')]; // dois campos no mesmo chão
  for (let i = 0; i < 1500 && M.phase !== 'matchEnd'; i++) tick(K.aiInput(ai[0], M), K.aiInput(ai[1], M));
  for (const t of Object.keys(FXD)) if (!used.fxd.has(t)) spawn(t, { p: [0, -100], slot: 0, r: 40, n: 5, h: 40, cx: 0, side: 1 });
  drawAll();
  for (const n of Object.keys(FXP.hitTypes)) for (const big of [0, 2]) FXP.hitTypes[n](0, -100, -1, big, 80);
  drawAll();
  assert.ok(used.mv.size >= 30, `mvfx usados: ${used.mv.size}`); assert.ok(used.proj.size >= 3, `projéteis: ${[...used.proj].join(', ')}`);
  assert.ok(used.cine.size >= 3 && used.ev.size >= 5, `cinemática: ${[...used.cine].join(', ')} · eventos: ${[...used.ev].join(', ')}`);
  for (const t of ['mclCarpet', 'mclMarks', 'mclXSoil', 'mclXGrove']) assert.ok(used.fxd.has(t), `efeito não usado: ${t}`);
});
