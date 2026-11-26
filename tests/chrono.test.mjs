// Testes do Mestre das Horas: identidade, os 49 golpes, a mecânica PASSADO GUARDADO (Retrocesso pelo
// caminho gravado, recarga, Rebobina, Areia Pesada, golpes-eco), os 10 combos fluidos (todos os acertos
// conectam contra storm e monk a 90 e 110, último golpe forte, ← termina do outro lado), a Hora Final
// e o determinismo.
// Rodar: node --test tests/chrono.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.chrono;
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const FULL = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'chrono', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  return M;
}
const run = (M, n, a = 0, b = 0) => { for (let i = 0; i < n; i++) S.stepMatch(M, [a, b]); };
const planned = id => C.moves[id].hits.length + Object.keys(C.moves[id].eco || {}).length;

// aperta a mesma entrada a cada 3 quadros e conta os acertos dados durante o combo fluido
function mash(first, p2, dist) {
  const M = match(p2, dist);
  const [A, B] = M.fighters;
  const bit = first[0] === 'L' ? S.IN.LIGHT : S.IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const fin = FIN[first], side0 = Math.sign(B.x - A.x);
  let inFin = false, done = false, hits = 0, endSide = null;
  for (let i = 0; i < 260 && !done; i++) {
    const fwd = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT, back = fwd === S.IN.RIGHT ? S.IN.LEFT : S.IN.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? S.IN.UP : d === 'D' ? S.IN.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 && !inFin ? bit : 0), 0]);
    if (A.mv === fin) inFin = true;
    if (inFin) for (const e of M.events) if (e.type === 'hit' && e.slot === 0) hits++;
    if (inFin && A.mv !== fin) { done = true; endSide = Math.sign(B.x - A.x); }
  }
  return { inFin, hits, side0, endSide };
}

test('identidade: motor 3.0, glifo 時, ponteiro de bronze como arma longa', () => {
  assert.equal(C.engine, 3);
  assert.equal(C.name, 'Mestre das Horas');
  assert.equal(C.short, 'HORAS');
  assert.equal(C.glyph, '時');
  assert.equal(C.R.weapon, 'clockhand');
  assert.ok(C.R.spearLen >= 150);
});

test('os 49 golpes existem e têm nome em português', () => {
  for (const id of FULL) {
    assert.ok(C.moves[id], `falta ${id}`);
    assert.ok(C.moves[id].name, `${id} sem nome`);
  }
  assert.equal(new Set(FULL.map(id => C.moves[id].name)).size, FULL.length, 'dois golpes com o mesmo nome');
});

test('os cortes passam pela ponta do ponteiro (o que se vê é o que acerta)', () => {
  for (const id of ['L1', 'L2', 'H', 'HF', 'HU', 'LF', 'LU', 'LD', 'LB']) {
    const mv = C.moves[id], seg = JSON.stringify(mv.hits[0].seg);
    assert.ok(seg.includes('tip'), `${id} deveria acertar pela ponta`);
    const x1 = Math.max(...mv.hits[0].boxes[0].map(b => b[0] + b[2]));
    assert.ok(x1 > 120, `${id} deveria alcançar longe com o ponteiro (x1=${x1})`);
  }
});

test('Retrocesso corre o caminho gravado em marcha à ré, invulnerável, até 72 quadros atrás', () => {
  const M = match('storm', 600);
  const [A] = M.fighters;
  const log = [];
  for (let i = 0; i < 100; i++) { S.stepMatch(M, [S.IN.RIGHT, 0]); log.push(A.x); }
  run(M, 20);
  for (let i = 0; i < 20; i++) log.push(A.x);
  S.stepMatch(M, [S.IN.SPECIAL, 0]);
  assert.equal(A.mv, 'SN');
  const xs = [];
  let target = null;
  for (let i = 0; i < 16; i++) {
    S.stepMatch(M, [0, 0]);
    const ev = M.events.find(e => e.type === 'chronoRewind');
    if (ev) target = ev.x1;
    xs.push(A.x);
    if (A.mf <= 12) assert.ok(A.inv > 0, 'invulnerável no caminho');
  }
  assert.ok(target !== null, 'o evento do Retrocesso devia sair');
  // o caminho é gradual: passos pequenos, sem teleporte seco
  const steps = xs.slice(2, 13).map((x, i, a) => (i ? Math.abs(x - a[i - 1]) : 0));
  const moved = Math.abs(xs[12] - xs[1]);
  assert.ok(moved > 60, 'precisava ter voltado de verdade');
  assert.ok(Math.max(...steps) < moved * 0.6, `sem salto único: ${steps}`);
  assert.equal(A.x, target);
  // o alvo é mesmo a posição de 72 quadros atrás no histórico
  assert.ok(Math.min(...log.map(x => Math.abs(x - target))) < 1e-6, 'o destino tem de ser uma posição gravada');
});

test('Retrocesso respeita a recarga de 150 quadros e não faz nada sem passado', () => {
  const M = match('storm', 600);
  const [A] = M.fighters;
  S.stepMatch(M, [S.IN.SPECIAL, 0]);
  assert.equal(A.mv, 'SN', 'sai mesmo sem passado');
  const x0 = A.x;
  run(M, 30);
  assert.equal(A.x, x0, 'sem 72 quadros de passado, fica onde está');
  assert.ok(A.cd.SN > 0);
  S.stepMatch(M, [S.IN.SPECIAL, 0]);
  assert.notEqual(A.mv, 'SN', 'em recarga não sai');
  run(M, 125);
  S.stepMatch(M, [S.IN.SPECIAL, 0]);
  assert.equal(A.mv, 'SN', 'depois da recarga sai de novo');
});

test('Rebobina o Oponente arrasta o alvo pelo próprio passado até 72 quadros atrás', () => {
  const M = match('storm', 700);
  const [A, B] = M.fighters;
  const log = [];
  for (let i = 0; i < 60; i++) { S.stepMatch(M, [0, S.IN.LEFT]); log.push(B.x); }
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.LEFT, S.IN.LEFT]);
  assert.equal(A.mv, 'SB');
  assert.ok(A.cd.SB > 200, 'recarga de 240');
  let ev = null;
  const seen = [];
  for (let i = 0; i < 100 && !ev; i++) { S.stepMatch(M, [0, S.IN.LEFT]); log.push(B.x); ev = M.events.find(e => e.type === 'chronoRewound'); }
  assert.ok(ev, 'o mostrador devia acertar');
  const x0 = B.x;
  for (let i = 0; i < 20 && !(seen.length > 12); i++) { S.stepMatch(M, [0, 0]); if (!M.hitstop) seen.push(B.x); }
  // a pausa do impacto passa antes de o arrasto começar; depois são 10 quadros
  assert.ok(Math.abs(B.x - ev.x1) < 1e-6, `devia chegar a ${ev.x1}, está em ${B.x}`);
  assert.ok(B.x > x0 + 30, 'voltou para onde vinha');
  assert.ok(Math.abs(seen[0] - x0) < Math.abs(ev.x1 - x0) * 0.6, 'arrastado aos poucos, sem teleporte');
  assert.ok(Math.min(...log.map(x => Math.abs(x - ev.x1))) < 1e-6, 'o destino é uma posição gravada');
});

test('Areia Pesada reduz andar e correr pela metade por 120 quadros', () => {
  const M = match('storm', 340);
  const [A, B] = M.fighters;
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.DOWN, 0]);
  assert.equal(A.mv, 'SD');
  let hit = false;
  for (let i = 0; i < 50 && !hit; i++) { S.stepMatch(M, [0, 0]); hit = M.events.some(e => e.type === 'chronoSandHit'); }
  assert.ok(hit, 'a areia devia acertar');
  assert.equal(B.moveK, 0.5);
  assert.ok(B.moveT > 100 && B.moveT <= 120);
  run(M, 40);
  for (let i = 0; i < 12; i++) S.stepMatch(M, [0, S.IN.RIGHT]);
  const back = S.CHARS.storm.stats.walkB * 0.5;
  assert.ok(Math.abs(Math.abs(B.vx) - back) < 3, `andar de costas lento: ${B.vx} vs ${back}`);
  run(M, 120);
  assert.equal(B.moveK, 1, 'o efeito acaba');
});

test('golpes-eco: a silhueta repete o corte depois do atraso, como um acerto a mais', () => {
  const r = mash('L1', 'storm', 110);
  assert.ok(r.inFin);
  assert.equal(r.hits, C.moves.LC.hits.length + 1, 'quatro cortes e o eco');
  // o eco entra no atraso declarado: depois do acerto que o criou
  const M = match('storm', 110);
  const [A] = M.fighters;
  S.startMoveForTest(M, A, 'LC');
  const log = [];
  let f = 0;
  for (let i = 0; i < 80; i++) {
    S.stepMatch(M, [0, 0]);
    if (!M.hitstop) f++;
    for (const e of M.events) if (e.type === 'chEchoSpawn' || e.type === 'chEchoStrike') log.push(e.type);
  }
  assert.deepEqual(log, ['chEchoSpawn', 'chEchoStrike']);
});

test('eco não sai de golpe bloqueado', () => {
  const M = match('storm', 110);
  const [A] = M.fighters;
  S.startMoveForTest(M, A, 'LC');
  let spawned = false;
  for (let i = 0; i < 50; i++) { S.stepMatch(M, [0, S.IN.BLOCK]); if (M.events.some(e => e.type === 'chEchoSpawn')) spawned = true; }
  assert.equal(spawned, false);
});

test('os 10 combos fluidos conectam todos os acertos contra storm e monk, a 90 e a 110', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = mash(first, p2, dist), id = FIN[first];
    if (!r.inFin) { fails.push(`${p2}@${dist} ${first}: sem ${id}`); continue; }
    if (r.hits !== planned(id)) fails.push(`${p2}@${dist} ${id}: ${r.hits}/${planned(id)}`);
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: multi, cancelam no supremo, último golpe é o mais forte, dano na faixa', () => {
  for (const first in FIN) {
    const id = FIN[first], mv = C.moves[id];
    assert.ok(mv.multi, `${id} multi`);
    assert.ok(mv.cancel.includes('X'), `${id} cancela em X`);
    const dmg = mv.hits.map(h => h.dmg), last = dmg[dmg.length - 1];
    assert.equal(last, Math.max(...dmg), `${id} termina forte`);
    assert.equal(mv.hits[mv.hits.length - 1].big, 2, `${id} último big`);
    const total = dmg.reduce((a, b) => a + b, 0) + Object.values(mv.eco || {}).reduce((a, e) => a + e.dmg, 0);
    const [lo, hi] = id[0] === 'L' ? [110, 140] : [125, 155];
    assert.ok(total >= lo && total <= hi, `${id}: dano ${total} fora de ${lo}-${hi}`);
  }
});

test('combos fluidos têm nomes e coreografias próprios', () => {
  const ids = Object.values(FIN);
  assert.equal(new Set(ids.map(id => C.moves[id].name)).size, 10);
  assert.equal(new Set(ids.map(id => JSON.stringify(C.moves[id].anim))).size, 10);
});

test('combos ← terminam com o oponente do outro lado', () => {
  for (const first of ['LB', 'KB']) {
    const r = mash(first, 'storm', 110);
    assert.ok(r.inFin, first);
    assert.equal(r.endSide, -r.side0, `${FIN[first]} devia trocar de lado`);
  }
});

test('LCB e KCF rebobinam o oponente no meio do combo', () => {
  for (const [first, id] of [['LB', 'LCB'], ['KF', 'KCF']]) {
    const M = match('storm', 110);
    const [A] = M.fighters;
    S.startMoveForTest(M, A, 'LF');
    run(M, 1);
    A.mv = null;
    S.startMoveForTest(M, A, id);
    let drag = false;
    for (let i = 0; i < 40; i++) { S.stepMatch(M, [0, 0]); if (M.events.some(e => e.type === 'chronoRewound')) drag = true; }
    assert.ok(drag, `${id} (${first}) devia rebobinar`);
  }
});

test('Hora Final: exige barra cheia, para o mundo 90 quadros e causa pelo menos 250', () => {
  const M = match('storm', 500);
  const [A, B] = M.fighters;
  S.stepMatch(M, [S.IN.SUPER, 0]);
  assert.notEqual(A.mv, 'X', 'sem barra não sai');
  run(M, 10);
  A.meter = 100;
  const hp0 = B.hp;
  S.stepMatch(M, [S.IN.SUPER, 0]);
  assert.equal(A.mv, 'X');
  assert.equal(M.freeze.dur, 90);
  const bx = B.x;
  let freezeFrames = 0, cine = false;
  for (let i = 0; i < 420; i++) {
    if (M.freeze) { freezeFrames++; assert.equal(B.x, bx, 'o oponente fica parado'); }
    S.stepMatch(M, [0, 0]);
    if (M.cine && M.cine.id === 'horaFinal') cine = true;
  }
  assert.ok(freezeFrames >= 88, 'congela 1,5 s');
  assert.ok(cine, 'a cinemática roda');
  assert.ok(hp0 - B.hp >= 250, `dano ${hp0 - B.hp}`);
  const cinema = S.CHARS.chrono.anims['cine.horaFinal'];
  assert.ok(cinema, 'animação da cinemática');
});

test('determinismo: a mesma partida dá o mesmo resultado', () => {
  const a = playMatch(S, { p1: 'chrono', p2: 'reaper', seed: 7 });
  const b = playMatch(S, { p1: 'chrono', p2: 'reaper', seed: 7 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.deepEqual(a.M.fighters.map(F => F.hp), b.M.fighters.map(F => F.hp));
});

test('a IA usa o Retrocesso como esquiva, e só quando ele a tira do lugar', () => {
  let usos = 0, vazios = 0;
  // (o Ceifador ganhou kit novo: com a semente 83 a partida não passa por nenhuma situação de esquiva; a 84 passa)
  for (const [p2, seed] of [['storm', 11], ['ninja', 23], ['capoeira', 37], ['lava', 41], ['ronin', 53], ['ice', 67], ['monk', 71], ['reaper', 84]]) {
    playMatch(S, { p1: 'chrono', p2, s1: 'defensive', s2: 'aggressive', l1: 'normal', l2: 'normal', seed, onFrame: (M) => {
      const F = M.fighters[0];
      for (const e of M.events) if (e.type === 'move' && e.slot === 0 && e.id === 'SN') {
        usos++;
        const p = S.histAt(F, 72);
        if (!p || Math.abs(p.x - F.x) < 60) vazios++;
      }
    } });
  }
  assert.ok(usos >= 4, `a IA usou o Retrocesso só ${usos} vezes em 8 partidas`);
  assert.ok(vazios <= usos / 3, `${vazios} de ${usos} Retrocessos não tiravam a IA do lugar`);
});
