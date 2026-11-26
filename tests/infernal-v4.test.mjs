// Testes do Carcereiro do Inferno no motor 4.0: o grilhão (elos, tensão, ricochete, os três usos da corrente, o
// supremo) e os dez combos fluidos com o oponente de verdade na ponta da corrente.
// Rodar: node --test tests/infernal-v4.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';
import { runString } from '../tools/strings.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.infernal;

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'infernal', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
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
// deixa o oponente preso com n elos, como se tivesse sido fisgado
function chain(M, n, t = 200) {
  const B = M.fighters[1];
  B.boundT = t; B.boundBy = 0; B.ifLinks = n; B.boundLen = 300 - 40 * n;
}
const hits = (ev) => ev.filter(e => e.type === 'hit' && e.slot === 0);
const damageTo = (B) => B.hpMax - B.hp;

test('usa o motor 4.0, veste pano físico e explica a mecânica sem falar de motor', () => {
  assert.equal(C.engine, 4);
  assert.ok(C.look.cloth.length >= 2, 'manto e saiote de pano físico');
  assert.ok(C.look.cloth.some(c => c.type === 'cape') && C.look.cloth.some(c => c.type === 'waist'));
  assert.ok(C.desc.length > 40 && !/motor/i.test(C.desc));
  assert.match(C.desc, /elo/i);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 15, `${id} sem desc`);
    assert.ok(!/motor/i.test(C.moves[id].desc));
  }
});

test('prender forja o primeiro elo; golpe de corrente forja outro, encurta o ferro e renova o tempo', () => {
  const M = match('storm', 300);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SN');
  let k = 0;
  while (B.boundT === 0 && k++ < 40) steps(M, 1);
  assert.ok(B.boundT > 0, 'o gancho deveria prender');
  assert.equal(B.ifLinks, 1);
  assert.equal(B.boundLen, 260);
  // açoite (golpe de corrente) em quem está preso
  steps(M, 60);
  const t0 = B.boundT;
  A.x = B.x - 110;
  S.startMoveForTest(M, A, 'L1');
  const ev = steps(M, 12);
  assert.ok(hits(ev).length, 'o açoite deveria acertar');
  assert.equal(B.ifLinks, 2, 'o golpe de corrente forja um elo');
  assert.equal(B.boundLen, 220, 'cada elo encurta a corrente');
  assert.ok(B.boundT > t0 - 12, 'o elo renova o tempo');
  assert.ok(ev.some(e => e.type === 'ifLink' && e.n === 2 && e.target === 1));
});

test('chute não forja elo e os elos param em 4, com a Sentença', () => {
  let M = match();
  chain(M, 1);
  S.startMoveForTest(M, M.fighters[0], 'K');
  const ev = steps(M, 14);
  assert.ok(hits(ev).length);
  assert.equal(M.fighters[1].ifLinks, 1, 'a bota não forja elo');
  M = match();
  chain(M, 4);
  S.startMoveForTest(M, M.fighters[0], 'L1');
  steps(M, 12);
  assert.equal(M.fighters[1].ifLinks, 4, 'não passa de 4');
  assert.equal(M.fighters[1].boundLen, 140);
  // com a Sentença, o preso anda mais devagar
  const walked = (n) => {
    const m = match('storm', 60); chain(m, n, 200);
    m.fighters[1].boundLen = 400;
    const x0 = m.fighters[1].x;
    steps(m, 30, 0, I.RIGHT);
    return m.fighters[1].x - x0;
  };
  assert.ok(walked(4) < walked(1) * 0.85, `com 4 elos deveria andar menos (${walked(4)} x ${walked(1)})`);
});

test('fugir pela corrente esticada desgasta o grilhão em dobro, mas guarda tensão', () => {
  const run = (bits) => {
    const M = match('storm', 200);
    chain(M, 1, 150);
    steps(M, 60, 0, bits);
    return M;
  };
  const fled = run(I.RIGHT), still = run(0);
  assert.ok(fled.fighters[0].ifStrain > 20, `tensão ao fugir: ${fled.fighters[0].ifStrain}`);
  assert.equal(still.fighters[0].ifStrain, 0, 'parado perto, sem tensão');
  assert.ok(fled.fighters[1].boundT < still.fighters[1].boundT - 10, 'esticar desgasta o tempo');
});

test('puxão: não se bloqueia, cresce com elos e tensão e consome tudo', () => {
  const pull = (n, st) => {
    const M = match('storm', 240);
    chain(M, n); M.fighters[0].ifStrain = st;
    steps(M, 2, 0, I.BLOCK);
    S.startMoveForTest(M, M.fighters[0], 'SB');
    const ev = steps(M, 14, 0, I.BLOCK);
    return { M, ev, dmg: hits(ev).reduce((a, e) => a + e.dmg, 0) };
  };
  const weak = pull(0, 0), strong = pull(4, 100);
  assert.ok(hits(weak.ev).length, 'acerta mesmo bloqueando');
  assert.ok(strong.dmg >= weak.dmg + 30, `${strong.dmg} x ${weak.dmg}`);
  assert.equal(strong.M.fighters[1].boundT, 0);
  assert.equal(strong.M.fighters[0].ifStrain, 0, 'a tensão foi gasta');
  assert.ok(strong.ev.some(e => e.type === 'unbind' && e.yank && e.hot), 'puxão em brasa');
  assert.ok(!weak.ev.some(e => e.type === 'unbind' && e.hot));
});

test('ricochete: arremessado contra o fim da corrente, ele volta, uma vez por combo', () => {
  const M = match('storm', 110);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'LC');
  let ev = [], k = 0, maxD = 0, afterRico = null;
  while (k++ < 100) {
    const e = steps(M, 1);
    ev = ev.concat(e);
    if (B.boundT > 0) maxD = Math.max(maxD, Math.abs(B.x - A.x));
    if (afterRico === null && e.some(q => q.type === 'ifRicochet')) afterRico = B.vx;
  }
  assert.ok(ev.some(e => e.type === 'bind'), 'o fecho do oito prende');
  const rico = ev.filter(e => e.type === 'ifRicochet');
  assert.equal(rico.length, 1, 'ricocheteia uma vez');
  assert.ok(maxD <= B.boundLen + 40 || maxD <= 300, `a corrente segura (${maxD})`);
  assert.ok(afterRico * (B.x > A.x ? 1 : -1) < 0, 'volta em direção a ele');
  assert.ok(A.ifStrain > 0 || B.boundT === 0, 'o tranco esquenta o ferro');
  // o mesmo fecho sem prender (solto) iria embora: o chicote sem elo não ricocheteia
  const M2 = match('storm', 120);
  S.startMoveForTest(M2, M2.fighters[0], 'HF');
  const ev2 = steps(M2, 70);
  assert.ok(!ev2.some(e => e.type === 'ifRicochet'));
});

test('→ especial com alguém preso voa pela corrente, acerta e gasta um elo; solto, é a serra', () => {
  const M = match('storm', 260);
  const [A, B] = M.fighters;
  chain(M, 2);
  steps(M, 2);
  const x0 = A.x;
  S.startMoveForTest(M, A, 'SF');
  const ev = steps(M, 24);
  assert.ok(ev.some(e => e.type === 'move' && e.id === 'SFR'), 'trocou para o voo');
  assert.ok(hits(ev).some(e => e.mv === 'SFR'), 'as botas acertaram');
  assert.ok(A.x > x0 + 120, `ele voou (${A.x - x0})`);
  assert.equal(B.ifLinks, 1, 'gastou um elo');
  assert.ok(B.boundT > 0, 'ainda preso com o elo que sobrou');
  const M2 = match('storm', 260);
  S.startMoveForTest(M2, M2.fighters[0], 'SF');
  const ev2 = steps(M2, 6);
  assert.ok(!ev2.some(e => e.type === 'move' && e.id === 'SFR'), 'solto, é a serra');
  assert.equal(M2.fighters[0].mv, 'SF');
  // o último elo solta a corrente
  const M3 = match('storm', 200);
  chain(M3, 1);
  S.startMoveForTest(M3, M3.fighters[0], 'SF');
  steps(M3, 24);
  assert.equal(M3.fighters[1].boundT, 0);
});

test('↓ especial com alguém preso: lança quem está no chão, crava quem está no ar, sem bloqueio', () => {
  const ground = match('storm', 240);
  chain(ground, 2);
  steps(ground, 2, 0, I.BLOCK);
  S.startMoveForTest(ground, ground.fighters[0], 'SD');
  const ev = steps(ground, 18, 0, I.BLOCK);
  assert.ok(ev.some(e => e.type === 'move' && e.id === 'SDR'));
  assert.ok(hits(ev).length, 'acerta mesmo bloqueando');
  assert.equal(ground.fighters[1].boundT, 0);
  assert.equal(ground.fighters[1].st, 'juggle');
  assert.ok(ground.fighters[1].vy < -200, 'no chão, sobe');
  const air = match('storm', 200);
  const B = air.fighters[1];
  chain(air, 3);
  B.y = -220; B.vy = -40;
  S.startMoveForTest(air, air.fighters[0], 'SD');
  const ev2 = steps(air, 30);
  assert.ok(hits(ev2).length);
  assert.ok(ev2.some(e => e.type === 'groundBounce'), 'no ar, é cravado e quica');
  const one = hits(ev)[0].dmg, three = hits(ev2)[0].dmg;
  assert.ok(three > one, `mais elos, mais dano (${three} x ${one})`);
});

test('golpear o carcereiro solta a corrente e zera os elos', () => {
  const M = match('storm', 110);
  const [A, B] = M.fighters;
  chain(M, 3);
  steps(M, 20, 0, (i) => (i === 0 ? I.LIGHT : 0));
  assert.ok(A.st === 'hitstun' || A.st === 'juggle');
  assert.equal(B.boundT, 0);
  steps(M, 2);
  assert.equal(B.ifLinks, 0);
});

test('com alguém preso o supremo não se bloqueia e cada elo pesa mais', () => {
  const run = (n) => {
    const M = match('storm', 220);
    const [A, B] = M.fighters;
    A.meter = 100;
    if (n) chain(M, n, 240);
    steps(M, 2, 0, I.BLOCK);
    S.startMoveForTest(M, A, 'X');
    let k = 0;
    while (!M.cine && k++ < 120) steps(M, 1, 0, I.BLOCK);
    const entered = !!M.cine;
    while (M.cine && k++ < 500) steps(M, 1);
    steps(M, 30);
    return { entered, dmg: damageTo(B) };
  };
  assert.equal(run(0).entered, false, 'solto, dá para bloquear');
  const none = (() => {
    const M = match('storm', 220);
    const [A, B] = M.fighters;
    A.meter = 100;
    S.startMoveForTest(M, A, 'X');
    let k = 0;
    while (!M.cine && k++ < 120) steps(M, 1);
    while (M.cine && k++ < 500) steps(M, 1);
    steps(M, 30);
    return damageTo(B);
  })();
  const chained = run(3);
  assert.ok(chained.entered, 'preso, entra na cinemática mesmo bloqueando');
  assert.ok(none >= 250, `supremo com pelo menos 250 (${none})`);
  assert.ok(chained.dmg >= none + 30, `3 elos somam dano (${chained.dmg} x ${none})`);
});

test('os dez combos fluidos: todos os golpes entram, com fechos próprios e o ← do outro lado', () => {
  for (const foe of ['storm', 'monk']) {
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      const r = runString('infernal', first, { target: foe, dist: 110 });
      assert.ok(r.ok, `${first} contra ${foe}: ${r.log || ''}`);
    }
  }
  const ids = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
  const names = new Set(ids.map(id => C.moves[id].name));
  assert.equal(names.size, 10, 'cada combo tem nome próprio');
  for (const id of ids) {
    const mv = C.moves[id];
    assert.ok(mv.multi && mv.cancel.includes('X'));
    assert.ok(mv.hits.length >= 3 && mv.hits[mv.hits.length - 1].big === 2, `${id} fecha forte`);
    const total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    assert.ok(total >= 110 && total <= 150, `${id}: dano ${total}`);
  }
  // nenhum combo repete o desenho de outro: a sequência de poses de cada um é própria
  const poses = (id) => JSON.stringify(C.moves[id].hits.map(h => [h.f]).concat(C.moves[id].ev || []));
  assert.equal(new Set(ids.map(poses)).size, 10);
});

test('continua determinístico e a IA usa os três usos da corrente', () => {
  const play = () => playMatch(S, { p1: 'infernal', p2: 'storm', s1: 'aggressive', s2: 'defensive', l1: 'mestre', l2: 'dificil', seed: 11 });
  const a = play(), b = play();
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.equal(JSON.stringify(a.counts), JSON.stringify(b.counts));
  const moves = {};
  for (const seed of [2, 5, 9, 14]) {
    const r = playMatch(S, { p1: 'infernal', p2: 'monk', s1: 'aggressive', s2: 'aggressive', l1: 'normal', l2: 'normal', seed });
    for (const k in r.counts.moves) moves[k] = (moves[k] || 0) + r.counts.moves[k];
  }
  assert.ok(moves['infernal.SN'] > 0, 'a IA lança o gancho');
  assert.ok((moves['infernal.SB'] || 0) + (moves['infernal.SFR'] || 0) + (moves['infernal.SDR'] || 0) > 0, 'a IA usa a corrente');
});
