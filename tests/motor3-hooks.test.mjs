// Ganchos do motor 3.0 usados pelo Telecinético e pelo Mestre das Horas: passado guardado (histórico
// de posições), lentidão de caminhada, trava de mãos, recarga por golpe, ganchos do personagem
// (onTick, onStart, canStart) e projéteis presos pela telecinese (acompanham o lutador e, soltos,
// voltam contra o oponente com dano maior; caem se o prazo acaba).
// Rodar: node --test tests/motor3-hooks.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim();

function fight(p1 = 'ice', p2 = 'lava') {
  const M = S.createMatch({ p1, p2, seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -200; B.x = 200; A.face = 1; B.face = -1;
  return M;
}
const idle = (M, n) => { for (let i = 0; i < n; i++) S.stepMatch(M, [0, 0]); };

test('histórico guarda até 90 quadros de posição e devolve a de N quadros atrás', () => {
  const M = fight();
  const [A] = M.fighters;
  const xs = [];
  for (let i = 0; i < 100; i++) {
    S.stepMatch(M, [S.IN.RIGHT, 0]);
    xs.push(A.x);
  }
  assert.equal(A.hist.length, 90);
  assert.equal(S.histAt(A, 0).x, xs[99]);
  assert.equal(S.histAt(A, 72).x, xs[99 - 72]);
  assert.notEqual(xs[99], xs[99 - 72], 'o lutador precisa ter se movido para o teste valer');
  assert.equal(S.histAt(A, 90), null);
});

test('moveK reduz a caminhada e volta ao normal quando o prazo acaba', () => {
  // versão final: o gelo refeito anda 250; a Lança da Tempestade (282) é o lutador estável do teste
  const M = fight('storm', 'lava');
  const [A] = M.fighters;
  A.moveK = 0.5; A.moveT = 200;
  for (let i = 0; i < 60; i++) S.stepMatch(M, [S.IN.RIGHT, 0]);
  assert.ok(Math.abs(A.vx - 141) < 2, `caminhada lenta deveria dar ~141, deu ${A.vx}`);

  const N = fight('storm', 'lava');
  const [A2] = N.fighters;
  for (let i = 0; i < 60; i++) S.stepMatch(N, [S.IN.RIGHT, 0]);
  assert.ok(Math.abs(A2.vx - 282) < 2, `caminhada normal deveria dar ~282, deu ${A2.vx}`);

  A.moveT = 2;
  idle(M, 3);
  assert.equal(A.moveK, 1);
});

test('lockHandT impede golpes de mão e especiais, mas deixa os chutes', () => {
  const M = fight('ice', 'lava');
  const [A] = M.fighters;
  A.lockHandT = 60;
  S.stepMatch(M, [S.IN.LIGHT, 0]);
  assert.equal(A.mv, null, 'golpe de mão começou travado');
  idle(M, 2);
  S.stepMatch(M, [S.IN.SPECIAL, 0]);
  assert.equal(A.mv, null, 'especial começou travado');
  idle(M, 2);
  S.stepMatch(M, [S.IN.KICK, 0]);
  assert.notEqual(A.mv, null, 'o chute devia sair mesmo com a mão travada');
});

test('cd atrasa um golpe até o fim da recarga', () => {
  const M = fight('ice', 'lava');
  const [A] = M.fighters;
  A.cd.K = 30;
  S.stepMatch(M, [S.IN.KICK, 0]);
  assert.equal(A.mv, null, 'o golpe em recarga não devia sair');
  idle(M, 32);
  S.stepMatch(M, [S.IN.KICK, 0]);
  assert.equal(A.mv, 'K');
});

test('ganchos do personagem: onTick a cada quadro, onStart ao começar golpe, canStart pode recusar', () => {
  const M = fight('ice', 'lava');
  const [A] = M.fighters;
  const C = S.CHARS.ice;
  const saved = { onTick: C.onTick, onStart: C.onStart, canStart: C.canStart };
  let ticks = 0;
  const starts = [];
  C.onTick = () => { ticks++; };
  C.onStart = (M2, F, O, id) => { starts.push(id); };
  C.canStart = (M2, F, id) => id !== 'L1';
  try {
    idle(M, 5);
    assert.equal(ticks, 5, 'onTick devia rodar uma vez por quadro do lutador');
    S.stepMatch(M, [S.IN.LIGHT, 0]);
    assert.equal(A.mv, null, 'canStart devia recusar o L1');
    idle(M, 2);
    S.stepMatch(M, [S.IN.KICK, 0]);
    assert.deepEqual(starts, ['K']);
  } finally {
    Object.assign(C, saved);
  }
});

test('projétil preso acompanha o lutador, não o acerta e, solto, volta com dano maior', () => {
  const M = fight('ice', 'lava');
  const [A, B] = M.fighters;
  const P = S.spawnProjectile(M, B, A, 'kunai', {});
  S.holdProj(M, P, A, { t: 60, dx: 90, dy: -60 });
  idle(M, 10);
  assert.ok(P.hold, 'o projétil devia continuar preso');
  assert.equal(P.x, A.x + 90 * A.face);
  assert.equal(A.hp, A.hpMax, 'o projétil preso não pode acertar quem o segura');

  S.releaseHold(M, P, A, B, { speed: 900, mult: 1.5 });
  assert.equal(P.hold, null);
  assert.equal(P.owner, A.slot, 'depois de solto, o projétil passa a ser do telecinético');
  assert.ok(P.vx > 0, 'solto contra o oponente que está à direita');
  assert.equal(P.hitOverride.dmg, Math.round(S.PROJ.kunai.hit.dmg * 1.5));
});

test('projétil preso cai quando o prazo acaba', () => {
  const M = fight('ice', 'lava');
  const [A, B] = M.fighters;
  const P = S.spawnProjectile(M, B, A, 'kunai', {});
  S.holdProj(M, P, A, { t: 3, dx: 90, dy: -60 });
  idle(M, 4);
  assert.equal(P.dead, true);
  assert.equal(M.projectiles.includes(P), false);
});
