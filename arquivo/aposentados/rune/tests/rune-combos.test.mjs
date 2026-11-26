import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim();
const sequences = [
  ['L1', 'L2', 'LC'],
  ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
  ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
];

// Amostra a mesma animação usada pelo corpo e pelas caixas de contato.
const source = simFiles().map(file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8')).join('\n;\n');
const P = vm.runInNewContext(`${source}\n;({ buildRoster, CHARS, sampleAnim, NP, PX })`, { console });
P.buildRoster();
function pose(id, frame) {
  return P.sampleAnim(P.CHARS.rune.anims['mv.' + id], frame, new Float32Array(P.NP));
}

// Repete o comando relativo ao lutador como uma pessoa jogando; registra os acertos
// de cada etapa, e não apenas se uma animação foi iniciada.
function playString(first, target, facing = 1, wall = false, distance = 110) {
  assert.ok(S.CHARS.rune, 'o Rúnico deve estar disponível na simulação');
  const M = S.createMatch({ p1: 'rune', p2: target, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  const midpoint = wall ? facing * 900 : 0;
  A.x = midpoint - facing * distance / 2;
  B.x = midpoint + facing * distance / 2;
  A.face = facing;
  B.face = -facing;
  const button = first[0] === 'L' ? S.IN.LIGHT : S.IN.KICK;
  const dir = first.length > 1 ? first[1] : '';
  const moves = [];
  const hits = new Map();
  const events = [];
  const finisher = sequences.find(sequence => sequence[0] === first)[2];
  let finisherStarted = false;
  let previous = null;
  for (let frame = 0; frame < 220; frame++) {
    const forward = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT;
    const backward = forward === S.IN.RIGHT ? S.IN.LEFT : S.IN.RIGHT;
    const direction = dir === 'F' ? forward : dir === 'B' ? backward : dir === 'U' ? S.IN.UP : dir === 'D' ? S.IN.DOWN : 0;
    const press = frame < 150 && frame % 3 === 0;
    S.stepMatch(M, [direction | (press ? button : 0), 0]);
    if (A.mv && A.mv !== previous) moves.push(A.mv);
    previous = A.mv;
    if (A.mv === finisher) finisherStarted = true;
    for (const event of M.events) {
      if (event.type === 'hit' && event.slot === 0) {
        hits.set(event.mv, (hits.get(event.mv) || 0) + 1);
        events.push({ mv: event.mv, big: event.big });
      }
    }
    if (finisherStarted && A.mv !== finisher) break;
  }
  return { moves, hits, events };
}

for (const [first, second, finisher] of sequences) {
  test(`Rúnico: ${first} encadeia ${second} e ${finisher} com acertos`, () => {
    for (const target of ['storm', 'monk']) {
      for (const distance of [90, 110]) {
        const { moves, hits, events } = playString(first, target, 1, false, distance);
        const i1 = moves.indexOf(first), i2 = moves.indexOf(second), i3 = moves.indexOf(finisher);
        const prefix = `${target}, distância ${distance}`;
        assert.ok(i1 >= 0 && i2 > i1 && i3 > i2, `${prefix}: ${moves.join(' › ')}`);
        for (const move of [first, second]) assert.ok(hits.get(move), `${prefix}: ${move} não acertou`);
        assert.equal(hits.get(finisher), S.CHARS.rune.moves[finisher].hits.length, `${prefix}: ${finisher} não conectou todos os acertos`);
        assert.ok(events.some(e => e.mv === finisher && e.big === 2), `${prefix}: ${finisher} não acertou o golpe final`);
      }
    }
  });
}

test('sequências invertidas acertam quando o Rúnico enfrenta a esquerda', () => {
  for (const [first, second, finisher] of sequences) {
    const { moves, hits, events } = playString(first, 'storm', -1);
    assert.ok(moves.indexOf(finisher) > moves.indexOf(second), `${first}: ${moves.join(' › ')}`);
    assert.ok(hits.get(finisher), `${first}: finalizador não acertou`);
    assert.ok(events.some(e => e.mv === finisher && e.big === 2), `${first}: golpe final não acertou`);
  }
});

test('sequências de inversão permanecem utilizáveis perto da parede', () => {
  for (const [first, second, finisher] of sequences.filter(x => x[0] === 'LB' || x[0] === 'KB')) {
    for (const facing of [-1, 1]) {
      const { moves, hits, events } = playString(first, 'storm', facing, true);
      assert.ok(moves.indexOf(finisher) > moves.indexOf(second), `${first}, face ${facing}: ${moves.join(' › ')}`);
      assert.ok(hits.get(finisher), `${first}, face ${facing}: finalizador não acertou`);
      assert.ok(events.some(e => e.mv === finisher && e.big === 2), `${first}, face ${facing}: golpe final não acertou`);
    }
  }
});

test('segundas entradas avançam o quadril depois do impacto antes de retornar à guarda', () => {
  for (const [id, hit, follow] of [['LF2', 6, 12], ['K2', 7, 14]]) {
    const impact = pose(id, hit), after = pose(id, follow), end = pose(id, P.CHARS.rune.moves[id].total);
    assert.ok(after[P.PX['hip.0']] >= impact[P.PX['hip.0']] + 4, `${id}: corpo deve seguir o golpe`);
    assert.ok(end[P.PX['hip.0']] < after[P.PX['hip.0']], `${id}: deve recuperar a guarda`);
  }
});

test('sequência aérea alterna o punho que marca as duas primeiras runas', () => {
  const first = pose('LCU', 3), second = pose('LCU', 8);
  assert.ok(first[P.PX['hF.0']] > first[P.PX['hB.0']] + 20, 'primeira mão deve estar à frente');
  assert.ok(second[P.PX['hB.0']] > second[P.PX['hF.0']] + 20, 'segunda mão deve tomar a frente');
});

test('rajada gira o torso para carregar a descarga antes de atacar de frente', () => {
  const windup = pose('LCF', 22), impact = pose('LCF', 28), recovery = pose('LCF', 52);
  assert.ok(Math.abs(windup[P.PX.turn]) > 0.2, 'o torso deve girar na antecipação');
  assert.ok(impact[P.PX['hF.0']] > windup[P.PX['hF.0']] + 25, 'o punho acompanha a descarga');
  assert.ok(Math.abs(recovery[P.PX.gh]) < 0.01, 'o rastro termina junto à guarda');
});

test('movimentos de preparação desenham runas também quando o golpe erra', () => {
  for (const [id, fx] of [['LF2', 'runeCast'], ['KD2', 'runeRush']]) {
    const M = S.createMatch({ p1: 'rune', p2: 'storm', skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -400; B.x = 400;
    S.startMoveForTest(M, A, id);
    const events = [];
    for (let f = 0; f < 25; f++) { S.stepMatch(M, [0, 0]); events.push(...M.events); }
    assert.ok(events.some(e => e.type === 'mvfx' && e.name === fx), `${id}: a runa deve aparecer no preparo`);
    assert.ok(!events.some(e => e.type === 'hit' && e.slot === 0), `${id}: o efeito aparece mesmo errando`);
  }
});
