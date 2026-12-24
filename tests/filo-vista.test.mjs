// Filó: a vista. O andar procedural das seis patas (apoio travado, passo em arco, marcha alternada, osso que não
// estica), a saia, os fios desenhados sobre os nós da simulação, os efeitos, a cinemática, os sons e o HUD.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const FX = ['src/fx/filo.js', 'src/fx/filo-combo.js', 'src/fx/filo-cine.js', 'src/fx/filo-extra.js'];
const MOVES_JS = ['filo', 'filo-special', 'filo-plus', 'filo-combos', 'filo-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_JS = FX.map(read).join('\n');
const DRAW_JS = ['filo-rig', 'filo', 'filo-motion', 'filo-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_JS = read('src/audio/sfx-filo.js');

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
  const calls = { sound: [] }, noop = new Proxy({}, { get: () => () => {} });
  const all = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '?motor=5' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Camera: { shake() {}, kick() {} }, ScreenFX: noop, Music: { duck() {} }, Decals: noop,
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 } }, Sound: { sfx(n, v) { assert.ok(Number.isFinite(v), `volume de ${n}`); calls.sound.push(n); } },
    FXP: { moves: {}, hitTypes: {}, events: {}, wallBounce() {} }, Supreme: { extra: {} }, MVFX_SFX: {}, ELEMENT_SFX: {} });
  if (kairos) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  for (const f of [...simFiles(), ...views, 'src/fx/effects.js', ...FX]) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, setState, playAnim, IN, drawFighter, drawShadow, FXD, FXP, Effects, Supreme, MVFX_SFX, PROJ,
    pisoY, filPins, filYAt, filLive, FilLegs, V5: FighterViewV5, MOTION45 })`).runInContext(ctx);
  K.buildRoster();
  return Object.assign(K, { calls });
}
const K = viewCtx(), I = K.IN;

function scene(p2 = 'tide', dist = 900, o = {}) {
  const M = K.createMatch(Object.assign({ p1: 'filo', p2, seed: 5, skipIntro: true }, o)), [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2;
  const views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const step = (a = 0, b = 0) => {
    K.stepMatch(M, [a, b]);
    for (const e of M.events) if (e.type === 'hit') views[e.target].impulse(e, e.dmg);
    views.forEach((v, i) => v.step(M.fighters[i], M.hitstop > 0));
  };
  return { M, A, B, views, v: views[0], legs: views[0].extra.legs, step };
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// os três ossos de cada pata no comprimento certo e o joelho acima do chão
function bones(legs, F, label) {
  for (const l of legs.L) {
    const { a, k, e, t } = l.c;
    for (const [p, q, n, nome] of [[a, k, 74, 'coxa'], [k, e, 106, 'canela'], [e, t, 40, 'alfinete']]) assert.ok(Math.abs(dist(p, q) - n) < 0.6, `${label}: ${nome} da pata ${l.i} mede ${dist(p, q).toFixed(1)} (${n}), em ${F.st}`);
    assert.ok(k[1] <= K.pisoY(F) + 6, `${label}: joelho da pata ${l.i} ${(k[1] - K.pisoY(F)).toFixed(0)} abaixo do chão, em ${F.st}`);
  }
}

// ---------- as patas ----------
for (const [nome, inp, dir] of [['andando para a frente', () => I.RIGHT, 1], ['recuando', () => I.LEFT, -1], ['correndo', i => (i === 1 ? 0 : I.RIGHT), 1], ['parada', () => 0, 0],
  ['freando e virando de rumo', i => (i % 60 < 30 ? I.RIGHT : i % 60 < 42 ? 0 : I.LEFT), 0]]) {
  test(`patas, ${nome}: o apoio plantado não desliza, osso não estica e nunca falta apoio dos dois lados`, () => {
    const { A, B, legs, step } = scene('kane', 1200);
    A.x = dir < 0 ? 300 : -560; B.x = 900;
    let slide = 0, steps = 0, few = 0, both = 0, n = 0;
    const plant = new Map(), arcs = [];
    for (let i = 0; i < 150; i++) {
      step(inp(i));
      if (i < 20) continue;
      n++;
      bones(legs, A, `${nome} ${i}`);
      const down = legs.L.filter(l => l.mode === 'plant' && !l.sw);
      if (down.length < 3) few++;
      const g = legs.L.map(l => !!l.sw), ga = g[0] || g[2] || g[4], gb = g[1] || g[3] || g[5];
      if (ga && gb) both++;
      for (const l of legs.L) {
        if (l.mode !== 'plant' || l.sw) { if (plant.has(l.i)) steps++; plant.delete(l.i); if (l.sw) arcs.push(K.pisoY(A) - l.y); continue; }
        // o que se vê: a ponta da cadeia, não o alvo guardado
        if (plant.has(l.i)) slide = Math.max(slide, dist(plant.get(l.i), l.c.t));
        else plant.set(l.i, l.c.t.slice());
      }
    }
    assert.ok(slide < 1.5, `apoio deslizou ${slide.toFixed(2)} u`);
    assert.ok(few <= n * 0.12, `menos de três patas no chão em ${few} de ${n} quadros`);
    assert.ok(both <= n * 0.12, `os dois grupos no ar em ${both} de ${n} quadros`);
    if (dir) { assert.ok(steps >= 12, `${steps} passos`); assert.ok(Math.max(...arcs) > 12, 'o passo sobe em arco'); }
    if (nome === 'parada') assert.ok(steps <= 6, `parada, pisa à toa (${steps})`);
  });
}

test('marcha alternada: andando, os dois trios se revezam', () => {
  const { A, B, legs, step } = scene('kane', 1200);
  A.x = -560; B.x = 900;
  const seq = [];
  for (let i = 0; i < 140; i++) {
    step(I.RIGHT);
    if (i < 20) continue;
    const g = legs.L.some(l => l.sw && l.i % 2 === 0) ? 'a' : legs.L.some(l => l.sw) ? 'b' : '';
    if (g && seq[seq.length - 1] !== g) seq.push(g);
  }
  assert.ok(seq.length >= 6, `trocas de grupo: ${seq.join('')}`);
});

test('patas no pulo, no golpe, apanhando e caída: ossos inteiros, joelho fora do chão, e pousam em até 8 quadros', () => {
  const { M, A, B, legs, step } = scene('kane', 700);
  let air = 0, ground = -1;
  for (let i = 0; i < 90; i++) {
    step(i === 0 ? I.UP : 0); bones(legs, A, `pulo ${i}`);
    if (legs.air) air++;
    if (air && ground < 0 && A.y >= K.pisoY(A) - 1) ground = i;
    if (ground > 0 && i === ground + 8) assert.ok(legs.L.every(l => l.mode === 'plant' && Math.abs(l.y - K.pisoY(A)) < 30), 'as seis pousaram');
  }
  assert.ok(air > 10, 'recolheu no ar');
  for (const id of ['L1', 'H', 'KD', 'HU', 'HD', 'SN', 'SU', 'SD']) {
    K.startMove(M, A, id, 0);
    let struck = 0;
    for (let i = 0; i < 50; i++) { step(); bones(legs, A, `${id} ${i}`); if (legs.L.some(l => l.mode === 'strike')) struck++; }
    if (K.CHARS.filo.moves[id].pat) assert.ok(struck > 3, `${id}: a pata golpeia`);
  }
  B.x = A.x + 90; B.face = -1; A.face = 1;
  const seen = new Set();
  for (const id of ['L1', 'HU', 'HD', 'H']) { K.startMove(M, B, id, 0); for (let i = 0; i < 90; i++) { step(); seen.add(A.st); bones(legs, A, `apanha ${id} ${i}`); } B.x = A.x + 90 * (A.face || 1); }
  assert.ok(seen.has('hitstun') || seen.size > 2, [...seen].join());
  A.hp = 1; A.x = 0; B.x = 90; B.face = -1; K.startMove(M, B, 'H', 0);
  for (let i = 0; i < 160; i++) { step(); bones(legs, A, `nocaute ${i} ${A.st}`); }
});

test('em cima do fio, o chão das patas é a corda da simulação', () => {
  const { M, A, B, legs, step } = scene('kane', 1300);
  A.x = -500; A.face = 1; K.startMove(M, A, 'SN', 0);
  for (let i = 0; i < 60; i++) step();
  B.x = 900;
  K.startMove(M, A, 'SF', 0);
  let on = 0;
  for (let i = 0; i < 60; i++) {
    step();
    if (!(A.filRun >= 0) || !K.filLive(A, A.filRun)) continue;
    const q = K.filPins(A, A.filRun);
    for (const l of legs.L) if (l.mode === 'plant' && !l.sw && l.x > Math.min(q[0], q[2]) && l.x < Math.max(q[0], q[2])) { on++; assert.ok(Math.abs(l.y - K.filYAt(A, A.filRun, l.x)) < 1.5, `pata ${l.i} fora da corda`); }
  }
  assert.ok(on > 8, `${on} apoios na corda`);
});

// ---------- partida, seleção, desenho ----------
test('vista 5.0: partidas inteiras contra a IA (e o espelho) com esqueleto, patas e saia finitos', () => {
  assert.ok(K.MOTION45.filo, 'perfil de movimento');
  for (const p2 of ['kane', 'filo']) {
    const { M, views } = scene(p2, 500, { seed: 11 });
    assert.ok(views[0] instanceof K.V5, 'vista 5.0');
    const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')], ctx = mockCtx(), look = K.CHARS.filo.look;
    let max = 0, f = 0;
    for (; M.phase !== 'matchEnd' && f < 60 * 240; f++) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) if (e.type === 'hit') views[e.target].impulse(e, e.dmg);
      views.forEach((v, i) => v.step(M.fighters[i], M.hitstop > 0));
      const F = M.fighters[0], ex = views[0].extra;
      max = Math.max(max, ex.skirt.max);
      if (f % 3 === 0) {
        bones(ex.legs, F, `partida ${p2} ${f}`);
        for (const p of ex.skirt.p) assert.ok(Number.isFinite(p[0] + p[1]), `saia ${f}`);
        for (const j of ['hip', 'neck', 'head', 'hF', 'hB', 'fF', 'fB']) assert.ok(views[0].S[j].every(Number.isFinite), `${j} ${f}`);
      }
      if (f % 12 === 0) {
        views.forEach((v, i) => { if (M.fighters[i].char === 'filo') { K.drawShadow(ctx, v.S); K.drawFighter(ctx, v, v.S, { time: f / 60, frame: f, alpha: 1, M }); } });
        look.hudDraw(ctx, M, F, { x: 20, y: 60, w: 300, h: 18, K: 1, side: f % 24 ? 0 : 1 });
        assert.ok(look.hudLabel(M, F).text);
      }
    }
    assert.equal(M.phase, 'matchEnd');
    assert.ok(max <= 1.15, `a saia esticou ${max.toFixed(3)}`);
  }
});

test('o boneco da seleção (sem luta, env.M nulo) desenha todas as animações de cena', () => {
  const F = { char: 'filo', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of Object.keys(K.CHARS.filo.anims).filter(a => /^(idle|intro|victory|timeLose|fid\.)/.test(a))) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 120; i++) { F.af++; view.step(F, false); if (i % 4 === 0) K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    assert.ok(view.S.head.every(Number.isFinite), anim);
  }
  assert.ok(ctx.n > 500);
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
for (const kairos of [false, true]) test(`efeitos ${kairos ? 'com' : 'sem'} Kairos: impactos, golpes de verdade, eventos e a cinemática só desenham valores finitos`, () => {
  const X = kairos ? viewCtx(true) : K, seen = new Set();
  for (const fn of Object.entries(X.FXP.hitTypes)) if (fn[0].startsWith('fil')) {
    const G = { M: { frame: 0, fighters: [{ x: 0, y: 0 }, { x: 0, y: 0 }] }, views: [], frame: 0, cam: { x: 0, y: 0, s: 1 } };
    for (const [dir, big, dmg] of [[1, false, 30], [-1, true, 120]]) { fn[1](50, -110, dir, big, dmg); drawAll(X, G, seen); }
  }
  const called = new Set();
  for (const p2 of ['tide', 'filo']) for (const id of Object.keys(X.CHARS.filo.moves)) {
    const M = X.createMatch({ p1: 'filo', p2, seed: 5, skipIntro: true }), [A, B] = M.fighters, views = M.fighters.map((F, i) => X.makeFighterView(F, i));
    const mv = X.CHARS.filo.moves[id], G = { M, views, frame: 0, alpha: 1, cam: { x: 0, y: -200, s: 1 } };
    A.x = -60; B.x = 60;
    const tick = () => {
      X.stepMatch(M, [0, 0]); G.frame++;
      views.forEach((v, i) => v.step(M.fighters[i], false));
      const cur = A.st === 'attack' && A.mv ? X.CHARS.filo.moves[A.mv] : null;
      if (cur && cur.ev) for (const e of cur.ev) if (e[0] === A.mf && X.FXP.moves[e[1]]) { X.FXP.moves[e[1]](A, views[0]); called.add(e[1]); }
      for (const e of M.events) if (/^fil/.test(e.type) && X.FXP.events[e.type]) { X.FXP.events[e.type](e, G); called.add(e.type); }
      X.FXP.moves['frame.filo'](A, views[0]);
    };
    tick();
    if (mv.air) { A.y = -190; X.setState(A, 'air'); } else if (/^S[FD]$/.test(id)) { B.x = 330; X.startMove(M, A, 'SN', 0); for (let i = 0; i < 48; i++) tick(); }
    X.startMove(M, A, id, 0);
    for (let i = 0; i < 80; i++) { tick(); if (i % 9 === 4) { const list = X.Effects.list.length; void list; drawAll(X, G, seen); } }
    drawAll(X, G, seen);
  }
  const M = X.createMatch({ p1: 'filo', p2: 'tide', seed: 5, skipIntro: true }), [A, B] = M.fighters, views = M.fighters.map((F, i) => X.makeFighterView(F, i));
  X.stepMatch(M, [0, 0]); views.forEach((v, i) => v.step(M.fighters[i], false));
  const G = { M, views, frame: 9, alpha: 1, cam: { x: 0, y: -200, s: 1 } };
  const pts = Array.from({ length: 20 }, (_, i) => (i % 2 ? -96 + i : i * 13));
  for (const why of ['life', 'cut', 'worn', 'back', 'net', 'free']) { X.FXP.events.filSnap({ type: 'filSnap', slot: 0, why, pts }, G); drawAll(X, G, seen); }
  for (const [t, e] of [['filThread', { kind: 0 }], ['filThread', { kind: 1 }], ['filVib', { i: 1 }], ['filRun', { hot: 1, dir: 1 }], ['filNet', { n: 3, r: 1 }], ['filLeash', {}], ['filTaut', { target: 1 }], ['filSig', {}]]) {
    X.FXP.events[t](Object.assign({ type: t, slot: 0, target: 1, px: 40, py: -90 }, e), G); drawAll(X, G, seen);
  }
  for (const n of ['land.filo', 'jump.filo', 'dash.filo']) X.FXP.moves[n](A, views[0], { v: 900 });
  drawAll(X, G, seen);
  // a cinemática inteira, dos dois lados, e a cena que se apaga fora dela
  for (const side of [1, -1]) {
    X.FXP.events.filXSetup({ type: 'filXSetup', slot: 0, target: 1, cx: 0, cy: -150, r: 300, side });
    const list = X.Effects.list.slice(), c = mockCtx();
    M.cine = { id: 'filX', f: 0, a: 0, d: 1 };
    for (let f = 0; f < 280; f += 2) {
      M.cine.f = f; G.frame = f;
      if (f % 40 === 0) for (const [n, fn] of Object.entries(X.Supreme.extra)) if (n.startsWith('fil')) fn({ name: n, o: { k: (f / 40) % 5 } }, G, A, B, views[0], views[1]);
      for (const e of list) { seen.add(e.type); if (X.FXD[e.type].step) X.FXD[e.type].step(e, f / 60, G); X.FXD[e.type].draw(c, e, f / 60, G); }
    }
    M.cine = null; X.Effects.clear();
  }
  // o bilro rebatido pelo rival
  X.PROJ.filBilro.draw(mockCtx(), { owner: 1, filOwner: 0, vx: -500 }, 30, -90, G);
  const mine = Object.keys(X.FXD).filter(n => n.startsWith('fil'));
  assert.deepEqual(mine.filter(n => !seen.has(n)), [], 'efeitos nunca nascidos');
  assert.ok(X.calls.sound.length > 80, `sons pedidos: ${X.calls.sound.length}`);
  for (const n of ['filThread', 'filVib', 'filRun', 'filNet', 'filLeash']) if (n !== 'filVib') assert.ok(called.has(n), `${n} nunca saiu da simulação`);
});

// ---------- auditoria ----------
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
test('todos os sons, impactos, efeitos de golpe e eventos referenciados existem', () => {
  const sfx = new Set(uniq(SFX_JS, /\b(fil\w+)\s*\(X/g)), all = MOVES_JS + FX_JS + DRAW_JS;
  for (const n of uniq(all, /(?:sfx: |Sound\.sfx\()'(fil\w+)'/g).concat(uniq(FX_JS, /: \['(fil\w+)', [\d.]+\]/g))) assert.ok(sfx.has(n), `som ausente: ${n}`);
  for (const mv of Object.values(K.CHARS.filo.moves)) {
    for (const h of mv.hits || []) if (/^fil/.test(h.fx || '')) assert.ok(K.FXP.hitTypes[h.fx], `impacto ausente: ${h.fx} (${mv.id})`);
    for (const e of mv.ev || []) if (/^fil/.test(e[1])) assert.ok(K.FXP.moves[e[1]] || K.MVFX_SFX[e[1]], `efeito ausente: ${e[1]} (${mv.id})`);
  }
  for (const n of uniq(MOVES_JS, /emit\(M, '(fil\w+)'/g)) assert.ok(K.FXP.events[n], `evento ausente: ${n}`);
});
test('pureza: simulação sem acaso, relógio, tela nem trigonometria do JS; todo nome global com o prefixo', () => {
  const src = (MOVES_JS + read('src/fighters/filo.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  // a respiração (`idleFx`, só pose) usa seno, como em todo o elenco; a mecânica e os golpes, nunca
  const mech = MOVES_JS.replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**', 'new Map']) assert.ok(!mech.includes(bad), `mecânica: ${bad}`);
  const tops = uniq((src + DRAW_JS + FX_JS + SFX_JS), /^(?:function|const|let|class) ([A-Za-z_]\w*)/gm);
  for (const n of tops) assert.match(n, /^(fil|FIL|Fil)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.fil* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 }, ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-filo.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const SFX = new vm.Script('SFX').runInContext(ctx), names = Object.keys(SFX).filter(k => k.startsWith('fil'));
  assert.ok(names.length >= 24, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
