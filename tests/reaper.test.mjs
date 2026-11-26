// Testes do Ceifador de Sangue: identidade, a mecânica (Sangria, Colheita e o Cálice da foice: corte abre sangria, bloqueio
// abre um terço e espirra o Cálice, colheita vira dano, vida e Cálice, o Cálice alonga a lâmina, apanhar derrama, a ferida
// coagula), os especiais que giram em volta dela (corrente, Colheita de longe, Crescente), os dez combos fluidos fechando
// em colheita, o supremo que bebe o Cálice e o determinismo.
// Rodar: node --test tests/reaper.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.reaper;
const I = S.IN;
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const FULL = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'reaper', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);   // o primeiro quadro inicia o estado da mecânica (round)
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
const hitsBy = (ev, mv) => ev.filter(e => e.type === 'hit' && e.slot === 0 && (!mv || e.mv === mv));
function move(M, id, n = 40, b = 0) { S.startMoveForTest(M, M.fighters[0], id); return steps(M, n, 0, b); }

// aperta a mesma entrada a cada 3 quadros e conta os acertos dados durante o combo fluido
function mash(first, p2, dist) {
  const M = match(p2, dist);
  const [A, B] = M.fighters;
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const fin = FIN[first], side0 = Math.sign(B.x - A.x);
  let inFin = false, done = false, hits = 0, endSide = null, reap = 0;
  for (let i = 0; i < 260 && !done; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 && !inFin ? bit : 0), 0]);
    if (A.mv === fin) inFin = true;
    if (inFin) for (const e of M.events) { if (e.type === 'hit' && e.slot === 0) hits++; if (e.type === 'cfHarvest') reap++; }
    if (inFin && A.mv !== fin) { done = true; endSide = Math.sign(B.x - A.x); }
  }
  return { inFin, hits, side0, endSide, reap };
}

test('identidade: motor 4, foice longa, 49 golpes com nome, especiais e supremo com frase', () => {
  assert.equal(C.engine, 4);
  assert.equal(C.name, 'Ceifador de Sangue');
  assert.equal(C.glyph, '血');
  assert.equal(C.R.weapon, 'scythe');
  for (const id of FULL) assert.ok(C.moves[id] && C.moves[id].name, `${id} existe e tem nome`);
  assert.equal(Object.keys(C.moves).length, 50, 'os 49 do guia e o L3 opcional');
  assert.doesNotMatch(C.desc, /motor/i);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'X']) {
    const d = C.moves[id].desc;
    assert.ok(d && d.length > 15 && d.length <= 140, `${id}: frase da lista de golpes`);
  }
});

test('sangria: corte de lâmina abre a ferida; chute não; bloqueado abre um terço e espirra o Cálice', () => {
  let M = match();
  let ev = move(M, 'L1', 25);
  assert.ok(hitsBy(ev).length, 'o gume curto acerta');
  const one = M.fighters[1].cfBleed;
  assert.ok(one > 5, `abre sangria (${one})`);
  assert.ok(ev.some(e => e.type === 'cfCut' && e.target === 1));
  M = match();
  move(M, 'K', 25);
  assert.equal(M.fighters[1].cfBleed, 0, 'a bota não corta');
  M = match();
  M.fighters[0].cfBlood = 50;
  steps(M, 3, 0, I.BLOCK);
  ev = move(M, 'L1', 25, I.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'), 'deveria bloquear');
  // (o Cálice no primeiro nível aprofunda o corte em 20%)
  assert.ok(Math.abs(M.fighters[1].cfBleed - one * 1.2 / 3) < 0.6, `bloqueado abre um terço (${M.fighters[1].cfBleed} x ${one * 1.2 / 3})`);
  assert.ok(M.fighters[0].cfBlood < 45, 'o sangue do Cálice espirra na guarda');
  assert.ok(ev.some(e => e.type === 'cfSpill'));
});

test('colheita: a Colheita arranca a sangria inteira e vira dano, vida e Cálice', () => {
  const run = (bleed) => {
    const M = match();
    const [A, B] = M.fighters;
    A.hp = 600; B.cfBleed = bleed; B.cfBleedT = 0;
    const ev = move(M, 'SD', 30);
    const h = hitsBy(ev, 'SD')[0];
    return { M, A, B, h, harvest: ev.find(e => e.type === 'cfHarvest') };
  };
  const dry = run(0), wet = run(80);
  assert.ok(dry.h && wet.h, 'a Colheita acerta de perto');
  assert.ok(!dry.harvest, 'sem ferida não há colheita');
  assert.ok(wet.harvest && wet.harvest.n === 80, 'colhe a sangria inteira');
  assert.ok(wet.h.dmg > dry.h.dmg + 30, `a sangria vira dano (${dry.h.dmg} → ${wet.h.dmg})`);
  assert.equal(wet.B.cfBleed, 0, 'a ferida fecha');
  assert.ok(wet.A.hp > 600 + 20, `a vida volta (${wet.A.hp})`);
  assert.ok(wet.A.cfBlood > 60, `o Cálice enche (${wet.A.cfBlood})`);
});

test('o Cálice alonga a lâmina: um corte que erra seco acerta com a foice saciada, mais forte e roubando vida', () => {
  // distância em que o gume curto erra por pouco
  let dist = 150;
  for (; dist < 400; dist += 5) { const M = match('storm', dist); if (!hitsBy(move(M, 'L1', 25)).length) break; }
  const dry = match('storm', dist + 10);
  assert.equal(hitsBy(move(dry, 'L1', 25)).length, 0);
  const full = match('storm', dist + 10);
  full.fighters[0].cfBlood = 100; full.fighters[0].hp = 700;
  const ev = move(full, 'L1', 25);
  const h = hitsBy(ev)[0];
  assert.ok(h, `com o Cálice cheio a lâmina de sangue alcança ${dist + 10}`);
  assert.ok(h.dmg > C.moves.L1.hits[0].dmg, 'o corte sai mais forte');
  assert.ok(full.fighters[0].hp > 700, 'e rouba vida');
});

test('o Cálice seca devagar, derrama quando o ceifador apanha; a ferida coagula sem cortes novos', () => {
  const M = match('storm', 300);
  const [A, B] = M.fighters;
  A.cfBlood = 60; B.cfBleed = 50; B.cfBleedT = 0;
  steps(M, 100);
  assert.ok(A.cfBlood < 60 && A.cfBlood > 55, `seca devagar (${A.cfBlood})`);
  assert.equal(B.cfBleed, 50, 'a ferida segura antes de coagular');
  steps(M, 120);
  assert.ok(B.cfBleed < 50, 'depois coagula');
  const before = A.cfBlood;
  B.x = A.x + 100;
  S.startMoveForTest(M, B, 'L1');
  steps(M, 25);
  assert.ok(A.cfBlood < before - 2, 'apanhar derrama o Cálice');
});

test('Corrente Ceifadora: a foice voa, acerta longe, puxa e colhe metade; a corrente volta', () => {
  const M = match('storm', 420);
  const [A, B] = M.fighters;
  B.cfBleed = 40; B.cfBleedT = 0;
  const x0 = B.x;
  const ev = move(M, 'SN', 50);
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'cfSickle'));
  const h = ev.find(e => e.type === 'hit' && e.slot === 0 && e.proj);
  assert.ok(h, 'a foice acerta de longe');
  assert.ok(B.x < x0 - 150, 'puxa o oponente');
  const harvest = ev.find(e => e.type === 'cfHarvest');
  assert.ok(harvest && Math.abs(harvest.n - 20) <= 1, 'o puxão colhe metade da sangria');
  assert.ok(!M.projectiles.some(P => !P.dead && P.type === 'cfSickle'), 'a foice voltou');
  void A;
});

test('Colheita de longe: a ferida aberta brota em espinhos sob o oponente e não se bloqueia; sem ferida, nada', () => {
  let M = match('storm', 500);
  M.fighters[1].cfBleed = 40; M.fighters[1].cfBleedT = 0;
  steps(M, 3, 0, I.BLOCK);
  let ev = move(M, 'SD', 45, I.BLOCK);
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'cfThorns'), 'os espinhos brotam');
  const h = ev.find(e => e.type === 'hit' && e.slot === 0 && e.proj);
  assert.ok(h, 'acertam mesmo bloqueando');
  assert.ok(ev.some(e => e.type === 'cfHarvest'), 'e colhem a ferida');
  M = match('storm', 500);
  ev = move(M, 'SD', 45);
  assert.ok(!ev.some(e => e.type === 'proj' && e.ptype === 'cfThorns'), 'sem ferida não há espinhos');
});

test('Crescente de Sangue: a Ceifada carregada ao máximo com o Cálice solta a onda e bebe um terço', () => {
  const M = match('storm', 600);
  const A = M.fighters[0];
  A.cfBlood = 70;
  S.stepMatch(M, [I.HEAVY, 0]);
  const ev = steps(M, 90, (i) => (i < 62 ? I.HEAVY : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'cfCrescent'), 'a onda sai');
  assert.ok(A.cfBlood < 70 - 30, `o Cálice paga (${A.cfBlood})`);
  const M2 = match('storm', 600);
  M2.fighters[0].cfBlood = 20;
  S.stepMatch(M2, [I.HEAVY, 0]);
  const ev2 = steps(M2, 90, (i) => (i < 62 ? I.HEAVY : 0));
  assert.ok(!ev2.some(e => e.type === 'proj' && e.ptype === 'cfCrescent'), 'sem um terço do Cálice não sai');
});

test('os 10 combos fluidos conectam todos os acertos contra storm e monk, a 90 e a 110, e fecham colhendo', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = mash(first, p2, dist), id = FIN[first];
    if (!r.inFin) { fails.push(`${p2}@${dist} ${first}: sem ${id}`); continue; }
    if (r.hits !== C.moves[id].hits.length) fails.push(`${p2}@${dist} ${id}: ${r.hits}/${C.moves[id].hits.length}`);
    if (!r.reap) fails.push(`${p2}@${dist} ${id}: não colheu`);
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: multi, cancelam no supremo, último golpe é o mais forte e colhe, dano na faixa, nomes próprios', () => {
  for (const first in FIN) {
    const id = FIN[first], mv = C.moves[id];
    assert.ok(mv.multi, `${id} multi`);
    assert.ok(mv.cancel.includes('X'), `${id} cancela em X`);
    const dmg = mv.hits.map(h => h.dmg), last = mv.hits[mv.hits.length - 1];
    assert.equal(last.dmg, Math.max(...dmg), `${id} termina forte`);
    assert.equal(last.big, 2, `${id} último big`);
    assert.equal(last.reap, 1, `${id} fecha colhendo`);
    const total = dmg.reduce((a, b) => a + b, 0);
    const [lo, hi] = id[0] === 'L' ? [110, 140] : [125, 155];
    assert.ok(total >= lo && total <= hi, `${id}: dano ${total} fora de ${lo}-${hi}`);
  }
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

test('Colheita Rubra: exige barra cheia, abre a cinemática, bebe o Cálice inteiro e causa pelo menos 250', () => {
  const total = (blood) => {
    const M = match('storm', 380);
    const [A, B] = M.fighters;
    A.meter = 100; A.cfBlood = blood;
    let dmg = 0, cine = false, drink = null;
    S.stepMatch(M, [I.SUPER, 0]);
    assert.equal(A.mv, 'X');
    for (let i = 0; i < 400; i++) {
      S.stepMatch(M, [0, 0]);
      if (M.cine && M.cine.id === 'cfBloodMoon') cine = true;
      for (const e of M.events) {
        if ((e.type === 'hit' || e.type === 'cineHit') && e.slot === 0) dmg += e.dmg;
        if (e.type === 'cfDrink') drink = e;
      }
    }
    return { dmg, cine, drink, A, B };
  };
  const dry = total(0), full = total(90);
  assert.ok(dry.cine, 'a cinemática roda');
  assert.ok(dry.dmg >= 250, `dano ${dry.dmg}`);
  assert.ok(full.drink && full.drink.drunk >= 85, 'bebe o Cálice');
  assert.ok(full.A.cfBlood === 0, 'o Cálice fica vazio');
  assert.ok(full.dmg > dry.dmg + 60, `o Cálice bebido vira dano (${dry.dmg} → ${full.dmg})`);
  assert.equal(full.B.cfBleed, 0, 'a ferida é colhida inteira');
  const M = match('storm', 380);
  S.stepMatch(M, [I.SUPER, 0]);
  assert.notEqual(M.fighters[0].mv, 'X', 'sem barra não sai');
});

test('determinismo e IA: a mesma semente dá a mesma partida; a IA corta, colhe e usa a corrente', () => {
  const moves = {};
  for (const [p2, seed] of [['storm', 7], ['ronin', 12], ['monk', 21]]) {
    const a = playMatch(S, { p1: 'reaper', p2, seed });
    const b = playMatch(S, { p1: 'reaper', p2, seed });
    assert.equal(a.frames, b.frames);
    assert.deepEqual(a.wins, b.wins);
    assert.deepEqual(a.M.fighters.map(F => [F.x, F.hp, F.cfBlood, F.cfBleed]), b.M.fighters.map(F => [F.x, F.hp, F.cfBlood, F.cfBleed]));
    for (const [k, n] of Object.entries(a.counts.moves)) moves[k] = (moves[k] || 0) + n;
  }
  assert.ok(moves['reaper.SN'], 'a IA usa a corrente');
  assert.ok(Object.keys(moves).some(k => /reaper\.(LC|LCF|LCD|LCU|LCB|KC|KCF|KCD|KCU|KCB)$/.test(k)), 'a IA fecha combos fluidos');
});
