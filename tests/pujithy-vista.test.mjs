// Testes de Pujithy, o Eremita — parte 2: auditoria de efeitos, sons e pureza da simulação, e a vista 5.0 (partida
// inteira, corrente, barba e bainha que não esticam, o boneco da seleção, as duas lanternas no espelho, a cena do
// supremo e o piso da luz). A parte 1 (kit, Vigília, IA) está em tests/pujithy.test.mjs.
// Rodar: node --test tests/pujithy-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.pujithy;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function need() { assert.ok(C, 'CHARS.pujithy não existe (o kit ainda não está cadastrado)'); }

// ---------- auditoria de efeitos, sons e pureza ----------
const MOVE_SRC = ['pujithy', 'pujithy-special', 'pujithy-plus', 'pujithy-combos', 'pujithy-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['pujithy', 'pujithy-combo', 'pujithy-cine', 'pujithy-extra'].map(f => read(`src/fx/${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-pujithy.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  need();
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(pjt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(pjt\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(pjt\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(pjt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\[\d+, '(pjtX\w+)'(?:, \{[^}]*\})?\]/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinefx ausente: ${n}`);
  for (const n of ['fid.pjtBeard', 'fid.pjtLantern', 'fid.pjtStaff', 'cine.pjtSextaLuz', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, DOM nem apresentação; tudo com o prefixo', () => {
  need();
  const src = (MOVE_SRC + read('src/fighters/pujithy.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(pjt|PJT)/, `global sem prefixo: ${n}`);
  const view = ['src/fighters/draw-pujithy.js', 'src/fighters/draw-pujithy-rig.js', 'src/fighters/draw-pujithy-motion.js', 'src/fighters/draw-pujithy-extra.js', 'src/fx/pujithy.js', 'src/fx/pujithy-combo.js', 'src/fx/pujithy-cine.js', 'src/fx/pujithy-extra.js', 'src/audio/sfx-pujithy.js'].map(read).join('\n').replace(/\/\/.*$/gm, '');
  for (const n of [...view.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1])) assert.match(n, /^(pjt|PJT)/, `global de vista sem prefixo: ${n}`);
});

// ---------- a vista 5.0 (cada arquivo num vm.Script com o caminho real: a cobertura conta) ----------
let VIEW = null;
function viewCtx() {
  if (VIEW) return VIEW;
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const fx = ['src/fx/effects.js', 'src/fx/present.js', 'src/fx/presets.js'].filter(f => all.includes(f)).concat(all.filter(f => /src\/fx\/pujithy[a-z-]*\.js$/.test(f)));
  const noop = () => {};
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, window: {}, navigator: { userAgent: 'node' },
    Particles: { spawn: noop, burst: noop }, PT: new Proxy({}, { get: () => 0 }), Decals: new Proxy({}, { get: () => noop }),
    Sound: { sfx: noop, play: noop, music: noop }, Camera: { shake: noop, punch: noop, kick: noop, zoom: noop, over: null }, HUD: { ann: [], announce: noop },
  });
  const files = [...simFiles(), ...views];
  for (const f of files) new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: path.join(ROOT, f) }).runInContext(ctx);
  // os efeitos dependem do presente (FXP, FXD, MVFX_SFX); se faltar algo do ambiente, a parte de efeitos fica de fora
  let fxOk = true;
  for (const f of fx) {
    try { new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: path.join(ROOT, f) }).runInContext(ctx); } catch (err) { fxOk = false; ctx.__fxErr = `${f}: ${err.message}`; }
  }
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null,
    FXP: typeof FXP !== 'undefined' ? FXP : null, FXD: typeof FXD !== 'undefined' ? FXD : null,
    pjtVLanternBase: typeof pjtVLanternBase !== 'undefined' ? pjtVLanternBase : null, pjtVChainSpan: typeof pjtVChainSpan !== 'undefined' ? pjtVChainSpan : null,
    Effects: typeof Effects !== 'undefined' ? Effects : null, pjtPlaceAt, setG(g) { globalThis.G = g; }, PJT_X_EXTRA: typeof PJT_X_EXTRA !== 'undefined' ? PJT_X_EXTRA : null })`, { filename: 'pujithy-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  K.fxOk = fxOk; K.fxErr = ctx.__fxErr;
  VIEW = K;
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
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const q of ex.chain.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corrente`);
  for (const b of ex.beard) for (const q of b.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: barba`);
  assert.ok(Number.isFinite(ex.lantern.x) && Number.isFinite(ex.lantern.y), `${label}: lanterna`);
}

test('vista 5.0: partida inteira contra a IA com esqueleto, corrente, barba e lanterna finitos; nada estica', () => {
  need();
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.pujithy, 'perfil registrado');
  const M = K.createMatch({ p1: 'pujithy', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.pujithy.look;
  let f = 0, maxChain = 0, maxBeard = 0, floor = 0, hook = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const ex = vs[0].extra;
    maxChain = Math.max(maxChain, ex.chainStretch);
    for (const b of ex.beard) maxBeard = Math.max(maxBeard, K.pjtVChainSpan(b) / b.len0);
    if (ex.lantern.on === 'floor') floor++; else if (ex.lantern.on === 'hook') hook++;
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(L.hudLabel(M, M.fighters[0]).text);
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(hook > 0, 'a lanterna pendurada no gancho');
  assert.ok(maxChain <= 1.15, `a corrente esticou ${maxChain.toFixed(3)}`);
  assert.ok(maxBeard <= 1.15, `a barba esticou ${maxBeard.toFixed(3)}`);
  assert.equal(vs[0].extra.resets, 0, 'nenhuma rede de segurança disparou');
  void floor;
});

test('a lanterna no chão: a corrente afrouxa, o cajado sai livre e as duas extremidades aparecem', () => {
  need();
  const K = viewCtx();
  const M = K.createMatch({ p1: 'pujithy', p2: 'tide', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -200; B.x = 300;
  const v = K.makeFighterView(A, 0), ctx = mockCtx();
  const run = (n, inp = 0) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [inp, 0]); v.step(A, M.hitstop > 0); K.drawFighter(ctx, v, v.S, { time: i / 60, frame: i, alpha: 1, M }); } };
  run(20);
  assert.equal(v.extra.lantern.on, 'hook');
  run(1, K.IN.SPECIAL | K.IN.DOWN); run(40);
  assert.equal(A.pjtMode, 1);
  assert.equal(v.extra.lantern.on, 'floor');
  assert.ok(Math.abs(v.extra.lantern.x - A.pjtCx) < 1, 'a peça desenhada no centro da simulação');
  const edges = v.extra.zoneEdges;
  assert.ok(edges && Math.abs(edges[0] - (A.pjtCx - 185)) < 0.5 && Math.abs(edges[1] - (A.pjtCx + 185)) < 0.5, `extremidades ${edges}`);
  assert.ok(v.extra.chainSlack > 0.2, 'a corrente afrouxou');
  // as duas lanternas do espelho têm recortes de base diferentes por slot
  const b0 = K.pjtVLanternBase(0), b1 = K.pjtVLanternBase(1);
  assert.notDeepEqual(b0, b1);
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha o Pujithy em todas as animações de cena', () => {
  need();
  const K = viewCtx();
  const F = { char: 'pujithy', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.pjtBeard', 'fid.pjtLantern', 'fid.pjtStaff']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});

test('efeitos: cada impacto, mvfx, evento e desenho de efeito do Pujithy roda sem erro', () => {
  need();
  const K = viewCtx();
  assert.ok(K.fxOk, `efeitos carregaram (${K.fxErr || ''})`);
  const M = K.createMatch({ p1: 'pujithy', p2: 'pujithy', seed: 3, skipIntro: true });
  const v = K.makeFighterView(M.fighters[0], 0);
  K.stepMatch(M, [0, 0]); v.step(M.fighters[0], false);
  const G = { M, views: [v, K.makeFighterView(M.fighters[1], 1)], t: 0 };
  const ctx = mockCtx(), F = M.fighters[0];
  let n = 0;
  for (const [k, fn] of Object.entries(K.FXP.hitTypes)) if (k.startsWith('pjt')) { fn(0, -100, 1, 1, 60); fn(0, -100, -1, 0, 20); n++; }
  for (const [k, fn] of Object.entries(K.FXP.moves)) if (k.startsWith('pjt')) { fn(F, v, {}, G); n++; }
  for (const [k, fn] of Object.entries(K.FXP.events)) if (k.startsWith('pjt')) { fn({ type: k, slot: 0, x: 0, y: 0, px: 0, py: -100, face: 1, dir: 1, long: true, target: 1, name: k, f: 10, k: 2, o: { k: 2 } }, G); n++; }
  for (const [k, d] of Object.entries(K.FXD)) if (k.startsWith('pjt')) {
    const e = { x: 0, y: -100, p: [0, -100], a: [0, -100], b: [100, -80], seed: 7, dir: 1, life: d.life || 0.5, n: 6, r: 40, k: 2, w: 100, slot: 0, cx: 0 };
    for (const age of [0, (d.life || 0.5) * 0.5, (d.life || 0.5) * 0.95]) d.draw(ctx, e, age, { M, G, t: 0, cam: { x: 0, y: 0, z: 1 } });
    n++;
  }
  assert.ok(n >= 30, `${n} efeitos exercitados`);
});

test('cena do supremo e piso da luz desenham quadro a quadro com a lanterna no chão (valores finitos)', () => {
  need();
  const K = viewCtx();
  assert.ok(K.fxOk && K.PJT_X_EXTRA && K.Effects, `efeitos carregaram (${K.fxErr || ''})`);
  const M = K.createMatch({ p1: 'pujithy', p2: 'tide', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -100; B.x = 80; A.face = 1; B.face = -1;
  const views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const G = { M, views, t: 0 }, ctx = mockCtx(), E = K.Effects;
  E.list.length = 0; K.setG(G);
  const frame = () => {
    E.time = (E.time || 0) + 1 / 60;
    for (let i = 0; i < 2; i++) views[i].step(M.fighters[i], M.hitstop > 0);
    for (const e of M.events) {
      if (e.type === 'pjtXSetup') K.FXP.events.pjtXSetup(e, G);
      else if (e.type === 'cinefx' && K.PJT_X_EXTRA[e.name]) K.PJT_X_EXTRA[e.name](e, G, A, B, views[0], views[1]);
    }
    for (const fx of E.list.slice()) {
      const d = K.FXD[fx.type];
      if (!d || !fx.type.startsWith('pjt')) continue;
      const age = E.time - fx.t0;
      d.draw(ctx, fx, Math.max(0, age), { M, G, t: E.time, alpha: 0.5, cam: { x: 0, y: 0, z: 1 } });
    }
  };
  K.pjtPlaceAt(M, A, -40);
  let n = 0, drew = 0;
  for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); frame(); }
  assert.ok(E.list.some(e => e.type === 'pjtPool'), 'o piso da luz existe');
  A.meter = 100; B.x = A.x + 90;
  K.startMove(M, A, 'X');
  while (!M.cine && n++ < 120) { K.stepMatch(M, [0, 0]); frame(); }
  assert.ok(M.cine && M.cine.id === 'pjtSextaLuz', 'a cinemática começou');
  while (M.cine && n++ < 600) { K.stepMatch(M, [0, 0]); frame(); if (E.list.some(e => e.type === 'pjtXScene')) drew++; }
  assert.ok(drew > 150, `a cena acompanhou a cinemática (${drew} quadros)`);
  for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); frame(); }
  assert.ok(!E.list.some(e => e.type === 'pjtXScene' && E.time - e.t0 < e.life), 'a cena some depois da cinemática');
  // fora da partida (a tela fechou): o piso se recolhe sozinho
  K.setG(null); E.time += 1;
  for (const fx of E.list.filter(e => e.type === 'pjtPool')) K.FXD.pjtPool.draw(ctx, fx, 0.1, { M: null });
  E.list.length = 0;
});

test('todos os sons SFX.pjt* sintetizam sem erro', () => {
  need();
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, sampleRate: 44100, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node, createBuffer: () => ({ getChannelData: () => new Float32Array(16) }) };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-pujithy.js']) new vm.Script(read(f), { filename: path.join(ROOT, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx);
  const names = Object.keys(SFX).filter(k => k.startsWith('pjt'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
