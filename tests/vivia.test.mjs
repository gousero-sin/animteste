// Testes da Vívia, a Gênese (motor 5.0, MoveGo): identidade e kit; cada golpe sai e acerta; o JARDIM (semear, a semente
// que corre por baixo da terra, os quatro estágios com o cuidado 1,5×, a quarta semente que substitui a mais velha,
// espinhos, chicote, laço, a copa que segura projéteis e cai para muda, a planta arrancada); as VINHAS como corpos do
// MoveGo (de pé, sem deitar no chão; o chicote bate na altura do peito; o laço prende e recolhe); determinismo, replay e
// simetria espelhada (e Vívia contra Vívia); os dez combos nos dois slots; supremo com e sem árvores; IA; auditoria de
// efeitos e sons; a vista 5.0 numa partida inteira (cabelo, vestido e xale finitos, sem esticar) e o boneco da seleção.
// Rodar: node --test tests/vivia.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.vivia;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => S.buildRoster.constructor(`return ${name}`)();
const MoveGoWorld = sim('MoveGoWorld'), mgHash = sim('mgHash');
const vivPlant = sim('vivPlant'), vivInit = sim('vivInit'), vivWorld = sim('vivWorld');
const AGE = sim('VIV_AGE'), SB = sim('VIV_SB'), LINKS = sim('VIV_LINKS');
const [SEED, SPROUT, SAPLING, TREE] = [0, 1, 2, 3];
const B_X = sim('MG_B_X'), B_Y = sim('MG_B_Y'), B_C = sim('MG_B_C'), B_S = sim('MG_B_S'), B_HALF = sim('MG_B_HALF');
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

function match(p2 = 'tide', dist = 200, p1 = 'vivia', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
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
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const ofType = (ev, t) => ev.filter(e => e.type === t);
function plantAt(M, F, x, st, extra = 5) { vivInit(M, F); const p = vivPlant(M, F, x); p.age = AGE[st] + extra; return p; }
// os pontos da vinha (âncora e a ponta de cada elo), lidos do mundo do MoveGo
function vine(F, s) {
  const W = vivWorld(F), st = W.st, o0 = W.bo(s * SB), pts = [[st[o0 + B_X], st[o0 + B_Y]]];
  for (let k = 1; k <= LINKS; k++) { const o = W.bo(s * SB + k), h = st[o + B_HALF]; pts.push([st[o + B_X] + st[o + B_C] * h, st[o + B_Y] + st[o + B_S] * h]); }
  return pts;
}

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, status, o mundo das vinhas e o perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Vívia, a Gênese');
  assert.equal(C.short, 'VÍVIA');
  assert.equal(C.glyph, '生');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.weight], [960, 248, 220, 590, 2, 0.92]);
  assert.match(read('src/fighters/draw-vivia-motion.js'), /defineMotion\('vivia', \{/);
  assert.match(read('src/moves/vivia-extra.js'), /new MoveGoWorld\(VIV_NB, VIV_NJ/);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X' || id === 'HD' || id === 'SD') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const [jd, w] of AIR[id] ? [0, I.RIGHT].flatMap(j => [6, 10, 16, 20, 26, 30, 36, 40].map(w => [j, w])) : [[0, 0]]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP | jd); steps(M, w, jd); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 110)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// ---------- o jardim ----------
test('Semear: a semente sai da mão, corre por baixo da terra a 18 u/q e brota onde parou', () => {
  const M = match('tide', 500), [A] = M.fighters;
  S.startMoveForTest(M, A, 'SD');
  const ev = steps(M, 80), pl = ofType(ev, 'vivPlant')[0], land = ofType(ev, 'vivSeedLand')[0];
  assert.ok(pl, 'plantou');
  assert.ok(Math.abs(pl.px - pl.x0) > 40, `a semente corre (${pl.x0} → ${pl.px})`);
  assert.ok(land && land.px === pl.px, 'chegou e assentou');
  assert.equal(A.vivPl.length, 1);
  assert.equal(A.vivPl[0].x, pl.px);
});

test('estágios: semente → broto (90) → muda (240) → árvore (420); perto dela cresce 1,5×', () => {
  const M = match('tide', 700), [A] = M.fighters;
  const near = plantAt(M, A, A.x + 30, SEED, 0), far = plantAt(M, A, A.x + 400, SEED, 0);
  const ev = steps(M, 300);
  assert.equal(near.st, TREE, `perto: estágio ${near.st}, idade ${near.age}`);
  assert.equal(far.st, SAPLING, `longe: estágio ${far.st}, idade ${far.age}`);
  assert.deepEqual(ofType(ev, 'vivStage').filter(e => e.id === far.id).map(e => e.st), [SPROUT, SAPLING]);
  assert.ok(ofType(ev, 'vivVine').length >= 2, 'a muda ganha a vinha');
  assert.equal(A.vivTreesGrown, 1);
});

test('a quarta semente substitui a mais velha (que murcha); nenhuma planta colada em outra', () => {
  const M = match('tide', 600), [A] = M.fighters;
  vivInit(M, A);
  const ids = [];
  for (const x of [-200, -190, -180]) ids.push(vivPlant(M, A, x).id);
  const ev = [];
  const p4 = vivPlant(M, A, -170);
  ev.push(...M.events);
  assert.equal(A.vivPl.length, 3);
  assert.ok(!A.vivPl.some(p => p.id === ids[0]), 'a mais velha saiu');
  assert.ok(A.vivPl.includes(p4));
  const xs = A.vivPl.map(p => p.tx).sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 45.9, `plantas a ${xs[i] - xs[i - 1]} u`);
  assert.ok(ev.some(e => e.type === 'vivWither'), 'murchou');
});

test('espinhos: o broto espeta quem pisa (6, lentidão 0,85 por 30 q) e espera 60 q', () => {
  const M = match('tide', 400), [A, B] = M.fighters;
  const p = plantAt(M, A, 100, SPROUT);
  B.x = 220;
  const hp0 = B.hp, ev = steps(M, 50, 0, I.LEFT), th = ofType(ev, 'vivThorn');
  assert.equal(th.length, 1, `${th.length} espinhos`);
  assert.equal(hp0 - B.hp, 6);
  assert.ok(p.thorn > 0);
  const ev2 = steps(M, 70, 0, i => (i % 20 < 10 ? I.RIGHT : I.LEFT));
  assert.ok(ofType(ev2, 'vivThorn').length <= 1, 'espera o tempo de recarga');
});

test('vinha em repouso fica de pé (não deita no chão) na muda e na árvore', () => {
  const M = match('tide', 700), [A] = M.fighters;
  const a = plantAt(M, A, -150, SAPLING), b = plantAt(M, A, 50, TREE);
  let low = 0;
  for (let i = 0; i < 240; i++) {
    steps(M, 1);
    for (const p of [a, b]) { if (!A.vivVon[p.slot]) continue; for (const q of vine(A, p.slot)) if (q[1] > -20) low++; }
  }
  assert.equal(low, 0, `${low} pontos da vinha no chão`);
});

test('chicote: a vinha da muda bate no rival ao alcance na altura do peito (24) e espera 120 q', () => {
  const M = match('tide', 400), [A, B] = M.fighters;
  const p = plantAt(M, A, 60, SAPLING);
  B.x = 170;
  let tipY = null;
  const ev = [];
  for (let i = 0; i < 80; i++) {
    steps(M, 1).forEach(e => ev.push(e));
    if (tipY === null && M.events.some(e => e.type === 'vivLashHit')) { const v = vine(A, p.slot); tipY = v[v.length - 1][1]; }
  }
  const lash = ofType(ev, 'vivLashHit').filter(e => e.r === 'hit');
  assert.equal(lash.length, 1, 'um chicote');
  assert.ok(tipY < -50 && tipY > -150, `a ponta bateu a ${tipY && tipY.toFixed(1)}`);
  assert.equal(hitsOf(ev).find(e => e.fx === 'vivVine').dmg, 24);
  assert.ok(ofType(steps(M, 60), 'vivLashHit').length === 0, 'recarga');
});

test('Laço: a vinha prende o rival, o recolhe para a planta e solta no tempo; bater no enlaçado conecta', () => {
  const M = match('tide', 400), [A, B] = M.fighters;
  plantAt(M, A, -40, TREE);
  A.x = -10; B.x = 150; steps(M, 30);
  S.startMoveForTest(M, A, 'HB');
  const ev = steps(M, 30), bind = ofType(ev, 'vivBind')[0];
  assert.ok(bind, 'enlaçou');
  assert.ok(A.vivBs >= 0);
  const x0 = B.x, ev2 = steps(M, 40);
  assert.ok(B.x < x0 - 20, `recolheu (${x0.toFixed(0)} → ${B.x.toFixed(0)})`);
  assert.ok(hitsOf(steps(M, 30, i => (i === 0 ? I.LIGHT : 0))).length >= 1, 'o golpe no enlaçado conecta');
  const ev3 = steps(M, 120), un = ofType(ev2.concat(ev3), 'vivUnbind');
  assert.equal(un.length, 1, 'soltou uma vez');
  assert.equal(A.vivBs, -1);
});

test('a copa segura dois projéteis do rival (a Vívia não toma) e cai para muda', () => {
  const M = match('tide', 460), [A, B] = M.fighters;
  const p = plantAt(M, A, -120, TREE);
  steps(M, 4);
  const ev = [];
  for (let n = 0; n < 2; n++) { const P = S.spawnProjectile(M, B, A, 'kunai', {}); P.y = -160; ev.push(...steps(M, 70)); }
  assert.equal(ofType(ev, 'vivCatch').length, 2);
  assert.equal(ofType(ev, 'vivFell').length, 1);
  assert.equal(p.st, SAPLING);
  assert.equal(A.hp, A.hpMax);
});

test('o rival arranca a planta batendo nela: some, e ele ganha medidor', () => {
  const M = match('kane', 600), [A, B] = M.fighters;
  const p = plantAt(M, A, 120, SPROUT);
  p.thorn = 9999;
  B.x = 190; B.face = -1;
  const m0 = B.meter, ev = steps(M, 200, 0, i => (i % 30 === 0 ? I.KICK | I.DOWN : 0));
  assert.ok(ofType(ev, 'vivUproot').length === 1, 'arrancada');
  assert.ok(!A.vivPl.includes(p));
  assert.ok(B.meter >= m0 + 6, `medidor ${m0} → ${B.meter}`);
  assert.equal(A.vivUprooted, 1);
});

// ---------- determinismo, replay, simetria ----------
const round2 = v => Math.round(v * 100);
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'vivia', p2: slot ? 'vivia' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -200 * k; B.x = 160 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  const fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT, bFwd = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.SPECIAL | I.DOWN : i === 50 ? I.SPECIAL | I.DOWN : i === 230 ? I.HEAVY | back : i === 262 ? I.LIGHT : i === 300 ? I.SPECIAL : i > 330 && i < 360 ? fwd : 0);
  const foePlan = i => (i > 150 && i < 200 ? bFwd : 0);
  for (let i = 0; i < 420; i++) {
    if (i === 60) for (const p of A.vivPl) p.age = Math.max(p.age, AGE[2] + 30);
    const a = plan(i), b = foePlan(i);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const pl = A.vivPl.map(p => `${round2((p.x - A.x) * k)}:${p.st}:${p.age}:${p.hp}`).join('|');
    const vn = A.vivPl.map(p => (A.vivVon[p.slot] ? vine(A, p.slot).map(q => `${round2((q[0] - A.x) * k)}:${round2(q[1])}`).join(';') : '-')).join('|');
    rows.push([A.mv, A.mf, A.vivBs >= 0 ? 1 : 0, B.st, B.hp, round2((B.x - A.x) * k), round2(B.y), pl, vn].join(','));
  }
  return rows;
}
test('simetria: o jardim e as vinhas no slot 0 e espelhados no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  }
});

function vvScript(slot, k) {
  const M = S.createMatch({ p1: 'vivia', p2: 'vivia', seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -190 * k; B.x = 190 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [], plA = i => (i === 2 || i === 120 ? I.SPECIAL | I.DOWN : i === 300 ? I.HEAVY | (A.face > 0 ? I.LEFT : I.RIGHT) : i % 45 === 0 ? I.KICK : 0);
  const plB = i => (i === 10 ? I.SPECIAL | I.DOWN : i === 200 ? I.SPECIAL : i % 37 === 0 ? I.LIGHT : 0);
  for (let i = 0; i < 520 && M.phase === 'fight'; i++) {
    if (i === 60) for (const F of [A, B]) for (const p of F.vivPl) p.age = Math.max(p.age, AGE[2] + 40);
    const a = plA(i), b = plB(i);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const g = F => F.vivPl.map(p => `${round2((p.x) * k)}:${p.st}:${p.hp}`).join('|') + '/' + F.vivBs;
    rows.push([round2(A.x * k), round2(A.y), A.hp, A.st, A.mv, g(A), round2(B.x * k), round2(B.y), B.hp, B.st, B.mv, g(B)].join(','));
  }
  return rows;
}
test('Vívia contra Vívia: o mesmo resultado com as duas em qualquer slot, quadro a quadro (um gerente, duas fases)', () => {
  const a = vvScript(0, 1), b = vvScript(1, -1);
  const i = a.findIndex((r, k) => r !== b[k]);
  assert.equal(i, -1, `difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  assert.equal(a.length, b.length);
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'vivia', p2: slot ? 'vivia' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp), A.vivPl ? A.vivPl.length : 0].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k, plants: A.vivPl ? A.vivPl.length : 0 };
}
test('os dez combos de direção fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane; os do chute plantam', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição do rival difere ${dpos.toFixed(2)} u`);
      if (fin.startsWith('KC')) assert.ok(a.plants >= 1, `${fin} x ${foe}: plantou no fim`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: termina com o rival do outro lado`);
    }
  }
});

test('determinismo e replay: a cópia por structuredClone (com o Float64Array das vinhas) segue bit a bit igual', () => {
  const M = match('tide', 300), [A] = M.fighters;
  plantAt(M, A, 0, SAPLING); plantAt(M, A, -200, TREE);
  steps(M, 20);
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].vivW), '[object Float64Array]');
  const plan = i => (i === 20 ? I.HEAVY | I.LEFT : i === 60 ? I.SPECIAL : i === 90 ? I.SPECIAL | I.DOWN : i % 7 === 0 ? I.LIGHT : 0);
  const hashes = MM => { const out = []; for (let i = 0; i < 220; i++) { S.stepMatch(MM, [plan(i), i % 11 === 0 ? I.KICK | I.LEFT : 0]); out.push(mgHash(MM.fighters[0].vivW) + ':' + MM.fighters[1].hp + ':' + MM.fighters[0].vivPl.map(p => p.st + '' + p.hp).join('')); } return out; };
  assert.deepEqual(hashes(copy), hashes(M));
  const r1 = playMatch(S, { p1: 'vivia', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'vivia', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  assert.equal(mgHash(r1.M.fighters[0].vivW), mgHash(r2.M.fighters[0].vivW));
});

// ---------- supremo ----------
function supreme(trees) {
  const M = match('kane', 220), [A, B] = M.fighters;
  for (let i = 0; i < trees; i++) plantAt(M, A, -400 + i * 60, TREE);
  A.meter = 100;
  const hp0 = B.hp, ev = steps(M, 1, I.SUPER).concat(steps(M, 420));
  return { dmg: hp0 - B.hp, ev };
}
test('supremo A Primeira Manhã: 260 ou mais sem árvores; cada árvore viva soma 10 (até 30)', () => {
  const a = supreme(0), b = supreme(3);
  assert.ok(a.ev.some(e => e.type === 'cineStart'), 'cinemática');
  assert.ok(a.dmg >= 260, `dano ${a.dmg}`);
  assert.equal(b.dmg - a.dmg, 30, `com 3 árvores: ${b.dmg}`);
  assert.ok(a.ev.some(e => e.type === 'vivXSetup'));
});

// ---------- IA ----------
test('IA usa o jardim em partidas reais e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0, lacos = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, { p1: 'vivia', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0) { if (e.type === 'vivPlant' || e.type === 'vivLash') mech++; if (e.type === 'vivBind') lacos++; } } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used >= 3, `mecânica em ${used} de ${n} partidas`);
  assert.ok(lacos >= 1, 'a IA enlaçou alguma vez');
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['vivia', 'vivia-special', 'vivia-plus', 'vivia-combos', 'vivia-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['vivia', 'vivia-combo', 'vivia-cine', 'vivia-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-vivia.js');
const SFX_SRC = read('src/audio/sfx-vivia.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(viv\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(viv\w+)'/g).concat(['vivXRock', 'vivXSea', 'vivXRain', 'vivXForest', 'vivXRoots'])) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(viv\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(viv\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(viv\w+)'/g).concat(['vivLashHit', 'vivLacoHit'])) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const ev of ['vivXSeed', 'vivXBind', 'vivXBeat', 'vivXSunrise', 'vivXSettle']) assert.ok(new RegExp(`\\b${ev}\\(e`).test(FX_SRC), `cinefx ausente: ${ev}`);
  for (const n of ['fid.vivPollen', 'fid.vivCrown', 'fid.vivWorlds', 'cine.vivManha', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, trigonometria do JS no mundo das vinhas, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/vivia.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const world = read('src/moves/vivia-extra.js').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**']) assert.ok(!world.includes(bad), `mundo das vinhas: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(viv|VIV)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.viv* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('viv'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3, k: 3 }); }
});

// ---------- a vista 5.0 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...simFiles(), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'vivia-view.js' });
  K.buildRoster();
  return K;
}
function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); }, strokeRect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const fl of ex.dress) for (let i = 0; i < fl.n; i++) assert.ok(Number.isFinite(fl.x[i]) && Number.isFinite(fl.y[i]), `${label}: vestido`);
  for (const R of ex.hair.concat([ex.shawl])) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
}
// o pano como pano: o maior elo do vestido, do cabelo e do xale em relação ao natural, e fileiras do vestido que cruzam
function clothMeter() {
  const acc = { dress: 0, hair: 0, shawl: 0, cross: 0, n: 0 };
  const rope = R => { let m = 0; for (let i = 1; i < R.pts.length; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg); return m; };
  acc.measure = view => {
    const ex = view.extra, S = view.S, f = Math.sign(S.face) || 1;
    let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const nx = -uy * f, ny = ux * f;
    acc.n++;
    for (const fl of ex.dress) {
      if (!fl.ready) continue;
      acc.dress = Math.max(acc.dress, fl.stretch());
      const top = Math.sign((fl.x[fl.cols - 1] - fl.x[0]) * nx + (fl.y[fl.cols - 1] - fl.y[0]) * ny);
      let crossed = 0;
      for (let r = 1; r < fl.rows && !crossed; r++) for (let c = 1; c < fl.cols; c++) {
        const p = r * fl.cols + c, s = Math.sign((fl.x[p] - fl.x[p - 1]) * nx + (fl.y[p] - fl.y[p - 1]) * ny);
        if (s && s !== top) { crossed = 1; break; }
      }
      acc.cross += crossed;
    }
    for (const R of ex.hair) if (R.ready) acc.hair = Math.max(acc.hair, rope(R));
    if (ex.shawl.ready) acc.shawl = Math.max(acc.shawl, rope(ex.shawl));
  };
  acc.check = label => {
    assert.ok(acc.dress <= 1.15, `${label}: vestido esticou ${acc.dress.toFixed(3)}`);
    assert.ok(acc.hair <= 1.12, `${label}: cabelo esticou ${acc.hair.toFixed(3)}`);
    assert.ok(acc.shawl <= 1.15, `${label}: xale esticou ${acc.shawl.toFixed(3)}`);
    assert.equal(acc.cross, 0, `${label}: fileiras do vestido cruzadas em ${acc.cross} quadros`);
  };
  return acc;
}

test('pano: vestido, cabelo e xale não esticam nem cruzam (andar 1500 q, parado, pulo, golpes)', () => {
  const K = viewCtx(), I2 = K.IN;
  const M = K.createMatch({ p1: 'vivia', p2: 'kane', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -500; B.x = 700;
  const v = K.makeFighterView(A, 0), acc = clothMeter();
  const run = (n, inp) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [typeof inp === 'function' ? inp(i) : inp, 0]); v.step(A, M.hitstop > 0); acc.measure(v); } };
  const plan = i => { const k = i % 300; return k < 90 ? I2.RIGHT : k < 120 ? 0 : k < 210 ? I2.LEFT : k < 230 ? 0 : k < 232 ? I2.RIGHT : k < 236 ? 0 : I2.RIGHT; };
  for (let i = 0; i < 1500; i++) { run(1, plan(i)); if (A.x > 400) A.x = -500; }
  A.x = -300; run(240, 0);
  for (const dir of [0, I2.RIGHT, I2.LEFT, I2.RIGHT]) { run(1, I2.UP | dir); run(70, dir); A.x = Math.max(-500, Math.min(300, A.x)); }
  B.x = A.x + 180; B.face = -1;
  for (const inp of [I2.HEAVY, I2.KICK, I2.KICK | I2.LEFT, I2.KICK | I2.DOWN, I2.KICK | I2.UP, I2.HEAVY | I2.RIGHT, I2.KICK | I2.RIGHT, I2.LIGHT, I2.HEAVY | I2.UP, I2.SPECIAL | I2.UP]) {
    run(1, inp); run(55, 0); B.x = A.x + 180; B.hp = B.hpMax;
  }
  acc.check('andar, parar, pular e golpear');
  assert.ok(acc.n > 2000);
  assert.equal(v.extra.clothResets, 0, 'o vestido nunca disparou');
  assert.equal(v.extra.hairResets, 0, 'o cabelo nunca disparou');
});

test('vista 5.0: partida inteira contra a IA com esqueleto e aparelhos finitos; HUD do jardim desenha', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.vivia, 'perfil registrado');
  const M = K.createMatch({ p1: 'vivia', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.vivia.look, meter = clothMeter();
  let f = 0, planted = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0];
    if (F.vivPl && F.vivPl.length) planted++;
    meter.measure(vs[0]);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: f % 30 ? 1 : 0 });
      assert.ok(L.hudLabel(M, F));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(planted > 0, 'o jardim existiu na partida');
  meter.check('partida contra a IA');
  assert.equal(vs[0].extra.clothResets, 0, 'o vestido nunca disparou');
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha a Vívia em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'vivia', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.vivPollen', 'fid.vivCrown', 'fid.vivWorlds']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});
