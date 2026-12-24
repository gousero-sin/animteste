// Matriz independente de combate da Travessia, exercitada no pacote real do jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const HEROS = ['bianlian', 'weiqi'];
const RIVALS = ['tide', 'koi', 'kane'];
const SPECIALS = 'SN SF SD SU SB HD HB JS JSD X'.split(' ');
const VISIBLE = ('L1 L2 H HF HU K KD JL JK JH JLD JHD JKD LF LU LD LB KF KU KB ' +
  'LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB').split(' ').concat(SPECIALS);
const AIR = {
  JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY,
  JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN,
  JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN,
};
const COMBOS = [
  ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'],
  ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
  ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'],
  ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
];
const DIRECTION = [0, 'F', I.DOWN, I.UP, 'B'];

function duel(hero, opponent = 'kane', slot = 0, distance = 95, options = {}) {
  const side = slot ? -1 : 1;
  const [p1, p2] = slot ? [opponent, hero] : [hero, opponent];
  const M = S.createMatch({ p1, p2, skipIntro: true, seed: 1451, ...options });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -side * distance / 2;
  A.face = side;
  B.x = side * distance / 2;
  B.face = -side;
  S.stepMatch(M, [0, 0]);
  return { M, A, B, side, slot };
}

function step({ M, slot }, a = 0, b = 0) {
  S.stepMatch(M, slot ? [b, a] : [a, b]);
  return Array.from(M.events, e => ({ ...e }));
}

function wait(D, frames, a = 0, b = 0) {
  const events = [];
  for (let frame = 0; frame < frames; frame++) events.push(...step(D, a, b));
  return events;
}

function probeMove(hero, move, distance, jumpAge = 0) {
  const D = duel(hero, 'kane', 0, distance);
  const { M, A, B } = D;
  const events = [];
  if (move === 'X') {
    A.meter = 100;
    events.push(...step(D, I.SUPER));
  } else if (AIR[move]) {
    step(D, I.JUMP);
    wait(D, jumpAge);
    events.push(...step(D, AIR[move]));
  } else {
    S.startMoveForTest(M, A, move);
    events.push(...M.events.map(e => ({ ...e })));
  }
  const horizon = move === 'X' ? 640 : 105;
  events.push(...wait(D, horizon));
  return {
    executed: events.some(e => e.type === 'move' && e.id === move && e.slot === 0),
    contact: events.some(e => e.type === 'hit' && e.slot === 0),
    cinematic: events.some(e => e.type === 'cineStart' && e.slot === 0),
    damage: B.hpMax - B.hp,
  };
}

for (const hero of HEROS) {
  test(hero + ' tem os 49 golpes visíveis, os dez especiais descritos e os acertos executáveis', () => {
    const C = S.CHARS[hero];
    assert.ok(C, 'cadastro no pacote de simulação');
    assert.equal(C.engine, 5);
    const visible = Object.keys(C.moves).filter(id => !C.moves[id].hidden);
    assert.deepEqual(visible.sort(), [...VISIBLE].sort());
    assert.equal(new Set(visible.map(id => C.moves[id].name)).size, VISIBLE.length, 'nomes únicos');
    for (const id of SPECIALS) assert.ok(C.moves[id].desc?.length > 40, id + ' tem descrição');
    const failures = [];
    for (const id of VISIBLE) {
      let outcome;
      for (const distance of [75, 95, 120, 155, 220]) {
        for (const age of AIR[id] ? [2, 4, 7, 11, 17, 24, 30, 36, 41] : [0]) {
          const trial = probeMove(hero, id, distance, age);
          if (!trial.executed || (!trial.contact && !trial.cinematic)) continue;
          if (id === 'X' && (!trial.cinematic || trial.damage < 260)) continue;
          outcome = trial;
          break;
        }
        if (outcome) break;
      }
      if (!outcome) failures.push(id);
    }
    assert.deepEqual(failures, [], 'golpes que não executaram e acertaram Kane');
  });
}

function runCombo(hero, opponent, slot, comboIndex, distance) {
  const D = duel(hero, opponent, slot, distance);
  const { A, B, side } = D;
  const chain = COMBOS[comboIndex];
  const moves = [];
  const trace = [];
  let hits = 0;
  let finisher = false;
  const bit = comboIndex < 5 ? I.LIGHT : I.KICK;
  for (let frame = 0; frame < 240; frame++) {
    const forward = B.x >= A.x ? I.RIGHT : I.LEFT;
    const dir = DIRECTION[comboIndex % 5];
    const direction = dir === 'F' ? forward : dir === 'B' ? (forward === I.LEFT ? I.RIGHT : I.LEFT) : dir;
    const input = finisher ? 0 : direction | (frame % 3 === 0 ? bit : 0);
    for (const e of step(D, input)) {
      if (e.slot !== slot) continue;
      if (e.type === 'move') moves.push(e.id);
      if (e.type === 'hit' && e.target === 1 - slot) hits++;
    }
    if (A.mv === chain[2]) finisher = true;
    trace.push({
      states: [A.st, A.mv, A.mf, B.st, B.hp, D.M.hitstop],
      gap: (B.x - A.x) * side,
      height: B.y,
    });
    if (finisher && A.st !== 'attack') break;
  }
  return { moves, trace, hits, finisher };
}

for (const hero of HEROS) {
  for (const opponent of RIVALS) {
    test(hero + ' encadeia os dez combos espelhados contra ' + opponent, () => {
      assert.ok(S.CHARS[hero], 'cadastro no pacote de simulação');
      for (let i = 0; i < COMBOS.length; i++) {
        const chain = COMBOS[i];
        const distance = [95, 80, 110, 70, 125].find(d => runCombo(hero, opponent, 0, i, d).finisher);
        assert.ok(distance, chain.join(' → '));
        const a = runCombo(hero, opponent, 0, i, distance);
        const b = runCombo(hero, opponent, 1, i, distance);
        assert.deepEqual(a.moves.slice(0, 3), chain);
        assert.deepEqual(b.moves, a.moves);
        assert.ok(a.hits >= 3, chain[2] + ' conecta pelo menos três acertos');
        assert.equal(b.hits, a.hits);
        assert.equal(b.trace.length, a.trace.length);
        for (const [frame, row] of a.trace.entries()) {
          const mirror = b.trace[frame];
          const label = chain[2] + ' quadro ' + (frame + 1);
          assert.deepEqual(mirror.states, row.states, label);
          assert.ok(Math.abs(mirror.gap - row.gap) < 0.01, label + ' distância');
          assert.ok(Math.abs(mirror.height - row.height) < 0.01, label + ' altura');
        }
      }
    });
  }
}

function recordedInput(character, slot, frame) {
  const phase = frame % 196;
  const forward = slot ? I.LEFT : I.RIGHT;
  if (phase === 0) return I.SPECIAL;
  if (phase === 5 && character === 'bianlian') return I.SPECIAL;
  if (phase === 47 && character === 'weiqi') return I.SPECIAL | forward;
  if (phase === 95 && character === 'weiqi') return I.SPECIAL | I.DOWN;
  if (phase >= 120 && phase < 138) return forward;
  if (phase === 143) return I.KICK;
  if (phase === 165) return I.JUMP | forward;
  if (phase === 173) return I.KICK | I.DOWN;
  return 0;
}

for (const [a, b] of [['bianlian', 'weiqi'], ['weiqi', 'bianlian'], ['bianlian', 'bianlian'], ['weiqi', 'weiqi']]) {
  test(a + ' × ' + b + ' repete os estados completos, inclusive depois de clonar o replay', () => {
    assert.ok(S.CHARS[a] && S.CHARS[b], 'cadastro no pacote de simulação');
    const left = duel(a, b, 0, 245, { seed: 715 });
    const right = duel(a, b, 0, 245, { seed: 715 });
    let copy;
    for (let frame = 0; frame < 420; frame++) {
      const aInput = recordedInput(a, 0, frame);
      const bInput = recordedInput(b, 1, frame + 19);
      if (frame === 110) copy = { ...left, M: structuredClone(left.M) };
      step(left, aInput, bInput);
      step(right, aInput, bInput);
      assert.deepEqual(left.M, right.M, 'mesma semente no quadro ' + frame);
      if (copy) {
        step(copy, aInput, bInput);
        assert.deepEqual(structuredClone(left.M), structuredClone(copy.M), 'cópia no quadro ' + frame);
      }
    }
  });
}

for (const hero of HEROS) {
  for (const slot of [0, 1]) {
    test(hero + ' pode ser interrompido, bloqueado, aparado e agarrado no slot ' + slot, () => {
      assert.ok(S.CHARS[hero], 'cadastro no pacote de simulação');
      {
        const D = duel(hero, 'kane', slot, 76);
        const events = step(D, I.SPECIAL, I.LIGHT).concat(wait(D, 65));
        assert.ok(events.some(e => e.type === 'move' && e.slot === slot && e.id === 'SN'), 'preparo iniciado');
        assert.ok(events.some(e => e.type === 'hit' && e.slot === 1 - slot && e.target === slot), 'interrupção');
        assert.ok(!events.some(e => e.type === 'hit' && e.slot === slot), 'palma interrompida');
      }
      {
        const D = duel(hero, 'kane', slot, 76);
        wait(D, 12, 0, I.BLOCK);
        const events = step(D, I.SPECIAL, I.BLOCK).concat(wait(D, 45, 0, I.BLOCK));
        assert.ok(events.some(e => e.type === 'block' && e.slot === 1 - slot), 'bloqueio');
      }
      {
        const D = duel(hero, 'kane', slot, 76);
        step(D, I.SPECIAL);
        wait(D, S.CHARS[hero].moves.SN.s - 2);
        const events = wait(D, 5, 0, I.BLOCK);
        assert.ok(events.some(e => e.type === 'parry' && e.slot === 1 - slot), 'aparo');
      }
      {
        const D = duel(hero, 'lava', slot, 68);
        wait(D, 12, I.BLOCK);
        const events = step(D, I.BLOCK, I.SPECIAL).concat(wait(D, 45, I.BLOCK));
        assert.ok(events.some(e => e.type === 'cineStart' && e.slot === 1 - slot), 'agarrão passa pela guarda');
        assert.ok(D.A.hp < D.A.hpMax);
      }
    });
  }

  test(hero + ' completa um KO e reinicia o round sob Balanço com e sem itens', () => {
    assert.ok(S.CHARS[hero], 'cadastro no pacote de simulação');
    for (const useStage of [false, true]) {
      const D = duel(hero, 'kane', 0, 240, useStage ? {
        stage: 'conves', rule: 'pvvList', items: true, props: true,
      } : { stage: 'conves', items: false, props: false });
      assert.equal(D.M.ruleId, useStage ? 'pvvList' : null);
      assert.equal(!!D.M.itm?.on, useStage);
      if (hero === 'bianlian') {
        step(D, I.SPECIAL);
        wait(D, 4);
        step(D, I.SPECIAL);
        wait(D, 64);
        assert.equal(D.A.blnMask.uses, 1);
        assert.ok(D.A.blnMask.ready > 0);
      } else {
        step(D, I.SPECIAL);
        wait(D, 60);
        assert.equal(D.A.wqiStones.length, 1);
      }
      D.A.x = -38;
      D.B.x = 38;
      D.A.face = 1;
      D.B.face = -1;
      D.B.hp = 1;
      const events = step(D, I.LIGHT).concat(wait(D, 280));
      assert.ok(events.some(e => e.type === 'roundKO' && e.winner === 0));
      assert.ok(events.some(e => e.type === 'roundEnd' && e.winner === 0));
      assert.equal(D.M.round, 2);
      assert.equal(D.M.phase, 'fight');
      assert.equal(D.A.hp, D.A.hpMax);
      assert.equal(D.B.hp, D.B.hpMax);
      if (hero === 'bianlian') {
        assert.equal(D.A.blnMask.round, 2);
        assert.equal(D.A.blnMask.uses, 0);
        assert.equal(D.A.blnMask.ready, 0);
      } else {
        assert.equal(D.A.wqiRound, 2);
        assert.equal(D.A.wqiStones.length, 0);
        assert.equal(D.A.wqiNextId, 1);
      }
    }
  });
}

test('em Mei × Qiu, a troca azul e o contra-jogo por salto funcionam espelhados', () => {
  assert.ok(S.CHARS.weiqi && S.CHARS.bianlian, 'cadastro no pacote de simulação');
  const runs = [];
  for (const slot of [0, 1]) {
    const D = duel('weiqi', 'bianlian', slot, 240);
    const forward = slot ? I.LEFT : I.RIGHT;
    const opening = step(D, I.SPECIAL, I.SPECIAL)
      .concat(wait(D, 4), step(D, 0, I.SPECIAL), wait(D, 54));
    assert.ok(opening.some(e => e.type === 'blnReveal' && e.slot === 1 - slot && e.blue));
    assert.equal(opening.filter(e => e.type === 'wqiPlaced' && e.slot === slot).length, 1);
    const second = step(D, I.SPECIAL | forward).concat(wait(D, 51));
    assert.ok(second.some(e => e.type === 'wqiPlaced' && e.slot === slot && e.paired));
    const warned = step(D, I.SPECIAL | I.DOWN).concat(wait(D, 8));
    assert.ok(warned.some(e => e.type === 'wqiAim' && e.slot === slot));
    const hp = D.B.hp;
    const escape = step(D, 0, I.JUMP).concat(wait(D, 38));
    assert.equal(escape.filter(e => e.type === 'wqiPulse' && e.slot === slot).length, 1);
    assert.equal(D.A.wqiStones.length, 0, 'Qiu gasta o par');
    assert.equal(D.B.hp, hp, 'Mei escapa sem dano');
    runs.push([...opening, ...second, ...warned, ...escape]
      .filter(e => /^(blnReveal|wqiPlaced|wqiAim|wqiPulse)$/.test(e.type))
      .map(e => [e.type, e.slot === slot, e.blue, (e.px ?? 0) * D.side || 0]));
  }
  assert.deepEqual(runs[1], runs[0]);
});

test('em Qiu × Qiu, cada pedra coincidente conserva a própria disputa', () => {
  assert.ok(S.CHARS.weiqi, 'cadastro no pacote de simulação');
  const D = duel('weiqi', 'weiqi', 0, 240);
  step(D, I.SPECIAL, I.SPECIAL);
  wait(D, 42);
  const left = D.A.wqiStones[0], right = D.B.wqiStones[0];
  assert.ok(left && right);
  assert.equal(left.x, right.x);
  assert.equal(left.contest, 0);
  assert.equal(right.contest, 0);
  D.A.x = left.x;
  wait(D, 15, I.BLOCK);
  assert.equal(D.B.wqiStones.length, 0, 'Qiu do primeiro slot toma a pedra rival');
  assert.equal(D.A.wqiStones.length, 1, 'a própria pedra continua no piso');
  assert.equal(D.A.wqiStones[0].contest, 0);
});

test('em Mei × Mei, as duas cargas são independentes durante a revelação simultânea', () => {
  assert.ok(S.CHARS.bianlian, 'cadastro no pacote de simulação');
  const D = duel('bianlian', 'bianlian', 0, 260);
  step(D, I.SPECIAL, I.SPECIAL);
  wait(D, 4);
  const frames = step(D, I.SPECIAL, I.SPECIAL).concat(wait(D, 4));
  const reveal = frames.filter(e => e.type === 'blnReveal' && e.blue);
  assert.deepEqual(reveal.map(e => e.slot), [0, 1]);
  assert.equal(D.A.blnMask.uses, 1);
  assert.deepEqual(D.B.blnMask, D.A.blnMask);
});

test('a palma vermelha cai na Vigília iluminada e a azul chega depois nos dois lados', () => {
  assert.ok(S.CHARS.bianlian && S.CHARS.pujithy, 'cadastro no pacote de simulação');
  for (const slot of [0, 1]) {
    for (const blue of [false, true]) {
      const D = duel('bianlian', 'pujithy', slot, 82);
      const back = slot ? I.LEFT : I.RIGHT;
      const events = step(D, I.SPECIAL);
      for (let frame = 1; frame <= 63; frame++) {
        events.push(...step(D, blue && frame === 5 ? I.SPECIAL : 0, frame === 7 ? I.SPECIAL | back : 0));
      }
      assert.ok(events.some(e => e.type === 'pjtWatch' && e.long), 'Vigília iluminada');
      assert.equal(events.some(e => e.type === 'counterStay' && e.slot === 1 - slot), !blue);
      assert.equal(events.some(e => e.type === 'hit' && e.slot === slot && e.mv === 'SN~Azul'), blue);
    }
  }
});

test('o pulso do Qiu usa bloqueio, aparo, armadura, absorção e reflexão do motor', () => {
  assert.ok(S.CHARS.weiqi, 'cadastro no pacote de simulação');
  for (const slot of [0, 1]) {
    for (const [mode, opponent, expected] of [
      ['block', 'kane', 'block'], ['parry', 'kane', 'parry'], ['armor', 'kane', 'armor'],
      ['absorbed', 'magnus', 'mgnShieldAbsorb'], ['reflect', 'yong', 'reflect'],
    ]) {
      const D = duel('weiqi', opponent, slot, 240);
      const forward = slot ? I.LEFT : I.RIGHT;
      const back = slot ? I.RIGHT : I.LEFT;
      step(D, I.SPECIAL);
      wait(D, 45);
      step(D, I.SPECIAL | forward);
      wait(D, 49);
      assert.equal(D.A.wqiStones.length, 2, mode);
      assert.equal(D.M.projectiles.filter(p => p.type.startsWith('wqi')).length, 0, 'as pedras em repouso não são projéteis');
      if (mode === 'absorbed') {
        step(D, 0, I.SPECIAL | forward);
        wait(D, 32);
        assert.ok(D.B.mgnShield, 'Magnus ergueu a barreira');
      }
      step(D, I.SPECIAL | I.DOWN);
      const events = [];
      for (let frame = 1; frame <= 24; frame++) {
        let response = 0;
        if (mode === 'block' && frame >= 6) response = I.BLOCK;
        if (mode === 'parry' && frame === 16) response = I.BLOCK;
        if (mode === 'armor' && frame === 10) response = I.SPECIAL | back;
        if (mode === 'reflect' && frame === 10) response = I.HEAVY | forward;
        events.push(...step(D, 0, response));
      }
      const contact = events.find(e => e.type === 'wqiPulseContact');
      if (mode === 'absorbed') assert.equal(contact?.result, 'absorbed', mode);
      assert.ok(events.some(e => e.type === expected && e.slot === 1 - slot), mode);
      assert.equal(D.A.wqiStones.length, 0, mode);
      assert.equal(D.M.projectiles.filter(p => p.type === 'wqiCerco').length, 0, mode);
      assert.equal(D.A.hp, D.A.hpMax, 'pulso fica no intervalo após ' + mode);
    }
  }
});

test('Mei e Qiu pegam itens do Templo sem perder o especial próprio', () => {
  for (const hero of HEROS) {
    const D = duel(hero, 'kane', 0, 460, { stage: 'temple', items: true });
    const prop = D.M.props.find(p => p.x < 0 && p.itmUse);
    assert.ok(prop, 'item carregado');
    D.A.x = prop.x;
    D.B.x = D.A.x + 350;
    wait(D, 120);
    const picked = step(D, I.DOWN | I.BLOCK).concat(wait(D, 23));
    assert.ok(picked.some(e => e.type === 'itmPick' && e.slot === 0));
    const active = step(D, I.SPECIAL).concat(wait(D, 12));
    assert.ok(active.some(e => e.type === 'move' && e.id === 'SN' && e.slot === 0));
    assert.ok(active.some(e => e.type === (hero === 'bianlian' ? 'blnReveal' : 'wqiPlaced') && e.slot === 0));
    assert.equal(prop.itmBy, 0, 'a mão continua com o item');
  }
});

test('a Linha de Avanço quica nas duas amuradas sob o Balanço do Convés', () => {
  for (const slot of [0, 1]) {
    const D = duel('weiqi', 'kane', slot, 80, { stage: 'conves', rule: 'pvvList', items: true });
    D.A.x = 845 * D.side;
    D.B.x = 925 * D.side;
    const rail = D.M.ruleS.rail[slot ? 0 : 1];
    S.startMoveForTest(D.M, D.A, 'LCF');
    const events = wait(D, 95);
    assert.ok(events.some(e => e.type === 'wallBounce' && e.slot === 1 - slot && e.side === D.side));
    assert.ok(D.M.ruleS.rail[slot ? 0 : 1] < rail);
  }
});
