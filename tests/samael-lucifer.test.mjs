import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim();

function duel(p2 = 'storm', distance = 160) {
  const M = S.createMatch({ p1: 'samael', p2, stage: 'temple', seed: 47, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -distance / 2;
  B.x = distance / 2;
  return { M, A, B };
}

function run(M, duration, inputs) {
  const events = [];
  for (let i = 0; i < duration; i++) {
    S.stepMatch(M, inputs?.(i) || [0, 0]);
    events.push(...M.events);
  }
  return events;
}

test('a pergunta de Lúcifer revela o desejo de perto e trava especiais sem dano nem atordoamento', () => {
  const { M, B } = duel();
  const events = run(M, 30, i => [i === 0 ? S.IN.SPECIAL : 0, 0]);

  assert.ok(events.some(e => e.type === 'smlMojoAnswer' && e.target === B.slot));
  assert.equal(B.hp, B.hpMax);
  assert.equal(B.st, 'idle');
  S.stepMatch(M, [0, S.IN.SPECIAL]);
  assert.equal(B.mv, null);
  S.stepMatch(M, [0, S.IN.LIGHT]);
  assert.equal(B.mv, 'L1');

  run(M, 105);
  S.stepMatch(M, [0, S.IN.SPECIAL]);
  assert.equal(B.mv, 'SN');
});

test('Chloe ouve a pergunta na forma demoníaca, resiste e continua podendo usar especiais', () => {
  const { M, A, B } = duel('decker');
  run(M, 1);
  A.smlDemonT = 300;

  const events = run(M, 31, i => [i === 0 ? S.IN.SPECIAL : 0, 0]);

  assert.ok(events.some(e => e.type === 'smlMojoResist' && e.target === B.slot));
  assert.equal(B.hp, B.hpMax);
  S.stepMatch(M, [0, S.IN.SPECIAL]);
  assert.equal(B.mv, 'SN');
});

test('a pergunta requer alcance e contato visual', () => {
  const distant = duel('storm', 400);
  const lookingAway = duel();
  lookingAway.B.noTurnT = 30;
  lookingAway.B.face = 1;

  for (const { M, B } of [distant, lookingAway]) {
    const events = run(M, 30, i => [i === 0 ? S.IN.SPECIAL : 0, 0]);
    assert.ok(!events.some(e => e.type === 'smlMojoAnswer'));
    assert.equal(B.hp, B.hpMax);
    S.stepMatch(M, [0, S.IN.SPECIAL]);
    assert.equal(B.mv, 'SN');
  }
});

test('a investida de Samael resiste à lança, mas Chloe rompe sua armadura depois de abrir uma brecha', () => {
  const storm = duel('storm', 150);
  const decker = duel('decker', 150);

  // O tempo lado a lado abre a brecha de Chloe pelo fluxo natural da luta.
  run(decker.M, 430);

  const strikeDuringFlight = ({ M }, lightFrame) => run(M, 13, i => [
    i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0,
    i === lightFrame ? S.IN.LIGHT : 0,
  ]);
  const spear = strikeDuringFlight(storm, 2);
  const punch = strikeDuringFlight(decker, 5);

  assert.ok(spear.some(e => e.type === 'armor' && e.slot === storm.A.slot));
  assert.equal(storm.A.mv, 'SF');
  assert.ok(punch.some(e => e.type === 'dckArmorStrip' && e.target === decker.A.slot));
  assert.equal(decker.A.mv, null);
});

function openRealm(distance, defense = () => 0, swapSides = false) {
  const { M, A, B } = duel('storm', distance);
  if (swapSides) {
    A.x = -A.x;
    B.x = -B.x;
  }
  run(M, 1);
  A.smlDemonT = 300;
  A.smlStacks = 6;
  const events = run(M, 90, i => [i === 0 ? S.IN.SUPER : 0, defense(i)]);
  return { M, A, B, events };
}

test('Além da Criação acerta alvos próximos dos dois lados e gasta as cargas', () => {
  for (const swapSides of [false, true]) {
    const { M, A, events } = openRealm(200, undefined, swapSides);
    assert.ok(events.some(e => e.type === 'cineStart' && e.id === 'smlInferno'));
    assert.equal(A.smlStacks, 0);
    assert.ok(M.cine);
  }
});

test('Além da Criação pode ser defendido e a forma termina mesmo após o bloqueio', () => {
  const { M, A, B, events } = openRealm(200, i => i >= 22 ? S.IN.BLOCK : 0);

  assert.ok(events.some(e => e.type === 'block' && e.slot === B.slot));
  assert.equal(M.cine, null);
  assert.equal(B.hp, B.hpMax);
  assert.equal(A.smlDemonT, 0);
});

test('um recuo na janela após o clarão permite desviar da fenda', () => {
  const { M, B, events } = openRealm(200, i => i === 24 ? S.IN.DASH | S.IN.RIGHT : 0);

  assert.ok(events.some(e => e.type === 'dash' && e.slot === B.slot && e.dir === -1));
  assert.equal(M.cine, null);
  assert.equal(B.hp, B.hpMax);
});

test('Além da Criação erra à distância e consome as cargas', () => {
  const { M, A, B } = openRealm(520);

  assert.equal(M.cine, null);
  assert.equal(B.hp, B.hpMax);
  assert.equal(A.smlStacks, 0);
  assert.equal(A.smlDemonT, 0);
});

test('a fenda perto da parede não alcança o rival que cruza para trás de Lúcifer', () => {
  const { M, A, B } = duel();
  A.x = 905;
  B.x = 966;
  run(M, 1);
  A.smlDemonT = 300;
  A.smlStacks = 6;

  S.stepMatch(M, [S.IN.SUPER, 0]);
  run(M, 22);
  B.x = 840;
  run(M, 65);

  assert.equal(M.cine, null);
  assert.equal(B.hp, B.hpMax);
});

test('a fenda mantém a área anunciada quando o Supremo cancela um voo com velocidade', () => {
  const { M, A } = duel('storm', 180);
  run(M, 1);
  A.smlDemonT = 300;
  A.smlStacks = 6;

  S.stepMatch(M, [S.IN.SPECIAL | S.IN.RIGHT, 0]);
  const events = [];
  for (let i = 0; i < 100; i++) {
    const superInput = A.mv === 'SF' && A.connected && M.hitstop <= 1 ? S.IN.SUPER : 0;
    events.push(...run(M, 1, () => [superInput, 0]));
    if (events.some(e => e.type === 'smlXFSeal')) break;
  }

  const call = events.find(e => e.type === 'smlXFCall');
  const strike = events.find(e => e.type === 'smlXFSeal');
  assert.ok(call && strike, 'o voo foi cancelado no Supremo');
  assert.equal(strike.px, call.px);
  assert.equal(strike.width, call.width);
});
