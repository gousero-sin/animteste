import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim();

test('o julgamento rúnico segue o oponente pelo ar e retorna ao chão', () => {
  const M = S.createMatch({ p1: 'rune', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -90; B.x = 90; A.face = 1; B.face = -1; A.meter = 100;
  let minY = 0, began = false, ended = false;
  for (let i = 0; i < 300; i++) {
    S.stepMatch(M, [i === 0 ? S.IN.SUPER : 0, 0]);
    if (M.cine) { began = true; minY = Math.min(minY, A.y); }
    if (M.events.some(e => e.type === 'cineEnd')) ended = true;
  }
  assert.ok(began && ended, 'o supremo precisa executar a sequência completa');
  assert.ok(minY < -70, `o lutador deve acompanhar a vítima pelo ar (${minY})`);
  assert.equal(A.y, 0, 'o lutador retorna ao chão ao terminar');
});
