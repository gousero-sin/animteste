// Roux: a prova do elenco. Cada lutador é roubado (os nove especiais, com a regra da tabela), vestido e fundido nos dois
// slots, sem erro nem posse presa; o golpe vestido bate como o do dono × k; a posse interrompida e o clone no meio valem para todos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim(), I = S.IN, ALL = Object.keys(S.CHARS).sort(), SP = 'SN SF SD SU SB HD HB JS JSD'.split(' ');
const sim = name => S.CHARS.roux.onTick.constructor(`return ${name}`)();
const pick = (c, mv) => sim('ruxPick')(c, mv);
const D = [80, 150, 230, 320, 430, 560];
function setup(slot, foe, dist) {
  const M = S.createMatch({ p1: slot ? foe : 'roux', p2: slot ? 'roux' : foe, seed: 5, skipIntro: true }), A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k; B.hp = B.hpMax = 9000;
  S.stepMatch(M, [0, 0]);
  return { M, A, B };
}
const give = (F, ...l) => { F.ruxM = l.map(([c, mv, n = 2], i) => ({ c, mv, n, id: 900 - i })); };
const settle = (M, A, n) => { let t = 0; while (t++ < n) { S.stepMatch(M, [0, 0]); if (t > 2 && !A.mxHost && !A.ruxFu && ['idle', 'walk', 'air', 'land'].includes(A.st) && A.char === 'roux') return t; } return -1; };

for (const part of [0, 1, 2, 3]) test(`roubar e vestir os nove especiais de cada lutador, nos dois slots (parte ${part + 1} de 4)`, () => {
  const bad = [], useless = [];
  for (const c of ALL.filter((_, i) => i % 4 === part)) for (const mv of SP) {
    const real = pick(c, mv);
    assert.ok(S.CHARS[c].moves[real], `${c}.${mv} → ${real}`);
    const info = sim('ruxReach')(c, real), dist = D[info.near], foe = c === 'koi' ? 'kane' : 'koi';
    let dmg = 0;
    // os dois slots na menor distância; se dali não acertar (o corpo dele tem outra altura), a próxima da faixa
    for (const [slot, d] of [[0, dist], [1, dist], [0, D[info.near + 1] || dist], [0, D[info.far]]]) {
      if (dmg >= 9 && d !== dist) continue;
      const { M, A, B } = setup(slot, foe, d);
      A.ruxM = []; sim('ruxSteal')(M, A, B, c, mv, 'teste');
      assert.deepEqual([A.ruxM[0].c, A.ruxM[0].mv, A.ruxM[0].n], [c, real, 2]);
      try { S.startMoveForTest(M, A, 'SN'); if (settle(M, A, 420) < 0) bad.push(`${c}.${real} slot ${slot}: preso em ${A.st} ${A.char}`); for (let i = 0; i < 300 && B.hp === 9000; i++) S.stepMatch(M, [0, 0]); } catch (e) { bad.push(`${c}.${real} slot ${slot}: ${e.message}`); }
      dmg = Math.max(dmg, 9000 - B.hp);
    }
    if (dmg < 9 && !['roux', 'holy', 'levi', 'emiscero'].includes(c)) useless.push(`${c}.${mv}→${real} a ${dist}: ${dmg}`);
  }
  assert.deepEqual(bad, []); assert.deepEqual(useless, []);
});
test('fundir cada lutador com o da casa, nas duas ordens e nos dois slots', () => {
  const bad = [];
  for (const c of ALL) for (const slot of [0, 1]) for (const ord of [0, 1]) {
    const a = [c, pick(c, 'SN')], b = c === 'tide' ? ['ronin', 'SF'] : ['tide', 'SN'], { M, A } = setup(slot, 'kane', 170);
    give(A, ...(ord ? [b, a] : [a, b]));
    try {
      S.startMoveForTest(M, A, 'SD'); const hosts = new Set(); let done = -1;
      for (let i = 0; i < 500 && done < 0; i++) { S.stepMatch(M, [0, 0]); if (A.mxHost) hosts.add(A.char); if (i > 4 && !A.ruxFu && !A.mxHost && ['idle', 'walk', 'air', 'land'].includes(A.st)) done = i; }
      if (done < 0) bad.push(`${c} ${slot}${ord}: preso ${A.st} ${A.char}`);
      if (hosts.size < (c === 'roux' ? 1 : 2)) bad.push(`${c} ${slot}${ord}: só ${[...hosts]}`);
      if (A.ruxM.some(m => m.n !== 1)) bad.push(`${c} ${slot}${ord}: usos`);
    } catch (e) { bad.push(`${c} ${slot}${ord}: ${e.message}`); }
  }
  assert.deepEqual(bad, []);
});
test('o golpe vestido bate como o do dono × 0,85 no primeiro acerto', () => {
  const bad = []; let n = 0;
  const first = (id, mv, dist, rux) => {
    const M = S.createMatch({ p1: rux ? 'roux' : id, p2: 'kane', seed: 5, skipIntro: true }), [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; B.hp = B.hpMax = 9000; S.stepMatch(M, [0, 0]);
    if (rux) { give(A, [id, mv]); S.startMoveForTest(M, A, 'SN'); } else S.startMoveForTest(M, A, mv);
    for (let i = 0; i < 240; i++) { S.stepMatch(M, [0, 0]); const h = M.events.find(e => e.type === 'hit' && e.slot === 0); if (h) return h.dmg; }
    return 0;
  };
  for (const c of ALL) {
    if (c === 'roux' || c === 'kane') continue;
    const mv = pick(c, 'SN'); if (S.CHARS[c].moves[mv].air) continue;
    const d = D[sim('ruxReach')(c, mv).near] + 4, own = first(c, mv, d, false), mine = first(c, mv, d, true);
    if (!own) continue; n++;
    if (Math.abs(mine - own * 0.85) > 1.6) bad.push(`${c}.${mv}: dono ${own}, Roux ${mine}`);
  }
  assert.ok(n > 55, `${n} comparados`); assert.deepEqual(bad, []);
});
test('interrompido no meio de cada golpe, o corpo volta e nada fica preso; o clone no meio da posse segue igual', () => {
  const bad = [];
  for (const c of ALL) {
    const mv = pick(c, 'SF');
    const { M, A, B } = setup(0, 'kane', 90); give(A, [c, mv]);
    S.startMoveForTest(M, A, 'SN'); for (let i = 0; i < 4; i++) S.stepMatch(M, [0, 0]);
    const N = structuredClone(M);
    S.startMoveForTest(M, B, 'L1'); S.startMoveForTest(N, N.fighters[1], 'L1');
    // (na pausa do impacto o corpo ainda é o do dono; no primeiro passo depois dela ele volta)
    let late = 0;
    for (let i = 0; i < 260; i++) { const stop = M.hitstop > 0 || !!M.freeze; S.stepMatch(M, [0, 0]); S.stepMatch(N, [0, 0]); if (!stop && !M.hitstop && MxHurt.has(A.st) && A.char !== 'roux') late++; }
    if (late) bad.push(`${c}: apanhou e ficou ${late} quadros no corpo do dono`);
    if (A.char !== 'roux' || A.mxHost) bad.push(`${c}: preso ${A.st}`);
    const P = N.fighters[0]; if (P.x !== A.x || P.hp !== A.hp || N.fighters[1].hp !== B.hp || P.st !== A.st) bad.push(`${c}: o clone divergiu`);
  }
  assert.deepEqual(bad, []);
});
const MxHurt = sim('MX_HURT');
test('o supremo do dono apertado no meio da posse não trava ninguém', () => {
  const bad = [];
  for (const c of ALL) {
    const { M, A } = setup(0, 'kane', 100); give(A, [c, pick(c, 'SN')]); A.meter = 100;
    try { S.startMoveForTest(M, A, 'SN'); for (let i = 0; i < 700; i++) S.stepMatch(M, [i < 40 && i % 4 === 0 ? I.SUPER : 0, 0]); if (A.char !== 'roux' || A.mxHost || M.cine) bad.push(`${c}: preso ${A.st} ${A.char}`); } catch (e) { bad.push(`${c}: ${e.message}`); }
  }
  assert.deepEqual(bad, []);
});

test('a emenda e o Panteão não deixam o gancho de um dono ler golpe que ele não tem (elenco inteiro)', () => {
  const bad = [], raro = Object.keys(S.CHARS.filo.moves).find(id => !S.CHARS.spark.moves[id]);
  assert.ok(raro, 'Filo tem um golpe que a Faísca não tem');
  for (const c of ALL.filter(id => id !== 'filo')) {
    // o primeiro golpe da Fusão está num golpe só do Filo, suspenso no ar, quando entra o dono c
    let q = setup(0, 'koi', 170); give(q.A, ['filo', 'SN'], [c, pick(c, 'SN')]);
    try {
      S.startMoveForTest(q.M, q.A, 'SD'); S.stepMatch(q.M, [0, 0]);
      sim('startMove')(q.M, q.A, raro, 0); q.A.grav = 0; q.A.ruxFu = { c, mv: pick(c, 'SN'), seq: -1, t: 0, hit: 0, by: 'filo' };
      S.stepMatch(q.M, [0, 0]);
      if (settle(q.M, q.A, 420) < 0) bad.push(`${c}: preso`);
    } catch (e) { bad.push(`emenda ${c}: ${e.message}`); }
    // o eco do dono c ainda roda quando o Roux entra na pose do Panteão
    q = setup(0, 'koi', 300); give(q.A, ['tide', 'SN'], ['ronin', 'SF'], ['kane', 'SN']);
    try { q.A.mxEcho = { id: c, t: 300, k: 1 }; q.A.grav = 0; S.startMoveForTest(q.M, q.A, 'HD'); for (let i = 0; i < 30; i++) S.stepMatch(q.M, [0, 0]); assert.ok(q.A.ruxPan > 0); } catch (e) { bad.push(`eco ${c}: ${e.message}`); }
  }
  assert.deepEqual(bad, []);
});
