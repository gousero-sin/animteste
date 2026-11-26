// Testes da Crown: a Contenção (enche, baixa, faixas, transbordar), a ave solta, a pegada da Mão de Sombra, os destroços e os
// dez combos fluidos. Rodar: node --test tests/crown.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'crown', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const hasType = (ev, t) => ev.some(e => e.type === t);

test('o conjunto completo: 49 golpes com nome, especiais e supremo com frase, motor 4', () => {
  const C = S.CHARS.crown;
  assert.equal(C.engine, 4);
  assert.ok(C.desc.length > 40 && !/motor/i.test(C.desc), 'a descrição fala da mecânica, sem citar motor');
  for (const id of ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) {
    assert.ok(C.moves[id] && C.moves[id].name, `${id} existe e tem nome`);
  }
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'X', 'HD']) assert.ok(C.moves[id].desc, `${id} tem desc`);
});

test('bater enche pouco, apanhar enche mais e bloquear enche um tanto', () => {
  let M = match();
  S.startMoveForTest(M, M.fighters[0], 'L1');
  steps(M, 16);
  const given = M.fighters[0].crwE;
  assert.ok(given > 0, 'bater enche');
  M = match();
  steps(M, 1, 0, I.LIGHT);
  steps(M, 18);
  const taken = M.fighters[0].crwE;
  assert.ok(taken > given, `apanhar (${taken.toFixed(2)}) enche mais que bater (${given.toFixed(2)})`);
  M = match();
  steps(M, 3, I.BLOCK);
  steps(M, 1, I.BLOCK, I.LIGHT);
  const ev = steps(M, 20, I.BLOCK);
  assert.ok(hasType(ev, 'block'));
  assert.ok(M.fighters[0].crwE > 0, 'bloquear enche');
});

test('a telecinese bate mais forte conforme a faixa; golpe do corpo, não', () => {
  const dmg = (id, e) => {
    const M = match();
    M.fighters[0].crwE = e;
    S.startMoveForTest(M, M.fighters[0], id);
    return steps(M, 30).find(x => x.type === 'hit' && x.slot === 0).dmg;
  };
  assert.ok(dmg('H', 0) < dmg('H', 40) && dmg('H', 40) < dmg('H', 80));
  assert.equal(dmg('K', 0), dmg('K', 80));
});

test('sem contato a emoção baixa sozinha, devagar', () => {
  const M = match('storm', 600);
  const A = M.fighters[0];
  A.crwE = 50;
  steps(M, 200);
  assert.equal(A.crwE, 50, 'ainda não');
  steps(M, 300);
  assert.ok(A.crwE < 50 && A.crwE > 40);
});

test('ao transbordar: onda, ave solta, vazia, sem telecinese; no fim volta tudo', () => {
  const M = match('storm', 500);
  const [A, B] = M.fighters;
  A.crwE = 99.9;
  steps(M, 1, 0, I.LIGHT);
  B.x = A.x + 90;
  const ev = steps(M, 14, 0, I.LIGHT);
  const hit = ev.some(e => e.type === 'hit' && e.slot === 1);
  assert.ok(hit, 'apanhou');
  assert.ok(ev.some(e => e.type === 'crwSoul' && e.forced), 'transbordou');
  assert.ok(A.crwVoidT > 0 && A.crwSoulT > 0);
  assert.equal(A.crwE, 0);
  assert.ok(M.projectiles.some(P => P.type === 'crwSoul'));
  // vazia: especial não sai, chute sai
  B.x = A.x + 700; A.vx = 0;
  let k = 0;
  while (A.st !== 'idle' && k++ < 120) steps(M, 1);
  steps(M, 2, I.SPECIAL); steps(M, 2);
  assert.notEqual(A.mv, 'SN', 'sem alma não há Mão de Sombra');
  assert.equal(A.st, 'idle');
  steps(M, 1, I.KICK);
  steps(M, 2);
  assert.equal(A.mv, 'K', 'o corpo continua');
  // a alma volta
  steps(M, 340);
  assert.equal(A.crwSoulT, 0); assert.equal(A.crwVoidT, 0);
  assert.equal(M.projectiles.filter(P => P.type === 'crwSoul').length, 0, 'a ave volta para o peito');
});

test('a ave caça sozinha e acerta de verdade', () => {
  const M = match('storm', 300);
  const A = M.fighters[0];
  A.crwE = 0;
  const O = M.fighters[1];
  A.crwSoulT = 300; A.crwVoidT = 300;
  S.spawnProjectile(M, A, O, 'crwSoul', {});
  const ev = steps(M, 280);
  const pecks = ev.filter(e => e.type === 'hit' && e.slot === 0 && e.proj && e.mv === 'crwSoul');
  assert.ok(pecks.length >= 2, `${pecks.length} mergulhos acertaram`);
});

test('Deixar Sair: com emoção solta a ave sem ficar vazia; sem emoção é só o golpe', () => {
  let M = match();
  let A = M.fighters[0];
  S.startMoveForTest(M, A, 'HD');
  steps(M, 30);
  assert.equal(A.crwSoulT, 0, 'sem emoção não solta');
  M = match(); A = M.fighters[0];
  A.crwE = 60;
  S.startMoveForTest(M, A, 'HD');
  steps(M, 20);
  assert.ok(A.crwSoulT > 0, 'solta a ave');
  assert.equal(A.crwVoidT, 0, 'de propósito não fica vazia');
  assert.equal(A.crwE, 0);
});

test('Recolher baixa a emoção, enche o medidor e puxa os destroços; apanhar nessa hora dói', () => {
  const M = match('storm', 200);
  const A = M.fighters[0];
  A.crwE = 60; A.meter = 0;
  const n0 = A.crwPieces.length;
  S.startMoveForTest(M, A, 'SD');
  steps(M, 60);
  assert.ok(A.crwE < 60 - 25, `baixou para ${A.crwE.toFixed(1)}`);
  assert.ok(A.meter > 8);
  assert.ok(A.crwOrbit > 0 && A.crwPieces.length === n0 - A.crwOrbit);
  const M2 = match('storm', 110);
  const A2 = M2.fighters[0];
  A2.crwE = 30;
  S.startMoveForTest(M2, A2, 'SD');
  steps(M2, 10);
  const e0 = A2.crwE;
  S.startMoveForTest(M2, M2.fighters[1], 'L1');
  steps(M2, 10);
  assert.ok(A2.crwE > e0 + 20, 'a emoção sobe em vez de descer');
});

test('Mão de Sombra agarra de longe, segura no ar e solta; bloqueada não prende', () => {
  const M = match('storm', 500);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SN');
  let held = false;
  for (let i = 0; i < 40 && !held; i++) { steps(M, 1); held = B.crwHeldT > 0; }
  assert.ok(held, 'agarrou');
  steps(M, 24);
  assert.ok(B.y < -30, 'fica no ar');
  assert.ok(Math.abs(B.x - A.x) < 260, 'foi puxado');
  steps(M, 60);
  assert.equal(B.crwHeldT, 0, 'solta');
  const M2 = match('storm', 500);
  steps(M2, 3, 0, I.BLOCK);
  S.startMoveForTest(M2, M2.fighters[0], 'SN');
  const ev = steps(M2, 30, 0, I.BLOCK);
  assert.ok(hasType(ev, 'block'));
  assert.ok(!(M2.fighters[1].crwHeldT > 0));
});

test('Arremesso: órbita primeiro, depois o chão; sem destroço rasga a laje; o que erra volta ao chão', () => {
  let M = match('storm', 400);
  let A = M.fighters[0];
  A.crwOrbit = 1;
  const n0 = A.crwPieces.length;
  S.startMoveForTest(M, A, 'SF');
  let ev = steps(M, 40);
  assert.equal(A.crwOrbit, 0);
  assert.equal(A.crwPieces.length, n0);
  assert.ok(ev.some(e => e.type === 'hit' && e.mv === 'crwRock'), 'o destroço acerta');
  M = match('storm', 400); A = M.fighters[0];
  const nearest = A.crwPieces.length;
  S.startMoveForTest(M, A, 'SF');
  ev = steps(M, 14);
  assert.equal(A.crwPieces.length, nearest - 1, 'arrancou do chão');
  assert.ok(M.projectiles.some(P => P.type === 'crwRock'));
  M = match('storm', 400); A = M.fighters[0];
  A.crwPieces.length = 0;
  S.startMoveForTest(M, A, 'SF');
  steps(M, 14);
  assert.ok(M.projectiles.some(P => P.type === 'crwSlab'), 'sem destroço, a laje');
  // o que erra vira destroço de novo
  M = match('storm', 400); A = M.fighters[0];
  A.crwPieces.length = 0;
  A.crwOrbit = 1;
  S.startMoveForTest(M, A, 'SF');
  steps(M, 15);
  assert.ok(M.projectiles.some(P => P.type === 'crwRock'), 'o destroço saiu');
  M.fighters[1].x = A.x - 640;
  steps(M, 95);
  assert.ok(!M.projectiles.some(P => P.type === 'crwRock'), 'o destroço parou');
  assert.equal(A.crwPieces.length, 1, 'o que errou voltou a ser destroço');
});

test('rebatido, o destroço continua sendo dela e o tentáculo não prende ninguém', () => {
  // o destroço rebatido que cai volta para o chão dela, não para o de quem rebateu
  let M = match('storm', 400);
  let A = M.fighters[0];
  A.crwPieces.length = 0; A.crwOrbit = 1;
  S.startMoveForTest(M, A, 'SF');
  steps(M, 15);
  const R = M.projectiles.find(P => P.type === 'crwRock');
  R.owner = 1; R.vx = 300; R.vy = 500; R.face = 1;
  M.fighters[1].x = 900; A.x = -900;
  steps(M, 60);
  assert.equal(A.crwPieces.length, 1);
  // o tentáculo rebatido bate na Crown sem deixar ninguém preso
  M = match('storm', 300);
  A = M.fighters[0];
  S.spawnProjectile(M, M.fighters[1], A, 'crwClaw', {});
  const ev = steps(M, 20);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 1), 'acertou');
  assert.ok(!(A.crwHeldT > 0), 'quem rebate não segura');
});

test('derrubar solta um destroço novo no palco', () => {
  const M = match('storm', 120);
  const A = M.fighters[0];
  const n0 = A.crwPieces.length;
  S.startMoveForTest(M, A, 'KD');
  steps(M, 30);
  assert.equal(A.crwPieces.length, n0 + 1);
});

test('Passagem da Sombra sai atrás do oponente e acerta', () => {
  const M = match('storm', 300);
  const [A, B] = M.fighters;
  const side0 = Math.sign(B.x - A.x);
  S.startMoveForTest(M, A, 'SB');
  const ev = steps(M, 34);
  assert.notEqual(Math.sign(B.x - A.x) || side0, side0 === 1 ? 1 : -1, 'trocou de lado');
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0));
});

test('supremo: cinemática com pelo menos 250 de dano e devolve a alma', () => {
  const M = match('storm', 200);
  const [A, B] = M.fighters;
  A.meter = 100; A.crwSoulT = 100; A.crwVoidT = 100;
  const hp = B.hp;
  S.startMoveForTest(M, A, 'X');
  assert.equal(A.crwSoulT, 0); assert.equal(A.crwVoidT, 0);
  let k = 0;
  while (!M.cine && k++ < 200) steps(M, 1);
  assert.ok(M.cine, 'abriu a cinemática');
  k = 0;
  while (M.cine && k++ < 400) steps(M, 1);
  assert.ok(hp - B.hp >= 250, `dano ${hp - B.hp}`);
});

// as dez sequências até o combo fluido: todos os golpes do combo acertam
const FIRST = { LC: 'L1', LCF: 'LF', LCD: 'LD', LCU: 'LU', LCB: 'LB', KC: 'K', KCF: 'KF', KCD: 'KD', KCU: 'KU', KCB: 'KB' };
function playString(fin, alvo, dist) {
  const M = match(alvo, dist);
  const [A, B] = M.fighters;
  const first = FIRST[fin], bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let inFin = false, hits = 0, side0 = Math.sign(B.x - A.x);
  for (let i = 0; i < 260; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (!inFin && i % 3 === 0 ? bit : 0), 0]);
    if (A.mv === fin) inFin = true;
    if (!inFin) continue;
    for (const e of M.events) if (e.type === 'hit' && e.slot === 0 && e.mv === fin) hits++;
  }
  return { inFin, hits, swapped: Math.sign(B.x - A.x) !== side0 };
}

test('os dez combos fluidos: todos os golpes conectam, danos na faixa e ← troca de lado', () => {
  const fails = [];
  for (const fin of Object.keys(FIRST)) {
    const mv = S.CHARS.crown.moves[fin];
    const sum = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = fin[0] === 'L' ? [110, 135] : [125, 150];
    if (sum < lo || sum > hi) fails.push(`${fin}: dano ${sum} fora de ${lo}–${hi}`);
    const last = mv.hits[mv.hits.length - 1];
    if (!mv.multi || last.big !== 2 || last.stop < 9 || last.stop > 10 || !mv.cancel.includes('X')) fails.push(`${fin}: regras do combo fluido`);
    for (const [alvo, dist] of [['storm', 110], ['monk', 110], ['storm', 90], ['monk', 90]]) {
      const r = playString(fin, alvo, dist);
      if (!r.inFin) { fails.push(`${fin} x ${alvo} ${dist}: não saiu`); continue; }
      if (r.hits !== mv.hits.length) fails.push(`${fin} x ${alvo} ${dist}: ${r.hits}/${mv.hits.length} acertos`);
      if ((fin === 'LCB' || fin === 'KCB') && !r.swapped) fails.push(`${fin} x ${alvo} ${dist}: não trocou de lado`);
    }
  }
  assert.deepEqual(fails, [], fails.join('\n'));
});

test('partidas IA x IA da Crown são determinísticas e a IA usa a mecânica', () => {
  let med = 0, soul = 0, held = 0;
  const onFrame = (M) => {
    for (const e of M.events) {
      if (e.type === 'move' && e.char === 'crown' && e.id === 'SD') med++;
      if (e.type === 'crwSoul') soul++;
      if (e.type === 'crwHold') held++;
    }
  };
  for (const p2 of ['storm', 'ronin', 'hood']) {
    const r1 = playMatch(S, { p1: 'crown', p2, seed: 77, onFrame });
    const r2 = playMatch(S, { p1: 'crown', p2, seed: 77 });
    assert.equal(r1.frames, r2.frames, `${p2}: mesma duração`);
    assert.deepEqual(r1.wins, r2.wins);
    assert.equal(JSON.stringify(r1.M.fighters.map(F => [F.x, F.y, F.hp, F.st, F.crwE])), JSON.stringify(r2.M.fighters.map(F => [F.x, F.y, F.hp, F.st, F.crwE])), `${p2}: mesmo estado final`);
  }
  assert.ok(med > 0 && held > 0 && soul > 0, `recolher ${med}, pegadas ${held}, almas ${soul}`);
});

test('a simulação não lê apresentação', () => {
  // o carregamento da simulação (sem DOM) já prova que não há Kairos nem G; aqui, só o conteúdo dos golpes
  for (const id in S.CHARS.crown.moves) {
    const sc = S.CHARS.crown.moves[id].script;
    if (sc) assert.ok(!/Kairos|G\.views|Math\.random|performance\.now|Date\.now/.test(sc.toString()), id);
  }
});
