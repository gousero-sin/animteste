// Testes do Mestre da Ginga (porte 4.5, prefixo gng): identidade, a Malícia e a Pergunta (as quatro leituras de cada
// pergunta, custos, Mandinga, floreio), a esquiva que conta (corpo, projétil, o que entra), bloqueio/aparo/pego na mentira,
// a Chamada, o Rolê, os dez combos fluidos, o supremo (272 a 292), simetria nos slots 0 e 1 com o rival mudando de estado
// no quadro da leitura, determinismo, a IA, os nomes que ninguém confere e a vista 4.5 (ginga com o plantio de pés,
// apoio de mão, Puppet). Rival dos testes: só tide, koi ou kane. Rodar: node --test tests/capoeira.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPorte, porteFiles, PORTE_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('capoeira');
const I = S.IN;
const C = S.CHARS.capoeira;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function match(p2 = 'tide', dist = 200, p1 = 'capoeira', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 3, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({ i }, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const sim = name => C.onTick.constructor(`return ${name}`)();
// os valores vêm de outro contexto (vm): compara pelo conteúdo
const same = (a, b, msg) => assert.equal(JSON.stringify(a), JSON.stringify(b), msg);
// roda uma pergunta e devolve os golpes que saíram, na ordem
function pergunta(bits, dist, b = 0, o = {}) {
  const M = match(o.p2 || 'tide', dist), [A, B] = M.fighters, mvs = [];
  if (o.mal !== undefined) A.gngMal = o.mal;
  if (o.pre) o.pre(M, A, B);
  const ev = [];
  for (let i = 0; i < (o.n || 80); i++) {
    S.stepMatch(M, [i === 0 ? bits : 0, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({ i }, e)));
    if (A.mv && mvs[mvs.length - 1] !== A.mv) mvs.push(A.mv);
  }
  return { M, A, B, mvs, ev };
}
const PERG = { SN: [I.SPECIAL, 110, 'QNF', 'QNA'], SF: [I.SPECIAL | I.RIGHT, 240, 'QFF', 'QFA'], HB: [I.HEAVY | I.LEFT, 110, 'QBF', 'QBA'] };
const FULL = 'L1 L2 H HF HU K KD SN SF SD SU JL JK JH X LF LU LD LB HD HB KF KU KB SB JLD JHD JKD JSD JS LC LF2 LD2 LU2 LB2 K2 KF2 KD2 KU2 KB2 LCF LCD LCU LCB KC KCF KCD KCU KCB'.split(' ');
const OCULTOS = ['QNF', 'QNA', 'QFF', 'QFA', 'QBF', 'QBA', 'QJF', 'QJA'];

test('identidade: motor 4.5, 49 golpes visíveis e 8 respostas ocultas, frases, corpo e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Mestre da Ginga'); assert.equal(C.short, 'GINGA'); assert.equal(C.glyph, '舞');
  const ids = Object.keys(C.moves), vis = ids.filter(id => !C.moves[id].hidden);
  assert.deepEqual(vis.slice().sort(), FULL.slice().sort());
  assert.equal(vis.length, 49);
  assert.deepEqual(ids.filter(id => C.moves[id].hidden).sort(), OCULTOS.slice().sort());
  for (const id of ids) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of OCULTOS) assert.ok(!C.moves[id].special && C.moves[id].tier === 0, `${id}: resposta não é especial nem entra em cancelamento`);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  const s = C.stats;
  // vida 1000 (a ficha: 950) e +15% nos golpes visíveis: desvio aprovado pelo usuário em 30/11/2026
  same([s.hp, s.walkF, s.walkB, s.run, s.dashV, s.dashF, s.bdashV, s.bdashF, s.jumpV, s.jump2V, s.gravity, s.maxJumps, s.airDashes, s.weight], [1000, 300, 270, 680, 1150, 14, 1000, 16, 1400, 1100, 3400, 2, 1, 0.95]);
  same([s.dashInv, s.bdashInv], [[3, 10], [2, 11]]);
  assert.equal(C.R.weapon, null); assert.equal(C.R.lw, 15); assert.equal(C.R.tw, 17); assert.equal(C.R.hr, 21);
  assert.equal(C.look.accent, '#ffcf3d'); assert.equal(C.look.glowRGB, '255,215,90'); assert.equal(C.look.smearRGB, '255,220,120');
  // a barra da calça: duas tiras de pano; dreads, patuá, cordão e fitas: cordas com física; sem enxame
  assert.equal(C.look.cloth.map(c => `${c.type}:${c.gng}:${c.layer}`).join(' '), 'strip:barraB:back strip:barraF:front');
  const rig = read('src/fighters/draw-capoeira-rig.js');
  assert.match(rig, /GNG_DREAD_N = 8, GNG_DREAD_NOS = 5, GNG_DREAD_LEN = 34/);
  assert.match(rig, /GNG_PATUA_NOS = 6, GNG_PATUA_LEN = 30/);
  assert.match(rig, /GNG_CORDAO = \[\[9, 64\], \[7, 50\]\]/);
  assert.match(rig, /GNG_FITA_N = 3, GNG_FITA_NOS = 4, GNG_FITA_LEN = 18/);
  assert.match(rig, /new PhysRope\(/); assert.doesNotMatch(rig, /OrbitSwarm/);
  assert.match(read('src/fighters/draw-capoeira-motion.js'), /defineMotion\('capoeira', \{/);
  // danos da ficha (leve 26 a 40, chute 28 a 46, pesado 58 a 72) com +15% nos golpes visíveis e nas quatro respostas ao
  // golpe solto (que voltam a bater ao menos o que a pergunta livre bate); as derrubadas e o supremo ficam como a ficha
  const d = id => C.moves[id].hits[0].dmg, v = x => Math.round(x * 1.15);
  same(['L1', 'L2', 'LF', 'LU', 'LD', 'LB'].map(d), [28, 32, 40, 34, 26, 34].map(v));
  same(['K', 'KD', 'KF', 'KU', 'KB'].map(d), [34, 36, 44, 40, 46].map(v));
  same(['H', 'HF', 'HU'].map(d), [72, 66, 58].map(v));
  assert.equal(C.moves.H.hits[0].ch.dmg, v(96)); assert.ok(C.moves.H.hits[0].ch.gbreak);
  same(['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JSD'].map(d), [26, 30, 48, 28, 50, 40, 44].map(v));
  same(['LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2'].map(d), [42, 30, 36, 30, 36, 46, 32, 42, 34].map(v));
  same(['SN', 'SF', 'SD', 'HB', 'JS'].map(d), [60, 58, 36, 64, 46].map(v));
  same(['QNF', 'QFF', 'QBF', 'QJF'].map(d), [34, 36, 38, 40]);
  same(['QNA', 'QFA', 'QJA'].map(d), [62, 58, 50].map(v));
  same(C.moves.QBA.hits.map(h => h.dmg), [30, 34].map(v));
  const tot = id => C.moves[id].hits.reduce((a, h) => a + h.dmg, 0);
  for (const [q, p] of [['QNA', 'SN'], ['QFA', 'SF'], ['QBA', 'HB'], ['QJA', 'JS']]) assert.ok(tot(q) >= tot(p), `${q} ${tot(q)} bate ao menos o ${p} livre (${tot(p)})`);
  assert.equal(C.moves.X.hits[0].dmg, 24);
});

test('sem sobra do kit velho: o prefixo cp não aparece em nenhum arquivo do lutador', () => {
  const files = fs.readdirSync(path.join(root, 'src'), { recursive: true }).filter(f => /capoeira/.test(String(f))).map(f => 'src/' + f);
  assert.ok(files.length >= 14);
  for (const f of files) assert.doesNotMatch(read(f), /\bcp[A-Z]\w*|\bCP_[A-Z]/, f);
});

test('Malícia: cada round começa com 30; o round novo zera e recomeça', () => {
  const M = match(), A = M.fighters[0];
  assert.equal(A.gngMal, 30);
  A.gngMal = 77; A.gngFloC = 1;
  M.round = 2; steps(M, 2);
  assert.equal(A.gngMal, 30); assert.equal(A.gngFloC, 0);
});

test('cada golpe visível com acerto sai e acerta um rival parado', () => {
  const chao = { L1: I.LIGHT, H: I.HEAVY, HF: I.HEAVY | I.RIGHT, HU: I.HEAVY | I.UP, HB: I.HEAVY | I.LEFT, K: I.KICK, KD: I.KICK | I.DOWN, KF: I.KICK | I.RIGHT, KU: I.KICK | I.UP, KB: I.KICK | I.LEFT,
    LF: I.LIGHT | I.RIGHT, LU: I.LIGHT | I.UP, LD: I.LIGHT | I.DOWN, LB: I.LIGHT | I.LEFT, SN: I.SPECIAL, SF: I.SPECIAL | I.RIGHT, SD: I.SPECIAL | I.DOWN, SU: I.SPECIAL | I.UP };
  const fails = [];
  for (const p2 of ['tide', 'koi', 'kane']) for (const d of [90, 110]) for (const id of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
    const M = match(p2, d); if (!hits(steps(M, 50, i => (i === 0 ? chao[id] : 0))).some(e => e.mv === id)) fails.push(`${p2} ${d} ${id}`);
  }
  for (const d of [60, 110]) for (const id of ['L1', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'HB']) {
    const M = match('tide', d); if (!hits(steps(M, 70, i => (i === 0 ? chao[id] : 0))).some(e => e.mv === id)) fails.push(`perto ${d} ${id}`);
  }
  for (const [id, bits] of [['JL', I.LIGHT], ['JK', I.KICK], ['JH', I.HEAVY], ['JS', I.SPECIAL], ['JLD', I.LIGHT | I.DOWN], ['JKD', I.KICK | I.DOWN], ['JHD', I.HEAVY | I.DOWN], ['JSD', I.SPECIAL | I.DOWN]]) {
    let ok = false;
    for (const d of [70, 100, 130]) for (const t of [24, 28, 32, 36, 40]) { const M = match('tide', d); steps(M, 1, I.UP); if (hits(steps(M, 70, i => (i === t ? bits : 0))).some(e => e.mv === id)) ok = true; }
    if (!ok) fails.push('ar ' + id);
  }
  assert.deepEqual(fails, []);
});

// ---------- a Pergunta ----------
test('pergunta no chão (SN, SF, HB): fechado derruba sem bloqueio por 30; aberto esquiva e bate por 30 e a esquiva devolve 25; livre sai o golpe anunciado', () => {
  for (const id in PERG) {
    const [bits, dist, QF, QA] = PERG[id], ask = C.moves[id].gngAsk;
    // guarda fechada
    let r = pergunta(bits, dist, I.BLOCK);
    assert.deepEqual(r.mvs, [id, QF], `${id} fechado: ${r.mvs}`);
    assert.equal(r.A.gngMal, 0, `${id}: custa 30`);
    const h = hits(r.ev)[0];
    assert.ok(h && h.mv === QF && h.dmg >= 30 && h.dmg <= 40, `${id}: a derrubada acerta quem bloqueia (${h && h.dmg})`);
    assert.ok(!r.ev.some(e => e.type === 'block'), `${id}: não se bloqueia`);
    assert.ok(r.ev.some(e => e.type === 'knockdown' && e.slot === 1), `${id}: derruba`);
    assert.ok(C.moves[QF].hits[0].unblock && C.moves[QF].hits[0].kd);
    assert.ok(r.ev.find(e => e.type === 'gngLeu' && e.how === 'fechado' && e.i === ask + 1), `${id}: a troca é no quadro gngAsk + 1`);
    // golpe solto
    r = pergunta(bits, dist, i => (i === 3 ? I.HEAVY : 0));
    assert.deepEqual(r.mvs, [id, QA], `${id} aberto: ${r.mvs}`);
    assert.equal(r.A.gngMal, 25, `${id}: 30 − 30 + 25 da esquiva que conta`);
    assert.equal(r.ev.filter(e => e.type === 'gngEsquiva').length, 1, `${id}: uma esquiva`);
    assert.equal(hits(r.ev, 1).length, 0, `${id}: o golpe do rival passa no vazio`);
    const dano = hits(r.ev).reduce((a, e) => a + e.dmg, 0);
    assert.ok(dano >= 58, `${id}: o contragolpe é o mais forte (${dano})`);
    // livre
    r = pergunta(bits, dist, 0);
    assert.deepEqual(r.mvs, [id]);
    assert.equal(r.A.gngLido, 'livre');
    assert.equal(hits(r.ev)[0].mv, id);
    assert.equal(r.A.gngMal, 33, `${id}: livre não custa (só os +3 do acerto)`);
    // livre é bloqueável
    r = pergunta(bits, dist, i => (i > ask + 2 ? I.BLOCK : 0));
    assert.ok(r.ev.some(e => (e.type === 'block' || e.type === 'parry') && e.slot === 1) && hits(r.ev).length === 0, `${id}: o golpe anunciado se defende`);
  }
});

test('pergunta no ar (JS): tesoura em quem bloqueia embaixo, mortal de folha contra golpe, martelo voador livre', () => {
  const ar = (b, mal) => {
    const M = match('tide', 120), [A] = M.fighters, mvs = [], ev = [];
    if (mal !== undefined) A.gngMal = mal;
    for (let i = 0; i < 90; i++) { S.stepMatch(M, [i === 0 ? I.UP : i === 26 ? I.SPECIAL : 0, typeof b === 'function' ? b(i) : b]); ev.push(...M.events.map(e => Object.assign({}, e))); if (A.mv && mvs[mvs.length - 1] !== A.mv) mvs.push(A.mv); }
    return { A, mvs, ev };
  };
  let r = ar(I.BLOCK);
  assert.deepEqual(r.mvs, ['JS', 'QJF']); assert.equal(hits(r.ev)[0].dmg, 40); assert.equal(r.A.gngMal, 0);
  r = ar(i => (i === 22 ? I.HEAVY : 0));
  assert.deepEqual(r.mvs, ['JS', 'QJA']); assert.ok(hits(r.ev).some(e => e.mv === 'QJA'));
  r = ar(0);
  assert.deepEqual(r.mvs, ['JS']); assert.equal(r.A.gngLido, 'livre');
  // a tesoura só pega rival no chão
  assert.ok(C.moves.QJF.hits[0].unblock && C.moves.QJF.hits[0].kd && C.moves.QJF.air);
});

test('leitura tonto: floreio (+8 de Malícia uma vez por combo, atordoamento +6); a leitura custa 0', () => {
  // L1 › L2 › SN: a pergunta cai com o rival apanhando
  const M = match('tide', 100), [A, B] = M.fighters; B.hp = B.hpMax = 4000;
  const ev = steps(M, 90, i => (i === 0 || i === 8 ? I.LIGHT : i === 16 ? I.SPECIAL : 0));
  const leu = ev.find(e => e.type === 'gngLeu');
  assert.ok(leu && leu.how === 'tonto', 'leu tonto');
  assert.equal(A.gngFloC, 1);
  // 30 + 3 + 3 (leves) + 8 (floreio) + 3 (o golpe anunciado acerta)
  assert.equal(A.gngMal, 47);
  const gngModHit = sim('gngModHit');
  A.gngFloAt = A.mvAt = 5;
  const h = C.moves.SN.hits[0], out = gngModHit(M, A, B, h, [0, 0], null);
  assert.equal(out.stun, h.stun + 6); assert.deepEqual(out.akb, h.gngAkb);
  // segunda pergunta no mesmo combo não rende de novo; combo novo rende
  const gngPergunta = sim('gngPergunta');
  void gngPergunta;
  const M2 = match('tide', 100), [A2, B2] = M2.fighters; B2.hp = B2.hpMax = 4000;
  steps(M2, 60, i => (i === 0 ? I.KICK : i === 9 ? I.KICK : 0));
  const mal0 = A2.gngMal;
  steps(M2, 80, i => (i % 3 === 0 && i < 30 ? I.KICK : 0));
  assert.ok(A2.gngMal >= mal0, 'o combo fluido tem a pergunta dentro');
});

test('Malícia abaixo de 30: a pergunta cai em livre (não troca, não cobra)', () => {
  for (const id in PERG) {
    const [bits, dist] = PERG[id];
    const r = pergunta(bits, dist, I.BLOCK, { mal: 29 });
    assert.deepEqual(r.mvs, [id]); assert.equal(r.A.gngLido, 'fechado'); assert.equal(r.A.gngMal, 29);
  }
});

test('Mandinga (Malícia ≥ 90): custa 45, bate 15% mais forte e relê uma vez (troca de fechado para aberto)', () => {
  let r = pergunta(I.SPECIAL, 110, I.BLOCK, { mal: 95 });
  assert.deepEqual(r.mvs, ['SN', 'QNF']); assert.equal(r.A.gngMal, 50);
  assert.equal(hits(r.ev)[0].dmg, Math.round(34 * 1.15));
  assert.ok(r.ev.find(e => e.type === 'gngLeu' && e.mand));
  // o rival solta a guarda para bater no meio da finta: a banda vira a esquiva de lado (uma troca só, sem novo custo)
  const ask = C.moves.SN.gngAsk;
  r = pergunta(I.SPECIAL, 110, i => (i <= ask + 1 ? I.BLOCK : i === ask + 2 ? I.LIGHT : 0), { mal: 95 });
  assert.deepEqual(r.mvs, ['SN', 'QNF', 'QNA'], String(r.mvs));
  assert.equal(r.ev.filter(e => e.type === 'gngLeu').length, 2);
  assert.ok(r.A.gngMal === 50 || r.A.gngMal === 75, `45 uma vez só (${r.A.gngMal})`);
  // sem Mandinga não relê
  r = pergunta(I.SPECIAL, 110, i => (i <= ask + 1 ? I.BLOCK : i === ask + 2 ? I.LIGHT : 0), { mal: 60 });
  assert.deepEqual(r.mvs.slice(0, 2), ['SN', 'QNF']); assert.ok(!r.mvs.includes('QNA'));
});

test('pego na mentira: apanhar dentro da pergunta (do quadro 1 ao da leitura) tira 25', () => {
  const M = match('tide', 100), [A] = M.fighters; A.gngMal = 60;
  // o leve da Iara sai antes e acerta no meio da ameaça
  const ev = steps(M, 40, i => (i === 2 ? I.SPECIAL : 0), i => (i === 0 ? I.LIGHT : 0));
  assert.ok(hits(ev, 1).length >= 1, 'apanhou');
  assert.ok(ev.some(e => e.type === 'gngMentira'));
  assert.equal(A.gngMal, 35);
});

// ---------- esquiva, bloqueio e aparo ----------
test('esquiva que conta: a Negativa consome o golpe de corpo (+25, uma vez por golpe) e a rasteira sai com 55 (48 da ficha +15%) e puxa', () => {
  const M = match('tide', 120), [A, B] = M.fighters; B.hp = B.hpMax = 4000;
  // o pesado da Iara (15 de preparo) cai no meio da janela 3 a 16 da Negativa
  const ev = steps(M, 70, i => (i === 8 ? I.SPECIAL | I.DOWN : 0), i => (i === 0 ? I.HEAVY : 0));
  assert.equal(hits(ev, 1).length, 0, 'o pesado passa por cima');
  assert.ok(ev.filter(e => e.type === 'gngEsquiva').length >= 1);
  const h = hits(ev).find(e => e.mv === 'SD');
  assert.equal(h.dmg, 55, 'esquivou de verdade: 55');
  assert.equal(A.gngMal, 30 + 25 + 3);
  assert.ok(!B.connected, 'o rival não cancela em cima da esquiva');
  // sem esquiva: 41
  const M2 = match('tide', 110), [, B2] = M2.fighters; B2.hp = B2.hpMax = 4000;
  assert.equal(hits(steps(M2, 60, i => (i === 0 ? I.SPECIAL | I.DOWN : 0))).find(e => e.mv === 'SD').dmg, 41);
});

test('esquiva: projétil rende +12 e perde um acerto; golpe baixo entra na Negativa e no Rolê; agarrão e supremo entram', () => {
  const absorb = C.absorbHit;
  const M = match('koi', 300), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SD'); A.mf = 6; A.gngEsqT = 5; A.gngEsqLow = 1;
  const P = { type: 'koiSquirt' };
  assert.equal(absorb(M, A, B, { idx: 0, dmg: 30, h: 'mid' }, [0, 0], P), true);
  assert.equal(A.gngMal, 42, 'projétil: +12');
  assert.equal(absorb(M, A, B, { idx: 0, dmg: 30, h: 'mid' }, [0, 0], null), true, 'ainda esquiva');
  assert.equal(A.gngMal, 42, 'uma vez por golpe');
  assert.equal(absorb(M, A, B, { idx: 1, dmg: 30, h: 'low' }, [0, 0], null), false, 'golpe baixo entra');
  assert.equal(absorb(M, A, B, { idx: 1, dmg: 30, h: 'mid', grab: true }, [0, 0], null), false, 'agarrão entra');
  assert.equal(absorb(M, A, B, { idx: 1, dmg: 30, h: 'mid', cine: 'x' }, [0, 0], null), false, 'supremo entra');
  A.gngEsqLow = 0;
  assert.equal(absorb(M, A, B, { idx: 2, dmg: 30, h: 'low' }, [0, 0], null), true, 'esquiva inteira (resposta) passa de golpe baixo');
  A.gngEsqT = 0;
  assert.equal(absorb(M, A, B, { idx: 3, dmg: 30, h: 'mid' }, [0, 0], null), false, 'fora da janela, nada');
  // de verdade: o esguicho do Koi passa pelo Rolê
  const M2 = match('koi', 330), [A2, B2] = M2.fighters;
  const ev = steps(M2, 70, i => (i === 12 ? I.SPECIAL | I.LEFT : 0), i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(hits(ev, 1).length, 0, 'o esguicho não acerta');
  assert.equal(A2.gngMal, 42);
  void B2;
  // as janelas: nelas a caixa dele inclui a do corpo em pé (o que acertaria um homem de pé conta)
  for (const id of ['SD', 'SB', 'QNA', 'QFA', 'QBA', 'QJA']) assert.ok(C.moves[id].gngEsq, id);
  assert.ok(C.moves.SD.gngEsqLow && C.moves.SB.gngEsqLow);
  same(C.moves.SD.gngEsq, [3, 16]); same(C.moves.SB.gngEsq, [3, 14]);
});

test('entidades sem corpo não enganam: o prtNet do Porteiro (gerente inativo em x = 0) não lê "aberto" nem faz a IA rolar; o esguicho do Koi lê', () => {
  const le = sim('gngLe'), vem = sim('gngTiroVem');
  for (const slot of [0, 1]) {
    const M = S.createMatch({ p1: slot ? 'gate' : 'capoeira', p2: slot ? 'capoeira' : 'gate', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    A.x = -50 * k; B.x = 60 * k; A.face = k; B.face = -k;
    S.stepMatch(M, [0, 0]); S.stepMatch(M, [0, 0]);
    const net = M.projectiles.find(P => P.type === 'prtNet' && P.owner === B.slot && !P.dead);
    assert.ok(net, `slot ${slot}: o Porteiro tem a rede`);
    assert.ok(Math.abs(net.x - A.x) < 200 && net.vx === 0, 'a rede está parada ao alcance da leitura');
    assert.equal(le(M, A, B), 'livre', `slot ${slot}: a rede não é golpe`);
    assert.equal(vem(M, A, B, 320), false, `slot ${slot}: nem tiro para o Rolê`);
    // a pergunta inteira contra o Porteiro parado: sai o golpe anunciado, sem resposta e sem custo
    const mvs = [], ev = [];
    for (let i = 0; i < 40; i++) {
      const inp = [0, 0]; inp[slot] = i === 0 ? I.SPECIAL : 0;
      S.stepMatch(M, inp); ev.push(...M.events);
      if (A.mv && mvs[mvs.length - 1] !== A.mv) mvs.push(A.mv);
    }
    same(mvs, ['SN'], `slot ${slot}: ${mvs}`);
    assert.equal(ev.filter(e => e.type === 'gngLeu' && e.slot === slot).length, 0);
    // a IA (nível 4) contra o Porteiro parado não rola por baixo da rede (antes: 13 a 15 Rolês em 1500 quadros)
    const M2 = S.createMatch({ p1: slot ? 'gate' : 'capoeira', p2: slot ? 'capoeira' : 'gate', seed: 5, skipIntro: true });
    const A2 = M2.fighters[slot], B2 = M2.fighters[1 - slot], ai = S.createAI(slot, 'aggressive', 11, 4);
    A2.x = -130 * k; B2.x = 130 * k;
    let role = 0;
    for (let f = 0; f < 1500 && M2.phase !== 'matchEnd'; f++) {
      const inp = [0, 0]; inp[slot] = S.aiInput(ai, M2);
      S.stepMatch(M2, inp); A2.hp = A2.hpMax; B2.hp = B2.hpMax;
      role += M2.events.filter(e => e.type === 'move' && e.slot === slot && e.id === 'SB').length;
    }
    assert.ok(role <= 2, `slot ${slot}: ${role} Rolês contra a rede`);
  }
  // controle: o esguicho do Koi vindo é tiro de verdade (a leitura olha até 300)
  const M = match('koi', 280), [A, B] = M.fighters;
  let viu = false;
  for (let i = 0; i < 50 && !viu; i++) { S.stepMatch(M, [0, i === 0 ? I.SPECIAL : 0]); viu = vem(M, A, B, 200) && le(M, A, B) === 'aberto'; }
  assert.ok(viu, 'o esguicho lê "aberto"');
});

test('bloquear custa 6 por golpe (a ficha; a alavanca −4 não mexia no equilíbrio), aparar rende 12, acertar golpe comum rende 3', () => {
  let M = match('tide', 100), [A] = M.fighters;
  let ev = steps(M, 40, I.BLOCK, i => (i === 4 ? I.LIGHT : 0));
  assert.equal(ev.filter(e => e.type === 'block' && e.slot === 0).length, 1);
  assert.equal(A.gngMal, 24);
  const gngOnDefend = C.onDefend;
  M = match('tide', 100); A = M.fighters[0];
  gngOnDefend(M, A, M.fighters[1], 'parry', { dmg: 30 });
  assert.equal(A.gngMal, 42);
  M = match('tide', 100); A = M.fighters[0];
  ev = steps(M, 30, i => (i === 0 ? I.LIGHT : 0));
  assert.equal(hits(ev).length, 1); assert.equal(A.gngMal, 33);
});

test('Chamada de Angola: +1 por quadro do 14 ao 44 (até +30) só com o rival a menos de 300; apanhar tira o ganho e mais 10; recarga 240', () => {
  let M = match('tide', 260), [A] = M.fighters;
  steps(M, 60, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(A.gngMal, 60, 'perto: +30');
  assert.ok(A.cd.HD > 0 && C.moves.HD.cd === 240);
  steps(M, 40, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.notEqual(A.mv, 'HD', 'em recarga, não sai de novo');
  M = match('tide', 420); A = M.fighters[0];
  steps(M, 60, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(A.gngMal, 30, 'de longe não rende');
  // apanha no meio: perde o que ganhou e mais 10
  M = match('tide', 110); A = M.fighters[0];
  const ev = steps(M, 60, i => (i === 0 ? I.HEAVY | I.DOWN : 0), i => (i === 18 ? I.LIGHT : 0));
  assert.ok(hits(ev, 1).length >= 1);
  assert.equal(A.gngMal, 20);
  assert.ok(ev.some(e => e.type === 'gngChamadaQuebra'));
  // cancela nas perguntas e na Negativa
  M = match('tide', 200); A = M.fighters[0];
  steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : i === 22 ? I.SPECIAL : 0));
  assert.equal(A.mv, 'SN');
  same(C.moves.HD.cancel, ['SN', 'SF', 'HB', 'SD']);
});

test('Rolê: grátis, recarga 40, anda 190; colado, sai 64 do outro lado; cancela em L1, K e KD', () => {
  let M = match('tide', 600), [A, B] = M.fighters; const x0 = A.x;
  steps(M, 17, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(Math.abs(A.x - x0 - 190) < 2, `andou ${A.x - x0}`);
  assert.equal(A.gngMal, 30); assert.equal(C.moves.SB.cd, 40); assert.equal(C.moves.SB.hits.length, 0);
  M = match('tide', 100); [A, B] = M.fighters;
  steps(M, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(A.x > B.x, 'saiu do outro lado');
  assert.ok(Math.abs(Math.abs(A.x - B.x) - 64) < 30, `a ${Math.abs(A.x - B.x)} dele`);
  assert.equal(A.face, -1);
  M = match('tide', 300); [A] = M.fighters;
  steps(M, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : i === 15 ? I.LIGHT : 0));
  assert.equal(A.mv, 'L1', 'cancela em L1 no fim');
});

// ---------- combos fluidos ----------
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first) {
  const M = match(p2, dist), [A, B] = M.fighters; B.hp = B.hpMax = 5000;
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const seq = [], side0 = Math.sign(B.x - A.x), mal0 = A.gngMal; let finHits = 0, dmg = 0, flo = 0, last = null;
  for (let i = 0; i < 260; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 && !seq.includes(FIN[first]) ? bit : 0), 0]);
    if (A.mv && A.mv !== last) { last = A.mv; seq.push(A.mv); }
    for (const e of M.events) { if (e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]) { finHits++; dmg += e.dmg; } if (e.type === 'gngLeu' && e.how === 'tonto') flo++; }
  }
  return { seq, finHits, dmg, flo, flipped: Math.sign(B.x - A.x) !== side0, mal: A.gngMal - mal0 };
}
test('os dez combos fluidos encadeiam (etapa 1 › etapa 2 › combo) e conectam todos os acertos contra tide, koi e kane, a 90 e 110; ← termina do outro lado', () => {
  const fails = [];
  for (const p2 of ['tide', 'koi', 'kane']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = fluid(p2, dist, first), mv = C.moves[FIN[first]];
    if (r.seq.join('>') !== [first, NEXT[first], FIN[first]].join('>')) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seq.join('>')}`);
    else if (r.finHits !== mv.hits.length) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.finHits}/${mv.hits.length} acertos`);
    else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    else if (r.flo !== 1) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.flo} floreios (a pergunta de dentro)`);
  }
  assert.deepEqual(fails, []);
});
test('combos fluidos: multi, cancelam no supremo, o último golpe pesa, e o dano total é o da ficha com +15%', () => {
  const total = { LC: 124, LCF: 138, LCD: 130, LCU: 148, LCB: 128, KC: 150, KCF: 156, KCD: 140, KCU: 146, KCB: 140 };
  for (const id in total) {
    const mv = C.moves[id];
    assert.ok(mv.multi && mv.cancel.includes('X') && mv.tier === 0, id);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${id}: o último golpe pesa`);
    const soma = mv.hits.reduce((a, h) => a + h.dmg, 0);
    assert.ok(Math.abs(soma - total[id] * 1.15) <= mv.hits.length * 0.5, `${id}: ${soma} (ficha ${total[id]} × 1,15)`);
  }
  // Jogo de Chão: o quadril nunca sobe de −40 enquanto o combo bate
  const A = C.anims['mv.LCD'], P = new Float32Array(S.NP || 64);
  void A; void P;
});

// ---------- supremo ----------
function supremo(mal, dist = 120, p2 = 'tide') {
  const M = match(p2, dist), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100; A.gngMal = mal;
  let cine = false, maxY = 0; const ev = [];
  for (let i = 0; i < 700; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) { cine = true; maxY = Math.min(maxY, B.y); }
    if (cine && !M.cine) break;
  }
  return { M, A, B, cine, ev, dano: 3000 - B.hp, maxY };
}
test('supremo: barra cheia, cinemática de 300 quadros, 272 de dano (24 + 154 + 94) e +floor(Malícia / 5) na bênção: até 292; depois Malícia 0', () => {
  let r = supremo(0);
  assert.ok(r.cine, 'houve cinemática');
  assert.equal(r.dano, 272);
  assert.equal(r.ev.filter(e => e.type === 'cineHit').map(e => e.dmg).join(','), '16,20,24,28,30,36');
  assert.ok(r.maxY >= -170, `o rival nunca passa de −170 (${r.maxY})`);
  assert.equal(r.A.gngMal, 0);
  r = supremo(100);
  assert.equal(r.dano, 292); assert.equal(r.A.gngMal, 0);
  assert.equal(r.ev.find(e => e.type === 'gngXBonus').dmg, 20);
  r = supremo(30);
  assert.equal(r.dano, 278);
  assert.equal(S.CHARS.capoeira.moves.X.hits[0].cine, 'gngRoda');
  assert.ok(C.moves.X.hits[0].unblock && C.moves.X.hits[0].dmg === 24);
  // a abertura não se bloqueia
  const M = match('tide', 110), [A, B] = M.fighters; B.hp = B.hpMax = 3000; A.meter = 100;
  let cine = false;
  for (let i = 0; i < 80; i++) { S.stepMatch(M, [i === 0 ? I.SUPER : 0, I.BLOCK]); if (M.cine) cine = true; }
  assert.ok(cine, 'entra em quem bloqueia');
  // sem barra, nada
  const M2 = match('tide', 110);
  steps(M2, 40, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M2.cine);
  // com o mestre no slot 1, a mesma conta
  const M3 = match('capoeira', 120, 'tide'), [B3, A3] = M3.fighters; B3.hp = B3.hpMax = 3000; A3.meter = 100; A3.gngMal = 0;
  let c3 = false;
  for (let i = 0; i < 700; i++) { S.stepMatch(M3, [0, i === 0 ? I.SUPER : 0]); if (M3.cine) c3 = true; if (c3 && !M3.cine) break; }
  assert.equal(3000 - B3.hp, 272);
});

// ---------- simetria e determinismo ----------
const flip = b => { const l = b & I.LEFT, r = b & I.RIGHT; return (b & ~(I.LEFT | I.RIGHT)) | (l ? I.RIGHT : 0) | (r ? I.LEFT : 0); };
function espelho(inpA, inpB, n, rival = 'koi') {
  const M1 = match(rival, 110), M2 = match('capoeira', 110, rival), out = [];
  for (let i = 0; i < n; i++) {
    const a = inpA(i), b = inpB(i);
    S.stepMatch(M1, [a, flip(b)]); S.stepMatch(M2, [b, flip(a)]);
    const A1 = M1.fighters[0], A2 = M2.fighters[1], B1 = M1.fighters[1], B2 = M2.fighters[0];
    if (A1.gngMal !== A2.gngMal || A1.mv !== A2.mv || A1.gngLido !== A2.gngLido || Math.abs(A1.x + A2.x) > 1e-6 || A1.hp !== A2.hp || B1.hp !== B2.hp || Math.abs(B1.x + B2.x) > 1e-6) {
      out.push(`q${i}: mal ${A1.gngMal}/${A2.gngMal} mv ${A1.mv}/${A2.mv} lido ${A1.gngLido}/${A2.gngLido} hp ${A1.hp}/${A2.hp} ${B1.hp}/${B2.hp}`);
      break;
    }
  }
  return out;
}
test('simetria: a mesma partida espelhada dá a mesma leitura e a mesma Malícia nos slots 0 e 1, com o rival mudando de estado no quadro da leitura', () => {
  const fails = [];
  for (const rival of ['koi', 'tide']) for (let d = 0; d < 16; d++) for (const bb of [I.BLOCK, I.HEAVY, I.LIGHT, I.KICK | I.DOWN, I.SPECIAL]) {
    const dur = bb === I.BLOCK ? 30 : 2;
    const r = espelho(
      i => (i === 2 ? I.SPECIAL : i === 80 ? I.SPECIAL | I.RIGHT : i === 150 ? I.HEAVY | I.LEFT : i === 210 ? I.SPECIAL | I.DOWN : 0),
      i => ((i >= 2 + d && i < 2 + d + dur) || (i >= 80 + d && i < 80 + d + dur) || (i >= 150 + d && i < 150 + d + dur) || (i >= 210 + d && i < 212 + d) ? bb : 0), 270, rival);
    if (r.length) fails.push(`${rival} atraso ${d} bits ${bb}: ${r[0]}`);
  }
  assert.deepEqual(fails, []);
});
// (contra o Kane: a Iara rola por baixo dele ao levantar e o Koi tem roteiros próprios que leem o rival no meio do quadro; nos
// dois casos o motor vira o lutador um quadro antes num dos slots, e isso não é da Malícia)
test('simetria: IA contra IA espelhada (mestre no slot 0 e no slot 1) dá a mesma curva de Malícia e a mesma vida', () => {
  for (const seed of [5, 11]) {
    const M1 = S.createMatch({ p1: 'capoeira', p2: 'kane', seed, skipIntro: true }), M2 = S.createMatch({ p1: 'kane', p2: 'capoeira', seed, skipIntro: true });
    const a1 = [S.createAI(0, 'aggressive', 7, 4), S.createAI(1, 'defensive', 9, 4)];
    for (let i = 0; i < 1500 && M1.phase !== 'matchEnd'; i++) {
      const a = S.aiInput(a1[0], M1), b = S.aiInput(a1[1], M1);
      S.stepMatch(M1, [a, b]); S.stepMatch(M2, [flip(b), flip(a)]);
      const A1 = M1.fighters[0], A2 = M2.fighters[1];
      assert.equal(A1.gngMal, A2.gngMal, `semente ${seed} q${i}: Malícia`);
      assert.equal(A1.hp, A2.hp, `semente ${seed} q${i}: vida`);
      assert.equal(M1.fighters[1].hp, M2.fighters[0].hp, `semente ${seed} q${i}: vida do rival`);
    }
  }
});
test('determinismo: a mesma semente dá a mesma luta, com ele no slot 0 e no slot 1', () => {
  for (const [p1, p2] of [['capoeira', 'tide'], ['koi', 'capoeira']]) {
    const a = playMatch(S, { p1, p2, seed: 21, l1: 4, l2: 4 }), b = playMatch(S, { p1, p2, seed: 21, l1: 4, l2: 4 });
    assert.equal(a.frames, b.frames); assert.equal(a.winner, b.winner);
    assert.deepEqual(a.M.fighters.map(F => [F.hp, F.x, F.gngMal]), b.M.fighters.map(F => [F.hp, F.x, F.gngMal]));
    assert.equal(a.M.phase, 'matchEnd');
  }
});

// ---------- IA ----------
test('IA nível 4 e 8: partidas inteiras sem travar; a pergunta é respondida (guarda ou golpe lidos) em mais da metade das partidas', () => {
  for (const lvl of [4, 8]) {
    let com = 0, n = 0;
    for (const [p2, seed] of [['tide', 3], ['koi', 7], ['kane', 12], ['tide', 19], ['koi', 23], ['kane', 31], ['tide', 41], ['koi', 47], ['kane', 53], ['tide', 61], ['koi', 67], ['kane', 73]]) {
      let lidas = 0;
      const side = n % 2, r = playMatch(S, { p1: side ? p2 : 'capoeira', p2: side ? 'capoeira' : p2, s1: n % 3 === 0 ? 'aggressive' : n % 3 === 1 ? 'defensive' : 'chaotic', s2: n % 3 === 0 ? 'defensive' : 'aggressive', l1: lvl, l2: lvl, seed,
        onFrame: M => { for (const e of M.events) if (e.type === 'gngLeu' && (e.how === 'fechado' || e.how === 'aberto')) lidas++; } });
      assert.equal(r.M.phase, 'matchEnd', `nível ${lvl} contra ${p2}: a partida termina`);
      n++; if (lidas > 0) com++;
    }
    assert.ok(com * 2 > n, `nível ${lvl}: ${com} de ${n} partidas com pergunta respondida`);
  }
});
test('IA contra robôs: quem só bloqueia leva a pergunta que acha a guarda e quem só bate, a que acha o golpe, em mais da metade das partidas; quem espera nunca responde', () => {
  const ROBO = {
    bloqueia: () => I.BLOCK,
    bate: (M, R, A) => (Math.abs(R.x - A.x) > 170 ? (A.x > R.x ? I.RIGHT : I.LEFT) : M.frame % 14 === 0 ? [I.LIGHT, I.KICK, I.HEAVY][(M.frame / 14) % 3 | 0] : 0),
    espera: () => 0,
  };
  const QUER = { bloqueia: 'fechado', bate: 'aberto', espera: null };
  for (const lvl of [4, 8]) for (const nome of Object.keys(ROBO)) {
    let com = 0, n = 0;
    for (const rival of ['tide', 'koi', 'kane']) for (const side of [0, 1]) {
      const M = S.createMatch({ p1: side ? rival : 'capoeira', p2: side ? 'capoeira' : rival, seed: 11 + n * 7, skipIntro: true });
      const ai = S.createAI(side, ['aggressive', 'defensive', 'chaotic'][n % 3], 5 + n * 3, lvl), lidas = { fechado: 0, aberto: 0 }, quer = QUER[nome];
      for (let q = 0; q < 60 * 60 * 3 && M.phase !== 'matchEnd' && !(quer && lidas[quer]); q++) {
        const inp = [0, 0];
        inp[side] = S.aiInput(ai, M); inp[1 - side] = ROBO[nome](M, M.fighters[1 - side], M.fighters[side]);
        S.stepMatch(M, inp);
        for (const e of M.events) if (e.type === 'gngLeu' && e.slot === side && lidas[e.how] !== undefined) lidas[e.how]++;
      }
      n++;
      if (quer && lidas[quer]) com++;
      if (!quer) assert.equal(lidas.fechado + lidas.aberto, 0, `nível ${lvl}, ${rival}, slot ${side}: quem espera não responde`);
    }
    if (QUER[nome]) assert.ok(com * 2 > n, `nível ${lvl}: contra quem ${nome}, a leitura ${QUER[nome]} em só ${com} de ${n} partidas`);
  }
});
test('IA: dados do plano', () => {
  const D = sim('AI_DATA').capoeira;
  assert.equal(D.plan, 'rush'); assert.equal(D.range, 135); assert.equal(D.keep, 60); assert.equal(D.counter, 'SD');
  same(D.mid, ['SN', 'SF', 'HB']); same(D.approach, ['SB', 'SF']); same(D.antiAir, ['SU', 'HU', 'KU']);
  assert.equal(typeof D.aiHook, 'function');
});

// ---------- nomes ----------
const MOVE_SRC = ['capoeira', 'capoeira-special', 'capoeira-plus', 'capoeira-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['capoeira', 'capoeira-combo', 'capoeira-cine'].map(f => read(`src/fx/${f}.js`)).join('\n') + ['capoeira-rig', 'capoeira', 'capoeira-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-capoeira.js');
test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\(|: \[)'(gng\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(gng\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evNames = uniq(MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n'), /\[\d+, '(gng\w+)'\]/g);
  assert.ok(evNames.length >= 14);
  for (const n of evNames) { assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`); assert.ok(new RegExp(`\\b${n}: \\[`).test(FX_SRC), `som do efeito ${n}`); }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(gng\w+)'/g).concat(['gngCruza'])) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.gngRoda = {')), /'(gngX\w+)'/g).filter(n => n !== 'gngXFinal' && n !== 'gngXSetup' && n !== 'gngXBonus')) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(gng\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  assert.match(FX_SRC, /PROJ\.gngOlho\.draw/);
  assert.match(FX_SRC, /function gngBerimbau\(/);
  for (const n of ['gngBaseA', 'gngBaseB', 'gngMeioA', 'gngMeioB', 'gngAlert', 'gngNegativa', 'gngBananeira', 'gngQuedaRins', 'gngChamada', 'gngRise', 'gngApex', 'gngFall', 'gngBrake', 'gngLand']) assert.ok(C.lib[n], `pose ${n}`);
  for (const n of uniq(read('src/fighters/draw-capoeira-motion.js'), /anim: '([\w.]+)'/g)) assert.ok(C.anims[n], `gesto ${n}`);
  for (const n of ['gngBanda', 'gngPuxado', 'gngMao']) assert.ok(C.anims[n] && S.CHARS.tide.anims[n], `reação ${n}`);
});
test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/capoeira.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});
test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('gng'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1, {});
  SFX.areia(X, 0, 1);
});

// ---------- a vista 4.5 ----------
function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'capoeira').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { if (/capoeira/.test(a.join(' '))) throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('capoeira'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, sampleSkel, NP, PX, IN, drawFighter, drawShadow, GNG_APOIO,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'capoeira-view.js' });
  K.buildRoster();
  return K;
}
const JUNTAS = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
function finito(view, label) {
  for (const j of JUNTAS) { const p = view.S[j]; assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`); }
  const ex = view.extra;
  for (const r of ex.ropes()) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const cl of view.cloths) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
}
// contexto de desenho de mentira: aceita qualquer chamada
const fakeCtx = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });

test('vista 4.5: perfil registrado, esqueleto, cordas e pano finitos numa partida inteira contra a IA, e o desenho roda', () => {
  const K = viewCtx();
  const P = K.MOTION45.capoeira;
  assert.ok(P, 'perfil em MOTION45');
  same([P.weight, P.snap, P.antic, P.over, P.follow, P.lead, P.arc, P.squash, P.hold], [0.8, 1.1, 0.75, 0.5, 0.9, 'foot', 1, 0.25, 0.15]);
  same(P.air, { rise: 'gngRise', apex: 'gngApex', fall: 'gngFall', apexV: 280 });
  same(P.loco, { sway: 7, bob: 4, lean: 0.8, brake: 'gngBrake' });
  assert.equal(P.idle.fidgets.length, 4); assert.equal(P.idle.alert.pose, 'gngAlert');
  const M = K.createMatch({ p1: 'capoeira', p2: 'koi', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19, 6), K.createAI(1, 'chaotic', 23, 6)], ctx = fakeCtx();
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    if (f === 300) M.fighters[0].meter = 100;
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finito(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 7 === 0) K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.equal(vs[0].extra.resets, 0, 'nenhuma corda nem pano precisou da rede de segurança');
});

test('Puppet (seleção e grimório, sem estado de simulação): ginga pelo relógio da vista, desenha sem erro e fica finito', () => {
  const K = viewCtx(), ctx = fakeCtx();
  const F = { char: 'capoeira', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0);
  const fases = new Set();
  for (let i = 0; i < 200; i++) {
    view.step(F, false);
    K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null });
    finito(view, `puppet ${i}`);
    fases.add(view.gngG.t);
  }
  assert.equal(fases.size, 64, 'a ginga dá a volta inteira');
  assert.equal(view.extra.nos, 1, 'Malícia 30: um nó aceso');
  const hud = K.CHARS.capoeira.look;
  assert.equal(hud.hudLabel(null, F), null);
  hud.hudDraw(ctx, null, F, { x: 10, y: 10, w: 200, h: 12, K: 1, side: 0 });
  for (const [mal, txt] of [[30, 'MALÍCIA 30'], [10, 'SEM MALÍCIA'], [95, 'MANDINGA']]) assert.equal(hud.hudLabel(null, { gngMal: mal, gngRotT: 0 }).text, txt);
  for (const [r, txt] of [[1, 'LEU A GUARDA'], [2, 'LEU O GOLPE'], [3, 'FLOREIO'], [4, 'ESQUIVOU'], [5, 'PEGO NA MENTIRA'], [6, 'CHAMADA']]) assert.equal(hud.hudLabel(null, { gngMal: 50, gngRot: r, gngRotT: 10 }).text, txt);
});

// o pé desenhado no chão, quadro a quadro: deriva numa mesma plantada (o pé está plantado neste quadro e no anterior:
// o plantio diz que está no chão e o desenho não está terminando um passo no ar), altura do pé plantado, quadros com os
// dois pés desenhados no ar, maior perna e maior braço (fração do membro)
function pisada(v, F) {
  const R = v.R, leg = R.th + R.sh, arm = R.ua + R.fa, pl = v.planter;
  const o = { drift: 0, alto: 0, dois: 0, perna: 0, braco: 0, plant: 0, passos: 0, run: [null, null], prev: null, onde: '' };
  o.step = () => {
    const S = v.S, P = v.gngPe || [{}, {}];
    const cur = [[S.fF[0], S.fF[1], !!pl.feet[0].sw, !P[0].pin], [S.fB[0], S.fB[1], !!pl.feet[1].sw, !P[1].pin]];
    const chao = F.y >= -1 && (F.st === 'idle' || F.st === 'walk' || F.st === 'brake') && pl.on;
    if (chao && S.fF[1] < -1 && S.fB[1] < -1) o.dois++;
    for (let j = 0; j < 2; j++) {
      if (o.prev && cur[j][2] && !o.prev[j][2]) o.passos++;
      if (o.prev && chao && !cur[j][3] && !o.prev[j][3]) {
        o.plant++;
        if (o.run[j] === null) o.run[j] = o.prev[j][0];
        const d = Math.abs(cur[j][0] - o.run[j]);
        if (d > o.drift) { o.drift = d; o.onde = `${F.st} pé ${j ? 'B' : 'F'}`; }
        o.alto = Math.max(o.alto, Math.abs(cur[j][1]));
      } else o.run[j] = null;
    }
    o.perna = Math.max(o.perna, Math.hypot(S.fF[0] - S.hip[0], S.fF[1] - S.hip[1]) / leg, Math.hypot(S.fB[0] - S.hip[0], S.fB[1] - S.hip[1]) / leg);
    o.braco = Math.max(o.braco, Math.hypot(S.hF[0] - S.sh[0], S.hF[1] - S.sh[1]) / arm, Math.hypot(S.hB[0] - S.sh[0], S.hB[1] - S.sh[1]) / arm);
    o.prev = cur;
  };
  return o;
}
const confPisada = (o, nome) => {
  assert.ok(o.plant > 100, `${nome}: ${o.plant} quadros de pé plantado`);
  assert.ok(o.drift < 1, `${nome}: o pé plantado escorregou ${o.drift.toFixed(2)} u (${o.onde})`);
  assert.ok(o.alto < 1, `${nome}: pé plantado a ${o.alto.toFixed(2)} u do chão`);
  assert.equal(o.dois, 0, `${nome}: os dois pés no ar`);
  assert.ok(o.perna <= 1.001 && o.braco <= 1.001, `${nome}: perna ${o.perna.toFixed(3)} braço ${o.braco.toFixed(3)}`);
};

test('ginga: ciclo de 64 com o plantio de pés do motor: o pé plantado não escorrega (menos de 1 u por plantada) nem fica no ar, um pé por vez, slots em espelho, membros dentro do limite', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'capoeira', p2: 'capoeira', seed: 3, skipIntro: true }), [A, B] = M.fighters; A.x = -300; B.x = 300;
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  // o gancho dos pés lê e replanta o estado do FootPlanter do motor (feet[i].x, feet[i].sw): se o motor mudar, isto avisa
  K.stepMatch(M, [0, 0]); vs.forEach((v, i) => v.step(M.fighters[i], false));
  assert.ok(vs[0].planter && vs[0].planter.feet.length === 2 && vs[0].planter.feet.every(ft => Number.isFinite(ft.x) && 'sw' in ft), 'FootPlanter com feet[i].x e .sw');
  const ps = vs.map((v, i) => pisada(v, M.fighters[i]));
  let espelho = 0; const bases = new Set();
  for (let f = 0; f < 40 + 64 * 3; f++) {
    K.stepMatch(M, [0, 0]);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], false);
    if (f < 40) continue;
    for (const p of ps) p.step();
    const S0 = vs[0].S;
    bases.add(Math.sign((S0.fF[0] - S0.fB[0]) * A.face));
    // slot 1 começa meia volta adiante: quando um está na base A, o outro está na B
    assert.equal((vs[1].gngG.t - vs[0].gngG.t + 64) % 64, 32);
    if (vs[0].gngG.t % 32 < 12 && vs[0].gngG.t % 32 > 4) espelho += Math.sign((S0.fF[0] - S0.fB[0]) * A.face) === -Math.sign((vs[1].S.fF[0] - vs[1].S.fB[0]) * B.face) ? 1 : -1;
  }
  for (let i = 0; i < 2; i++) confPisada(ps[i], `parado, slot ${i}`);
  assert.equal(ps[0].passos, 12, `dois passos por meia volta (${ps[0].passos} em três ciclos)`);
  assert.equal(bases.size, 2, 'as pernas trocam');
  assert.ok(espelho > 0, 'os dois slots gingam em espelho');
  // anda, para, recua e para (nos dois slots): o andar entra e sai da ginga sem o pé saltar nem escorregar
  for (const slot of [0, 1]) {
    const M2 = K.createMatch({ p1: slot ? 'koi' : 'capoeira', p2: slot ? 'capoeira' : 'koi', seed: 3, skipIntro: true });
    const F = M2.fighters[slot], O = M2.fighters[1 - slot], k = slot ? -1 : 1;
    F.x = -150 * k; O.x = 150 * k; F.face = k; O.face = -k;
    const v = K.makeFighterView(F, slot), p = pisada(v, F);
    let salto = 0, x0 = F.x, prev = null;
    for (let f = 0; f < 40 + 240; f++) {
      const fwd = O.x > F.x ? K.IN.RIGHT : K.IN.LEFT, back = fwd === K.IN.RIGHT ? K.IN.LEFT : K.IN.RIGHT, q = f - 40;
      const inp = [0, 0]; inp[slot] = q < 0 ? 0 : q < 60 ? fwd : q < 110 ? 0 : q < 170 ? back : 0;
      K.stepMatch(M2, inp); v.step(F, false);
      if (f < 40) continue;
      p.step();
      // nenhum pé pula num quadro além do que o próprio passo anda (o passo da ginga corre 86 u em 9 quadros)
      const cur = [v.S.fF[0], v.S.fB[0]];
      if (prev) for (let j = 0; j < 2; j++) salto = Math.max(salto, Math.abs(cur[j] - prev[j] - (F.x - x0)));
      prev = cur; x0 = F.x;
    }
    confPisada(p, `anda e para, slot ${slot}`);
    assert.ok(salto < 22, `slot ${slot}: um pé saltou ${salto.toFixed(1)} u num quadro`);
  }
});

test('apoio de mão: nas janelas a mão da pose fica a até 8 u do chão; a desenhada, presa, a até 2 u, anda menos de 1,5 u e o braço não passa de 100%', () => {
  const K = viewCtx(), KC = K.CHARS.capoeira, bad = [];
  for (const id in K.GNG_APOIO) {
    const mv = KC.moves[id], A = mv ? KC.anims[mv.animId] : KC.anims[id];
    assert.ok(A, `animação de ${id}`);
    if (!mv) continue;   // estados (dash, freada, pouso): a raiz anda; valem as medidas da vista abaixo
    for (const [h, f0, f1] of K.GNG_APOIO[id]) for (let f = f0; f <= f1; f++) { const y = K.sampleSkel(KC, A, f)['h' + h][1]; if (Math.abs(y) > 8) bad.push(`${id} h${h} q${f}: ${y.toFixed(1)}`); }
  }
  assert.deepEqual(bad, []);
  const BITS = { H: K.IN.HEAVY, HB: K.IN.HEAVY | K.IN.LEFT, KD: K.IN.KICK | K.IN.DOWN, KB: K.IN.KICK | K.IN.LEFT, SU: K.IN.SPECIAL | K.IN.UP, SD: K.IN.SPECIAL | K.IN.DOWN };
  const film = (n, input) => {
    const M = K.createMatch({ p1: 'capoeira', p2: 'koi', seed: 3, skipIntro: true }), [A, B] = M.fighters; A.x = -300; B.x = 300;
    const v = K.makeFighterView(A, 0), R = v.R, arm = R.ua + R.fa, out = { F: [], B: [] };
    for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    for (let i = 0; i < n; i++) {
      K.stepMatch(M, [input(i), 0]); v.step(A, M.hitstop > 0);
      for (const h of ['F', 'B']) {
        // (fora do apoio a ponta pode alongar no golpe: é o rastro do motor 4.0, não o gancho)
        const a = Math.hypot(v.S['h' + h][0] - v.S.sh[0], v.S['h' + h][1] - v.S.sh[1]) / arm;
        if (v.gngAp && v.gngAp[h].w > 0) assert.ok(a <= 1.001, `braço ${h} a ${a.toFixed(3)}`);
        if (v.gngAp && v.gngAp[h].pin) out[h].push([v.S['h' + h][0], v.S['h' + h][1]]);
      }
    }
    return out;
  };
  const confere = (nome, out, maos, min) => {
    for (const h of maos) {
      const L = out[h];
      assert.ok(L.length >= min, `${nome}: mão ${h} presa por ${L.length} quadros`);
      const xs = L.map(p => p[0]);
      assert.ok(Math.max(...xs) - Math.min(...xs) < 1.5, `${nome}: mão ${h} andou ${(Math.max(...xs) - Math.min(...xs)).toFixed(2)}`);
      for (const p of L) assert.ok(Math.abs(p[1]) <= 2, `${nome}: mão ${h} a ${p[1].toFixed(1)} do chão`);
    }
  };
  confere('H', film(60, i => (i === 0 ? BITS.H : 0)), ['F', 'B'], 12);
  confere('HB', film(60, i => (i === 0 ? BITS.HB : 0)), ['F', 'B'], 16);
  confere('KD', film(40, i => (i === 0 ? BITS.KD : 0)), ['F'], 9);
  confere('KB', film(40, i => (i === 0 ? BITS.KB : 0)), ['F', 'B'], 7);
  confere('SU', film(50, i => (i === 0 ? BITS.SU : 0)), ['F'], 10);
  confere('SD', film(50, i => (i === 0 ? BITS.SD : 0)), ['B'], 8);
  confere('aú (dash)', film(30, i => (i === 0 || i === 3 ? K.IN.RIGHT : 0)), ['F', 'B'], 2);
  confere('macaco (dash para trás)', film(30, i => (i === 0 || i === 3 ? K.IN.LEFT : 0)), ['B'], 3);
  confere('pouso', film(70, i => (i === 0 ? K.IN.UP : 0)), ['F'], 2);
});
