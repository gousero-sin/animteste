import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { simFiles, playMatch } from './harness.mjs';

// Acrescenta a consulta pública das inscrições à mesma ordem de carregamento do jogo.
const sources = simFiles().map(f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n;\n');
const S = vm.runInNewContext(`${sources};({ buildRoster, createMatch, stepMatch, createAI, aiInput, CHARS, MOVES, PROJ, IN,
  runeMarks: typeof runeMarks === 'function' ? runeMarks : () => 0 })`, { console });
S.buildRoster();

function match(S, distance = 130) {
  const M = S.createMatch({ p1: 'rune', p2: 'storm', skipIntro: true, seed: 19 });
  const [A, B] = M.fighters;
  A.x = -distance / 2; B.x = distance / 2; A.face = 1; B.face = -1;
  return M;
}

function collect(S, M, frames, input = () => 0) {
  const events = [];
  for (let i = 0; i < frames; i++) {
    S.stepMatch(M, [input(i), 0]);
    events.push(...M.events);
  }
  return events;
}

function duel(M, frames, a = () => 0, b = () => 0) {
  const events = [];
  for (let i = 0; i < frames; i++) {
    S.stepMatch(M, [a(i), b(i)]);
    events.push(...M.events);
  }
  return events;
}

function launchRune(M, attacker = 0, distance = 340) {
  const A = M.fighters[attacker], B = M.fighters[1 - attacker], side = attacker === 0 ? 1 : -1;
  A.x = -side * distance / 2; B.x = side * distance / 2; A.face = side; B.face = -side;
  const inputs = i => i === 0 ? S.IN.SPECIAL : 0;
  return duel(M, 90, attacker === 0 ? inputs : () => 0, attacker === 1 ? inputs : () => 0);
}

test('inscrições: acerto de projétil cria marca e evento para o alvo', () => {
  const M = match(S, 340), [A, B] = M.fighters;
  assert.equal(S.runeMarks(M, A, B), 0);
  const events = launchRune(M);
  assert.equal(S.runeMarks(M, A, B), 1);
  assert.equal(S.runeMarks(M, 0, 1), 1);
  const ev = events.find(e => e.type === 'mvfx' && e.name === 'runeInscribe');
  assert.ok(ev);
  assert.equal(ev.slot, A.slot);
  assert.equal(ev.target, B.slot);
  assert.equal(ev.o.count, 1);
});

test('inscrições: defesa, aparo e armadura não registram acerto', () => {
  const blocked = match(S, 340);
  const blockEvents = duel(blocked, 80, i => i === 0 ? S.IN.SPECIAL : 0, () => S.IN.BLOCK);
  assert.ok(blockEvents.some(e => e.type === 'block'));
  assert.equal(S.runeMarks(blocked, 0, 1), 0);

  const probe = match(S, 340);
  let hitAt = -1;
  for (let i = 0; i < 80; i++) {
    S.stepMatch(probe, [i === 0 ? S.IN.SPECIAL : 0, 0]);
    if (probe.events.some(e => e.type === 'hit')) { hitAt = i; break; }
  }
  assert.ok(hitAt >= 0);
  const parried = match(S, 340);
  const parryEvents = duel(parried, 80, i => i === 0 ? S.IN.SPECIAL : 0, i => i === hitAt ? S.IN.BLOCK : 0);
  assert.ok(parryEvents.some(e => e.type === 'parry'));
  assert.equal(S.runeMarks(parried, 0, 1), 0);

  const armored = S.createMatch({ p1: 'rune', p2: 'rune', skipIntro: true, seed: 19 });
  armored.fighters[0].x = -80; armored.fighters[1].x = 80;
  const armorEvents = duel(armored, 50,
    i => i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0,
    i => i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0);
  assert.ok(armorEvents.some(e => e.type === 'armor'));
  assert.equal(S.runeMarks(armored, 0, 1), 0);
});

test('inscrições: cap três, expiração e isolamento por luta e round', () => {
  const M = match(S, 340);
  for (let i = 1; i <= 4; i++) {
    launchRune(M);
    assert.equal(S.runeMarks(M, 0, 1), Math.min(i, 3));
  }
  const fresh = match(S, 340);
  assert.equal(S.runeMarks(fresh, 0, 1), 0);
  duel(M, 610);
  assert.equal(S.runeMarks(M, 0, 1), 0);
  launchRune(M);
  assert.equal(S.runeMarks(M, 0, 1), 1);
  M.fighters[1].hp = 1;
  launchRune(M);
  duel(M, 260);
  assert.ok(M.round > 1, 'a luta deve avançar para outro round');
  assert.equal(S.runeMarks(M, 0, 1), 0);
});

test('inscrições: projétil e punho da coluna contam juntos uma única marca', () => {
  const M = match(S, 100), B = M.fighters[1];
  B.y = -160; B.vy = 0; B.st = 'air';
  const events = duel(M, 80, i => i === 0 ? S.IN.SPECIAL | S.IN.UP : 0);
  assert.ok(events.filter(e => e.type === 'hit' && e.slot === 0).length >= 2);
  assert.equal(S.runeMarks(M, 0, 1), 1);
  assert.equal(events.filter(e => e.type === 'mvfx' && e.name === 'runeInscribe').length, 1);
});

test('inscrições: trocas simultâneas preservam marcas próprias de cada lutador', () => {
  const M = S.createMatch({ p1: 'rune', p2: 'rune', skipIntro: true, seed: 19 });
  M.fighters[0].x = -80; M.fighters[1].x = 80;
  const events = duel(M, 70, i => i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0,
    i => i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0);
  assert.ok(events.some(e => e.type === 'hit' && e.slot === 0));
  assert.ok(events.some(e => e.type === 'hit' && e.slot === 1));
  assert.equal(S.runeMarks(M, 0, 1), 1);
  assert.equal(S.runeMarks(M, 1, 0), 1);
});

test('selo consome marcas só ao acertar e aumenta dano proporcionalmente', () => {
  const baseline = match(S, 300);
  const baseEvents = duel(baseline, 90, i => i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0);
  const baseHit = baseEvents.find(e => e.type === 'hit' && e.mv === 'runeSeal');
  assert.ok(baseHit);

  const M = match(S, 340);
  for (let i = 0; i < 3; i++) launchRune(M);
  assert.equal(S.runeMarks(M, 0, 1), 3);
  const [A, B] = M.fighters;
  A.x = -150; B.x = 150; A.face = 1; B.face = -1;
  const events = duel(M, 90, i => i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0);
  const seal = events.find(e => e.type === 'hit' && e.mv === 'runeSeal');
  assert.ok(seal);
  assert.ok(seal.dmg > baseHit.dmg && seal.dmg <= baseHit.dmg + 60);
  assert.equal(S.runeMarks(M, 0, 1), 0);
  const fx = events.find(e => e.type === 'mvfx' && e.name === 'runeDetonate');
  assert.ok(fx && fx.slot === 0 && fx.target === 1 && fx.o.previous === 3);
});

test('selo bloqueado ou errado não consome inscrições', () => {
  for (const mode of ['block', 'miss']) {
    const M = match(S, 340);
    launchRune(M);
    assert.equal(S.runeMarks(M, 0, 1), 1);
    const [A, B] = M.fighters;
    A.x = -150; B.x = 150; A.face = 1; B.face = -1;
    const events = [];
    for (let i = 0; i < 90; i++) {
      if (mode === 'miss' && i === 20) B.x = 650;
      S.stepMatch(M, [i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0, mode === 'block' ? S.IN.BLOCK : 0]);
      events.push(...M.events);
    }
    if (mode === 'block') assert.ok(events.some(e => e.type === 'block'));
    assert.equal(S.runeMarks(M, 0, 1), 1, mode);
    assert.ok(!events.some(e => e.type === 'mvfx' && e.name === 'runeDetonate'));
  }
});

test('inscrições sobrevivem a instantâneo e repetição determinística', () => {
  const M = match(S, 340);
  launchRune(M);
  assert.equal(S.runeMarks(M, 0, 1), 1);
  const replay = structuredClone(M);
  for (let i = 0; i < 180; i++) {
    const input = i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0;
    S.stepMatch(M, [input, 0]);
    S.stepMatch(replay, [input, 0]);
    assert.equal(S.runeMarks(M, 0, 1), S.runeMarks(replay, 0, 1));
    assert.equal(M.fighters[1].hp, replay.fighters[1].hp);
    assert.equal(JSON.stringify(M.events), JSON.stringify(replay.events));
  }
});

test('rúnico possui golpes direcionais, aéreos, especiais e finalizadores', () => {
  const C = S.CHARS.rune;
  for (const id of ['L1', 'L2', 'LF', 'LB', 'LD', 'LU', 'H', 'HF', 'HB', 'HD', 'HU',
    'K', 'KF', 'KB', 'KD', 'KU', 'JL', 'JLD', 'JK', 'JKD', 'JH', 'JHD', 'JS', 'JSD',
    'SN', 'SF', 'SB', 'SD', 'SU', 'X', 'LC', 'KC']) {
    assert.ok(C.moves[id], `golpe ${id} deve estar disponível`);
  }
  assert.ok(S.createAI(0, 'aggressive', 19), 'a IA deve poder controlar o lutador');
});

test('o selo lançado acerta o adversário à distância', () => {
  const M = match(S, 340);
  const events = collect(S, M, 70, i => i === 0 ? S.IN.SPECIAL : 0);
  assert.ok(events.some(e => e.type === 'proj' && e.ptype === 'runeBolt'));
  assert.ok(events.some(e => e.type === 'hit' && e.slot === 0));
  assert.ok(M.fighters[1].hp < M.fighters[1].hpMax);
});

test('o selo no chão detona próximo do oponente e causa dano', () => {
  const M = match(S, 300);
  const events = collect(S, M, 90, i => i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0);
  assert.ok(events.some(e => e.type === 'proj' && e.ptype === 'runeSeal'));
  assert.ok(events.some(e => e.type === 'hit' && e.slot === 0));
});

test('o supremo conecta, executa sua cinemática e devolve a partida ao controle', () => {
  const M = match(S, 180);
  M.fighters[0].meter = 100;
  const events = collect(S, M, 260, i => i === 0 ? S.IN.SUPER : 0);
  assert.ok(events.some(e => e.type === 'cineStart' && e.id === 'runeJudgment'));
  assert.ok(events.some(e => e.type === 'cineEnd'));
  assert.ok(events.some(e => e.type === 'cinefx' && e.name === 'runeCineMark'));
  assert.ok(events.some(e => e.type === 'cinefx' && e.name === 'runeCineBreak'));
  assert.ok(M.fighters[1].hp < M.fighters[1].hpMax - 200);
});

test('dois golpes leves confirmados abrem o combo fluido', () => {
  const M = match(S, 90);
  const events = collect(S, M, 130, i => i < 48 && i % 3 === 0 ? S.IN.LIGHT : 0);
  const moves = events.filter(e => e.type === 'move' && e.slot === 0).map(e => e.id);
  assert.deepEqual(moves.slice(0, 3), ['L1', 'L2', 'LC']);
  assert.ok(events.filter(e => e.type === 'hit' && e.slot === 0).length >= 3);
});

test('guarda rúnica reflete um projétil lançado contra o lutador', () => {
  for (const side of [1, -1]) {
    const M = S.createMatch({ p1: 'rune', p2: 'ice', skipIntro: true, seed: 19 });
    const [A, B] = M.fighters;
    A.x = -side * 200; B.x = side * 200; A.face = side; B.face = -side;
    const events = [];
    for (let i = 0; i < 70; i++) {
      const back = side > 0 ? S.IN.LEFT : S.IN.RIGHT;
      S.stepMatch(M, [i === 10 ? S.IN.SPECIAL | back : 0, i === 0 ? S.IN.SPECIAL : 0]);
      events.push(...M.events);
    }
    assert.ok(events.some(e => e.type === 'reflect' && e.slot === 0));
    assert.equal(A.hp, A.hpMax);
    assert.ok(B.hp < B.hpMax, 'o projétil refletido deve retornar ao adversário');
  }
});

test('runa cadente se dissipa ao tocar o chão', () => {
  const M = match(S, 800);
  const A = M.fighters[0];
  A.y = -280; A.vy = 0; A.st = 'air';
  const events = collect(S, M, 100, i => i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0);
  assert.ok(events.some(e => e.type === 'proj' && e.ptype === 'runeBolt'));
  assert.ok(events.some(e => e.type === 'projEnd' && e.ptype === 'runeBolt' && e.why === 'ground'));
});

test('o meteoro rúnico produz efeito de impacto ao pousar', () => {
  const M = match(S, 800);
  const A = M.fighters[0];
  A.y = -300; A.vy = 0; A.st = 'air';
  const events = collect(S, M, 100, i => i === 0 ? S.IN.HEAVY | S.IN.DOWN : 0);
  assert.ok(events.some(e => e.type === 'mvfx' && e.name === 'runeLand' && e.mv === 'JHD'));
});

test('runa cadente dissipada no solo não acerta o alvo naquele mesmo quadro', () => {
  const M = match(S, 800);
  const [A, B] = M.fighters;
  A.y = -280; A.vy = 0; A.st = 'air';
  collect(S, M, 12, i => i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0);
  const bolt = M.projectiles.find(P => P.type === 'runeBolt');
  assert.ok(bolt, 'o projétil deve estar ativo antes da colisão com o chão');
  bolt.x = B.x; bolt.y = -8; bolt.vy = 620;
  S.stepMatch(M, [0, 0]);
  assert.ok(M.events.some(e => e.type === 'projEnd' && e.why === 'ground'));
  assert.ok(!M.events.some(e => e.type === 'hit' && e.mv === 'runeBolt'));
  assert.equal(B.hp, B.hpMax);
});

test('runa dissipada no solo não danifica paredes nem é refletida', () => {
  for (const defender of ['ice', 'rune']) {
    const M = S.createMatch({ p1: 'rune', p2: defender, skipIntro: true, seed: 19 });
    const [A, B] = M.fighters;
    A.x = -400; B.x = 400; A.face = 1; B.face = -1;
    A.y = -280; A.vy = 0; A.st = 'air';
    for (let i = 0; i < 22; i++) {
      const guardAt = defender === 'ice' ? 0 : 10;
      S.stepMatch(M, [i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0,
        i === guardAt ? S.IN.SPECIAL | S.IN.RIGHT : 0]);
    }
    const bolt = M.projectiles.find(P => P.type === 'runeBolt');
    const wall = M.projectiles.find(P => P.type === 'iceWall');
    assert.ok(bolt);
    if (defender === 'ice') assert.ok(wall);
    else assert.equal(B.mv, 'SB');
    const wallHp = wall?.hp;
    bolt.x = wall ? wall.x : B.x - 50;
    bolt.y = -8; bolt.vy = 620;
    S.stepMatch(M, [0, 0]);
    assert.ok(M.events.some(e => e.type === 'projEnd' && e.why === 'ground'));
    assert.ok(!M.events.some(e => e.type === 'wallHit' || e.type === 'reflect'));
    if (wall) assert.equal(wall.hp, wallHp);
  }
});

test('especiais atingem com ambos os lados do palco e respeitam alcance', () => {
  for (const side of [1, -1]) {
    for (const [name, distance, direction] of [
      ['arremesso', 340, 0], ['avanço', 200, side > 0 ? S.IN.RIGHT : S.IN.LEFT],
      ['selo', 300, S.IN.DOWN], ['coluna', 100, S.IN.UP],
    ]) {
      const M = match(S, distance);
      const [A, B] = M.fighters;
      A.x = -side * distance / 2; B.x = side * distance / 2;
      A.face = side; B.face = -side;
      const events = collect(S, M, 100, i => i === 0 ? S.IN.SPECIAL | direction : 0);
      assert.ok(events.some(e => e.type === 'hit' && e.slot === 0), `${name} deve conectar de lado ${side}`);
      assert.ok(B.hp < B.hpMax, `${name} deve causar dano de lado ${side}`);
    }
    const M = match(S, 700);
    const [A, B] = M.fighters;
    A.x = -side * 350; B.x = side * 350; A.face = side; B.face = -side;
    collect(S, M, 90, i => i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0);
    assert.equal(B.hp, B.hpMax, 'o selo não deve alcançar o outro lado da arena');
  }
});

test('coluna intercepta o oponente no ar em ambos os sentidos', () => {
  for (const side of [1, -1]) {
    const M = match(S, 100);
    const [A, B] = M.fighters;
    A.x = -side * 50; B.x = side * 50; A.face = side; B.face = -side;
    B.y = -160; B.vy = 0; B.st = 'air';
    const events = collect(S, M, 80, i => i === 0 ? S.IN.SPECIAL | S.IN.UP : 0);
    assert.ok(events.some(e => e.type === 'hit' && e.slot === 0));
    assert.ok(B.hpMax - B.hp >= 60);
  }
});

test('o supremo inicia a cinemática voltado para a esquerda', () => {
  const M = match(S, 180);
  const [A, B] = M.fighters;
  A.x = 90; B.x = -90; A.face = -1; B.face = 1; A.meter = 100;
  const events = collect(S, M, 260, i => i === 0 ? S.IN.SUPER : 0);
  assert.ok(events.some(e => e.type === 'cineStart' && e.id === 'runeJudgment'));
  assert.ok(events.some(e => e.type === 'cineEnd'));
  assert.ok(B.hpMax - B.hp >= 250);
});

test('IA rúnica conclui partidas e usa seus especiais de modo determinístico', () => {
  const run = () => playMatch(S, { p1: 'rune', p2: 'storm', seed: 9, maxFrames: 18000 });
  const first = run(), second = run();
  assert.equal(first.M.phase, 'matchEnd');
  assert.equal(first.frames, second.frames);
  assert.deepEqual(first.wins, second.wins);
  assert.ok(['SN', 'SF', 'SU', 'SD', 'SB'].some(id => first.counts.moves[`rune.${id}`]));
});
