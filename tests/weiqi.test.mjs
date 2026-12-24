// Contratos da partida de Qiu a 60 Hz, com as mesmas entradas e tabelas do jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim();
const { IN } = S;

function setup(slot = 0, rival = 'tide', position = 240, origin = 0, rule) {
  const ids = slot ? [rival, 'weiqi'] : ['weiqi', rival];
  const M = S.createMatch({ p1: ids[0], p2: ids[1], seed: 3701, skipIntro: true, rule });
  const Q = M.fighters[slot], O = M.fighters[1 - slot];
  const face = slot === 0 ? 1 : -1;
  Q.x = origin * face;
  O.x = position * face;
  Q.face = face;
  O.face = -face;
  return { M, Q, O, face };
}

function step({ M, Q }, player = 0, opponent = 0) {
  S.stepMatch(M, Q.slot === 0 ? [player, opponent] : [opponent, player]);
}

function run(state, frames) {
  for (let i = 0; i < frames; i++) step(state);
}

function place(state, move) {
  S.startMoveForTest(state.M, state.Q, move);
  run(state, S.CHARS.weiqi.moves[move].s);
}

function stones(state) {
  return Array.from(state.Q.wqiStones, ({ id, x, life, contest }) => [id, x * state.face || 0, life, contest]);
}

function pair(state) {
  place(state, 'SN');
  place(state, 'SF');
}

test('a marca nasce no ativo e vive outros 300 quadros vivos', () => {
  const state = setup();
  S.startMoveForTest(state.M, state.Q, 'SN');
  assert.equal(state.Q.wqiIntent.x, 120);
  assert.equal(state.Q.wqiIntent.valid, true);
  run(state, 9);
  assert.deepEqual(stones(state), []);
  step(state);
  assert.deepEqual(stones(state), [[1, 120, 300, 0]]);
  state.M.hitstop = 5;
  run(state, 5);
  assert.deepEqual(stones(state), [[1, 120, 300, 0]]);
  run(state, 299);
  assert.deepEqual(stones(state), [[1, 120, 1, 0]]);
  step(state);
  assert.deepEqual(stones(state), []);
  assert.ok(state.M.events.some(e => e.type === 'wqiRemoved' && e.why === 'expire'));
});

test('rejeita 119 e 361, aceita 120 e 360, substitui somente a mais antiga e limita o piso', () => {
  for (const [distance, valid] of [[119, false], [120, true], [360, true], [361, false]]) {
    const state = setup(0, 'tide', -260);
    place(state, 'SN');
    state.Q.x = distance - 240;
    state.Q.face = 1;
    place(state, 'SF');
    assert.equal(stones(state).length, valid ? 2 : 1, String(distance));
    assert.equal(stones(state)[0][1], 120);
  }
  for (const slot of [0, 1]) {
    const state = setup(slot);
    pair(state);
    state.Q.x = 890 * state.face;
    state.O.x = 605 * state.face;
    state.Q.face = state.face;
    place(state, 'SF');
    assert.equal(stones(state).length, 2);
    assert.deepEqual(stones(state).map(x => x[1]), [120, 360]);
    state.Q.x = 360 * state.face;
    state.Q.face = state.face;
    place(state, 'SN');
    assert.deepEqual(stones(state).map(x => x[1]), [360, 480]);
    const edge = setup(slot, 'tide', 655, 920);
    place(edge, 'SF');
    assert.equal(stones(edge)[0][1], 942);
  }
});

test('a ocupação defensiva é consecutiva, inclusiva até 24 u e ignora quem salta', () => {
  for (const distance of [23, 24, 25]) {
    const state = setup();
    pair(state);
    state.O.x = 120 + distance;
    step(state, 0, IN.BLOCK);
    for (let i = 0; i < 11; i++) step(state, 0, IN.BLOCK);
    assert.equal(stones(state)[0][3], distance <= 24 ? 11 : 0);
    step(state, 0, IN.BLOCK);
    assert.equal(stones(state).some(x => x[1] === 120), distance > 24);
  }
  const state = setup();
  pair(state);
  state.O.x = 140;
  run(state, 8);
  state.O.y = -5;
  state.O.vy = -900;
  run(state, 2);
  assert.equal(stones(state)[0][3], 0);
});

test('captura espelhada usa apenas os centros e gasta o par quando o rival escapa', () => {
  for (const slot of [0, 1]) {
    for (const scenario of ['hit', 'left', 'right', 'air', 'contest', 'pinv']) {
      const state = setup(slot);
      pair(state);
      S.startMoveForTest(state.M, state.Q, 'SD');
      step(state);
      assert.equal(state.Q.mv, 'SD~C');
      run(state, 15);
      if (scenario === 'left') state.O.x = state.face * 120;
      if (scenario === 'right') state.O.x = state.face * 361;
      if (scenario === 'air') { state.O.y = -30; state.O.vy = -500; }
      if (scenario === 'pinv') state.O.pinv = 12;
      if (scenario === 'contest') {
        state.O.x = state.face * 140;
        state.O.hist.at(-1).x = state.face * 140;
        state.Q.wqiStones = state.Q.wqiStones.map((stone, i) => ({ ...stone, contest: i ? 0 : 10 }));
      }
      const hp = state.O.hp;
      run(state, 2);
      assert.equal(hp - state.O.hp, scenario === 'hit' ? 64 : 0, scenario);
      assert.equal(stones(state).length, scenario === 'contest' ? 1 : 0, scenario);
      assert.ok(state.M.events.some(e => e.type === (scenario === 'contest' ? 'wqiFizzle' : 'wqiPulse')), scenario);
      if (scenario !== 'contest') assert.equal(state.M.projectiles.some(p => p.type === 'wqiCerco' && p.hits > 1), false);
    }
  }
});

test('o espelho preserva pedras independentes em centros coincidentes e replay clonado', () => {
  const state = setup(0, 'weiqi', 480);
  pair(state);
  state.O.x = 480;
  state.O.face = -1;
  S.startMoveForTest(state.M, state.O, 'SN');
  run(state, 10);
  state.O.face = -1;
  S.startMoveForTest(state.M, state.O, 'SF');
  run(state, 16);
  assert.deepEqual(Array.from(state.O.wqiStones, s => s.x), [360, 120]);
  state.O.x = 140;
  run(state, 12);
  const branch = structuredClone(state.M);
  assert.equal(stones(state)[0][3], 11);
  run(state, 2);
  for (let i = 0; i < 2; i++) S.stepMatch(branch, [0, 0]);
  assert.equal(JSON.stringify(state.M), JSON.stringify(branch));
  assert.deepEqual(Array.from(state.O.wqiStones, s => s.x), [360, 120]);
  assert.deepEqual(stones(state).map(x => x[1]), [360]);
});
