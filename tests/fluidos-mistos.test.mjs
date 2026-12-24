// Combo fluido misturando soco e chute: qualquer ordem de três toques (J e L) fecha, em todo o elenco,
// e os toques da fila saem na ordem em que foram apertados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim(), I = S.IN;
const FINS = new Set('LC LCF LCD LCU LCB KC KCF KCD KCU KCB'.split(' '));
const PRESS = 4, FRAMES = 130;

function play(id, seq, gap, dist = 70) {
  const M = S.createMatch({ p1: id, p2: 'koi', seed: 7, skipIntro: true });
  for (let i = 0; i < 900 && M.phase !== 'fight'; i++) S.stepMatch(M, [0, 0]);
  const [A, B] = M.fighters, mid = (A.x + B.x) / 2;
  A.x = mid - dist / 2; B.x = mid + dist / 2; A.face = 1; B.face = -1;
  const moves = [];
  for (let f = 0; f < FRAMES; f++) {
    const i = Math.floor(f / gap);
    const bits = i < seq.length && f % gap < PRESS ? (seq[i] === 'L' ? I.LIGHT : I.KICK) : 0;
    S.stepMatch(M, [bits, 0]);
    for (const e of M.events) if (e.type === 'move' && e.slot === 0) moves.push(e.id);
  }
  return moves;
}

for (const seq of ['KLK', 'KLL', 'KKL', 'LKL', 'LKK', 'LLK', 'LLL', 'KKK']) {
  test(`${seq}: os três toques fecham o combo fluido em todos os lutadores`, () => {
    const bad = [];
    for (const id in S.CHARS) for (const gap of [7, 8, 14]) {
      const mv = play(id, seq, gap);
      if (!FINS.has(mv[2])) bad.push(`${id}/${gap}: ${mv.join('>')}`);
    }
    assert.deepEqual(bad, []);
  });
}

test('a fila respeita a ordem dos toques: chute, soco, chute não pula o soco', () => {
  const out = ['filo', 'sibila', 'lentera', 'samra', 'micelia', 'tide'].map(id => play(id, 'KLK', 8).join('>'));
  for (const o of out) assert.equal(o, 'K>L1>KC');
});
