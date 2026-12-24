// Apoio dos testes de vista e de efeitos do Zé Bunda (tests/zebunda.test.mjs): contexto da vista 5.0, contexto dos
// efeitos com stubs, canvas que rejeita valor não finito e as medidas das cordas. Separado para o teste ficar em 800 linhas.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles as simAll } from './harness.mjs';
// o Relevo (relevo de palco, trabalho paralelo) é cenário: fica de fora destas vistas do Zé
const semRelevo = f => !/(^|\/)relevo(\/|\.js)/.test(f);
const simFiles = () => simAll().filter(semRelevo);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// cada arquivo roda como vm.Script próprio, com o caminho real (a cobertura sai por arquivo), e a API num script à parte
export function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => semRelevo(f) && /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  for (const f of [...simFiles(), ...views]) new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, { filename: 'zebunda-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  return K;
}
export function mockCtx() {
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
export function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const R of ex.mane) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: crina`);
  for (const R of ex.tails) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: faixa`);
  for (const e of ex.ears) assert.ok(Number.isFinite(e.a) && Number.isFinite(e.v), `${label}: orelha`);
}
// elo mais esticado das cordas (crina e pontas das faixas), em relação ao comprimento de repouso
export function ropeStretch(ex) {
  let m = 0;
  for (const R of [...ex.mane, ...ex.tails]) for (let i = 1; i < R.n; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg);
  return m;
}
// os efeitos (fx) rodam no contexto da vista com os efeitos reais (effects.js) e stubs para som, câmera, partículas,
// decalques, tela e Kairos: cada impacto, mvfx, evento e tempo de cinemática é chamado, e cada efeito nascido é
// desenhado em quatro idades com o canvas que rejeita valor não finito
export function fxCtx(K4) {
  const calls = { sound: 0, decal: 0 };
  const noop = new Proxy({}, { get: () => () => {} });
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => semRelevo(f) && /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const deco = mockCtx();
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Camera: { shake() {}, kick() {} }, ScreenFX: noop, Music: { duck() {} },
    Decals: { ctx: deco, begin() { calls.decal++; return deco; }, skid() {}, crack() {} },
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 } }, Sound: { sfx() { calls.sound++; } }, FXP: { moves: {}, hitTypes: {}, events: {}, wallBounce() {} }, Supreme: { extra: {} } });
  if (K4) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  const files = [...simFiles(), ...views, 'src/fx/effects.js', 'src/fx/zebunda.js', 'src/fx/zebunda-combo.js', 'src/fx/zebunda-cine.js', 'src/fx/zebunda-extra.js'];
  for (const f of files) new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: path.join(root, f) }).runInContext(ctx);
  // a face da parede vem do palco (stage.js, fora da simulação): a mesma conta dele
  new vm.Script(`globalThis.WALL_FACE = ARENA.half - ARENA.wallPad + 20;`, { filename: 'zebunda-fx-wall.js' }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, makeFighterView, startMove, IN, FXD, FXP, Effects, Supreme, CINE })`, { filename: 'zebunda-fx-api.js' }).runInContext(ctx);
  K.buildRoster();
  return { K, calls };
}
export function drawAll(K, G) {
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
// chama cada impacto, mvfx, evento e tempo de cinemática do Zé e desenha cada efeito nascido; depois roda a cena do
// corredor quadro a quadro na cinemática inteira e uma vez fora dela (gone: a vida de cada camada depois disso)
export function fxSweep(K) {
  const M = K.createMatch({ p1: 'zebunda', p2: 'tide', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -100; B.x = 100;
  const views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const tick = () => { K.stepMatch(M, [0, 0]); views.forEach((v, i) => v.step(M.fighters[i], false)); };
  for (let i = 0; i < 4; i++) tick();
  const G = { M, views, frame: M.frame, alpha: 1, cam: { x: 0, y: -200, s: 1 } };
  const seen = new Set();
  const add = s => { for (const t of s) seen.add(t); };
  // impactos: pequeno e grande, para os dois lados
  for (const [name, fn] of Object.entries(K.FXP.hitTypes)) for (const [dir, big, dmg] of [[1, false, 30], [-1, true, 120]]) { fn(B.x, -110, dir, big, dmg); add(drawAll(K, G)); void name; }
  // mvfx: parado, na Disparada longa e com o golpe de cada combo
  const mvs = Object.keys(K.CHARS.zebunda.moves);
  for (const [name, fn] of Object.entries(K.FXP.moves)) {
    if (!/zbn|zebunda/.test(name)) continue;
    for (const st of [{}, { st: 'attack', mv: 'SF', mf: 30, zbnAct: true, zbnLong: true, zbnX0: -300, zbnDir: 1, zbnVx0: -100, zbnVtx: 120 }, { st: 'run' }]) {
      Object.assign(A, st);
      for (const mv of name.startsWith('frame') || name.startsWith('land') ? [A.mv] : mvs.slice(0, 3).concat(['L2', 'LB'])) { A.mv = mv; fn(A, views[0], { v: 2000 }); }
      add(drawAll(K, G));
    }
  }
  // as falas de entrada, vitória, gestos e tontura (frame.zebunda, uma vez por quadro de animação)
  const frameFx = K.FXP.moves['frame.zebunda'];
  Object.assign(A, { st: 'idle', mv: null, zbnAct: false });
  for (const anim of ['intro', 'victory', 'fid.zbnSniff', 'fid.zbnScrape', 'fid.zbnScratch', 'timeLose', 'zbnTonto']) {
    A.anim = anim;
    for (let f = 0; f < 130; f++) { A.af = f; frameFx(A, views[0]); }
    add(drawAll(K, G));
  }
  // eventos da mecânica, com e sem armadura, e a montagem das cenas
  for (const [name, fn] of Object.entries(K.FXP.events)) {
    for (const e of [{ type: name, slot: 0, dir: 1, armor: true, px: 60, py: -110, ax: -200, run: 900, side: 1 }, { type: name, slot: 0 }]) {
      Object.assign(A, { st: 'attack', mv: 'SF', mf: 20, zbnAct: true, zbnLong: true, zbnX0: -300 });
      fn(e, G);
      // efeitos que seguem o javali: vivos e depois apagados
      for (const v of K.Effects.list) if (v.alive) { v.alive(); }
      add(drawAll(K, G));
    }
  }
  // tempos das cinemáticas, nos três apertos e nas porteiras
  for (const [name, fn] of Object.entries(K.Supreme.extra)) {
    if (!name.startsWith('zbn')) continue;
    for (const k of [0, 1, 2]) { fn({ name, o: { k } }, G, A, B, views[0], views[1]); add(drawAll(K, G)); }
  }
  // a cena do corredor no tempo inteiro da cinemática, com o rival em pé e caído
  K.FXP.events.zbnXSetup({ ax: A.x, run: 900, side: 1 });
  const scene = K.Effects.list.slice();
  const c = mockCtx();
  M.cine = { id: 'zbnPorteira', f: 0, a: 0, d: 1 };
  for (let f = 0; f < 262; f++) { M.cine.f = f; for (const e of scene) K.FXD[e.type].draw(c, e, f / 60, G); }
  // fora da cinemática a cena se apaga sozinha
  M.cine = null;
  const gone = scene.map(e => { K.FXD[e.type].draw(c, e, 4, G); return e.life; });
  K.Effects.clear();
  return { seen, gone };
}
