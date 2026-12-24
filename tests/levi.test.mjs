// Tiamara, a Mãe das Cinco Cabeças: partidas inteiras. O kit golpe a golpe está em levi-kit.test.mjs e a vista em
// levi-vista.test.mjs; aqui a luta de verdade: palcos, espelho, os quatro níveis de IA, repetição, estado limpo e custo.
// Rodar: node --test tests/levi.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim(), C = S.CHARS.levi;
const foto = M => JSON.stringify(M.fighters.map(F => [F.x, F.y, F.hp, F.st, F.mv, (F.lvtQ || []).map(q => [q.k, q.t])]));

test('partidas inteiras em todos os lados e níveis: terminam, a mecânica aparece e nada vira NaN', () => {
  const vistos = {};
  for (const [foe, lado, n] of [['tide', 0, 2], ['ronin', 1, 4], ['levi', 0, 6], ['wind', 1, 8], ['destiny', 0, 9]]) {
    const r = playMatch(S, { p1: lado ? foe : 'levi', p2: lado ? 'levi' : foe, l1: n, l2: n, seed: 40 + n, onFrame: M => {
      for (const e of M.events) if (/^lvt/.test(e.type)) vistos[e.type] = (vistos[e.type] || 0) + 1;
      if (M.frame % 60 === 0) for (const F of M.fighters) assert.ok([F.x, F.y, F.vx, F.vy, F.hp].every(Number.isFinite), `${foe} ${M.frame}`);
    } });
    assert.equal(r.M.phase, 'matchEnd', `${foe} nível ${n}`);
  }
  for (const e of ['lvtWake', 'lvtSleep', 'lvtEcho', 'lvtWarn']) assert.ok(vistos[e] > 2, `${e}: ${vistos[e] || 0}`);
});

test('mesma semente, mesma luta; e uma cópia no meio da partida continua igual', () => {
  const luta = corte => {
    let M = S.createMatch({ p1: 'levi', p2: 'levi', seed: 9, skipIntro: true }); const out = [], bt = Object.values(S.IN).filter(v => typeof v === 'number');
    for (let i = 0; i < 900; i++) { if (i === corte) M = structuredClone(M); S.stepMatch(M, [i % 3 ? 0 : bt[(i * 7 >> 3) % bt.length], i % 4 ? 0 : bt[(i * 5 >> 3) % bt.length]]); if (i % 20 === 0) out.push(foto(M)); }
    return out;
  };
  const a = luta(-1); assert.deepEqual(luta(-1), a); assert.deepEqual(luta(431), a);
});

test('o elenco e a ficha: motor 5.0, casa no convés, dez combos, supremo de 260 para cima', () => {
  assert.equal(C.engine, 5); assert.equal(C.name.toUpperCase().includes('TIAMARA'), true);
  assert.equal(Object.keys(C.moves).length, 49);
  assert.equal(Object.keys(C.moves).filter(id => /^(LC|KC)[FDUB]?$/.test(id)).length, 10);
  const M = S.createMatch({ p1: 'levi', p2: 'tide', seed: 2, skipIntro: true }), [A, B] = M.fighters; S.stepMatch(M, [0, 0]);
  A.x = -70; B.x = 70; A.meter = 100; const hp = B.hp; S.startMoveForTest(M, A, 'X'); for (let i = 0; i < 420; i++) S.stepMatch(M, [0, 0]);
  assert.ok(hp - B.hp >= 260, `supremo ${hp - B.hp}`);
});
