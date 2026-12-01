// Testes do Mestre das Marionetes (motor 4.5, porte dos nove clássicos): identidade, os 49 golpes na mão e os 20 do
// boneco no palco, a mecânica do FIO AFINADO (afinação, pressa, fim do fio, Pinça e Descarga, fio solto, fio cortado,
// aparo, espelho), o cruzado com o grilhão do Carcereiro, os dez combos fluidos, o supremo e o bônus, simetria dos slots,
// determinismo, IA, nomes de efeitos e sons. A vista 4.5 (esqueleto finito, o boneco desenhado contra a caixa do golpe, o
// Puppet da seleção) fica em tests/puppeteer-vista.test.mjs (este passaria de 800 linhas).
// Rival: tide, koi ou kane (os outros clássicos estão em obra). Rodar: node --test tests/puppeteer.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadPorte, porteFiles } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('puppeteer');
const I = S.IN;
const C = S.CHARS.puppeteer;
const sim = name => C.onTick.constructor(`return ${name}`)();
const mrnDollOf = sim('mrnDollOf'), mrnSpawn = sim('mrnSpawn'), mrnT = sim('mrnT'), mrnPinch = sim('mrnPinch'), MRN_HITS = sim('MRN_HITS');
const startMove = S.startMoveForTest, ARENA_LIM = () => sim('mrnLim')();
const RIVALS = ['tide', 'koi', 'kane'];

function match(p2 = 'tide', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'puppeteer', p2, seed: 3, skipIntro: true }, o)), [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
  return M;
}
// põe o Lasca de pé no palco a dx do rival (negativo: do lado do mestre)
function stage(M, dx, slot = 0) {
  const A = M.fighters[slot], B = M.fighters[1 - slot], P = mrnSpawn(M, A, B, B.x + dx, 0, 'stand');
  S.stepMatch(M, [0, 0]); return P;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [], v = (x, i) => (typeof x === 'function' ? x(i) : x);
  for (let i = 0; i < n; i++) { S.stepMatch(M, [v(a, i), v(b, i)]); ev.push(...M.events.map(e => Object.assign({ at: i }, e))); }
  return ev;
}
const hitsOf = (ev, slot = 0) => ev.filter(e => (e.type === 'hit' || e.type === 'cineHit') && e.slot === slot);
const air = (A, y = -110) => { A.y = y; A.vy = -200; A.st = 'air'; A.jumps = 1; };
// um golpe sozinho contra o rival parado: devolve os acertos e o quadro (do golpe) de cada um
function solo(id, dist, o = {}) {
  const M = match(o.p2 || 'tide', dist), [A, B] = M.fighters;
  B.hp = B.hpMax = 5000; A.meter = 100;
  const P = o.dx !== undefined ? stage(M, o.dx) : null;
  if (o.pre) o.pre(M, A, B, P);
  if (C.moves[id].air) air(A, o.y);
  startMove(M, A, id, 0);
  const out = { M, A, B, hits: [], frames: [], dmg: 0, ev: [] };
  for (let i = 0; i < (o.n || 140); i++) {
    S.stepMatch(M, [0, o.block ? I.BLOCK : 0]);
    for (const e of M.events) { out.ev.push(Object.assign({}, e)); if ((e.type === 'hit' || e.type === 'cineHit') && e.slot === 0) { out.hits.push(e); out.frames.push(A.mf); } }
  }
  out.dmg = 5000 - B.hp;
  return out;
}

// ---------- identidade ----------
const FULL = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const DOLL20 = ['L1', 'L2', 'H', 'HF', 'HU', 'LF', 'LU', 'LD', 'LB', 'LF2', 'LD2', 'LU2', 'LB2', 'JL', 'JH', 'JLD', 'JHD', 'SN', 'SU', 'JS'];
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('identidade: motor 4.5, 49 golpes com nome, frases, 20 golpes do boneco, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.short, 'MARIONETE'); assert.equal(C.glyph, '傀'); assert.equal(C.rig.weapon, 'puppet');
  assert.ok(!/motor/i.test(C.desc), 'a descrição não fala em motor');
  assert.deepEqual(Object.keys(C.moves).sort(), FULL.slice().sort());
  for (const id of FULL) assert.ok(C.moves[id].name && C.moves[id].name.length > 2, id);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 10, `desc de ${id}`);
  assert.deepEqual(Object.keys(C.moves).filter(id => C.moves[id].mrnDoll).sort(), DOLL20.slice().sort());
  const st = C.stats;
  // (vida: 900 na ficha, 1000 pelo equilíbrio — out/porte45/puppeteer/equilibrio.mjs)
  assert.deepEqual([st.hp, st.walkF, st.walkB, st.run, st.jumpV, st.jump2V, st.gravity, st.fallMax, st.maxJumps, st.airDashes, st.weight], [1000, 250, 230, 590, 1300, 1040, 3200, 1500, 2, 1, 0.9]);
  assert.equal(C.look.accent, '#b48cff');
  const rig = read('src/fighters/draw-puppeteer-rig.js');
  assert.match(rig, /new PhysRope\(MRN_ROPE_N/); assert.match(rig, /class MrnDollView/); assert.match(rig, /extends KairosBody/);
  assert.doesNotMatch(rig, /OrbitSwarm\(/, 'sem enxame em órbita');
  assert.equal(C.look.cloth.length, 3, 'duas caudas e a cortina');
  assert.match(read('src/fighters/draw-puppeteer-motion.js'), /defineMotion\('puppeteer', \{/);
  assert.match(read('src/fx/puppeteer.js'), /Kairos\.defineKind\('mrnLasca'/);
  // prender é do Carcereiro: nenhum golpe prende, e o lutador não reage ao tranco
  for (const id of FULL) for (const h of C.moves[id].hits) assert.ok(!h.bind && !h.bindLen && !h.unblock, `${id}: sem bind e sem imbloqueável`);
  for (const k in MRN_HITS) assert.ok(!MRN_HITS[k].bind && !MRN_HITS[k].unblock, k);
  assert.equal(C.onTaut, undefined); assert.equal(C.absorbHit, undefined);
});

// ---------- os 49 golpes ----------
test('na mão: cada golpe de início direto acerta o rival parado (a Troca de Lugar troca, sem acerto)', () => {
  const DIST = { SN: 300, X: 220, SB: 220, HB: 180, HF: 200, JSD: 20 };
  const fails = [];
  for (const id of ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'JL', 'JK', 'JH', 'SN', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X', 'LF', 'LU', 'LD', 'LB', 'KF', 'KU', 'KB', 'JLD', 'JHD', 'JKD', 'LF2', 'LD2', 'LB2', 'K2', 'KD2', 'KB2']) {
    const r = solo(id, DIST[id] || 110, { n: id === 'X' ? 420 : 120, y: id === 'JSD' ? -160 : -110 });
    if (!r.hits.length) fails.push(id);
  }
  assert.deepEqual(fails, []);
  const sw = solo('SF', 240);
  assert.equal(sw.hits.length, 0, 'a troca simples não bate');
  assert.ok(sw.A.x > sw.B.x, 'o mestre passou para o outro lado');
  const P = mrnDollOf(sw.M, sw.A);
  assert.ok(P && P.x < sw.B.x, 'o boneco ficou do lado de cá: o rival está no meio');
});

function string(first, p2, dist, o = {}) {
  const M = S.createMatch({ p1: 'puppeteer', p2, seed: 3, skipIntro: true }), [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  if (o.dx !== undefined) { A.x = B.x - o.far; stage(M, o.dx); }
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const per = {}, x0 = Math.sign(B.x - A.x);
  let fin = false, last = null, lastT = 0;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && !fin ? bit : 0), 0]);
    if (A.mv === FIN[first]) fin = true;
    for (const e of M.events) if (e.type === 'hit' && e.slot === 0) { const id = e.mv; per[id] = (per[id] || 0) + 1; last = e; lastT = i; }
  }
  return { M, A, B, per, fin, flipped: Math.sign(B.x - A.x) !== x0, last, lastT };
}
test('as dez sequências chegam ao combo fluido contra tide, koi e kane, com todos os acertos do combo; ← termina do outro lado', () => {
  const fails = [];
  for (const p2 of RIVALS) for (const dist of [90, 110]) for (const first in FIN) {
    const r = string(first, p2, dist), fin = FIN[first], mv = C.moves[fin];
    if (!r.per[first]) fails.push(`${p2} ${dist} ${first}: etapa 1 não acertou`);
    if (!r.per[NEXT[first]]) fails.push(`${p2} ${dist} ${NEXT[first]}: etapa 2 não acertou`);
    if (!r.fin || (r.per[fin] || 0) < mv.hits.length - 1) fails.push(`${p2} ${dist} ${fin}: ${r.fin ? (r.per[fin] || 0) + '/' + mv.hits.length + ' acertos' : 'não saiu'}`);
    else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${fin}: não trocou de lado`);
  }
  assert.deepEqual(fails, []);
});
test('combos fluidos: dano da ficha, último golpe pesa, cancelam só no supremo, e dizem onde o boneco fica', () => {
  const DMG = { LC: 124, LCF: 140, LCD: 132, LCU: 146, LCB: 150, KC: 152, KCF: 158, KCD: 144, KCU: 148, KCB: 142 };
  const END = { LC: 'hand', LCF: 'stand', LCD: 'hand', LCU: 'stand', LCB: 'stand', KC: 'home', KCF: 'stand', KCD: 'stand', KCU: 'hand', KCB: 'hand' };
  for (const id in DMG) {
    const mv = C.moves[id];
    assert.equal(mv.hits.reduce((a, h) => a + h.dmg, 0), DMG[id], id);
    assert.ok(mv.multi && mv.mrnFin && mv.cancel.length === 1 && mv.cancel[0] === 'X', id);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${id}: o último golpe pesa`);
    assert.equal(mv.mrnEnd, END[id], id);
  }
  // onde ele fica de verdade, depois do combo começado com o boneco na mão
  for (const [first, where] of [['L1', 'hand'], ['LF', 'stand'], ['LB', 'stand'], ['K', 'hand'], ['KU', 'hand']]) {
    const r = string(first, 'tide', 100);
    assert.ok(r.fin, first); if (where === 'stand') assert.ok(r.per[FIN[first]] >= 3, first);
  }
  const lcb = string('LB', 'tide', 100);
  assert.ok(lcb.flipped, 'Troca de Palco: o mestre termina do outro lado');
});
test('com o boneco no palco e o mestre longe, os combos de leve saem do lugar do boneco', () => {
  const fails = [];
  for (const first of ['L1', 'LF', 'LD', 'LU', 'LB']) {
    const r = string(first, 'tide', 0, { dx: -50, far: 380 }), fin = FIN[first];
    if (!r.fin || (r.per[fin] || 0) < 3) fails.push(`${fin}: ${r.fin ? r.per[fin] : 'não saiu'} (${JSON.stringify(r.per)})`);
  }
  assert.deepEqual(fails, []);
});

test('no palco: os 20 golpes do boneco acertam do lugar dele, e o empurrão sai para longe do BONECO (não do mestre)', () => {
  const fails = [];
  for (const id of DOLL20) {
    if (id === 'JS') continue;
    // o boneco do OUTRO lado do rival: o empurrão tem de vir de lá para cá (dir −1), contra a direção mestre → rival
    const far = id === 'HF' || id === 'SN' ? 150 : id === 'SU' ? 30 : 46;
    const r = solo(id, 300, { dx: far, y: -260 });
    if (!r.hits.length) { fails.push(`${id}: não acertou`); continue; }
    if (r.hits.some(e => e.dir !== -1)) fails.push(`${id}: empurrão ${r.hits.map(e => e.dir)}`);
    if (Math.abs(r.A.x - -150) > 1 && !C.moves[id].air) fails.push(`${id}: o mestre saiu do lugar (${r.A.x})`);
  }
  assert.deepEqual(fails, []);
  // Travessia (no ar, especial): o mestre desliza pelo fio até o boneco e bate com os dois pés
  const tr = solo('JS', 400, { dx: -30, y: -220 });
  assert.ok(tr.hits.length >= 1, 'Travessia acerta');
  assert.ok(Math.abs(tr.A.x - mrnDollOf(tr.M, tr.A).x) < 140, 'o mestre chegou ao boneco');
});

// ---------- a afinação ----------
test('afinação: calculada da distância e do fio enrolado; 0 na mão, com o fio solto e com o fio cortado', () => {
  const M = match('tide', 800), [A, B] = M.fighters;
  assert.equal(mrnT(M, A), 0, 'na mão');
  const P = stage(M, -100);                       // boneco em 300, mestre em −400: d = 700 → o fio não deixa
  assert.ok(Math.abs(P.x - A.x) <= 460.01, 'o fio tem 460');
  for (const [d, T] of [[180, 0], [250, 25], [348, 60], [460, 100], [100, 0]]) { P.x = A.x + d; assert.ok(Math.abs(mrnT(M, A, P) - T) < 0.01, `d ${d}`); }
  A.mrnWind = 90; P.x = A.x + 258; assert.ok(Math.abs(mrnT(M, A, P) - 60) < 0.01, 'uma volta: Agudo a 258');
  A.mrnWind = 180; P.x = A.x + 280; assert.ok(Math.abs(mrnT(M, A, P) - 100) < 0.01, 'duas voltas: No Limite a 280');
  A.mrnWind = 0; P.x = A.x + 400;
  A.mrnLoose = 30; assert.equal(mrnT(M, A, P), 0, 'fio solto'); A.mrnLoose = 0;
  A.mrnCut = 1; assert.equal(mrnT(M, A, P), 0, 'fio cortado'); A.mrnCut = 0;
  void B;
});
test('pressa: Surdo chega 4 quadros atrasado e bate 15% mais fraco; Afinado na tabela; Agudo 3 quadros antes (preparo mínimo 3) e +2 de atordoamento', () => {
  const BITS = { LF: I.LIGHT | I.RIGHT, L1: I.LIGHT, H: I.HEAVY, LD: I.LIGHT | I.DOWN };
  // (o golpe começa por comando, dentro do passo da partida, como no jogo)
  const at = (id, d) => {
    const M = match('tide', 0), [A, B] = M.fighters;
    B.hp = B.hpMax = 5000; A.x = B.x - d; stage(M, -44);
    const out = { f: -1, e: null, stun: 0 };
    for (let i = 0; i < 40; i++) {
      S.stepMatch(M, [i === 0 ? BITS[id] : 0, 0]);
      const e = M.events.find(x => x.type === 'hit' && x.slot === 0);
      if (e && !out.e) { out.e = e; out.f = A.mf; out.stun = B.stunT; assert.equal(A.mv, id); }
    }
    return out;
  };
  // boneco a 44 do rival: d = distância mestre → rival − 44
  const surdo = at('LF', 244), afin = at('LF', 344), agudo = at('LF', 444);
  assert.equal(afin.f, 8); assert.equal(surdo.f, 12); assert.equal(agudo.f, 5);
  const lf = C.moves.LF.hits[0].dmg;
  assert.equal(afin.e.dmg, lf); assert.equal(surdo.e.dmg, Math.round(lf * 0.85)); assert.equal(agudo.e.dmg, lf);
  assert.equal(at('L1', 444).f, 3, 'Toc em Agudo: preparo mínimo de 3 (5 − 2)');
  assert.equal(at('H', 244).f, 18); assert.equal(at('H', 444).f, 11);
  assert.equal(at('LD', 444).stun - at('LD', 344).stun, 2, 'Agudo atordoa 2 a mais');
});
test('fim do fio: resolvido no mesmo quadro (o boneco é arrastado, o mestre anda a 60%); o fio enrolado encurta', () => {
  const M = match('tide', 900), [A, B] = M.fighters;
  const P = stage(M, 0); P.x = A.x + 440; S.stepMatch(M, [0, 0]);
  let dragged = 0;
  // (36 quadros: aos 45 No Limite o fio cortaria)
  for (let i = 0; i < 36; i++) {
    S.stepMatch(M, [I.LEFT, 0]);
    assert.ok(Math.abs(P.x - A.x) <= 460.01, `quadro ${i}: ${Math.abs(P.x - A.x)}`);
    if (P.mode === 'drag' && Math.abs(P.x - A.x) > 459.9) { dragged++; assert.equal(A.moveK, 0.6); }
  }
  assert.ok(dragged > 20, 'foi arrastado');
  for (let i = 0; i < 6; i++) S.stepMatch(M, [I.RIGHT, 0]);
  assert.equal(P.mode, 'drag', 'ainda sem agir logo depois de parar');
  for (let i = 0; i < 6; i++) S.stepMatch(M, [0, 0]);
  assert.equal(P.mode, 'stand', 'oito quadros depois de parar, volta a agir');
  assert.equal(A.moveK, 1);
  A.mrnWind = 90; S.stepMatch(M, [0, 0]);
  assert.ok(Math.abs(P.x - A.x) <= 370.01, 'com uma volta enrolada o fio tem 370');
  void B;
});
test('Afinar o Fio: +90 por volta (até 180), bate de perto e tem recarga; vale também na mão', () => {
  const r = solo('HD', 110);
  assert.equal(r.A.mrnWind, 90); assert.equal(r.hits.length, 1); assert.equal(r.hits[0].dmg, 30);
  assert.ok(C.moves.HD.cd === 40 && C.moves.HD.s === 12 && C.moves.HD.total === 28);
  r.A.cd.HD = 0; startMove(r.M, r.A, 'HD', 0); steps(r.M, 30);
  r.A.cd.HD = 0; startMove(r.M, r.A, 'HD', 0); steps(r.M, 30);
  assert.equal(r.A.mrnWind, 180, 'duas voltas no máximo');
});

// ---------- Pinça, Descarga, fio solto ----------
// mestre em ax, rival em 40, boneco em 100 (o rival no meio) ou em −20 (do lado do mestre)
function discharge(ax, pinch, o = {}) {
  return solo(o.id || 'H', 0, Object.assign({ pre: (M, A, B, P) => { B.x = 40; A.x = ax; P.x = pinch ? 100 : -20; if (!pinch) A.x = ax + 0; }, dx: 0, n: 40 }, o));
}
test('Descarga: só em Agudo e só nos golpes pesados do boneco; +20% de dano e +4 de atordoamento; gasta a afinação (fio solto 60 a 120)', () => {
  const afin = discharge(-200, true);                 // d = 300 → T 43
  assert.equal(afin.hits[0].dmg, 72); assert.equal(afin.A.mrnLoose, 0);
  assert.ok(!afin.ev.some(e => e.type === 'mrnDescarga'));
  const agudo = discharge(-300, true);                // d = 400 → T 79
  assert.equal(agudo.hits[0].dmg, Math.round(72 * 1.2));
  const d = agudo.ev.find(e => e.type === 'mrnDescarga');
  assert.ok(d && d.pin === 1 && d.lim === 0, 'descarga em pinça');
  const loose = agudo.ev.find(e => e.type === 'mrnSolto');
  assert.equal(loose.t, 60 + Math.round(d.T * 0.6));
  assert.ok(loose.t >= 60 && loose.t <= 120);
  assert.equal(mrnT(agudo.M, agudo.A), 0, 'solto: T vale 0');
  // golpe leve em Agudo não descarrega
  const leve = discharge(-300, true, { id: 'L1' });
  assert.equal(leve.hits[0].dmg, C.moves.L1.hits[0].dmg); assert.equal(leve.A.mrnLoose, 0);
  // sem duas seguidas: com o fio solto, o pesado seguinte sai sem bônus
  const M = agudo.M, A = agudo.A;
  steps(M, 30); startMove(M, A, 'HF', 0);
  const ev = steps(M, 40);
  assert.ok(!ev.some(e => e.type === 'mrnDescarga'), 'fio solto não descarrega');
});
test('Pinça racha a guarda: g ×3 só com o rival no meio; No Limite, quebra; nada do boneco é imbloqueável', () => {
  const stam = r => 100 - r.B.stamina;
  const fora = discharge(-420, false, { block: true, n: 16 });        // boneco em −20: d = 400 (Agudo), rival fora do meio
  const dentro = discharge(-300, true, { block: true, n: 16 });       // rival no meio, T 79
  assert.ok(fora.ev.some(e => e.type === 'block') && dentro.ev.some(e => e.type === 'block'), 'o rival defende o golpe do boneco');
  assert.ok(!fora.ev.some(e => e.type === 'guardBreak') && !dentro.ev.some(e => e.type === 'guardBreak'));
  assert.ok(stam(dentro) > stam(fora) * 2.4, `guarda rachada: ${stam(dentro)} contra ${stam(fora)}`);
  const limite = discharge(-360, true, { block: true, n: 16 });       // d = 460 → T 100
  assert.ok(limite.ev.some(e => e.type === 'guardBreak'), 'No Limite em Pinça, quebra a guarda');
  const limFora = discharge(-480, false, { block: true, n: 16 });     // No Limite sem Pinça: só bloqueia
  assert.ok(!limFora.ev.some(e => e.type === 'guardBreak'));
  // bloqueado também gasta
  assert.ok(dentro.A.mrnLoose > 0, 'a Descarga bloqueada gasta a afinação');
});

// ---------- fio cortado ----------
// o rival (em bx) bate no boneco, que está 56 à frente dele, do lado do mestre
function strike(d, o = {}) {
  const M = match('tide', 0), [A, B] = M.fighters;
  B.x = 200; A.x = B.x - 56 - d; B.face = -1;
  const P = stage(M, -56);
  if (o.pre) o.pre(M, A, B, P);
  const ev = steps(M, 40, 0, i => (i === 0 ? I.LIGHT : 0));
  return { M, A, B, P, ev };
}
test('o boneco apanha: com T < 60 é empurrado 120 e fica 30 quadros sem agir; em Agudo o fio corta', () => {
  const low = strike(300);                              // T 43
  assert.ok(low.ev.some(e => e.type === 'mrnClack'), 'apanhou');
  assert.equal(low.A.mrnCut, 0);
  assert.ok(Math.abs(low.P.x - (144 - 120)) < 1, `empurrado 120: ${low.P.x}`);
  const M2 = match('tide', 0), [A2, B2] = M2.fighters; B2.x = 200; A2.x = -156; B2.face = -1;
  const P2 = stage(M2, -56);
  steps(M2, 12, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(P2.stun > 0, 'atordoado');
  const before = M2.fighters[0].st;
  steps(M2, 6, i => (i === 0 ? I.LIGHT : 0));
  assert.notEqual(M2.fighters[0].st, 'attack', `boneco ocupado não recebe ordem (${before})`);
  const hi = strike(400);                               // T 79
  assert.equal(hi.A.mrnCut, 1, 'cortou');
  assert.equal(hi.P.mode, 'heap');
  assert.ok(hi.ev.some(e => e.type === 'mrnCorta' && e.why === 'golpe'));
  assert.equal(hi.A.hp, hi.A.hpMax, 'o mesmo golpe não tocou no mestre');
});
test('fio cortado: sobram chutes, defesa e o ↓ especial (Reatar, 30 quadros); volta ao passar a menos de 70 do boneco ou sozinho aos 420', () => {
  const { M, A, B, P } = strike(400);
  assert.equal(A.mrnCut, 1);
  steps(M, 30);
  for (const bits of [I.LIGHT, I.HEAVY, I.SPECIAL, I.SPECIAL | I.RIGHT, I.SPECIAL | I.LEFT, I.HEAVY | I.DOWN, I.SUPER]) {
    A.meter = 100;
    steps(M, 3, i => (i === 0 ? bits : 0));
    assert.notEqual(A.st, 'attack', `cortado recusa ${bits}`);
    steps(M, 8);
  }
  steps(M, 2, i => (i === 0 ? I.KICK : 0));
  assert.equal(A.mv, 'K', 'chute sai');
  steps(M, 40);
  // Reatar: 30 quadros, sem invulnerabilidade; o boneco se levanta onde está
  const x = P.x;
  steps(M, 2, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(A.mv, 'SD');
  let inv = 0;
  for (let i = 0; i < 27; i++) { S.stepMatch(M, [0, 0]); if (A.inv > 0) inv++; assert.equal(A.mrnCut, 1, `ainda cortado no quadro ${A.mf}`); }
  assert.equal(inv, 0, 'exposto');
  steps(M, 4);
  assert.equal(A.mrnCut, 0); assert.equal(P.mode, 'stand'); assert.equal(P.x, x);
  // apanhar o boneco caído
  const c2 = strike(400);
  steps(c2.M, 30);
  let k = 0;
  while (c2.A.mrnCut && k++ < 200) S.stepMatch(c2.M, [I.RIGHT, 0]);
  assert.equal(c2.A.mrnCut, 0, 'apanhou o boneco');
  assert.equal(mrnDollOf(c2.M, c2.A), null, 'de volta na mão');
  // sozinho aos 420
  const c3 = strike(400);
  const cutAt = c3.ev.find(e => e.type === 'mrnCorta').at;
  steps(c3.M, 420 - (40 - cutAt) - 2);
  assert.equal(c3.A.mrnCut, 1);
  steps(c3.M, 6);
  assert.equal(c3.A.mrnCut, 0, 'reatou sozinho'); assert.equal(c3.P.mode, 'stand');
  void B;
});
test('45 quadros seguidos No Limite cortam o fio; o mestre apanhar NÃO corta (o boneco só murcha 30 quadros)', () => {
  const M = match('tide', 900), [A, B] = M.fighters;
  const P = stage(M, 0); P.x = A.x + 460;
  const ev = steps(M, 50);
  const cut = ev.find(e => e.type === 'mrnCorta');
  assert.ok(cut && cut.why === 'limite', 'cortou por tempo No Limite');
  assert.ok(cut.at >= 43 && cut.at <= 46, `aos 45 quadros (${cut.at})`);
  // afrouxar antes zera a conta
  const M2 = match('tide', 900), A2 = M2.fighters[0];
  const P2 = stage(M2, 0); P2.x = A2.x + 460;
  steps(M2, 30); P2.x = A2.x + 430; steps(M2, 2); P2.x = A2.x + 460; steps(M2, 30);
  assert.equal(A2.mrnCut, 0);
  // o mestre apanha com o boneco afinado no palco
  const M3 = match('tide', 110), [A3] = M3.fighters;
  const P3 = stage(M3, 250);                              // boneco 250 além do rival: d = 360, T 64
  assert.ok(mrnT(M3, A3, P3) >= 60);
  const hp = A3.hp;
  steps(M3, 30, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(A3.hp < hp, 'o mestre apanhou');
  assert.equal(A3.mrnCut, 0, 'não cortou'); assert.ok(A3.mrnSag > 0, 'o boneco murcha'); assert.equal(P3.mode, 'stand');
  // No Limite e apanhando (e murcho depois), a conta dos 45 para onde está
  const M4 = match('tide', 120), [A4] = M4.fighters, P4 = stage(M4, 0); P4.x = A4.x + 460;
  let hurt = 0;
  for (let i = 0; i < 50; i++) { S.stepMatch(M4, [0, i === 0 ? I.HEAVY : 0]); if (!hurt && A4.st === 'hitstun') { hurt = 1; A4.mrnLimT = 40; } }
  assert.ok(hurt && mrnT(M4, A4, P4) >= 99.5 && A4.mrnLimT === 40 && A4.mrnCut === 0, `apanhando No Limite a conta parou (${A4.mrnLimT})`);
  void B;
});
test('aparar um golpe do boneco atordoa o MESTRE por 34 quadros, de longe', () => {
  const M = match('tide', 400), [A, B] = M.fighters;
  stage(M, -44);
  startMove(M, A, 'L1', 0);
  const ev = steps(M, 12, 0, i => (i >= 2 ? I.BLOCK : 0));
  assert.ok(ev.some(e => e.type === 'parry' && e.slot === 1), 'o rival aparou');
  assert.equal(A.st, 'parried'); assert.equal(A.stunT, 34);
  assert.ok(Math.abs(A.x - B.x) > 300, 'o mestre estava longe');
});

// ---------- especiais ----------
test('Boneco Lançado: voa 12 quadros a 1300 u/s e fica de pé onde o voo acaba; acertando, quica 50 para trás e fica', () => {
  const miss = solo('SN', 900, { n: 60 }), P = mrnDollOf(miss.M, miss.A);
  assert.equal(miss.hits.length, 0);
  assert.ok(P && P.mode === 'stand' && P.y === 0);
  assert.ok(Math.abs(P.x - (-450 + 50 + 260)) < 14, `≈ 310 à frente: ${P.x - -450}`);
  assert.deepEqual([C.moves.SN.s], [11]);
  const hit = solo('SN', 300, { n: 60 }), Q = mrnDollOf(hit.M, hit.A);
  assert.equal(hit.hits[0].dmg, 34);
  assert.ok(Q && Q.mode === 'stand' && Q.x < hit.B.x, 'ficou no palco, do lado de cá');
  // nunca há dois: com o boneco no palco, o especial vira Cabeçada (salta até 160 para o rival)
  const cab = solo('SN', 500, { dx: -170, n: 40 });
  assert.equal(cab.M.projectiles.filter(p => p.type === 'mrnDoll').length, 1);
  assert.equal(cab.hits.length, 1);
});
test('Troca de Lugar: 6 quadros, invulnerável do 4 ao 10, recarga 50; em Agudo vira Estilingue (os dois se cruzam batendo e gasta)', () => {
  const M = match('tide', 500), [A, B] = M.fighters;
  const P = stage(M, -150);                               // d = 350 − ... mestre −250, boneco 100: d 350 → T 61
  P.x = A.x + 300;                                        // T 43: troca simples
  const ax = A.x, px = P.x;
  startMove(M, A, 'SF', 0);
  const ev = steps(M, 30);
  assert.ok(Math.abs(A.x - px) < 2 && Math.abs(P.x - ax) < 2, `trocaram: ${A.x} ${P.x}`);
  assert.equal(hitsOf(ev).length, 0);
  assert.equal(C.moves.SF.inv.join(), '4,10'); assert.equal(C.moves.SF.cd, 50);
  assert.equal(A.st === 'attack', false, 'a troca simples termina cedo');
  // Estilingue: rival no meio, T 79
  const M2 = match('tide', 0), [A2, B2] = M2.fighters;
  B2.x = 0; A2.x = -200; B2.hp = B2.hpMax = 5000;
  const P2 = stage(M2, 200);
  assert.ok(mrnT(M2, A2, P2) >= 60);
  startMove(M2, A2, 'SF', 0);
  const ev2 = steps(M2, 40);
  const hs = hitsOf(ev2);
  assert.deepEqual(hs.map(e => e.dmg).sort(), [30, 40], 'o mestre (40) e o boneco (30) batem ao se cruzar');
  assert.ok(A2.x > 150 && P2.x < -150, 'cruzaram');
  assert.ok(ev2.some(e => e.type === 'mrnSolto'), 'gasta');
  void B;
});
test('Soltar o Boneco: deixa a 30, recua 200 invulnerável e termina em T 18; no palco, Dedilhar acerta dos dois lados sem gastar', () => {
  const r = solo('SD', 400, { n: 40 }), P = mrnDollOf(r.M, r.A);
  assert.ok(P && P.mode === 'stand');
  assert.ok(Math.abs(P.x - (-200 + 30)) < 1);
  assert.ok(Math.abs(Math.abs(P.x - r.A.x) - 230) < 8, `d ≈ 230: ${Math.abs(P.x - r.A.x)}`);
  assert.ok(Math.abs(mrnT(r.M, r.A, P) - 18) < 3, `T ≈ 18: ${mrnT(r.M, r.A, P)}`);
  for (const dx of [-50, 50]) {
    const d = solo('SD', 400, { dx, n: 60 });
    assert.equal(d.hits.length, 1, `Dedilhar com o boneco a ${dx}`); assert.equal(d.hits[0].dmg, 28);
    assert.equal(d.A.mrnLoose, 0, 'não gasta');
  }
  // a nota corre mais depressa no Agudo
  const n = d => solo('SD', 0, { pre: (M, A, B) => { A.x = B.x - d; }, dx: -50, n: 60 }).ev.find(e => e.type === 'mrnDedilha').n;
  assert.ok(n(430) / 380 < n(250) / 200 * 0.8, 'no Agudo a nota corre mais depressa (quadros por unidade de fio)');
});
test('Volta por Cima (três acertos, invulnerável de 1 a 5), Alçar (sobe 280, pende e cai), Recolher (24 + T · 0,2, gasta), Fisgada e Chicote', () => {
  const over = solo('SU', 110);
  assert.ok(over.hits.length >= 1 && over.hits[0].dmg === 22);
  const al = solo('SU', 400, { dx: -30, n: 60 }), P = mrnDollOf(al.M, al.A);
  assert.equal(al.hits[0].dmg, Math.round(44 * 1.2), 'Alçar em Agudo: Descarga');
  assert.ok(P.y === 0 && P.mode === 'stand', 'caiu de tamancos');
  let top = 0;
  const M = match('tide', 400), A = M.fighters[0], Q = stage(M, -200);
  startMove(M, A, 'SU', 0);
  for (let i = 0; i < 45; i++) { S.stepMatch(M, [0, 0]); top = Math.min(top, Q.y); }
  assert.equal(top, -280);
  const rec = solo('SB', 0, { pre: (M, A, B, P) => { A.x = -300; B.x = 0; P.x = 100; }, dx: 0, n: 50 });
  assert.equal(rec.hits.length, 1);
  assert.equal(rec.hits[0].dmg, 24 + Math.round(79 * 0.2) + (rec.hits[0].dmg > 40 ? 0 : 0));
  assert.equal(rec.hits[0].dir, -1, 'empurra o rival para o lado do mestre');
  assert.equal(mrnDollOf(rec.M, rec.A), null, 'voltou para a mão');
  assert.ok(rec.A.mrnLoose > 0, 'gasta');
  const fis = solo('SB', 240, { n: 60 });
  assert.equal(fis.hits[0].dmg, 22);
  assert.ok(Math.abs(fis.B.x - fis.A.x) < 150, 'a Fisgada puxa');
  const ch = solo('HB', 0, { pre: (M, A, B, P) => { A.x = -150; B.x = 0; P.x = 200; }, dx: 0, n: 50 });
  assert.deepEqual(ch.hits.map(e => e.dmg), [C.moves.HB.hits[0].dmg, 26], 'o estalo e a Chamada às costas');
  assert.ok(Math.abs(mrnDollOf(ch.M, ch.A).x - 50) < 60, 'o boneco saltou para 50 atrás do rival');
  const gan = solo('JSD', 300, { dx: -20, y: -260, n: 60 });
  assert.ok(gan.hits.some(e => e.dmg === 30), 'Gangorra: o boneco sobe batendo');
});
// ---------- cruzado com o Carcereiro (infernal, já pronto): a simulação dele entra no mesmo pacote ----------
const SX = loadPorte('puppeteer', porteFiles('infernal').filter(f => /^src\/(fighters|moves)\/infernal(-[a-z]+)?\.js$/.test(f)).map(read).join('\n;\n'));
const simX = n => SX.CHARS.puppeteer.onTick.constructor(`return ${n}`)(), spawnX = simX('mrnSpawn'), tX = simX('mrnT');
function goX(M, slot, n, fb = () => 0, kb = () => 0, each = () => {}) {
  const ev = [];
  for (let i = 0; i < n; i++) { const a = [0, 0]; a[slot] = fb(i); a[1 - slot] = kb(i); SX.stepMatch(M, a); ev.push(...M.events); each(i); }
  return ev;
}
// o Carcereiro fisga de verdade (Gancho, a 420) o Mestre no slot pedido
function presoX(slot) {
  const M = SX.createMatch({ p1: slot ? 'infernal' : 'puppeteer', p2: slot ? 'puppeteer' : 'infernal', seed: 3, skipIntro: true });
  const F = M.fighters[slot], K = M.fighters[1 - slot], s = slot ? -1 : 1;
  F.x = -210 * s; K.x = 210 * s; F.face = s; K.face = -s; SX.stepMatch(M, [0, 0]);
  const ev = goX(M, slot, 60, () => 0, i => (i === 0 ? SX.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'crcBind') && F.boundT > 0 && F.boundBy === K.slot, `slot ${slot}: o Gancho prendeu o Mestre`);
  return { M, F, K, s };
}
test('cruzado com o Carcereiro, nos dois slots: preso no grilhão, Troca, Estilingue, Travessia e o salto do Soltar param no comprimento da corrente; o boneco que acerta quem prendeu solta o Mestre; ele não prende ninguém', () => {
  const far = (slot, id, setup, o = {}) => {
    const { M, F, K, s } = presoX(slot);
    setup(M, F, K, s);
    let d = 0;
    if (o.air) { F.y = -160; F.vy = -100; F.st = 'air'; F.jumps = 1; }
    SX.startMoveForTest(M, F, id, 0);
    const ev = goX(M, slot, 40, () => 0, () => 0, () => { if (F.boundT > 0) d = Math.max(d, Math.abs(F.x - K.x)); });
    assert.ok(d <= F.boundLen + 0.5 && F.boundT > 0, `slot ${slot} ${id}: ${d.toFixed(1)} com a corrente de ${F.boundLen}`);
    assert.equal(K.boundT, 0, 'o Mestre não prende');
    return { M, F, K, ev };
  };
  for (const slot of [0, 1]) {
    // o boneco atrás do mestre, além do alcance da corrente (a Troca e a Travessia com o fio solto: T 0)
    far(slot, 'SF', (M, F, K, s) => { spawnX(M, F, K, F.x - s * 330, 0, 'stand'); F.mrnLoose = 200; SX.stepMatch(M, [0, 0]); });
    far(slot, 'SF', (M, F, K, s) => { const P = spawnX(M, F, K, F.x - s * 380, 0, 'stand'); SX.stepMatch(M, [0, 0]); assert.ok(tX(M, F, P) >= 60, 'Estilingue'); });
    far(slot, 'JS', (M, F, K, s) => { F.x = K.x - s * 250; SX.stepMatch(M, [0, 0]); spawnX(M, F, K, F.x - s * 200, 0, 'stand'); F.mrnLoose = 200; SX.stepMatch(M, [0, 0]); }, { air: true });
    far(slot, 'SD', (M, F, K, s) => { F.x = K.x - s * 250; SX.stepMatch(M, [0, 0]); });
    // o Lasca no palco bate no Carcereiro de longe: quem prendeu apanhou, a corrente solta (regra do motor)
    const { M, F, K, s } = presoX(slot);
    spawnX(M, F, K, K.x - s * 40, 0, 'stand'); SX.stepMatch(M, [0, 0]);
    SX.startMoveForTest(M, F, 'L1', 0);
    const ev = goX(M, slot, 20);
    assert.ok(ev.some(e => e.type === 'mrnBate' && e.r === 'hit') && ev.some(e => e.type === 'unbind') && F.boundT === 0, `slot ${slot}: o boneco soltou o Mestre`);
  }
  for (const id in SX.CHARS.puppeteer.moves) for (const h of SX.CHARS.puppeteer.moves[id].hits) assert.ok(!h.bind && !h.bindLen, `${id} não prende`);
  assert.equal(SX.CHARS.puppeteer.onTaut, undefined);
});

// ---------- supremo ----------
test('supremo O Títere: precisa de barra e de fio inteiro; 270 de dano (20 + 94 + 56 + 100); termina com o boneco na mão', () => {
  const M = match('tide', 220), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100; A.mrnWind = 90;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 600; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  assert.ok(cine, 'houve cinemática');
  assert.equal(3000 - B.hp, 270);
  assert.deepEqual(ev.filter(e => e.type === 'cineHit').map(e => e.dmg), [16, 16, 18, 20, 24, 28, 28]);
  assert.equal(S.CHARS.puppeteer.moves.X.hits[0].cine, 'mrnTitere');
  assert.equal(mrnDollOf(M, A), null); assert.equal(A.mrnWind, 0); assert.equal(A.mrnLoose, 0);
  for (const n of ['mrnXPano', 'mrnXAta', 'mrnXDanca', 'mrnXLasca', 'mrnXTesoura']) assert.ok(ev.some(e => e.type === 'cinefx' && e.name === n), n);
  const M2 = match('tide', 220);
  steps(M2, 40, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M2.cine, 'sem barra, nada');
});
test('supremo: o bônus da afinação (T / 5, até 20) é guardado no acerto de abertura e pago na cena, mesmo com o boneco apagado pelo motor', () => {
  const M = match('tide', 220), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  const P = stage(M, 180);                                 // boneco além do rival: d = 400 → T 79
  let cine = false, gone = false, T = 0, bonus = 0;
  for (let i = 0; i < 600; i++) {
    if (!M.cine && mrnDollOf(M, A)) T = mrnT(M, A, P);     // a afinação no último quadro antes da cena
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    for (const e of M.events) if (e.type === 'mrnXBonus') bonus = e.dmg;
    if (M.cine) { cine = true; if (!mrnDollOf(M, A)) gone = true; }
    if (cine && !M.cine) break;
  }
  assert.ok(cine && gone, 'o motor apaga a entidade na cena');
  assert.ok(bonus >= 14 && bonus <= 20 && Math.abs(bonus - Math.floor(T / 5)) <= 1, `bônus ${bonus} com T ${T}`);
  assert.equal(3000 - B.hp, 270 + bonus);
  assert.equal(A.mrnXBonus, 0);
});

// ---------- simetria, espelho, determinismo ----------
test('espelho: dois golpes remotos no mesmo quadro trocam, e um boneco nunca acerta o outro', () => {
  const M = S.createMatch({ p1: 'puppeteer', p2: 'puppeteer', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -200; B.x = 200; S.stepMatch(M, [0, 0]);
  const PA = mrnSpawn(M, A, B, 150, 0, 'stand'), PB = mrnSpawn(M, B, A, -150, 0, 'stand');
  S.stepMatch(M, [0, 0]);
  const ev = steps(M, 20, i => (i === 0 ? I.LIGHT : 0), i => (i === 0 ? I.LIGHT : 0));
  const hs = ev.filter(e => e.type === 'hit');
  assert.equal(hs.length, 2, 'os dois acertam');
  assert.equal(hs[0].at, hs[1].at, 'no mesmo quadro');
  assert.equal(hs[0].dmg, hs[1].dmg);
  assert.equal(A.hp, B.hp);
  assert.ok(!ev.some(e => e.type === 'mrnClack' || e.type === 'mrnCorta'), 'nenhum boneco apanhou do outro');
  assert.equal(A.st, B.st);
  void PA; void PB;
});
test('a Tamancada carregada do boneco no palco, sozinha (contra Kane parado): a carga vale em toda nota, inclusive em Agudo, onde o boneco bate no quadro da soltura', () => {
  // [nota, distância, [sem carga, carga 1, carga 2]]: Surdo ×0,85; Afinado 72 / 86 / 104 (o `ch`); Agudo ×1,2 (Descarga)
  for (const [nota, dist, want] of [['Surdo', 260, [61, 73, 88]], ['Afinado', 340, [72, 86, 104]], ['Agudo', 420, [86, 103, 125]]]) {
    [1, 30, 60].forEach((hold, k) => {
      for (const block of [0, 1]) {
        if (block && !(nota === 'Agudo' && k === 2)) continue;
        const M = S.createMatch({ p1: 'puppeteer', p2: 'kane', seed: 3, skipIntro: true }), [A, B] = M.fighters;
        A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; B.hp = 3000; S.stepMatch(M, [0, 0]);
        mrnSpawn(M, A, B, B.x - 60, 0, 'stand'); S.stepMatch(M, [0, 0]);
        const ev = steps(M, 80, i => (i < hold ? I.HEAVY : 0), block ? I.BLOCK : 0);
        const h = ev.find(e => e.type === 'hit' && e.slot === 0);
        if (block) assert.ok(ev.some(e => e.type === 'guardBreak'), 'carga cheia em Agudo quebra a guarda');
        else assert.equal(h && h.dmg, want[k], `${nota}, segurando ${hold}`);
      }
    });
  }
});
test('espelho: a Tamancada carregada troca igual nas duas ordens dos bonecos e num espelho natural; no empate de x, o lado não pende para a direita', () => {
  // bonecos postos à mão, nas duas ordens da lista; Afinado e Agudo (Descarga), segurando o pesado 30 quadros
  for (const [half, doll] of [[170, 120], [200, 150]]) for (const order of ['AB', 'BA']) {
    const M = S.createMatch({ p1: 'puppeteer', p2: 'puppeteer', seed: 5, skipIntro: true }), [A, B] = M.fighters;
    A.x = -half; B.x = half; A.face = 1; B.face = -1; A.hp = B.hp = 3000; S.stepMatch(M, [0, 0]);
    if (order === 'AB') { mrnSpawn(M, A, B, doll, 0, 'stand'); mrnSpawn(M, B, A, -doll, 0, 'stand'); } else { mrnSpawn(M, B, A, -doll, 0, 'stand'); mrnSpawn(M, A, B, doll, 0, 'stand'); }
    S.stepMatch(M, [0, 0]);
    const hs = steps(M, 70, i => (i < 30 ? I.HEAVY : 0), i => (i < 30 ? I.HEAVY : 0)).filter(e => e.type === 'hit');
    // Afinado: 72 · 1,2 (carga 1) = 86; Agudo: 86 · 1,2 (Descarga) · 1,2 (contragolpe: o outro ainda está no preparo) = 124
    const want = half === 170 ? 86 : 124;
    assert.ok(hs.length === 2 && hs[0].at === hs[1].at && hs[0].dmg === want && hs[1].dmg === want && A.hp === B.hp, `±${half} ${order}: ${hs.map(e => e.dmg)}`);
  }
  // espelho natural: os dois lançam o boneco no mesmo quadro (o do slot 0 nasce antes) e seguram o pesado juntos
  const M = S.createMatch({ p1: 'puppeteer', p2: 'puppeteer', seed: 5, skipIntro: true }), [A, B] = M.fighters;
  A.x = -215; B.x = 215; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
  steps(M, 70, i => (i === 0 ? I.SPECIAL : 0), i => (i === 0 ? I.SPECIAL : 0)); A.hp = B.hp = 3000;
  const hs = steps(M, 70, i => (i < 30 ? I.HEAVY : 0), i => (i < 30 ? I.HEAVY : 0)).filter(e => e.type === 'hit');
  assert.ok(hs.length === 2 && hs[0].dmg === 86 && hs[1].dmg === 86 && A.hp === B.hp, `natural: ${hs.map(e => e.slot + '→' + e.dmg)}`);
  // o rival encurralado com o boneco no mesmo x, nas duas paredes: o mesmo lance, espelhado
  const wall = side => {
    const W = S.createMatch({ p1: 'puppeteer', p2: 'kane', seed: 3, skipIntro: true }), [F, K] = W.fighters, lim = ARENA_LIM();
    F.x = side * (lim - 320); K.x = side * lim; F.face = side; K.face = -side; K.hp = 3000; S.stepMatch(W, [0, 0]);
    const P = mrnSpawn(W, F, K, K.x, 0, 'stand'); S.stepMatch(W, [0, 0]);
    for (let i = 0; i < 40; i++) S.stepMatch(W, [i === 0 ? I.HEAVY : 0, 0]);
    return { dmg: 3000 - K.hp, kx: K.x * side, face: P.face * side };
  };
  assert.deepEqual(wall(1), wall(-1));
});
// a mesma partida roteirizada com ele no slot 0 e no slot 1 (posições e comandos espelhados)
function mirrored(slot, script) {
  const M = S.createMatch({ p1: slot ? 'tide' : 'puppeteer', p2: slot ? 'puppeteer' : 'tide', seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], sg = slot ? -1 : 1;
  A.x = -220 * sg; B.x = 220 * sg; A.face = sg; B.face = -sg;
  S.stepMatch(M, [0, 0]);
  const flip = bits => (slot ? (bits & ~(I.LEFT | I.RIGHT)) | (bits & I.LEFT ? I.RIGHT : 0) | (bits & I.RIGHT ? I.LEFT : 0) : bits);
  const out = [];
  for (let i = 0; i < script.length; i++) {
    const [a, b] = script[i];
    S.stepMatch(M, slot ? [flip(b), flip(a)] : [a, b]);
    const P = mrnDollOf(M, A);
    out.push([Math.round(A.x * sg * 100), Math.round(B.x * sg * 100), A.hp, B.hp, Math.round(mrnT(M, A) * 100), P ? Math.round(P.x * sg * 100) : null, P ? P.mode : 'mão', A.mrnLoose, A.mrnCut, A.st, B.st]);
  }
  return out;
}
test('simetria: a mesma partida espelhada dá o mesmo resultado com ele no slot 0 e no slot 1', () => {
  const sc = [];
  const add = (n, a = 0, b = 0) => { for (let i = 0; i < n; i++) sc.push([i === 0 ? a : (a & (I.LEFT | I.RIGHT | I.BLOCK)), i === 0 ? b : (b & (I.LEFT | I.RIGHT | I.BLOCK))]); };
  add(40, I.SPECIAL); add(50, I.LEFT); add(20, I.LIGHT); add(30, I.HEAVY | I.DOWN); add(40, 0, I.RIGHT); add(30, I.HEAVY); add(30, I.LIGHT | I.RIGHT);
  add(40, I.SPECIAL | I.DOWN); add(40, I.LEFT, I.RIGHT); add(30, I.SPECIAL | I.RIGHT); add(30, I.HEAVY | I.LEFT); add(20, 0, I.LIGHT); add(40, I.SPECIAL | I.LEFT); add(60, I.KICK, I.HEAVY);
  const a = mirrored(0, sc), b = mirrored(1, sc);
  assert.ok(a.some(r => r[6] !== 'mão'), 'o boneco foi ao palco');
  assert.ok(a.some(r => r[4] > 0), 'a afinação andou');
  for (let i = 0; i < a.length; i++) assert.deepEqual(a[i], b[i], `quadro ${i}`);
});
function trace(p1, p2, seed, l1, l2) {
  const out = [];
  const slot = p1 === 'puppeteer' ? 0 : 1;
  const r = playMatch(S, { p1, p2, seed, l1, l2, onFrame: M => { const F = M.fighters[slot], P = mrnDollOf(M, F); out.push(Math.round(mrnT(M, F) * 100), P ? Math.round(P.x) : 0, F.mrnLoose | 0, F.mrnCut | 0); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma luta e a mesma curva de afinação, nos dois slots', () => {
  const a = trace('puppeteer', 'tide', 21), b = trace('puppeteer', 'tide', 21);
  assert.equal(a.r.frames, b.r.frames); assert.equal(a.r.wins.join(), b.r.wins.join()); assert.deepEqual(a.out, b.out);
  assert.ok(a.out.some((v, i) => i % 4 === 0 && v > 0), 'a afinação andou');
  const c = trace('koi', 'puppeteer', 22), d = trace('koi', 'puppeteer', 22);
  assert.equal(c.r.frames, d.r.frames); assert.equal(c.r.wins.join(), d.r.wins.join()); assert.deepEqual(c.out, d.out);
});
test('round novo: boneco na mão, nada enrolado, nada solto, fio inteiro; a partida inteira é só dados (o replay a copia)', () => {
  const M = S.createMatch({ p1: 'puppeteer', p2: 'tide', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, cloned = 0, out = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    const P = mrnDollOf(M, A);
    if (P) out++;
    if (P && P.jobs.length && cloned < 5) { const copy = structuredClone(M); assert.equal(copy.projectiles.length, M.projectiles.length); cloned++; }
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(mrnDollOf(M, A), null); assert.equal(A.mrnWind, 0); assert.equal(A.mrnLoose, 0); assert.equal(A.mrnCut, 0);
      checked++;
    }
  }
  assert.equal(checked, 1, 'não houve segundo round');
  assert.ok(out > 0, 'o boneco foi ao palco no primeiro round');
  assert.ok(cloned > 0, 'copiou a partida com agendamentos');
});

// ---------- IA ----------
test('IA nível 4 e nível 8: partidas inteiras sem travar contra tide, koi e kane, com Descarga (critério B5 da ficha) em mais da metade delas', () => {
  // amostra fixa no molde de tools/equilibrio.mjs: cada par nos dois sentidos, estilos k % 3 e (k + 1) % 3, semente 300 + ...
  const styles = ['aggressive', 'defensive', 'chaotic'];
  for (const level of [4, 8]) {
    let used = 0, n = 0;
    for (const foe of RIVALS) for (const [p1, p2] of [['puppeteer', foe], [foe, 'puppeteer']]) for (let k = 0; k < 6; k++) {
      const side = p1 === 'puppeteer' ? 0 : 1;
      let disc = 0;
      const r = playMatch(S, { p1, p2, s1: styles[k % 3], s2: styles[(k + 1) % 3], l1: level, l2: level, seed: 300 + k * 17 + p1.length * 5 + p2.length * 3,
        onFrame: M => { for (const e of M.events) if (e.slot === side && e.type === 'mrnDescarga') disc++; } });
      assert.equal(r.M.phase, 'matchEnd', `nível ${level} contra ${foe}, lado ${side}`);
      for (const F of r.M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp));
      n++; if (disc) used++;
    }
    assert.ok(used * 2 > n, `nível ${level}: Descarga em ${used} de ${n} partidas`);
  }
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const MOVE_FILES = ['puppeteer', 'puppeteer-special', 'puppeteer-plus', 'puppeteer-combos'];
const MOVE_SRC = MOVE_FILES.map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['puppeteer', 'puppeteer-combo', 'puppeteer-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['puppeteer-rig', 'puppeteer', 'puppeteer-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-puppeteer.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\(|\['?)'(mrn\w+)'(?=[,)\]])/g).filter(n => /sfx: |Sound\.sfx\(/.test((MOVE_SRC + FX_SRC).match(new RegExp(`(sfx: |Sound\\.sfx\\()'${n}'`)) || ''))) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  }
  for (const m of FX_SRC.matchAll(/(mrn\w+): \['(mrn\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${m[2]}\\(X, t, g[,)]`).test(SFX_SRC), `som ${m[2]} de ${m[1]}`);
  for (const n of ['mrnFio', 'mrnToc', 'mrnTamanco', 'mrnGuizo', 'mrnPlanta', 'mrnTroca', 'mrnEstilingue', 'mrnDedilha', 'mrnEstalo', 'mrnCorta', 'mrnReata', 'mrnXAta', 'mrnXDanca', 'mrnXPuxa', 'mrnXTesoura', 'mrnXCorta']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(mrn\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(mrn\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(mrn\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(mrn\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.mrnTitere = {')), /\[[\w. -]+, '(mrnX\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(mrn\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  assert.ok(FX_SRC.includes('PROJ.mrnDoll.draw'), 'a entidade tem desenho (vazio: quem desenha é a vista)');
  const mo = read('src/fighters/draw-puppeteer-motion.js');
  for (const n of uniq(mo, /anim: '([\w.]+)'/g).concat(uniq(mo, /(?:rise|apex|fall|brake|pose): '(\w+)'/g), ['mrnRege', 'mrnPuxa', 'mrnOrfao', 'mrnReady'])) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
  // as reações do rival citadas na cinemática e nos combos
  for (const n of uniq(MOVE_SRC, /'(mrn(?:Strung|Dance\w+|Yanked|Unstrung|Sat))'/g)) assert.ok(S.CHARS.tide.anims[n], `reação ${n}`);
  // as poses do boneco citadas nos golpes
  const POSES = sim('MRN_DOLL_POSES');
  for (const n of uniq(MOVE_SRC + FX_SRC, /'(mrnD[A-Z]\w+)'/g)) assert.ok(POSES[n], `pose do boneco ${n}`);
});
test('a simulação não lê apresentação nem acaso; não sobrou nada do kit velho', () => {
  const src = (MOVE_SRC + read('src/fighters/puppeteer.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.', 'PoseMixer', 'KairosBody', 'SquashSpring', 'VecSpring']) assert.ok(!src.includes(bad), bad);
  const mine = src + FX_SRC + SFX_SRC + read('tools/scenarios-puppeteer.mjs');
  const old = [...new Set([...mine.matchAll(/\b(pp[A-Z]\w*|PP_[A-Z_]+|ppDoll|puppetThrow|splinterWave|soulTheatre|cineStrung\w*|woodHit|stringsCut)\b/g)].map(m => m[1]))].filter(n => n !== 'ppFitLimbs');
  assert.deepEqual(old, [], 'sobra do kit antigo');
  assert.equal(read('src/fx/puppeteer-special.js').trim(), '// aposentado (porte 4.5)');
  for (const id of ['ppDoll', 'puppetThrow', 'splinterWave']) assert.equal(S.PROJ[id], undefined, id);
});
test('nenhum global mrn/MRN declarado duas vezes nos arquivos do jogo (a página inteira é um escopo só)', () => {
  const seen = {}, dup = [];
  for (const f of [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1])) {
    for (const m of read(f).matchAll(/^(?:const|let|var|function\*?|class)\s+((?:mrn|MRN)\w*)/gm)) { if (seen[m[1]]) dup.push(`${m[1]}: ${seen[m[1]]} e ${f}`); seen[m[1]] = f; }
  }
  assert.deepEqual(dup, []);
});
test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('mrn'));
  assert.ok(names.length >= 22, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.5 }); }
  SFX.wood(X, 0, 1);   // legado em uso por fx/ninja.js
});
test('tamanho: o lutador inteiro entre 160 e 260 KB, o desenho com 26 KB ou mais, nenhum arquivo com mais de 800 linhas', () => {
  const root = new URL('../', import.meta.url);
  const files = ['fighters', 'moves', 'fx', 'audio'].flatMap(d => fs.readdirSync(new URL(`src/${d}/`, root)).filter(f => /puppeteer/.test(f)).map(f => `src/${d}/${f}`));
  let total = 0, draw = 0;
  for (const f of files) {
    const txt = read(f);
    total += Buffer.byteLength(txt);
    if (/draw-puppeteer/.test(f)) draw += Buffer.byteLength(txt);
    assert.ok(txt.split('\n').length <= 800, `${f}: ${txt.split('\n').length} linhas`);
  }
  assert.ok(total >= 160e3 && total <= 260e3, `total ${Math.round(total / 1000)} KB`);
  assert.ok(draw >= 26e3, `desenho ${Math.round(draw / 1000)} KB`);
});
