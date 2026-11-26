import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim();

function duel(opponent = 'ronin', distance = 140) {
  const match = S.createMatch({ p1: 'decker', p2: opponent, stage: 'lux', seed: 59, skipIntro: true });
  const [decker, rival] = match.fighters;
  decker.x = -distance / 2;
  rival.x = distance / 2;
  return { match, decker, rival };
}

function advance(match, frames, defenderInput = 0) {
  const events = [];
  for (let i = 0; i < frames; i++) {
    S.stepMatch(match, [0, defenderInput]);
    events.push(...match.events);
  }
  return events;
}

test('Decker precisa de contato para ler outros rivais, mas a proximidade de Samael acelera a leitura', () => {
  const ordinary = duel('ronin', 90);
  advance(ordinary.match, 60);
  assert.equal(ordinary.decker.dckVuln, 0);

  S.startMoveForTest(ordinary.match, ordinary.decker, 'L1');
  advance(ordinary.match, 15);
  assert.ok(ordinary.decker.dckVuln > 0, 'um golpe confirmado rende pistas');

  const celestial = duel('samael');
  advance(celestial.match, 60);
  assert.ok(celestial.decker.dckVuln > 5);
});

test('apenas Samael ao alcance perde armadura quando Decker conhece sua abertura', () => {
  for (const [opponent, distance, expected] of [['samael', 90, 'hit'], ['ronin', 90, 'armor'], ['samael', 380, 'armor']]) {
    const { match, decker, rival } = duel(opponent, distance);
    advance(match, 1);
    decker.dckVuln = 65;
    rival.armorT = 100;
    S.startMoveForTest(match, decker, distance > 200 ? 'SN' : 'L1');
    const events = advance(match, 32);
    assert.ok(events.some(e => e.type === expected), `${opponent} a ${distance} deve registrar ${expected}`);
    assert.equal(events.some(e => e.type === 'dckArmorStrip'), expected === 'hit');
  }
});

test('a armadura de Samael só cai quando o golpe passa da guarda ou das asas', () => {
  for (const defense of ['block', 'smlShieldHit']) {
    const { match, decker, rival } = duel('samael', 90);
    const input = defense === 'block' ? S.IN.BLOCK : 0;
    advance(match, 24, input);
    decker.dckVuln = 65;
    rival.armorT = 100;
    if (defense === 'smlShieldHit') rival.smlShield = { hp: 120, t: 120 };
    S.startMoveForTest(match, decker, 'L1');
    const events = advance(match, 24, input);
    assert.ok(events.some(e => e.type === defense));
    assert.ok(rival.armorT > 0);
    assert.ok(!events.some(e => e.type === 'dckArmorStrip'));
  }
});

test('recuo em SB só entrega munição quando Decker completa a ação de recarga', () => {
  const { match, decker } = duel();
  advance(match, 1);
  decker.dckAmmo = 2;
  S.startMoveForTest(match, decker, 'SB');
  advance(match, 8);
  assert.equal(decker.dckAmmo, 2);

  const events = advance(match, 20);
  assert.equal(decker.dckAmmo, 6);
  assert.equal(events.filter(e => e.type === 'dckReload').length, 1);
});

test('a leitura melhora o dano do disparo sem alterar a velocidade da munição', () => {
  const velocities = [];
  const damage = [];
  for (const exposed of [0, 250]) {
    const { match, decker } = duel('ronin', 380);
    advance(match, 1);
    decker.dckExposed = exposed;
    S.startMoveForTest(match, decker, 'SN');
    advance(match, 9);
    velocities.push(match.projectiles.find(p => p.type === 'dckBullet')?.vx);
    damage.push(advance(match, 26).find(e => e.type === 'hit' && e.fx === 'dckBulletHit')?.dmg);
  }
  assert.deepEqual(velocities, [1380, 1380]);
  assert.deepEqual(damage, [36, 45]);
});

test('Caso Encerrado termina derrubando o suspeito algemado', () => {
  const { match, decker } = duel('ronin', 90);
  decker.meter = 100;
  S.startMoveForTest(match, decker, 'X');
  const events = advance(match, 340);
  assert.ok(events.some(e => e.type === 'cineStart' && e.id === 'dckCaseClosed'));
  const impact = events.find(e => e.type === 'hit' && e.fx === 'dckXFinal');
  assert.equal(impact?.sfx, 'dckTakedown');
});
