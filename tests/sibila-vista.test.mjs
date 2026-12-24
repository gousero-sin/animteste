// Testes de Sibila, o Oráculo dos Hábitos — parte 3: auditoria de efeitos, sons e pureza, e a vista 5.0 (partida inteira
// com casaco, corrente e fitas que não esticam, a régua de cartas presa à mão, a carta em cima do rival fora da cabeça
// dele, o boneco da seleção, a cena do supremo e o HUD). O Caderno está em tests/sibila.test.mjs e o kit em sibila-kit.
// Rodar: node --test tests/sibila-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.sibila;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function need() { assert.ok(C, 'CHARS.sibila não existe (o kit ainda não está cadastrado)'); }

// ---------- auditoria de efeitos, sons e pureza ----------
const MOVE_FILES = ['sibila', 'sibila-special', 'sibila-plus', 'sibila-combos', 'sibila-extra'].map(f => `src/moves/${f}.js`);
const FX_FILES = ['sibila', 'sibila-combo', 'sibila-cine', 'sibila-extra'].map(f => `src/fx/${f}.js`);
const DRAW_FILES = ['', '-rig', '-motion', '-extra'].map(f => `src/fighters/draw-sibila${f}.js`);
const MOVE_SRC = MOVE_FILES.map(read).join('\n'), FX_SRC = FX_FILES.map(read).join('\n'), SFX_SRC = read('src/audio/sfx-sibila.js');
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  need();
  const hasSfx = n => new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC);
  const sfx = [...uniq(MOVE_SRC + FX_SRC, /(?:sfx: |sfxAt\(|Sound\.sfx\(|PROJ_SFX\.\w+ = |: \[)'(sbl\w+)'/g)];
  assert.ok(sfx.length >= 25, `${sfx.length} sons referenciados`);
  for (const n of sfx) if (!/^sbl\w+Fx$/.test(n)) assert.ok(hasSfx(n) || hasSfx(n + '0'), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(sbl\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bsfx: '(sbl\w+)'/g)) assert.ok(hasSfx(n) || hasSfx(n + '0'), `som de golpe ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(sbl\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC + read('src/fighters/sibila.js'), /emit\(M, '(sbl\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\[\d+, '(sblX\w+)'(?:, \{[^}]*\})?\]/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinefx ausente: ${n}`);
  for (const n of ['fid.sblLens', 'fid.sblFlip', 'fid.sblNote', 'cine.sblOpen', 'cine.sblEnd', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, DOM nem apresentação; tudo com o prefixo', () => {
  need();
  const src = (MOVE_SRC + '\n' + read('src/fighters/sibila.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const view = [...DRAW_FILES, ...FX_FILES, 'src/audio/sfx-sibila.js'].map(read).join('\n').replace(/\/\/.*$/gm, '');
  for (const s of [src, view]) for (const n of uniq(s, /^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)) assert.match(n, /^(sbl|SBL)/, `global sem prefixo: ${n}`);
});

// ---------- a vista 5.0 (cada arquivo num vm.Script com o caminho real: a cobertura conta) ----------
let VIEW = null;
function viewCtx() {
  if (VIEW) return VIEW;
  const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const fx = ['src/fx/effects.js', 'src/fx/supreme.js', 'src/fx/present.js', 'src/fx/presets.js', ...FX_FILES.filter(f => all.includes(f)).sort((a, b) => all.indexOf(a) - all.indexOf(b))];
  const noop = () => {}, played = [];
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, window: {}, navigator: { userAgent: 'node' },
    Particles: { spawn: noop, burst: noop }, PT: new Proxy({}, { get: () => 0 }), Decals: new Proxy({}, { get: () => noop }), Music: { duck: noop },
    Sound: { sfx: n => played.push(n), play: noop, music: noop }, Camera: { shake: noop, punch: noop, kick: noop, zoom: noop, over: null, x: 0, y: -150, s: 1 }, HUD: { ann: [], announce: noop },
  });
  const run = f => new vm.Script(read(f), { filename: path.join(ROOT, f) }).runInContext(ctx);
  for (const f of [...simFiles(), ...views, ...fx]) run(f);
  const K = new vm.Script(`({ buildRoster, CHARS, PROJ, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow, sblGlyph, sblNote, sblPredict, sblOverAt,
    V5: FighterViewV5, MOTION45, FXP, FXD, Effects, Supreme: typeof Supreme !== 'undefined' ? Supreme : null, setG(g) { globalThis.G = g; } })`, { filename: 'sibila-view-api.js' }).runInContext(ctx);
  K.buildRoster(); K.played = played;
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
const ENV = (M, K) => ({ M, time: K.Effects.time || 0, frame: 0, alpha: 0.5, cam: { x: 0, y: -150, s: 1 }, V: { w: 1280, h: 720 } });
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const R of [ex.chain, ...ex.ribbon]) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corrente ou fita`);
  for (const c of ex.cards) assert.ok(Number.isFinite(c.x + c.y + c.r + c.fl), `${label}: carta`);
  for (const c of [ex.front, ex.back]) for (const v of c.x) assert.ok(Number.isFinite(v), `${label}: casaco`);
}
// desenha tudo o que está na lista de efeitos, em várias idades
function drawFx(K, ctx, M, ages = [0, 0.3, 0.6, 0.95]) {
  let n = 0;
  for (const e of K.Effects.list.slice()) {
    const d = K.FXD[e.type];
    if (!d || !e.type.startsWith('sbl')) continue;
    const life = Math.min(e.life || d.life || 0.5, 6);
    for (const k of ages) { const env = ENV(M, K); if (d.step) d.step(e, life * k, env); d.draw(ctx, e, life * k, env); }
    n++;
  }
  return n;
}
const teach = (K, F, sym, n = 5) => { for (let i = 0; i < n; i++) K.sblNote(F, sym); K.sblPredict(F); };

test('vista 5.0: partidas inteiras contra a IA com esqueleto, casaco e cartas finitos; nada estica', () => {
  need();
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.sibila, 'perfil registrado');
  const ctx = mockCtx(), L = K.CHARS.sibila.look;
  for (const [p2, seed] of [['kane', 11], ['tide', 4]]) {
    const M = K.createMatch({ p1: 'sibila', p2, seed });
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
    assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
    const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
    let f = 0, coat = 0, over = 0;
    const G = { M, views: vs, t: 0 }; K.setG(G); K.Effects.list.length = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) {
        if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
        if (e.type.startsWith('sbl') && K.FXP.events[e.type]) K.FXP.events[e.type](e, G);
      }
      for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
      coat = Math.max(coat, vs[0].extra.coatStretch);
      if (f % 3 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
      if (f % 15 === 0) {
        K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
        L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: f % 30 ? 1 : 0 });
        assert.ok(L.hudLabel(M, M.fighters[0]).text);
        over += drawFx(K, ctx, M, [0.4]);
        K.Effects.list.splice(0, K.Effects.list.length, ...K.Effects.list.filter(e => e.type === 'sblOver'));
      }
      for (const P of M.projectiles) if (P.type.startsWith('sbl') && K.PROJ[P.type].draw) K.PROJ[P.type].draw(ctx, P, P.x, P.y, G);
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
    assert.ok(over > 0, 'a carta em cima do rival foi desenhada');
    assert.ok(coat <= 1.15, `o casaco esticou ${coat.toFixed(3)}`);
    assert.equal(vs[0].extra.resets, 0, 'nenhuma rede de segurança disparou');
  }
  K.setG({ M: null, views: [] }); K.Effects.list.length = 0;
});

test('a carta prevista fica acima da cabeça do rival, nos oito símbolos, e o rival no alto não some atrás dela', () => {
  need();
  const K = viewCtx(), ctx = mockCtx();
  for (let sym = 0; sym < 8; sym++) {
    const M = K.createMatch({ p1: 'sibila', p2: 'tide', seed: 3, skipIntro: true }), [A] = M.fighters;
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i)), G = { M, views: vs, t: 0 };
    K.setG(G); K.Effects.list.length = 0; K.stepMatch(M, [0, 0]);
    teach(K, A, sym);
    assert.equal(A.sblP, sym);
    for (let i = 0; i < 30; i++) {
      K.stepMatch(M, [0, 0]); for (let k = 0; k < 2; k++) vs[k].step(M.fighters[k], false);
      const o = vs[0].extra.over; if (o) { const e = ENV(M, K); if (K.FXD.sblOver.step) K.FXD.sblOver.step(o, i / 60, e); K.FXD.sblOver.draw(ctx, o, i / 60, e); }
    }
    const at = K.sblOverAt(0, G), head = vs[1].S.head;
    assert.ok(at.p[1] + at.H / 2 <= head[1] - 12, `símbolo ${sym}: a carta (${at.p[1].toFixed(0)}, altura ${at.H.toFixed(0)}) sobre a cabeça ${head[1].toFixed(0)}`);
  }
  K.setG({ M: null, views: [] }); K.Effects.list.length = 0;
});

test('a régua de cartas: alinhada, as oito vão com a mão e ficam na frente do rosto', () => {
  need();
  const K = viewCtx();
  const M = K.createMatch({ p1: 'sibila', p2: 'tide', seed: 3, skipIntro: true }), [A, B] = M.fighters;
  A.x = -300; B.x = 300; const v = K.makeFighterView(A, 0);
  for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  K.stepMatch(M, [K.IN.HEAVY | K.IN.RIGHT, 0]); v.step(A, false);
  assert.equal(A.mv, 'HF');
  while (A.mf < 15) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  const h = v.S.hF, xs = v.extra.cards.map(c => (c.x - h[0]) * A.face);
  assert.ok(xs.every(x => x > 0), `cartas atrás da mão: ${xs.map(x => x.toFixed(0))}`);
  assert.ok(Math.max(...xs) > 80, `a régua alcança ${Math.max(...xs).toFixed(0)}`);
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha em todas as animações de cena', () => {
  need();
  const K = viewCtx();
  const F = { char: 'sibila', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.sblLens', 'fid.sblFlip', 'fid.sblNote']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});

test('efeitos: cada impacto, mvfx e evento do kit roda e o que nasce dele desenha até o fim', () => {
  need();
  const K = viewCtx(), ctx = mockCtx();
  const M = K.createMatch({ p1: 'sibila', p2: 'sibila', seed: 3, skipIntro: true });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i)), G = { M, views: vs, t: 0 }, F = M.fighters[0];
  K.setG(G); K.Effects.list.length = 0; K.stepMatch(M, [0, 0]);
  teach(K, F, 0);
  for (let i = 0; i < 10; i++) { K.stepMatch(M, [0, 0]); for (let k = 0; k < 2; k++) vs[k].step(M.fighters[k], false); }
  F.sblVx = -40; F.sblVt = 60;
  let n = 0; const born = new Set();
  const flush = () => { for (const e of K.Effects.list) born.add(e.type); drawFx(K, ctx, M); K.Effects.list.length = 0; vs[0].extra.over = null; n++; };
  for (const face of [1, -1]) {
    F.face = face;
    for (const [k, fn] of Object.entries(K.FXP.hitTypes)) if (k.startsWith('sbl')) { fn(0, -100, face, 1, 60); fn(0, -100, face, 0, 20); flush(); }
    for (const [k, fn] of Object.entries(K.FXP.moves)) if (k.startsWith('sbl')) { fn(F, vs[0]); flush(); }
    for (const [k, fn] of Object.entries(K.FXP.events)) if (k.startsWith('sbl') && k !== 'sblXSetup') for (let sym = 0; sym < 8; sym += 3) { fn({ type: k, slot: 0, target: 1, sym, want: sym, got: (sym + 1) % 8, s: sym, q: 0.8, x: 40, y: -120, dir: face, n: 2, reads: 2, dmg: 30 }, G); flush(); }
  }
  assert.ok(n >= 100, `${n} efeitos exercitados`);
  const idle = Object.keys(K.FXD).filter(k => /^sbl(?!X|Over)/.test(k) && !born.has(k));
  assert.deepEqual(idle, [], 'peças de efeito que nunca nascem');
  for (const [k, D] of Object.entries(K.PROJ)) if (k.startsWith('sbl') && k !== 'sblCaderno') for (const vx of [600, -600]) for (const t of [1, 12, 40]) D.draw(ctx, { type: k, vx, vy: 40, t, o: { k: t % 3 }, x: 0, y: -100 }, 0, -100, G);
  for (let s = -1; s < 8; s++) for (const d of [1, -1]) if (s >= 0) K.sblGlyph(ctx, s, 20, d, '#000', '#fff');
  K.setG({ M: null, views: [] });
});

test('cena do supremo desenha quadro a quadro, com cada fantasma do rival, e some no fim', () => {
  need();
  const K = viewCtx(), ctx = mockCtx(), E = K.Effects;
  assert.ok(K.Supreme && K.Supreme.extra.sblXInk, 'Supreme.extra');
  for (const [foe, side] of [['tide', 1], ['ronin', -1]]) {
    const M = K.createMatch({ p1: 'sibila', p2: foe, seed: 5, skipIntro: true }), [A, B] = M.fighters;
    A.x = -45 * side; B.x = 45 * side; A.face = side; B.face = -side; A.meter = 100;
    const views = M.fighters.map((F, i) => K.makeFighterView(F, i)), G = { M, views, t: 0 };
    K.setG(G); E.list.length = 0;
    let n = 0, drew = 0;
    const frame = () => {
      E.time = (E.time || 0) + 1 / 60;
      for (let i = 0; i < 2; i++) views[i].step(M.fighters[i], M.hitstop > 0);
      for (const e of M.events) {
        if (K.FXP.events[e.type] && e.type.startsWith('sbl')) K.FXP.events[e.type](e, G);
        else if (e.type === 'cinefx' && e.name.startsWith('sbl') && K.Supreme.extra[e.name]) K.Supreme.extra[e.name](e, G, A, B, views[0], views[1]);
      }
      for (const fx of E.list.slice()) { const d = K.FXD[fx.type]; if (!d || !/^sbl/.test(fx.type)) continue; const age = E.time - fx.t0; if (age >= 0 && age < fx.life) { const env = ENV(M, K); if (d.step) d.step(fx, age, env); d.draw(ctx, fx, age, env); } }
      K.drawFighter(ctx, views[0], views[0].S, { time: E.time, frame: n, alpha: 1, M });
    };
    K.stepMatch(M, [0, 0]); frame();
    K.startMove(M, A, 'X');
    while (!M.cine && n++ < 120) { K.stepMatch(M, [0, 0]); frame(); }
    assert.ok(M.cine, 'a cinemática começou');
    while (M.cine && n++ < 700) { K.stepMatch(M, [0, 0]); frame(); if (E.list.some(e => e.type === 'sblXPaper' && E.time - e.t0 < e.life)) drew++; }
    assert.ok(drew > 120, `a cena acompanhou a cinemática (${drew} quadros)`);
    for (let i = 0; i < 40; i++) { K.stepMatch(M, [0, 0]); frame(); }
    assert.ok(!E.list.some(e => /^sblX/.test(e.type) && E.time - e.t0 < e.life), 'a cena some depois da cinemática');
  }
  K.setG({ M: null, views: [] }); E.list.length = 0;
});

test('todos os sons SFX.sbl* sintetizam sem erro', () => {
  need();
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, sampleRate: 44100, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node, createBuffer: () => ({ getChannelData: () => new Float32Array(16) }) };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-sibila.js']) new vm.Script(read(f), { filename: path.join(ROOT, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx), names = Object.keys(SFX).filter(k => k.startsWith('sbl'));
  assert.ok(names.length >= 36, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
