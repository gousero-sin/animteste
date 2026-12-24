// Testes de Sibila, o Oráculo dos Hábitos — parte 2: identidade, os 49 golpes, as versões com Leitura, os dez combos nos
// dois lados, o supremo e as oito cartas, determinismo e a IA que não trava.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.sibila;
const VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];
function need() { assert.ok(C, 'CHARS.sibila não existe (o kit ainda não está cadastrado)'); }
function match(p2 = 'tide', dist = 200, p1 = 'sibila', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return ev;
}
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);

test('identidade: motor 5.0, 49 golpes nomeados, frases, status da ficha e versões ocultas', () => {
  need();
  assert.equal(C.engine, 5); assert.equal(C.short, 'SIBILA'); assert.equal(C.glyph, '卜'); assert.equal(C.name, 'Sibila, o Oráculo dos Hábitos');
  const FULL = 'L1 L2 H HF HU K KD JL JK JH JLD JHD JKD SN SF SD SU SB HD HB JS JSD X LF LU LD LB KF KU KB LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB'.split(' ');
  assert.equal(FULL.length, 49);
  assert.deepEqual([...VISIBLE].sort(), [...FULL].sort());
  assert.equal(new Set(FULL.map(id => C.moves[id].name)).size, 49, 'nomes sem repetição');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity], [950, 0.93, 235, 215, 540, 1320, 2, 3400]);
  assert.equal(C.R.s, 1.02);
  for (const id of ['SN', 'SF', 'SU', 'HB']) { assert.ok(C.moves[id].sblRead); assert.ok(C.moves[id + '~L'].hidden); }
  assert.equal(C.moves['SU~L'].hits[0].f, C.moves.SU.hits[0].f - 3, 'Lente Alta 3 quadros antes');
  assert.ok(C.moves['HB~L'].hits[0].wb); assert.ok(C.moves['SF~L'].pinv);
  for (const id of ['SF', 'SU', 'HB']) assert.equal(C.moves[id + '~L'].hits[0].dmg, Math.round(C.moves[id].hits[0].dmg * 1.25), `${id}: 25%`);
});

test('cada golpe sai e acerta o rival parado', () => {
  need();
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X' || id === 'SD') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 330]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 110)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

test('versões com Leitura: gastam uma, saem marcadas; a carta volta e acerta de novo; a página passa por projétil', () => {
  need();
  const M = match('kane', 300), [A, B] = M.fighters; A.sblReads = 2; B.hp = B.hpMax = 3000;
  const ev = steps(M, 90, i => (i < 2 ? I.SPECIAL : 0));
  assert.equal(A.sblReads, 1);
  assert.deepEqual(hitsOf(ev).map(e => e.dmg), [58, 32]);
  const M0 = match('kane', 300); M0.fighters[1].hp = 3000;
  assert.deepEqual(hitsOf(steps(M0, 90, i => (i < 2 ? I.SPECIAL : 0))).map(e => e.dmg), [46]);
  // página virada contra a carta de outra Sibila
  for (const reads of [0, 1]) {
    const Q = match('sibila', 420), [P1, P2] = Q.fighters; P1.sblReads = reads;
    S.startMoveForTest(Q, P2, 'SN'); steps(Q, 14); S.startMoveForTest(Q, P1, 'SF');
    const e = steps(Q, 26).filter(x => x.type === 'hit' && x.slot === 1);
    assert.equal(e.length, reads ? 0 : 1, `Leituras ${reads}`);
  }
  // sem Leitura não troca
  const N = match('kane', 200); S.startMoveForTest(N, N.fighters[0], 'HB'); steps(N, 1); assert.equal(N.fighters[0].mv, 'HB');
});

// joga uma sequência apertando a mesma entrada
function playString(foe, fin, side) {
  const fwd0 = side === 0;
  const M = fwd0 ? match(foe, 96) : match('sibila', 96, foe);
  const A = M.fighters[side], B = M.fighters[1 - side];
  B.hp = B.hpMax = 5000;
  const bit = fin[0] === 'L' ? I.LIGHT : I.KICK, d = fin[2];
  const ev = [];
  for (let i = 0; i < 170; i++) {
    const f = B.x >= A.x ? I.RIGHT : I.LEFT, b = f === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? f : d === 'B' ? b : d === 'D' ? I.DOWN : d === 'U' ? I.UP : 0;
    const v = A.mv === fin || ev.some(e => e.type === 'move' && e.slot === side && e.id === fin) ? 0 : (i % 3 === 0 ? bit : 0) | dir;
    ev.push(...steps(M, 1, side === 0 ? v : 0, side === 1 ? v : 0));
  }
  return { ev, A, B };
}
const FINS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
test('os dez combos fecham com cinco acertos seguidos contra três rivais, nos dois lados', () => {
  need();
  const bad = [];
  for (const foe of ['tide', 'koi', 'kane']) for (const fin of FINS) for (const side of [0, 1]) {
    const { ev } = playString(foe, fin, side), h = hitsOf(ev, side);
    const seq = ev.filter(e => e.type === 'move' && e.slot === side).map(e => e.id);
    if (!seq.includes(fin) || h.length < 5 || h[4].combo !== 5) bad.push(`${foe} ${fin} lado ${side}: ${seq.join('>')} acertos ${h.map(x => x.combo).join(',')}`);
  }
  assert.deepEqual(bad, []);
});

test('Página Trocada e Fora do Texto terminam do outro lado do rival', () => {
  need();
  for (const fin of ['LCB', 'KCB']) {
    const M = match('kane', 96), [A, B] = M.fighters; B.hp = 5000;
    S.startMoveForTest(M, A, fin); let crossed = false;
    for (let i = 0; i < 28; i++) { steps(M, 1); if (A.x > B.x) crossed = true; }
    assert.ok(crossed, fin);
  }
});

test('supremo: total de pelo menos 262, com as oito ações mais usadas pelo rival na ordem', () => {
  need();
  for (const side of [0, 1]) {
    const M = side === 0 ? match('kane', 150) : match('sibila', 150, 'kane');
    const A = M.fighters[side], B = M.fighters[1 - side];
    [5, 9, 2, 0, 7, 1, 0, 3].forEach((n, i) => { A.sblTally[i] = n; });
    A.meter = 100; const hp = B.hp;
    const ev = steps(M, 420, side === 0 ? (i => (i < 2 ? I.SUPER : 0)) : 0, side === 1 ? (i => (i < 2 ? I.SUPER : 0)) : 0);
    assert.ok(ev.some(e => e.type === 'cineEnd'), 'cena inteira');
    const total = hp - B.hp;
    assert.ok(total >= 262 && total <= 300, `dano ${total}`);
    const set = ev.find(e => e.type === 'sblXSetup');
    assert.deepEqual([...set.order], [1, 4, 0, 7, 2, 5, 3, 6]);
  }
});

test('determinismo: a mesma semente dá a mesma partida; a IA não trava nos níveis 4 e 8', () => {
  need();
  const a = playMatch(S, { p1: 'sibila', p2: 'tide', seed: 7 }), b = playMatch(S, { p1: 'sibila', p2: 'tide', seed: 7 });
  assert.equal(a.frames, b.frames); assert.deepEqual(a.wins, b.wins);
  for (const l of [4, 8]) for (const foe of ['koi', 'kane', 'sibila']) {
    const m = playMatch(S, { p1: 'sibila', p2: foe, l1: S.aiLevelKey ? S.aiLevelKey(l) : l, l2: S.aiLevelKey ? S.aiLevelKey(l) : l, seed: 20 + l });
    assert.equal(m.M.phase, 'matchEnd', `${foe} nível ${l}`);
    const used = Object.keys(m.counts.moves).filter(k => k.startsWith('sibila.'));
    assert.ok(used.length >= 6, `usa poucos golpes: ${used}`);
  }
});
