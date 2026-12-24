// Roux, o Colecionador de Deuses (motor 5.0 + 3DMatrix): identidade, 49 golpes, a Coleção (roubar, vestir, fundir, Panteão,
// máscara no chão), poderes 3D, combos, supremo, determinismo, replay, simetria, espelho e CPU.
// A prova do elenco inteiro fica em tests/roux-kit.test.mjs; a vista, em tests/roux-vista.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.roux;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => S.CHARS.roux.onTick.constructor(`return ${name}`)();
const IDS = ('L1 L2 H HF HU K KD JL JK JH JLD JHD JKD SN SF SD SU SB HD HB JS JSD X LF LU LD LB KF KU KB '
  + 'LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB').split(' ');
const COMBOS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];

function match(p2 = 'kane', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'roux', p2, seed: 5, skipIntro: true }, o)), [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0, each) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (each) each(i);
  }
  return ev;
}
const run = (M, F, id, n) => { S.startMoveForTest(M, F, id); return steps(M, n); };
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const evs = (ev, t) => ev.filter(e => e.type === t);
const lim = () => { const A = sim('ARENA'); return A.half - A.wallPad; };
const give = (F, ...l) => { F.ruxM = l.map(([c, mv, n = 2], i) => ({ c, mv, n, id: 900 - i })); };
const bare = F => { F.ruxM = []; };
const free = F => ['idle', 'walk', 'run', 'land', 'air'].includes(F.st) && !F.mxHost && F.char === 'roux';

test('identidade e kit: 49 golpes com nomes próprios, descrições e os números da ficha', () => {
  assert.equal(C.name, 'Roux, o Colecionador de Deuses'); assert.equal(C.engine, 5); assert.equal(C.short, 'ROUX'); assert.equal(C.glyph, '奪');
  assert.equal(IDS.length, 49);
  for (const id of IDS) assert.ok(C.moves[id] && C.moves[id].name, id);
  const names = IDS.map(id => C.moves[id].name);
  assert.equal(new Set(names).size, 49, 'nomes repetidos');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok((C.moves[id].desc || '').length > 40, `desc de ${id}`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity, C.R.s], [1000, 0.96, 262, 225, 625, 1400, 2, 3500, 1.03]);
  assert.ok(C.desc.length >= 40 && C.desc.length <= 230, `desc ${C.desc.length}`);
  for (const n of ['SN', 'SU', 'SF', 'SD', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X'].map((id, i) => [id, ['Vestir a Primeira', 'Vestir a Segunda', 'Beijo do Colecionador', 'Fusão', 'Vitrine', 'Panteão', 'Trocar a Moldura', 'Voo de Leilão', 'Martelo Batido', 'A Galeria'][i]])) assert.equal(C.moves[n[0]].name, n[1]);
  const src = ['roux', 'roux-special', 'roux-plus', 'roux-combos', 'roux-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
  assert.ok(!/ruxStolen|ruxEfig|ruxCrystal|Relicário|Efígie/.test(src), 'nada do sistema antigo de imitação');
});

test('cada golpe acerta o rival parado (sem máscara nos especiais)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of IDS) {
    let ok = false;
    for (const dist of [70, 90, 120, 170, 240, 300]) {
      for (const w of AIR[id] ? [4, 8, 14, 20, 26, 32, 38] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        bare(A); B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 90)).length) { ok = true; break; }
      }
      if (ok) break;
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});
test('as aberturas acertam de pé a 90 e 110; o básico a 60 e 110', () => {
  const miss = [];
  for (const [ids, ds] of [[['L1', 'LF', 'LU', 'LD', 'LB', 'K', 'KF', 'KU', 'KD', 'KB'], [90, 110]], [['L1', 'H', 'HF', 'HU', 'K', 'KD'], [60, 110]]]) {
    for (const id of ids) for (const d of ds) for (const foe of ['kane', 'tide']) {
      const M = match(foe, d); if (!hitsOf(run(M, M.fighters[0], id, 60)).length) miss.push(`${id}@${d} ${foe}`);
    }
  }
  assert.deepEqual(miss, []);
});

// ---------- a Coleção ----------
test('a peça da casa: uma máscara por round, sorteada pela semente, igual nos dois slots e nunca do próprio rival', () => {
  const seen = new Set();
  for (let seed = 1; seed < 60; seed++) {
    const a = S.createMatch({ p1: 'roux', p2: 'kane', seed, skipIntro: true }), b = S.createMatch({ p1: 'kane', p2: 'roux', seed, skipIntro: true });
    S.stepMatch(a, [0, 0]); S.stepMatch(b, [0, 0]);
    const x = a.fighters[0].ruxM, y = b.fighters[1].ruxM;
    assert.equal(x.length, 1); assert.deepEqual([x[0].c, x[0].mv, x[0].n], [y[0].c, y[0].mv, 2]);
    seen.add(x[0].c);
  }
  assert.equal(seen.size, 8, [...seen].join());
  for (const c of seen) for (let seed = 1; seed < 40; seed++) {
    const M = S.createMatch({ p1: 'roux', p2: c, seed, skipIntro: true }); S.stepMatch(M, [0, 0]);
    assert.notEqual(M.fighters[0].ruxM[0].c, c);
  }
});

test('o Beijo atravessa a guarda e rouba o último especial que o rival usou; sem nenhum, o SN dele', () => {
  const M = match('monk', 110), [A, B] = M.fighters; bare(A);
  S.startMoveForTest(M, A, 'SF');
  let ev = steps(M, 60, 0, I.BLOCK);
  assert.equal(evs(ev, 'ruxSteal').length, 1, 'roubou na guarda'); assert.ok(hitsOf(ev).length);
  assert.deepEqual([A.ruxM[0].c, A.ruxM[0].mv, A.ruxM[0].n], ['monk', 'SN', 2]);
  assert.ok(C.moves.SF.s >= 14, 'aviso de 14 quadros');
  const N = match('monk', 600), [P, Q] = N.fighters; bare(P);
  run(N, Q, 'SD', 80); Q.x = P.x + 110; steps(N, 20);
  assert.equal(P.ruxLast.mv, 'SD');
  S.startMoveForTest(N, P, 'SF'); steps(N, 40);
  assert.deepEqual([P.ruxM[0].c, P.ruxM[0].mv], ['monk', 'SD']);
  void B;
});
test('roubar de novo recarrega a mesma máscara; a quarta empurra a mais velha', () => {
  const M = match('monk', 300), [A, B] = M.fighters, steal = sim('ruxSteal'); bare(A);
  for (const mv of ['SN', 'SF', 'SD']) steal(M, A, B, 'monk', mv, 'teste');
  A.ruxM.find(m => m.mv === 'SN').n = 1;
  steal(M, A, B, 'monk', 'SN', 'teste');
  assert.equal(A.ruxM.length, 3); assert.equal(A.ruxM.find(m => m.mv === 'SN').n, 2);
  steal(M, A, B, 'monk', 'SU', 'teste');
  assert.equal(A.ruxM.length, 3); assert.equal(A.ruxM[0].mv, 'SU'); assert.ok(!A.ruxM.some(m => m.mv === 'SF'), 'a mais velha saiu');
});
test('a Vitrine engole projétil e poder 3D, e rouba', () => {
  const M = match('tide', 420), [A, B] = M.fighters; bare(A);
  S.startMoveForTest(M, B, 'SN');
  let got = 0;
  for (let i = 0; i < 90 && !got; i++) {
    const P = M.projectiles.find(p => p.owner === 1 && !sim('PROJ')[p.type].solid);
    if (P && Math.abs(P.x - A.x) < 190 && A.mv !== 'SB') S.startMoveForTest(M, A, 'SB');
    got += evs(steps(M, 1), 'ruxSteal').length;
  }
  assert.equal(got, 1); assert.equal(A.ruxM[0].c, 'tide'); assert.equal(A.hp, A.hpMax, 'não levou o projétil');
});
test('o final do Último Lance morde e rouba; na guarda não rouba', () => {
  const M = match('kane', 80), [A, B] = M.fighters; bare(A); B.hp = B.hpMax = 3000;
  assert.equal(evs(run(M, A, 'LC', 60), 'ruxSteal').length, 1);
  const N = match('kane', 80), P = N.fighters[0]; bare(P); S.startMoveForTest(N, P, 'LC');
  assert.equal(evs(steps(N, 60, 0, I.BLOCK), 'ruxSteal').length, 0);
});
test('Vestir: SN executa o golpe real da 1ª, SU o da 2ª, sem gastar barra; o uso é gasto mesmo se for interrompido', () => {
  const M = match('kane', 220), [A, B] = M.fighters; give(A, ['tide', 'SN'], ['monk', 'SF', 1]); A.meter = 40;
  S.startMoveForTest(M, A, 'SN'); steps(M, 1);
  assert.equal(A.char, 'tide'); assert.equal(A.mv, 'SN'); assert.equal(A.mxHost.k, 0.85); assert.equal(A.ruxM[0].n, 1);
  let ev = steps(M, 120); assert.ok(hitsOf(ev).length); assert.ok(free(A)); assert.ok(A.meter >= 40);
  B.x = A.x + 200; S.startMoveForTest(M, A, 'SU'); steps(M, 1);
  assert.equal(A.char, 'monk'); assert.equal(A.ruxM.length, 1, 'o último uso quebra a máscara');
  steps(M, 200); assert.ok(free(A));
  give(A, ['ronin', 'SF']); B.x = A.x + 80; B.face = -A.face; S.startMoveForTest(M, B, 'L1'); steps(M, 2);
  S.startMoveForTest(M, A, 'SN'); steps(M, 12);
  assert.equal(A.char, 'roux', 'apanhou: o corpo voltou'); assert.equal(A.ruxM[0].n, 1, 'uso gasto');
});
test('com uma máscara só, SU é o antiaéreo; sem nenhuma, SN é a Unhada', () => {
  const M = match('kane', 90), [A] = M.fighters; give(A, ['tide', 'SN']);
  S.startMoveForTest(M, A, 'SU'); steps(M, 2); assert.equal(A.char, 'roux'); assert.equal(A.mv, 'SU'); assert.equal(A.ruxM[0].n, 2);
  const N = match('kane', 200), P = N.fighters[0]; bare(P);
  const ev = run(N, P, 'SN', 60); assert.ok(hitsOf(ev).length); assert.ok(evs(ev, 'mxSpawn').some(e => e.kind === 'ruxOnda'));
});
test('Voo de Leilão veste a 1ª se o golpe dela for aéreo; máscara de golpe aéreo sai do chão com um pulo curto', () => {
  const M = match('kane', 200), [A] = M.fighters; give(A, ['tide', 'JS']);
  steps(M, 1, I.UP); steps(M, 12); steps(M, 1, I.SPECIAL); steps(M, 1);
  assert.equal(A.char, 'tide'); assert.equal(A.mv, 'JS'); steps(M, 120); assert.ok(free(A));
  const N = match('kane', 200), P = N.fighters[0]; give(P, ['tide', 'SN']);
  steps(N, 1, I.UP); steps(N, 12); steps(N, 1, I.SPECIAL); steps(N, 1); assert.equal(P.char, 'roux'); assert.equal(P.mv, 'JS');
});
test('Fusão: os dois golpes reais emendam, k 0,75 em cada, um uso de cada', () => {
  const M = match('kane', 160), [A, B] = M.fighters; give(A, ['tide', 'SN'], ['ronin', 'SF']); B.hp = B.hpMax = 3000;
  S.startMoveForTest(M, A, 'SD');
  const hosts = []; steps(M, 160, 0, 0, () => { if (A.mxHost && hosts[hosts.length - 1] !== A.char) { hosts.push(A.char); assert.equal(A.mxHost.k, 0.75); } });
  assert.deepEqual(hosts, ['tide', 'ronin']); assert.deepEqual(A.ruxM.map(m => m.n), [1, 1]); assert.ok(free(A)); assert.equal(A.ruxFu, null);
});
test('Panteão: 360 quadros, SN/SF/SB viram os três golpes reais sem gastar usos; no fim as três quebram', () => {
  const M = match('kane', 240), [A, B] = M.fighters; give(A, ['tide', 'SN'], ['ronin', 'SF'], ['monk', 'SN']); B.hp = B.hpMax = 9000;
  run(M, A, 'HD', 45);
  assert.ok(A.ruxPan > 300 && A.ruxPan <= 360, `${A.ruxPan}`);
  for (const [id, host] of [['SN', 'tide'], ['SF', 'ronin'], ['SB', 'monk']]) {
    S.startMoveForTest(M, A, id); steps(M, 1); assert.equal(A.char, host, id);
    let k = 0; while (!free(A) && k++ < 150) steps(M, 1);
    assert.deepEqual(A.ruxM.map(m => m.n), [2, 2, 2]);
    if (A.ruxPan < 60) break;
  }
  const ev = steps(M, 400); assert.equal(A.ruxPan, 0); assert.equal(A.ruxM.length, 0); assert.equal(evs(ev, 'ruxPanEnd').length, 1); assert.ok(free(A));
});
test('Trocar a Moldura puxa o rival até 120 u e gira a ordem', () => {
  const M = match('kane', 300), [A, B] = M.fighters; give(A, ['tide', 'SN'], ['ronin', 'SF'], ['monk', 'SN']);
  const ev = run(M, A, 'HB', 60);
  assert.ok(hitsOf(ev).length); assert.deepEqual(A.ruxM.map(m => m.c), ['ronin', 'monk', 'tide']);
  assert.ok(Math.abs(B.x - A.x) < 175 && Math.abs(B.x - A.x) > 60, `${Math.abs(B.x - A.x)}`);
});
test('derrubado, solta a máscara mais nova: o rival quebra, o Roux recupera, sozinha some em 240 quadros', () => {
  const setup = () => { const M = match('kane', 100), [A, B] = M.fighters; give(A, ['tide', 'SN'], ['ronin', 'SF']); S.startMoveForTest(M, B, 'KD'); let k = 0; while (A.st !== 'down' && k++ < 90) steps(M, 1); assert.equal(A.st, 'down'); steps(M, 1); return M; };
  const first = M => sim('mxFirst')(M, 0, 'ruxCaida');
  let M = setup(), [A, B] = M.fighters; assert.deepEqual(A.ruxM.map(m => m.c), ['ronin']);
  steps(M, 24); B.x = first(M).x; let ev = steps(M, 3); assert.equal(evs(ev, 'ruxBreak').length, 1); assert.equal(A.ruxM.length, 1);
  M = setup(); [A, B] = M.fighters; B.x = lim(); steps(M, 60); A.x = first(M).x; ev = steps(M, 3); assert.equal(evs(ev, 'ruxPick').length, 1); assert.equal(A.ruxM[0].c, 'tide');
  M = setup(); [A, B] = M.fighters; steps(M, 30); const m = first(M); A.x = -lim(); B.x = lim(); if (Math.abs(m.x - A.x) < 90) A.x += 200; if (Math.abs(m.x - B.x) < 90) B.x -= 200;
  steps(M, 240); assert.equal(first(M), null); assert.equal(A.ruxM.length, 1);
});
test('cinco golpes da coleção no meio de tudo: round novo zera a posse, a fusão, o Panteão e dá a peça da casa', () => {
  const M = match('kane', 200), [A] = M.fighters; give(A, ['tide', 'SN'], ['ronin', 'SF']); S.startMoveForTest(M, A, 'SD'); steps(M, 4);
  assert.equal(A.char, 'tide'); A.ruxPan = 100; M.round++;
  A.mxHost && sim('mxRestore')(M, A, 'fim'); sim('startRound')(M); steps(M, 3);
  assert.equal(A.char, 'roux'); assert.equal(A.mxHost, null); assert.equal(A.ruxFu, null); assert.equal(A.ruxPan, 0); assert.equal(A.ruxM.length, 1);
});

// ---------- simetria, replay, espelho ----------
const PLAN = (i, f, b) => (i === 2 ? I.SPECIAL : i === 90 ? I.SPECIAL | b : i === 140 ? I.SPECIAL | f : i > 190 && i < 215 ? f : i === 220 ? I.SPECIAL | f : i === 290 ? I.SPECIAL | I.DOWN : i === 420 ? I.HEAVY | b : i === 470 ? I.SPECIAL | I.UP : i % 90 === 40 ? I.LIGHT : 0);
const FOE = (i, f, b) => (i < 60 ? f : i === 100 ? I.SPECIAL : i === 180 ? I.SPECIAL | f : i > 200 && i < 220 ? I.BLOCK : i === 330 ? I.KICK | I.DOWN : i > 400 && i < 440 ? f : i % 77 === 3 ? I.UP : i % 40 < 10 ? b : 0);
function script(slot, foe, k, n = 600, plan = PLAN, foePlan = FOE, clone = -1) {
  let M = S.createMatch({ p1: slot ? foe : 'roux', p2: slot ? 'roux' : foe, seed: 5, skipIntro: true });
  const set = () => [M.fighters[slot], M.fighters[1 - slot]]; let [A, B] = set();
  A.x = -150 * k; B.x = 150 * k; A.face = k; B.face = -k; S.stepMatch(M, [0, 0]);
  const rows = [], R = v => Math.round(v * 100) + 0;
  for (let i = 0; i < n; i++) {
    if (i === clone) { M = structuredClone(M); [A, B] = set(); }
    const fb = F => (F.face > 0 ? [I.RIGHT, I.LEFT] : [I.LEFT, I.RIGHT]), a = plan(i, ...fb(A)), b = foePlan(i, ...fb(B));
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([A.char, A.st, A.mv, A.mf, R(A.x * k), R(A.y), A.hp, B.char, B.st, B.mv, R(B.x * k), R(B.y), B.hp, (A.ruxM || []).map(m => m.c + m.mv + m.n).join('/'), A.ruxPan, sim('mxAll')(M).length].join(','));
  }
  return rows;
}
const same = (a, b, label) => { const i = a.findIndex((r, k) => r !== b[k]); assert.equal(i, -1, `${label}: difere no quadro ${i}\n${a[i]}\n${b[i]}`); };
// (a Iara fica fora: o voo dela, JS, já difere entre os slots com qualquer rival, em casas decimais)
test('simetria nos dois slots contra koi, monk, kane e ice, quadro a quadro', () => { for (const foe of ['koi', 'monk', 'kane', 'ice']) same(script(0, foe, 1), script(1, foe, -1), foe); });
test('espelho: Roux contra Roux rouba, usa e volta, igual nos dois slots, sem empilhar posse', () => {
  same(script(0, 'roux', 1, 600, PLAN, PLAN), script(1, 'roux', -1, 600, PLAN, PLAN), 'iguais');
  same(script(0, 'roux', 1), script(1, 'roux', -1), 'diferentes');
  for (const mv of 'SN SF SD SU SB HD HB JS JSD'.split(' ')) {
    const M = match('roux', 150), [A] = M.fighters; give(A, ['roux', mv], ['roux', 'SN']);
    S.startMoveForTest(M, A, 'SN'); steps(M, 160); assert.ok(free(A), `${mv}: ${A.st} ${A.char}`); assert.equal(A.ruxM.length + (mv === 'SF' ? 0 : 0) >= 1, true);
    S.startMoveForTest(M, A, 'SD'); steps(M, 260); assert.ok(free(A), `fusão ${mv}: ${A.st}`);
  }
});
test('replay: o estado clonado no meio da posse, da fusão e da vitrine segue idêntico', () => { for (const at of [8, 95, 230, 296, 330, 474]) same(script(0, 'tide', 1), script(0, 'tide', 1, 600, PLAN, FOE, at), `clone em ${at}`); });

// ---------- combos e supremo ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function combo(slot, foe, fin, dist = 100, wall = 0) {
  const M = S.createMatch({ p1: slot ? foe : 'roux', p2: slot ? 'roux' : foe, seed: 5, skipIntro: true }), A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; if (wall) { B.x = k * lim(); A.x = B.x - k * dist; }
  A.face = k; B.face = -k; B.hp = B.hpMax = 3000; S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin]; let dmg = 0, saw = false, n = 0; const rows = [];
  for (let i = 0; i < 230; i++) {
    const f = B.x >= A.x ? I.RIGHT : I.LEFT, b = f === I.RIGHT ? I.LEFT : I.RIGHT, dir = d === 'F' ? f : d === 'B' ? b : d, inp = saw ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, inp] : [inp, 0]);
    if (A.mv === fin) saw = true;
    for (const e of M.events) if (e.type === 'hit' && e.slot === slot && A.mv === fin) { dmg += e.dmg; n++; }
    rows.push([A.mv, A.mf, Math.round(A.x * k * 10) + 0, Math.round(A.y * 10) + 0, B.st, Math.round(B.x * k * 10) + 0, Math.round(B.y * 10) + 0, B.hp].join(','));
  }
  return { saw, dmg, n, rows, side: (B.x - A.x) * k, A, B };
}
test('os dez combos saem pela sequência, acertam inteiros e são iguais nos dois slots, no meio e na parede', () => {
  for (const fin of COMBOS) for (const foe of ['kane', 'tide', 'ice']) for (const wall of [0, 1]) {
    const a = combo(0, foe, fin, 100, wall), mv = C.moves[fin];
    assert.ok(a.saw, `${fin} ${foe}: não saiu`); assert.equal(a.n, mv.hits.length, `${fin} ${foe} parede ${wall}: ${a.n} de ${mv.hits.length} acertos`);
    assert.equal(a.A.noPush, 0); assert.equal(a.B.noPush, 0);
    if (foe !== 'ice') same(a.rows, combo(1, foe, fin, 100, wall).rows, `${fin} ${foe}`);
  }
  for (const fin of COMBOS) {
    const raw = C.moves[fin].hits.reduce((s, h) => s + h.dmg, 0), [lo, hi] = fin[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(raw >= lo && raw <= hi, `${fin}: ${raw}`); assert.equal(C.moves[fin].hits[C.moves[fin].hits.length - 1].big, 2);
  }
  assert.ok(combo(0, 'kane', 'LCB').side < 0 || combo(0, 'kane', 'KCB').side < 0, 'os combos ← trocam de lado');
});
test('dez coreografias: durações, números de acertos e poses diferentes', () => {
  const sig = COMBOS.map(id => { const m = C.moves[id]; return [m.total, m.hits.map(h => h.f).join('-')].join(':'); });
  assert.equal(new Set(sig).size, 10, sig.join(' '));
  const poses = COMBOS.map(id => new Set(JSON.stringify(C.moves[id].anim).match(/rux\w+/g)));
  for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) { const inter = [...poses[i]].filter(p => poses[j].has(p)).length; assert.ok(inter <= Math.min(poses[i].size, poses[j].size) * 0.6, `${COMBOS[i]} × ${COMBOS[j]}: ${inter} poses em comum`); }
});
test('A Galeria: 295 de dano com três, uma ou nenhuma máscara; os deuses são os da Coleção; não repete no espelho', () => {
  for (const list of [[], [['tide', 'SN']], [['tide', 'SN'], ['ronin', 'SF'], ['monk', 'SD']]]) for (const foe of ['kane', 'roux']) {
    const M = match(foe, 150), [A, B] = M.fighters; give(A, ...list); A.meter = 100; const hp = B.hp;
    S.startMoveForTest(M, A, 'X'); let gods = null; steps(M, 520, 0, 0, () => { if (M.cine && !gods) gods = M.cine.tracks.rux; });
    assert.ok(gods && gods.length === 4, 'três deuses e o próprio rival'); assert.equal(gods[3][0], foe);
    list.forEach((m, i) => assert.equal(gods[i].join(), m.join())); assert.equal(new Set(gods.slice(0, 3).map(g => g[0])).size, 3);
    assert.equal(hp - B.hp, 295); assert.equal(M.cine, null); assert.equal(A.char, 'roux');
  }
});

// ---------- CPU ----------
test('CPU: joga partidas inteiras, rouba e veste nos níveis 4 e 8, sem erro', () => {
  let used = 0, stole = 0, n = 0;
  for (const [foe, seed] of [['kane', 3], ['tide', 8], ['ronin', 5], ['roux', 9]]) for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'roux', p2: foe, seed }), a = S.createAI(0, 'aggressive', seed, lv), b = S.createAI(1, 'chaotic', seed + 4, lv);
    let u = 0, s = 0;
    while (M.phase !== 'matchEnd' && M.frame < 28800) { S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]); for (const e of M.events) if (e.slot === 0) { if (e.type === 'ruxWear') u++; if (e.type === 'ruxSteal') s++; } }
    assert.equal(M.phase, 'matchEnd'); n++; if (u) used++; if (s) stole++;
  }
  assert.ok(used > n / 2 && stole > n / 2, `vestiu em ${used}, roubou em ${stole} de ${n}`);
  void playMatch;
});
test('custo da simulação: até 0,15 ms por quadro numa luta', () => {
  const M = S.createMatch({ p1: 'roux', p2: 'kane', seed: 4 }), a = S.createAI(0, 'aggressive', 1, 'mestre'), b = S.createAI(1, 'aggressive', 2, 'mestre');
  for (let i = 0; i < 400; i++) S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
  // o melhor de três blocos: outro programa pesado na máquina não conta como custo do jogo
  const block = () => { const t = performance.now(); for (let i = 0; i < 500; i++) S.stepMatch(M, [0, 0]); return (performance.now() - t) / 500; };
  const ms = Math.min(block(), block(), block()); assert.ok(ms < 0.15, `${ms.toFixed(3)} ms`);
});
test('pureza: simulação sem acaso, relógio, tela nem trigonometria do JS; todo nome global com o prefixo', () => {
  const mech = ['roux', 'roux-special', 'roux-plus', 'roux-combos', 'roux-extra'].map(f => read(`src/moves/${f}.js`)).join('\n').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.pow', 'Date.', 'performance.', 'document.', 'Kairos', 'Effects.', 'MatrixView']) assert.ok(!mech.includes(bad), bad);
  for (const m of mech.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)) assert.match(m[1], /^(rux|RUX)/);
});
