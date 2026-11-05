// Testes do Rōnin da Lâmina Longa: os Cortes que Florescem (marcas, flor, voo preservado, espera do
// oponente caído, validade) e os dez combos fluidos com a flor no fim.
// Rodar: node --test tests/ronin.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'ronin', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  return M;
}
// roda n quadros e devolve os eventos
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const marks = (M) => { const A = M.fighters[0]; return A.rnMk && A.rnMkR === M.round && M.frame - A.rnMkF <= 300 ? A.rnMk : 0; };
const blooms = (ev) => ev.filter(e => e.type === 'hit' && e.slot === 0 && e.proj && e.mv === 'rnBloom');
function giveMarks(M, n) { const A = M.fighters[0]; A.rnMk = n; A.rnMkF = M.frame; A.rnMkR = M.round; }

test('cortes de lâmina deixam marcas; pomo e chute não', () => {
  let M = match();
  S.startMoveForTest(M, M.fighters[0], 'L3');
  let ev = steps(M, 30);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o corte curto deveria acertar');
  assert.equal(marks(M), 1, 'o corte curto deixa uma marca');
  assert.ok(ev.some(e => e.type === 'rnMark' && e.n === 1 && e.add === 1 && e.target === 1));
  M = match();
  S.startMoveForTest(M, M.fighters[0], 'H');
  steps(M, 40);
  assert.equal(marks(M), 2, 'o corte do céu à terra deixa duas marcas');
  for (const id of ['L1', 'L2', 'K']) {
    M = match();
    S.startMoveForTest(M, M.fighters[0], id);
    ev = steps(M, 30);
    assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), `${id} deveria acertar`);
    assert.equal(marks(M), 0, `${id} (pomo, bainha ou chute) não marca`);
  }
});

test('corte bloqueado não marca', () => {
  const M = match();
  steps(M, 3, 0, I.BLOCK);
  S.startMoveForTest(M, M.fighters[0], 'L3');
  const ev = steps(M, 30, 0, I.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'), 'deveria bloquear');
  assert.equal(marks(M), 0);
});

test('no clique da bainha as marcas florescem: não se bloqueia, dano por marca, de qualquer distância', () => {
  const M = match('storm', 600);
  const B = M.fighters[1];
  steps(M, 3, 0, I.BLOCK);
  giveMarks(M, 4);
  const hp = B.hp;
  S.startMoveForTest(M, M.fighters[0], 'SD');
  const ev = steps(M, 50, 0, I.BLOCK);
  const fl = blooms(ev);
  assert.equal(fl.length, 1, 'a flor deveria entrar uma vez');
  assert.equal(fl[0].dmg, 24, 'quatro marcas, seis de dano cada');
  assert.equal(hp - B.hp, 24, 'o dano entra mesmo bloqueando');
  assert.equal(marks(M), 0, 'as marcas se consomem');
  assert.ok(ev.some(e => e.type === 'rnBloomed' && e.n === 4));
  // sem marcas o clique não faz nada
  const M2 = match('storm', 600);
  S.startMoveForTest(M2, M2.fighters[0], 'SD');
  assert.equal(blooms(steps(M2, 50)).length, 0);
});

test('a flor respeita o voo do oponente lançado', () => {
  const M = match('storm', 110);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'HU');
  let k = 0;
  while (B.st !== 'juggle' && k++ < 30) steps(M, 1);
  assert.equal(B.st, 'juggle', 'a lâmina nascente lança');
  while (M.hitstop > 0) steps(M, 1);
  giveMarks(M, 3);
  S.startMoveForTest(M, A, 'SD');
  let vy0 = null, fl = [];
  for (let i = 0; i < 40 && !fl.length; i++) { vy0 = B.vy; fl = blooms(steps(M, 1)); }
  assert.equal(fl.length, 1, 'a flor deveria entrar no ar');
  assert.ok(Math.abs(B.vy - vy0) < 80, `o voo continua (vy ${Math.round(vy0)} → ${Math.round(B.vy)})`);
  assert.equal(B.st, 'juggle');
});

test('caído, o oponente só floresce quando levanta', () => {
  const M = match('storm', 120);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'KD');
  let k = 0;
  while (B.st !== 'down' && k++ < 80) steps(M, 1);
  assert.equal(B.st, 'down', 'a rasteira derruba');
  giveMarks(M, 2);
  S.startMoveForTest(M, A, 'SD');
  const ev = [];
  for (let i = 0; i < 90 && !blooms(ev).length; i++) {
    const e = steps(M, 1);
    if (blooms(e).length) assert.ok(!['down', 'tech'].includes(B.st), 'a flor não acerta quem está no chão');
    ev.push(...e);
  }
  assert.equal(blooms(ev).length, 1, 'a flor entra quando ele levanta');
});

test('as marcas fecham com o tempo e não passam para o round seguinte', () => {
  const M = match();
  S.startMoveForTest(M, M.fighters[0], 'L3');
  steps(M, 30);
  assert.equal(marks(M), 1);
  steps(M, 300);
  assert.equal(marks(M), 0, 'fecharam depois de 300 quadros');
  M.fighters[1].x = M.fighters[0].x + 700; // longe: o chiburi não marca de novo
  S.startMoveForTest(M, M.fighters[0], 'SD');
  assert.equal(blooms(steps(M, 50)).length, 0);
  const M2 = match('storm', 700);
  giveMarks(M2, 5);
  M2.round = 2;
  S.startMoveForTest(M2, M2.fighters[0], 'SD');
  assert.equal(blooms(steps(M2, 50)).length, 0, 'marcas de outro round não valem');
});

test('a lâmina de ar do iai marca de longe e o noto do iai floresce do outro lado da tela', () => {
  const M = match('storm', 520);
  S.startMoveForTest(M, M.fighters[0], 'SN');
  const ev = steps(M, 60);
  assert.ok(ev.some(e => e.type === 'hit' && e.proj && e.mv === 'windCut'), 'a lâmina de ar deveria acertar');
  const fl = blooms(ev);
  assert.equal(fl.length, 1);
  assert.equal(fl[0].dmg, 12, 'duas marcas da lâmina de ar');
});

test('passo da lua: o corte entra no clique e floresce junto', () => {
  const M = match('storm', 200);
  S.startMoveForTest(M, M.fighters[0], 'SF');
  const ev = steps(M, 60);
  const hit = ev.findIndex(e => e.type === 'hit' && e.slot === 0 && !e.proj);
  const fl = ev.findIndex(e => e.type === 'hit' && e.mv === 'rnBloom');
  assert.ok(hit >= 0 && fl > hit, 'o corte e depois a flor');
});

// as dez sequências até o combo fluido: todos os golpes do combo acertam e a flor entra
const FIRST = { LC: 'L1', LCF: 'LF', LCD: 'LD', LCU: 'LU', LCB: 'LB', KC: 'K', KCF: 'KF', KCD: 'KD', KCU: 'KU', KCB: 'KB' };
function playString(fin, alvo, dist) {
  const M = match(alvo, dist);
  const [A, B] = M.fighters;
  const first = FIRST[fin], bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let inFin = false, hits = 0, bloom = 0, side0 = Math.sign(B.x - A.x);
  for (let i = 0; i < 260; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (!inFin && i % 3 === 0 ? bit : 0), 0]);
    if (A.mv === fin) inFin = true;
    if (!inFin) continue;
    for (const e of M.events) {
      if (e.type !== 'hit' || e.slot !== 0) continue;
      if (e.proj && e.mv === 'rnBloom') bloom++;
      else if (e.mv === fin) hits++;
    }
  }
  return { inFin, hits, bloom, swapped: Math.sign(B.x - A.x) !== side0 };
}

test('os dez combos fluidos: todos os golpes conectam, a flor entra e ← troca de lado', () => {
  const fails = [];
  for (const fin of Object.keys(FIRST)) {
    const mv = S.CHARS.ronin.moves[fin];
    const sum = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = fin[0] === 'L' ? [110, 135] : [125, 150];
    if (sum < lo || sum > hi) fails.push(`${fin}: dano ${sum} fora de ${lo}–${hi}`);
    const last = mv.hits[mv.hits.length - 1];
    if (!mv.multi || last.big !== 2 || last.stop < 9 || last.stop > 10 || !mv.cancel.includes('X')) fails.push(`${fin}: regras do combo fluido`);
    for (const [alvo, dist] of [['storm', 110], ['monk', 110], ['storm', 90], ['monk', 90]]) {
      const r = playString(fin, alvo, dist);
      if (!r.inFin) { fails.push(`${fin} x ${alvo} ${dist}: não saiu`); continue; }
      if (r.hits !== mv.hits.length) fails.push(`${fin} x ${alvo} ${dist}: ${r.hits}/${mv.hits.length} acertos`);
      if (r.bloom !== 1) fails.push(`${fin} x ${alvo} ${dist}: ${r.bloom} flores`);
      if ((fin === 'LCB' || fin === 'KCB') && !r.swapped) fails.push(`${fin} x ${alvo} ${dist}: não trocou de lado`);
    }
  }
  assert.deepEqual(fails, [], fails.join('\n'));
});

test('partidas IA x IA do rōnin são determinísticas e a IA faz florescer', () => {
  let blooms = 0;
  const onFrame = (M) => { for (const e of M.events) if (e.type === 'rnBloomed') blooms++; };
  for (const p2 of ['storm', 'capoeira', 'puppeteer']) {
    const r1 = playMatch(S, { p1: 'ronin', p2, seed: 77, onFrame });
    const r2 = playMatch(S, { p1: 'ronin', p2, seed: 77 });
    assert.equal(r1.frames, r2.frames, `${p2}: mesma duração`);
    assert.deepEqual(r1.wins, r2.wins);
    assert.equal(JSON.stringify(r1.M.fighters.map(F => [F.x, F.y, F.hp, F.st])), JSON.stringify(r2.M.fighters.map(F => [F.x, F.y, F.hp, F.st])), `${p2}: mesmo estado final`);
  }
  assert.ok(blooms > 0, 'a IA deveria fazer as marcas florescerem');
});
