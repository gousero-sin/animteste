// Paredes vivas (F2 do update de cenários): biblioteca de materiais de parede, estados de dano e aplicação nos
// cenários antigos. Prova que a camada é só apresentação (a luta tem a mesma impressão digital com e sem ela, com
// os eventos de verdade chegando nas paredes), que os estados avançam com os baques e zeram no round, que os nove
// materiais desenham nos três estados sem `time` nas folhas e que os cenários antigos recebem a ficha certa.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const arr = a => Array.from(a, v => v);

const PAREDES_FILES = ['src/scene/paredes.js', 'src/scene/paredes-mats.js', 'src/scene/paredes-mats2.js'];
const VIEW_BASE = ['src/engine/stage.js', 'src/scene/biombo.js', 'src/audio/synth.js', 'src/audio/music.js', 'src/scene/bastidor-view.js', 'src/audio/stage-audio.js'];
const MATS = ['stone', 'rock', 'wood', 'metal', 'glass', 'paper', 'brick', 'bamboo', 'tile'];
const OLD13 = ['temple', 'storm', 'lava', 'necropole', 'abismo', 'beco', 'acrecao', 'lunar', 'conves', 'recife', 'quebramar', 'santuario', 'lux'];

// partículas e Kairos de mentira que contam o que receberam
const STUBS = `
  const SFX = { prpBreakStone() {}, prpBreakWood() {}, prpMetalHit() {} };
  const Kairos = { calls: 0, debris() { Kairos.calls++; }, onEvent() {} };
  const Sound = { ready: true, muted: false, sfxMuted: false, vol: { master: 1, music: 0.5, sfx: 1 }, ac: { state: 'running', currentTime: 0 }, X: null, played: [], sfx(n) { Sound.played.push(n); } };
  const PT = { DUST: 0, SPARK: 1, BLOOD: 2, SHARD: 3, DEBRIS: 4, EMBER: 5, SMOKE: 6, GLOW: 7, STREAK: 8 };
  const Particles = { n: 0, type: [], burst(t, x, y, n) { Particles.n += n; }, spawn() { Particles.n++; } };
`;

function fakeCtx(log = []) {
  const grad = { addColorStop() {} };
  return new Proxy({ log }, {
    get(t, k) {
      if (k in t) return t[k];
      return (...a) => { log.push(String(k)); return String(k).startsWith('create') ? grad : undefined; };
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

// vista sozinha (sem simulação), com cenários de mentira no lugar dos 10 de arte própria
function loadView({ paredes = true, stubs13 = false, palco = false } = {}) {
  const fake = stubs13 ? `
    const WALL_CALLS = {};
    for (const id of ${JSON.stringify(OLD13)}) {
      if (STAGES[id]) continue;
      defineStage({ id, name: id, glyph: '壁', sky: [[60, 60, 80], [200, 190, 180]], ink: [120, 110, 100], art() {},
        wallEdge: false, wall(ctx, s) { WALL_CALLS[id] = (WALL_CALLS[id] || 0) + 1; ctx.fillRect(0, 0, s, 1); },
        onEvent() { WALL_CALLS[id + ':ev'] = (WALL_CALLS[id + ':ev'] || 0) + 1; }, reset() {} });
    }` : 'const WALL_CALLS = {};';
  const files = ['src/engine/math.js', ...VIEW_BASE, ...(paredes ? PAREDES_FILES : []), 'src/stages/templo.js'];
  const code = 'const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };\n' + STUBS + files.map(read).join('\n;\n') + fake
    + (palco ? '\n;\n' + read('src/stages/palco-paredes.js') : '')
    + `\n;({ STAGES, WALL_ART, WALL_LIB, WALL_FACE, extendStage, drawWalls, Biombo, Particles, Kairos, Sound, WALL_CALLS,
      Paredes: typeof Paredes !== 'undefined' ? Paredes : null, PAREDES_PALCO: typeof PAREDES_PALCO !== 'undefined' ? PAREDES_PALCO : null })`;
  return vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'paredes-view.js' });
}

// simulação, com ou sem a vista inteira das paredes no mesmo realm recebendo os eventos e desenhando
function fight({ view, stage = 'temple', p1 = 'ronin', p2 = 'magnus', seed = 7, frames = 2400 }) {
  const viewCode = view ? STUBS + [...VIEW_BASE, ...PAREDES_FILES, 'src/stages/templo.js', 'src/stages/palco-paredes.js'].map(read).join('\n;\n') : '';
  const code = simFiles().map(read).join('\n;\n') + '\n;\n' + viewCode
    + `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, DT,
      STAGES: typeof STAGES !== 'undefined' ? STAGES : null, drawWalls: typeof drawWalls !== 'undefined' ? drawWalls : null,
      Paredes: typeof Paredes !== 'undefined' ? Paredes : null })`;
  const S = vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'paredes-luta.js' });
  S.buildRoster();
  const M = S.createMatch({ p1, p2, seed, stage, skipIntro: true });
  const a = S.createAI(0, 'aggressive', 11, 6), b = S.createAI(1, 'defensive', 23, 6);
  const st = view ? S.STAGES[stage] : null, G = { M, time: 0 }, ctx = fakeCtx();
  let h = 2166136261, bounces = 0, maxState = 0, f = 0;
  const mix = v => { h = Math.imul(h ^ (Math.round(v * 100) | 0), 16777619) >>> 0; };
  if (st && st.reset) st.reset();
  for (; f < frames && M.phase !== 'matchEnd'; f++) {
    // arremesso contra a parede a cada 4 s, igual nas duas corridas: a simulação emite os quiques de verdade
    if (f % 240 === 120) {
      const B = M.fighters[1], s = f % 480 === 120 ? 1 : -1;
      Object.assign(B, { x: s * 900, y: -120, vx: s * 1500, vy: -200, wb: true, wbUsed: false, st: 'juggle', stunT: 40 });
    }
    S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
    G.time += S.DT;
    for (const e of M.events) if (e.type === 'wallBounce') bounces++;
    if (st) {
      for (const e of M.events) st.onEvent(e, G);
      st.step(S.DT, G);
      if (f % 6 === 0) { ctx.log.length = 0; S.drawWalls(ctx, st); }
      maxState = Math.max(maxState, S.Paredes.stateOf(1), S.Paredes.stateOf(-1));
    }
    for (const F of M.fighters) { mix(F.x); mix(F.y); mix(F.hp); mix(F.vx); mix(F.vy); }
    for (const pr of M.props) { mix(pr.x); mix(pr.y); mix(pr.hp); }
    mix(M.events.length);
  }
  return { h, bounces, maxState, frames: f };
}

test('as paredes vivas carregam depois do Bastidor e os cenários antigos depois de todos os cenários', () => {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const at = f => all.indexOf(f);
  for (const f of [...PAREDES_FILES, 'src/stages/palco-paredes.js']) assert.ok(at(f) > 0, `${f} está no index.html`);
  assert.equal(at('src/scene/paredes.js'), at('src/scene/bastidor-view.js') + 1);
  assert.ok(at('src/scene/paredes-mats.js') > at('src/scene/paredes.js') && at('src/scene/paredes-mats2.js') > at('src/scene/paredes.js'));
  for (const f of all.filter(f => /^src\/stages\//.test(f) && f !== 'src/stages/palco-paredes.js')) assert.ok(at(f) < at('src/stages/palco-paredes.js'), `${f} antes da extensão`);
  assert.ok(!simFiles().some(f => /paredes/.test(f)), 'nada das paredes entra na simulação');
});

test('a luta é a mesma com e sem as paredes vivas recebendo os eventos e desenhando', () => {
  for (const [stage, p2] of [['temple', 'magnus'], ['temple', 'monk']]) {
    const sem = fight({ view: false, stage, p2 }), com = fight({ view: true, stage, p2 });
    assert.equal(com.h, sem.h, `${stage} × ${p2}`);
    assert.equal(com.frames, sem.frames);
    assert.ok(com.bounces >= 4, `quiques de verdade chegaram nas paredes (${com.bounces})`);
    assert.equal(com.maxState, 2, 'e racharam até o fim');
  }
});

test('quiques na parede rácham: inteira → rachada → muito rachada, só do lado batido; projétil não conta', () => {
  const V = loadView({ palco: true });
  const st = V.STAGES.temple, P = V.Paredes;
  const F = { x: 960, y: -40, vx: -640 }, G = { M: { fighters: [{ x: 0, y: 0, vx: 0 }, F] }, time: 1 };
  st.reset();
  V.drawWalls(fakeCtx(), st); // o kit de desenho existe antes do primeiro baque (como no jogo)
  st.onEvent({ type: 'wallBounce', slot: 1, side: 1, y: -40, ptype: 'gelo' }, G);
  assert.equal(P.stateOf(1), 0, 'parede de projétil não racha a da arena');
  const states = [];
  for (let i = 0; i < 6; i++) { G.time += 1; st.onEvent({ type: 'wallBounce', slot: 1, side: 1, y: -40 }, G); states.push(P.stateOf(1)); }
  assert.equal(states[0], 1, 'um baque forte já racha');
  assert.equal(states[states.length - 1], 2);
  assert.deepEqual(states, [...states].sort((a, b) => a - b), 'nunca volta sozinho');
  assert.equal(P.stateOf(-1), 0, 'o outro lado continua inteiro');
  assert.ok(P.side(1).marks.length > 0 && P.side(1).marks.length <= 14, 'marcas no lugar dos baques, com teto');
  assert.ok(V.Particles.n > 0, 'o baque solta lascas');
  assert.ok(V.Kairos.calls > 0, 'e entulho 3D');
  assert.ok(V.Sound.played.includes('prpBreakStone'), 'som de pedra quebrando ao mudar de estado');
});

test('baque fraco racha devagar; golpe pesado em quem está encurralado e KO colado na parede também contam', () => {
  const V = loadView({ palco: true });
  const st = V.STAGES.temple, P = V.Paredes;
  const D = { x: 0, y: 0, vx: 0 }, G = { M: { fighters: [{ x: 0, y: 0, vx: 0 }, D] }, time: 1 };
  st.reset();
  D.vx = -262; // devolvido no mínimo: chegou devagar
  st.onEvent({ type: 'wallBounce', slot: 1, side: -1, y: 0 }, G);
  assert.equal(P.stateOf(-1), 0, 'um quique fraco não racha');
  D.x = 500;
  st.onEvent({ type: 'hit', slot: 0, target: 1, big: 2, dmg: 30, px: 520, py: -120 }, G);
  assert.equal(P.side(1).dmg, 0, 'golpe longe da parede não conta');
  D.x = 960;
  for (let i = 0; i < 3; i++) st.onEvent({ type: 'hit', slot: 0, target: 1, big: 2, dmg: 30, px: 970, py: -120 }, G);
  assert.ok(P.side(1).dmg > 0.5, 'golpe pesado no encurralado conta');
  st.onEvent({ type: 'hit', slot: 0, target: 1, big: 3, dmg: 40, ko: true, px: 970, py: -120 }, G);
  assert.ok(P.stateOf(1) >= 1, 'KO colado racha');
});

test('round novo e reset da partida zeram estados e marcas; supremo só treme, acende e derruba pó', () => {
  const V = loadView({ palco: true });
  const st = V.STAGES.temple, P = V.Paredes;
  const G = { M: { fighters: [{ x: 0, y: 0, vx: 0 }, { x: 960, y: 0, vx: -600 }] }, time: 2 };
  st.reset();
  V.drawWalls(fakeCtx(), st);
  for (let i = 0; i < 5; i++) st.onEvent({ type: 'wallBounce', slot: 1, side: 1, y: -30 }, G);
  assert.equal(P.stateOf(1), 2);
  st.onEvent({ type: 'roundStart', round: 2 }, G);
  assert.equal(P.stateOf(1), 0);
  assert.equal(P.side(1).marks.length, 0);
  for (let i = 0; i < 5; i++) st.onEvent({ type: 'wallBounce', slot: 1, side: 1, y: -30 }, G);
  st.reset();
  assert.equal(P.stateOf(1), 0, 'reset do cenário (startMatch) também zera');
  const n0 = V.Particles.n;
  st.onEvent({ type: 'superFlash', slot: 0, x: 0, y: 0 }, G);
  assert.equal(P.stateOf(1), 0, 'supremo não racha');
  assert.ok(P.side(1).dust > 0 && P.side(-1).dust > 0, 'pó caindo dos dois lados');
  for (let i = 0; i < 60; i++) st.step(1 / 60, G);
  assert.ok(V.Particles.n > n0, 'o pó cai como partícula leve');
  const log = [];
  G.time += 0.05;
  V.drawWalls(fakeCtx(log), st);
  assert.ok(log.includes('translate'), 'a parede treme');
});

test('os nove materiais e o plain estão na biblioteca e desenham nos três estados, inteiros e por cima de parede própria', () => {
  const V = loadView({ palco: false });
  for (const m of ['plain', ...MATS]) assert.equal(typeof V.WALL_LIB[m], 'function', m);
  const st = V.STAGES.temple, P = V.Paredes;
  for (const mat of MATS) for (const keep of [false, true]) {
    V.extendStage('temple', { walls: { mat, keep } });
    assert.equal(st.wallMat, mat);
    for (let n = 0; n < 3; n++) {
      P.setState(1, n); P.setState(-1, n);
      const log = [];
      assert.doesNotThrow(() => V.drawWalls(fakeCtx(log), st), `${mat} keep=${keep} estado ${n}`);
      assert.ok(log.length > (keep ? 2 : 50), `${mat} desenha algo`);
    }
  }
});

test('cada estado é uma folha própria do Biombo, e as chaves não dependem do tempo', () => {
  const V = loadView({ palco: true });
  const st = V.STAGES.temple, P = V.Paredes, B = V.Biombo;
  const keysAt = (time, n) => {
    const keys = [], orig = B.sprite;
    B.sprite = (ctx, key, ...rest) => { keys.push(key); return orig.call(B, ctx, key, ...rest); };
    P.setState(1, n); P.setState(-1, n);
    const ctx = fakeCtx();
    V.WALL_ART.temple(ctx, 1, V.WALL_FACE, time, st.ink);
    B.sprite = orig;
    return keys;
  };
  const k0 = keysAt(1, 0), k1 = keysAt(1, 1), k2 = keysAt(1, 2);
  assert.ok(k0.some(k => /:base$/.test(k)), 'folha da parede');
  assert.ok(k0.some(k => /:d1$/.test(k)), 'a folha do próximo estado já fica pronta (invisível)');
  assert.ok(k1.some(k => /:d1$/.test(k)) && k1.some(k => /:d2$/.test(k)));
  assert.ok(k2.some(k => /:d2$/.test(k)) && !k2.some(k => /:d1$/.test(k)), 'muito rachada usa só a folha dela');
  assert.deepEqual(arr(keysAt(57.3, 2)), arr(k2), 'mesmo estado em outro instante: as mesmas folhas');
  // lados diferentes, folhas diferentes (sementes próprias)
  const kl = [], orig = B.sprite;
  B.sprite = (ctx, key, ...rest) => { kl.push(key); return orig.call(B, ctx, key, ...rest); };
  V.WALL_ART.temple(fakeCtx(), -1, -V.WALL_FACE, 1, st.ink);
  B.sprite = orig;
  assert.ok(kl.find(k => /:base$/.test(k)) !== k0.find(k => /:base$/.test(k)));
});

test('os 13 cenários antigos: 11 recebem a ficha (3 com parede nova, 8 mantendo a própria); convés e abismo ficam de fora', () => {
  const V = loadView({ stubs13: true, palco: true });
  const T = V.PAREDES_PALCO;
  assert.deepEqual(Object.keys(T).sort(), OLD13.filter(id => id !== 'conves' && id !== 'abismo').sort());
  for (const id of ['temple', 'storm', 'lava']) assert.ok(!T[id].keep, `${id}: parede nova inteira`);
  for (const id of ['beco', 'lunar', 'recife', 'quebramar', 'santuario', 'lux', 'necropole', 'acrecao']) assert.equal(T[id].keep, true, `${id}: mantém a própria`);
  for (const id of ['necropole', 'acrecao']) assert.equal(T[id].crack, false, `${id}: rachaduras próprias, a nossa não entra`);
  for (const id of OLD13) {
    const st = V.STAGES[id];
    if (!T[id]) { assert.equal(st.wallMat, undefined, `${id} não mudou`); continue; }
    if (id === 'temple') continue; // o Templo é o de verdade (templo.js); os outros dois têm a mesma ficha de rocha
    assert.equal(st.wallMat, T[id].mat, id);
    const before = V.WALL_CALLS[id] || 0;
    V.drawWalls(fakeCtx(), st);
    if (T[id].keep) assert.equal(V.WALL_CALLS[id], before + 2, `${id}: a parede própria continua sendo desenhada nos dois lados`);
    else assert.equal(V.WALL_CALLS[id] || 0, before, `${id}: a parede antiga saiu`);
    // os ganchos do cenário continuam rodando antes dos das paredes
    const ev = V.WALL_CALLS[id + ':ev'] || 0;
    st.onEvent({ type: 'superFlash', slot: 0, x: 0, y: 0 }, { M: { fighters: [] }, time: 1 });
    assert.equal(V.WALL_CALLS[id + ':ev'], ev + 1, `${id}: onEvent do cenário preservado`);
  }
  assert.equal(V.STAGES.temple.wallMat, 'stone');
  // quebra-mar: só o lado do farol racha (à esquerda são tetrápodes)
  const P = V.Paredes, q = V.STAGES.quebramar;
  q.reset(); V.drawWalls(fakeCtx(), q);
  const G = { M: { fighters: [{ x: 0, y: 0, vx: 0 }, { x: 0, y: 0, vx: 700 }] }, time: 3 };
  for (let i = 0; i < 6; i++) q.onEvent({ type: 'wallBounce', slot: 1, side: -1, y: 0 }, G);
  assert.equal(P.stateOf(-1), 0, 'tetrápodes não racham');
  // necrópole: crack false = nunca racha, mas reage ao supremo
  const nc = V.STAGES.necropole;
  nc.reset(); V.drawWalls(fakeCtx(), nc);
  for (let i = 0; i < 6; i++) nc.onEvent({ type: 'wallBounce', slot: 1, side: 1, y: 0 }, { M: { fighters: [{}, { vx: -700 }] }, time: 4 });
  assert.equal(P.stateOf(1), 0, 'necrópole: a rachadura é a dela');
});

test('estender de novo troca a ficha (não empilha ganchos) e opção desconhecida avisa', () => {
  const V = loadView({ palco: true });
  const st = V.STAGES.temple, P = V.Paredes;
  V.extendStage('temple', { walls: { mat: 'rock' } });
  V.extendStage('temple', { walls: { mat: 'stone' } });
  let calls = 0;
  const orig = P.onEvent;
  P.onEvent = function (...a) { calls++; return orig.apply(this, a); };
  st.onEvent({ type: 'superFlash', slot: 0, x: 0, y: 0 }, { M: { fighters: [] }, time: 1 });
  P.onEvent = orig;
  assert.equal(calls, 1, 'um gancho só');
  const warns = [], cw = console.warn;
  console.warn = m => warns.push(m);
  try {
    V.extendStage('temple', { walls: { mat: 'stone', brilhoso: true } });
    V.drawWalls(fakeCtx(), st);
  } finally { console.warn = cw; }
  assert.ok(warns.some(w => /brilhoso/.test(w)), 'avisa a opção que não existe');
  assert.throws(() => V.extendStage('temple', { walls: { mat: 'marmore' } }), /não existe/);
});
