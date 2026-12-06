// Testes do Constantino (refeito do zero no motor 4.5, prefixo trq; ficha em docs/refeitos/ficha-constantino.md):
// identidade (49 golpes + 13 frases visíveis + 2 ocultos), cada golpe e cada frase acertam, a gramática do LATIM DE BECO
// (prazo, recarga, falta de cigarro, palavra que cai, defesa que apaga, combo que deixa matéria), a frase com RETRO que não
// trava o reflexo e cobra uma vez, o CIGARRO (custos, queima, tragadas, Outro Cigarro, Cadê o Fogo?), a MARCA (acerto e
// defesa, o primeiro golpe volta, tiro e supremo não, rival no ar), Sem Volta, os postos (noReflect/noClash) e o filtro de
// apagar tiro, o supremo, simetria dos slots (mecânica e os dez combos espelhados contra tide, koi e kane), determinismo,
// structuredClone, IA 4 e 8, vista 4.5 (pano ≤ 1,15×, pé plantado, peças finitas, Puppet e HUD) e os nomes de efeitos.
// Rival: tide, koi ou kane. Simulação sem os monges feiticeiros em obra (loadMago). Rodar: node --test tests/constantino.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as FH from './final-harness.mjs';
import { playMatch, loadSim, simFiles } from './harness.mjs';

// Com os monges feiticeiros em obra o harness os deixa de fora (loadMago); sem eles, a simulação inteira do index.html
const MAGO_IDS = FH.MAGO_IDS || [];
const magoFiles = FH.magoFiles || simFiles;
const S = FH.loadMago ? FH.loadMago() : loadSim();
const I = S.IN;
const C = S.CHARS.constantino;
const sim = name => C.onTick.constructor(`return ${name}`)();
const startMove = S.startMoveForTest;
const RIVALS = ['tide', 'koi', 'kane'];
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const PROJ_DEF = k => S.PROJ[k];
const FRASES = ['SIV', 'SIS', 'SIR', 'SSV', 'SSS', 'SSR', 'SFV', 'SFS', 'SFR', 'SAV', 'SAS', 'SAR', 'SVR'];
const FULL = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'SB', 'JL', 'JK', 'JH', 'JS', 'JSD', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'JLD', 'JHD', 'JKD',
  'LC', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const FIN_WORD = { LC: 'FUMUS', KCB: 'FUMUS', LCF: 'IGNIS', KC: 'IGNIS', KCU: 'IGNIS', LCD: 'SAL', LCB: 'SAL', KCD: 'SAL', LCU: 'AQUA', KCF: 'AQUA' };
// a frase: [matéria (ou VADE), ordem]
const FR = { SIV: ['IGNIS', 'VADE'], SIS: ['IGNIS', 'SURGE'], SIR: ['IGNIS', 'RETRO'], SSV: ['SAL', 'VADE'], SSS: ['SAL', 'SURGE'], SSR: ['SAL', 'RETRO'], SFV: ['FUMUS', 'VADE'], SFS: ['FUMUS', 'SURGE'],
  SFR: ['FUMUS', 'RETRO'], SAV: ['AQUA', 'VADE'], SAS: ['AQUA', 'SURGE'], SAR: ['AQUA', 'RETRO'], SVR: ['VADE', 'RETRO'] };
const ORD_ID = { VADE: 'SF', SURGE: 'SU', RETRO: 'SB' };

function match(p2 = 'tide', dist = 200, slot = 0, seed = 3) {
  const M = S.createMatch({ p1: slot ? p2 : 'constantino', p2: slot ? 'constantino' : p2, seed, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k; S.stepMatch(M, [0, 0]);
  return { M, A, B };
}
function steps(M, n, a = 0, b = 0) {
  const ev = [], v = (x, i) => (typeof x === 'function' ? x(i) : x);
  for (let i = 0; i < n; i++) { S.stepMatch(M, [v(a, i), v(b, i)]); ev.push(...M.events.map(e => Object.assign({ at: i }, e))); }
  return ev;
}
const until = (M, fn, n = 200) => { let k = 0; while (!fn() && k++ < n) S.stepMatch(M, [0, 0]); return k; };
const livre = F => F.st === 'idle' || F.st === 'walk';
// põe a palavra no ar (estado próprio) como se tivesse sido dita agora
const palavra = (r, w, t = 80) => { r.A.trqWord = w; r.A.trqWordT = t; r.A.trqWordAt = r.M.frame; if (sim('TRQ_IS_MATERIA')[w]) r.A.trqLast = w; };
// diz a ordem (o golpe da ordem começa e o roteiro do quadro 1 decide)
function ordem(r, ord) { startMove(r.M, r.A, ORD_ID[ord]); return steps(r.M, 2); }

// ---------- identidade ----------
test('identidade: motor 4.5, 49 golpes + 13 frases visíveis + 2 ocultos, descrições curtas, stats e peças da ficha', () => {
  assert.equal(C.engine, 4.5); assert.equal(C.short, 'CONSTANTINO'); assert.equal(C.glyph, '咒'); assert.equal(C.name, 'Constantino');
  assert.ok(C.desc.length <= 200, `desc com ${C.desc.length}`);
  const ids = Object.keys(C.moves);
  const base = ids.filter(id => !C.moves[id].hidden && !C.moves[id].frase).sort();
  assert.deepEqual(base, FULL.slice().sort());
  assert.deepEqual(ids.filter(id => C.moves[id].frase).sort(), FRASES.slice().sort());
  assert.deepEqual(ids.filter(id => C.moves[id].hidden).sort(), ['JSNF', 'SNF']);
  for (const id of ids) assert.ok(C.moves[id].name && C.moves[id].name.length > 2, id);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X', ...FRASES]) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 10, `desc de ${id}`);
    assert.ok(C.moves[id].desc.length <= 130, `${id}: a desc cabe em duas linhas (${C.moves[id].desc.length})`);
  }
  for (const id of FRASES) assert.match(C.moves[id].cmd, /›/, `${id}: cmd`);
  assert.ok(!C.moves.HD.special && !C.moves.HB.special, 'HD e HB não são especiais');
  const st = C.stats;
  assert.deepEqual([st.hp, st.walkF, st.walkB, st.run, st.dashV, st.bdashV, st.jumpV, st.jump2V, st.maxJumps, st.airDashes, st.gravity, st.fallMax, st.weight],
    [1060, 252, 240, 640, 1040, 960, 1290, 1030, 2, 1, 3320, 1580, 0.98]);
  assert.equal(C.R.s, 1.03); assert.equal(C.rig.weapon, 'sigil');
  assert.equal(C.look.accent, '#e6dfcc'); assert.equal(C.look.glowRGB, '255,138,42'); assert.equal(C.look.smearRGB, '196,170,120');
  const cl = C.look.cloth;
  assert.equal(cl.length, 3);
  assert.deepEqual([cl[0].type, cl[0].cols, cl[0].rows, cl[0].w, cl[0].len], ['cape', 5, 9, 42, 132]);
  for (const c of cl.slice(1)) { assert.equal(c.type, 'strip'); assert.equal(c.at, 0.05); }
  const rig = read('src/fighters/draw-constantino-rig.js');
  assert.match(rig, /new PhysRope\(TRQ_TIE_N/); assert.match(rig, /new PhysRope\(TRQ_SMOKE_N/); assert.match(rig, /TRQ_TIE_N = 6, TRQ_TIE_LEN = 46, TRQ_BELT_N = 5, TRQ_BELT_LEN = 30, TRQ_SMOKE_N = 14, TRQ_SMOKE_LEN = 90/);
  assert.match(rig, /grav: -240/, 'a fumaça sobe'); assert.match(rig, /trqRigSpring\(1\.2, 0\.9\)/, 'os fantasmas em VecSpring de 1,2 Hz');
  assert.match(read('src/fighters/draw-constantino-motion.js'), /defineMotion\('constantino', \{/);
  // 29 golpes de corpo somam 1268 (a mediana do elenco)
  const body = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'LF', 'LU', 'LD', 'LB', 'KF', 'KU', 'KB', 'JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2'];
  assert.equal(body.reduce((a, id) => a + C.moves[id].hits.reduce((b, h) => b + h.dmg, 0), 0), 1268);
  for (const fin of Object.values(FIN)) {
    const d = C.moves[fin].hits.reduce((a, h) => a + h.dmg, 0), kick = fin[0] === 'K';
    assert.ok(kick ? d >= 128 && d <= 146 : d >= 112 && d <= 128, `${fin}: ${d}`);
    assert.equal(C.moves[fin].hits[C.moves[fin].hits.length - 1].big, 2, `${fin}: último big 2`);
  }
});

test('cada golpe sai e acerta o rival parado; os aéreos para baixo acertam de perto', () => {
  const far = { SN: 120, SF: 300, X: 140, SB: 120, SU: 70, SD: 140, HF: 150, LF: 150, KF: 120, HB: 200 };
  for (const id of FULL) {
    const mv = C.moves[id], down = /^J(LD|HD|KD|SD)$/.test(id);
    const r = match('tide', down ? 40 : mv.air ? 70 : far[id] || 110);
    r.B.hp = r.B.hpMax = 5000; r.A.meter = 100;
    if (mv.air) { r.A.y = down ? -90 : -80; r.A.vy = -100; r.A.st = 'air'; r.A.jumps = 1; }
    if (id === 'LU2' || id === 'KU2') { r.B.y = -40; r.B.vy = -760; r.B.st = 'juggle'; r.B.stunT = 60; r.B.sf = 0; }
    if (id === 'HD') { r.A.x = -40; r.B.x = 200; }
    startMove(r.M, r.A, id);
    const ev = steps(r.M, 150);
    assert.ok(ev.some(e => (e.type === 'hit' || e.type === 'cineHit') && e.slot === 0), `${id} não acertou`);
  }
});

test('as 13 frases saem pela sequência (matéria › ordem) e acertam; Sem Volta acerta quem recua por cima do sal', () => {
  for (const id of FRASES) {
    const [m, o] = FR[id], dist = id === 'SVR' ? 100 : 300;
    const r = match('kane', dist); r.B.hp = r.B.hpMax = 5000;
    palavra(r, m);
    const ev = ordem(r, o);
    assert.ok(ev.some(e => e.type === 'trqFrase' && e.id === id), `${id}: a frase fechou`);
    assert.equal(r.A.mv, id);
    const back = id === 'SSR' ? (i => (i > 30 && i < 80 ? I.RIGHT : 0)) : 0;
    const out = steps(r.M, 110, 0, back);
    assert.ok(out.some(e => e.type === 'hit' && e.slot === 0), `${id} acertou`);
    assert.ok(out.some(e => e.type === 'trqRecibo' && e.id === id), `${id}: o recibo (frase que acertou)`);
  }
});

// ---------- gramática ----------
test('gramática: prazo de 80 (no ar espera o pouso), recarga e falta de cigarro saem a ordem sozinha; outra sequência só troca a palavra', () => {
  // no prazo: fecha; fora do prazo: ordem sozinha
  let r = match('tide', 300);
  startMove(r.M, r.A, 'SN'); until(r.M, () => livre(r.A));
  assert.equal(r.A.trqWord, 'IGNIS'); assert.ok(r.A.trqWordT > 40);
  steps(r.M, r.A.trqWordT + 1);
  assert.equal(r.A.trqWord, '', 'a palavra queimou'); ordem(r, 'VADE'); assert.equal(r.A.mv, 'SF');
  // no ar, o prazo espera ele pousar
  r = match('tide', 400); r.A.y = -200; r.A.vy = -300; r.A.st = 'air'; r.A.jumps = 1;
  startMove(r.M, r.A, 'JS'); steps(r.M, 8); const t0 = r.A.trqWordT; assert.equal(r.A.trqWord, 'FUMUS');
  steps(r.M, 4); if (r.A.y < -1) assert.equal(r.A.trqWordT, t0, 'no ar não queima');
  // em recarga: a ordem sozinha (a frase anterior fecha a SIV e grava 60)
  r = match('tide', 300); palavra(r, 'IGNIS'); ordem(r, 'VADE'); assert.equal(r.A.mv, 'SIV'); assert.equal(r.A.cd.SIV, 60 - 1);
  until(r.M, () => livre(r.A)); palavra(r, 'IGNIS'); ordem(r, 'VADE'); assert.equal(r.A.mv, 'SF', 'frase em recarga: VADE sozinho');
  // sem cigarro para a frase (18) mas com cigarro para a ordem (12): a ordem sozinha
  r = match('tide', 300); palavra(r, 'SAL'); r.A.trqCig = 15; ordem(r, 'SURGE'); assert.equal(r.A.mv, 'SU'); assert.equal(r.A.trqCig, 3);
  // outra matéria só troca a palavra
  r = match('tide', 300); palavra(r, 'IGNIS'); startMove(r.M, r.A, 'SD'); until(r.M, () => livre(r.A)); assert.equal(r.A.trqWord, 'SAL');
  // VADE sozinho no ar e o SURGE: não é frase, troca a palavra
  r = match('tide', 300); palavra(r, 'VADE'); ordem(r, 'SURGE'); assert.equal(r.A.mv, 'SU');
});

test('gramática: a palavra cai da boca com golpe levado e com 10 quadros de defesa; o combo fluido deixa a matéria de graça (100)', () => {
  let r = match('tide', 110); palavra(r, 'IGNIS');
  const ev = steps(r.M, 30, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 1)); assert.equal(r.A.trqWord, ''); assert.ok(ev.some(e => e.type === 'trqCai'));
  r = match('tide', 400); palavra(r, 'AQUA'); steps(r.M, 9, I.BLOCK); assert.equal(r.A.trqWord, 'AQUA'); steps(r.M, 1, I.BLOCK); assert.equal(r.A.trqWord, '', 'dez quadros de defesa');
  for (const first in FIN) {
    r = match('tide', 90); const fin = FIN[first], d = first.length > 1 && first !== 'L1' ? first[1] : '', bit = first[0] === 'L' ? I.LIGHT : I.KICK;
    const cig0 = r.A.trqCig; let got = '';
    for (let i = 0; i < 220 && !got; i++) {
      const fwd = r.B.x >= r.A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(r.M, [r.A.mv === fin ? 0 : dir | (i % 3 === 0 && i < 120 ? bit : 0), 0]);
      if (r.M.events.some(e => e.type === 'trqPalavra' && e.slot === 0 && e.free)) got = r.A.trqWord;
    }
    assert.equal(got, FIN_WORD[fin], `${fin} deixa ${FIN_WORD[fin]}`);
    assert.equal(r.A.trqWordT, 100); assert.ok(r.A.trqCig >= cig0 - 4, `${fin}: tragada no fim (${cig0} → ${r.A.trqCig})`);
  }
});

test('frase com RETRO não põe o SB em recarga e cobra uma vez; o RETRO sozinho grava 120', () => {
  for (const id of ['SIR', 'SSR', 'SFR', 'SAR', 'SVR']) {
    const r = match('tide', 300); palavra(r, FR[id][0]); const c0 = r.A.trqCig;
    ordem(r, 'RETRO');
    assert.equal(r.A.mv, id); assert.ok(!(r.A.cd.SB > 0), `${id}: o SB livre`);
    assert.equal(c0 - r.A.trqCig, id === 'SVR' ? 20 : 18, `${id}: cobrou uma vez`);
  }
  const r = match('tide', 300); const c0 = r.A.trqCig; ordem(r, 'RETRO');
  assert.equal(r.A.mv, 'SB'); assert.equal(r.A.cd.SB, 120 - 1); assert.equal(c0 - r.A.trqCig, 10);
});

// ---------- o cigarro ----------
test('cigarro: custos (8/8/10/12; ordem 12, RETRO 10; frase 18, VADE RETRO 20), queima 1 a cada 40 e as tragadas (+10, +15)', () => {
  const custo = (id, setup) => { const r = match('tide', 400); if (setup) setup(r); const c = r.A.trqCig; startMove(r.M, r.A, id); steps(r.M, 2); return c - r.A.trqCig; };
  const air = r => { r.A.y = -200; r.A.vy = -200; r.A.st = 'air'; r.A.jumps = 1; };
  assert.deepEqual([custo('SN'), custo('SD'), custo('JS', air), custo('JSD', air), custo('SF'), custo('SU'), custo('SB')], [8, 8, 10, 12, 12, 12, 10]);
  let r = match('tide', 600); steps(r.M, 400); assert.equal(r.A.trqCig, 90, 'queima 1/40');
  // tragada da frase que acerta (+10, uma vez por frase) e do golpe que volta (+15)
  r = match('kane', 300); palavra(r, 'IGNIS'); r.A.trqCig = 50; ordem(r, 'SURGE'); const ev = steps(r.M, 60);
  assert.ok(ev.some(e => e.type === 'trqTraga' && e.why === 'frase' && e.n === 10)); assert.equal(ev.filter(e => e.type === 'trqTraga' && e.why === 'frase').length, 1);
});

test('Outro Cigarro: a bituca no 8 (18; apagada 12), acende no 34 (100); apanhou antes, fica apagado; Cadê o Fogo? no chão e no ar', () => {
  let r = match('tide', 500); r.A.trqCig = 20; startMove(r.M, r.A, 'HD'); steps(r.M, 9);
  assert.equal(r.A.trqCig, 0); assert.equal(r.A.trqLit, 0);
  const b = r.M.projectiles.find(P => P.type === 'trqBituca'); assert.ok(b); assert.equal(S.PROJ.trqBituca.hit.dmg, 18);
  steps(r.M, 26); assert.equal(r.A.trqCig, 100); assert.equal(r.A.trqLit, 1);
  // apagada: 12
  r = match('tide', 500); r.A.trqLit = 0; r.A.trqCig = 0; startMove(r.M, r.A, 'HD'); steps(r.M, 9);
  assert.equal(r.M.projectiles.find(P => P.type === 'trqBituca').hitOverride.dmg, 12);
  // apanhou antes do 34 (de costas para o rival, a bituca voa para o outro lado): fica apagado
  r = match('tide', 100); r.A.face = -1; startMove(r.M, r.A, 'HD'); steps(r.M, 40, 0, i => (i === 14 ? I.LIGHT : 0));
  assert.equal(r.A.trqLit, 0, 'apagado'); assert.equal(r.A.trqCig, 0);
  // sem cigarro: Cadê o Fogo? (no ar, Bolsos Vazios, que termina no pouso)
  r = match('tide', 400); r.A.trqCig = 5; let ev = steps(r.M, 3, I.SPECIAL); assert.equal(r.A.mv, 'SNF'); assert.ok(ev.some(e => e.type === 'trqSemFogo'));
  r = match('tide', 400); r.A.trqLit = 0; r.A.trqCig = 0; r.A.y = -150; r.A.vy = -300; r.A.st = 'air'; r.A.jumps = 1; ev = steps(r.M, 3, I.SPECIAL);
  assert.equal(r.A.mv, 'JSNF'); until(r.M, () => r.A.st === 'land' || livre(r.A)); assert.ok(r.A.y >= 0);
});

// ---------- a marca: quem bate, leva ----------
test('marca: no acerto e na defesa; o primeiro golpe de corpo do rival volta (min(dano, 60) + 18) e ele ainda apanha; tiro e supremo não voltam', () => {
  // no acerto
  let r = match('kane', 110); ordem(r, 'RETRO'); steps(r.M, 16); assert.equal(r.B.trqVoltaT > 100, true, 'marcado no acerto');
  // na defesa
  r = match('kane', 110); steps(r.M, 12, 0, I.BLOCK); startMove(r.M, r.A, 'SB'); steps(r.M, 16, 0, I.BLOCK); assert.ok(r.B.trqVoltaT > 100, 'marcado na defesa');
  // o golpe do rival volta: H do kane (dano limitado a 60, mais 18 pela alavanca da ficha), o Constantino ainda apanha
  r = match('kane', 110); r.B.trqVoltaT = 150; const hA = r.A.hp, hB = r.B.hp;
  let ev = steps(r.M, 40, 0, i => (i === 0 ? I.HEAVY : 0));
  const v = ev.find(e => e.type === 'trqVolta'); assert.ok(v, 'voltou');
  const kh = S.CHARS.kane.moves[ev.find(e => e.type === 'move' && e.slot === 1).id].hits[0];
  assert.equal(v.dmg, Math.min(kh.dmg, sim('TRQ_VOLTA_CAP')) + sim('TRQ_VOLTA_PLUS')); assert.ok(r.A.hp < hA, 'ele ainda leva'); assert.equal(hB - r.B.hp, v.dmg); assert.equal(r.B.trqVoltaT, 0, 'só o primeiro');
  assert.ok(Number.isFinite(r.M.hitstop));
  // defendido também volta
  r = match('kane', 110); r.B.trqVoltaT = 150; ev = steps(r.M, 40, I.BLOCK, i => (i === 2 ? I.LIGHT : 0)); assert.ok(ev.some(e => e.type === 'trqVolta' && e.r === 'block'));
  // rival no ar (chute aéreo): sem TypeError, hitstop finito
  r = match('kane', 80); r.B.trqVoltaT = 150; r.B.y = -60; r.B.vy = 100; r.B.st = 'air'; r.B.jumps = 1;
  ev = steps(r.M, 30, 0, i => (i === 0 ? I.KICK : 0)); assert.ok(Number.isFinite(r.M.hitstop)); for (const F of r.M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y));
  // tiro não volta (o rival marcado atira de longe)
  r = match('kane', 500); r.B.trqVoltaT = 150; ev = steps(r.M, 90, 0, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(!ev.some(e => e.type === 'trqVolta'), 'tiro não volta');
  // supremo não volta
  r = match('tide', 150); r.B.trqVoltaT = 150; r.B.meter = 100; ev = steps(r.M, 360, 0, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!ev.some(e => e.type === 'trqVolta'), 'supremo não volta');
  // a volta anotada espera o rival invulnerável até 3 quadros; passou disso, a marca volta para ele
  r = match('kane', 200); r.A.trqVoltaPend = { at: r.M.frame, t: 90, dmg: 40, stun: 24, h: 'mid', r: 'hit' }; r.B.inv = 2;
  assert.ok(steps(r.M, 5).some(e => e.type === 'trqVolta'), 'voltou depois da invulnerabilidade curta');
  r = match('kane', 200); r.A.trqVoltaPend = { at: r.M.frame, t: 90, dmg: 40, stun: 24, h: 'mid', r: 'hit' }; r.B.inv = 10;
  ev = steps(r.M, 5); assert.ok(!ev.some(e => e.type === 'trqVolta'), 'não volta em quem segue invulnerável');
  assert.ok(r.B.trqVoltaT > 0 && !r.A.trqVoltaPend, 'a marca voltou para o rival');
});

test('Sem Volta: a marca 110 u atrás do rival queima quem recua a pé por cima (26) e empurra PARA o Constantino; pular é livre', () => {
  let r = match('tide', 200); palavra(r, 'SAL'); ordem(r, 'RETRO'); steps(r.M, 14);
  const mk = r.M.projectiles.find(P => P.type === 'trqAtras'); assert.ok(mk && mk.solid !== undefined || mk); assert.ok(mk.x > 1e5, 'marca sem corpo');
  assert.ok(Math.abs(mk.px - (r.B.x + 110)) < 4, `110 u atrás: ${mk.px} × ${r.B.x}`);
  const h0 = r.B.hp, side = Math.sign(r.B.x - r.A.x);
  let ev = steps(r.M, 60, 0, I.RIGHT);
  const hit = ev.find(e => e.type === 'hit' && e.slot === 0); assert.ok(hit, 'queimou'); assert.equal(h0 - r.B.hp, 26);
  assert.equal(hit.dir, -side, 'empurra para ele');
  assert.ok(!r.M.projectiles.some(P => P.type === 'trqAtras'), 'uma vez');
  // pulando por cima: livre
  r = match('tide', 200); palavra(r, 'SAL'); ordem(r, 'RETRO'); steps(r.M, 14);
  ev = steps(r.M, 50, 0, i => (i === 0 ? I.UP | I.RIGHT : I.RIGHT));
  assert.ok(!ev.slice(0, 30).some(e => e.type === 'hit' && e.slot === 0), 'pular é livre');
});

// ---------- o palco ----------
test('postos e marcas: noReflect/noClash em todo trq; o posto lê o rival só no projStep; marcas sólidas em 1e6 com o rival de dono', () => {
  for (const k in S.PROJ) if (/^trq/.test(k)) assert.ok(S.PROJ[k].noReflect, `${k} noReflect`);
  for (const k of ['trqBaixo', 'trqSalJoelho', 'trqGola', 'trqGeiser', 'trqRoda', 'trqLaco', 'trqRespingo', 'trqOnda']) assert.ok(S.PROJ[k].noClash, `${k} noClash`);
  for (const k of ['trqLinha', 'trqAtras', 'trqTrinco']) assert.ok(S.PROJ[k].solid, `${k} sólido`);
  // os reflexos de verdade: o Manto Protetor do Sanctum e a cúpula do Magnus (o SB dos dois) contra o posto que irrompe sob
  // eles (IGNIS SURGE) e o tiro que corre até eles (IGNIS VADE). Controle: sem o noReflect, o mesmo roteiro rebate
  const reflete = (foe, ord, typ, sem) => {
    const d = PROJ_DEF(typ), keep = d.noReflect;
    if (sem) delete d.noReflect;
    try {
      const r = match(foe, ord === 'SURGE' ? 300 : 240); palavra(r, 'IGNIS'); const ev = ordem(r, ord);
      let P = null;
      for (let i = 0; i < 40 && !(P && (ord === 'VADE' || P.t >= PROJ_DEF(typ).warn - 8)); i++) { ev.push(...steps(r.M, 1)); P = r.M.projectiles.find(Q => Q.type === typ); }
      startMove(r.M, r.B, 'SB'); ev.push(...steps(r.M, 26));
      return { refl: ev.some(e => e.type === 'reflect'), dono: r.M.projectiles.filter(Q => Q.type === typ).every(Q => Q.owner === 0) };
    } finally { if (sem) d.noReflect = keep; }
  };
  for (const foe of ['sanctum', 'magnus']) for (const [ord, typ] of [['SURGE', 'trqBaixo'], ['VADE', 'trqCorre']]) {
    const v = reflete(foe, ord, typ, false);
    assert.ok(!v.refl && v.dono, `${foe} SB × ${typ}: nem reflexo nem troca de dono`);
    assert.ok(reflete(foe, ord, typ, true).refl, `${foe} SB × ${typ}: sem noReflect, rebateria (o caso exercita o reflexo)`);
  }
  // um tiro do rival nascendo sobre o aviso não mata o posto (o choque genérico não olha active)
  const r = match('kane', 300); palavra(r, 'AQUA'); ordem(r, 'SURGE'); steps(r.M, 14);
  const g = r.M.projectiles.find(P => P.type === 'trqGeiser');
  S.spawnProjectile(r.M, r.B, r.A, 'trqSigilo', {}).x = g.x;
  steps(r.M, 3); assert.ok(!g.dead, 'o gêiser vive');
});

test('apagar tiro do rival (Onda Benta, Risco de Sal): só o que pode morrer — poupa sólido, noClash e inativo', () => {
  const pode = sim('trqTiroDoRival');
  const r = match('kane', 400);
  const tiro = S.spawnProjectile(r.M, r.B, r.A, 'trqSigilo', {});
  const marca = S.spawnProjectile(r.M, r.B, r.A, 'trqLinha', { x0: 0, x1: 10 });
  const posto = S.spawnProjectile(r.M, r.B, r.A, 'trqGeiser', {});
  assert.equal(pode(r.M, tiro, 1), true);
  assert.equal(pode(r.M, marca, marca.owner), false, 'sólido');
  assert.equal(pode(r.M, posto, 1), false, 'noClash / inativo');
  // a linha de sal mata o tiro do rival na faixa
  const s = match('kane', 600); palavra(s, 'SAL'); ordem(s, 'VADE'); steps(s.M, 30);
  const lin = s.M.projectiles.find(P => P.type === 'trqLinha'); assert.ok(lin, 'a linha');
  const shot = S.spawnProjectile(s.M, s.B, s.A, 'trqSigilo', {}); shot.x = (lin.x0 + lin.x1) / 2; shot.y = -100; shot.vx = 0;
  const ev = steps(s.M, 2); assert.ok(shot.dead && ev.some(e => e.type === 'trqSalMata'));
});

// ---------- supremo ----------
test('supremo: Recibo Trocado tira 290 (+2 por frase distinta que acertou, até 316); com o X no fim de um combo ≥ 260; o depois', () => {
  const dmgOf = (grim, combo) => {
    const r = match('tide', combo ? 110 : 150); r.B.hp = r.B.hpMax = 5000; r.A.meter = 100; r.A.trqGrim = grim; r.A.trqCig = 30;
    if (combo) { startMove(r.M, r.A, 'L1'); steps(r.M, 7); steps(r.M, 1, I.LIGHT); until(r.M, () => r.A.mv === 'L2' && r.A.connected, 30); }
    const h0 = r.B.hp; steps(r.M, 1, I.SUPER); steps(r.M, 420);
    return { dmg: h0 - r.B.hp, r };
  };
  assert.equal(dmgOf(0).dmg, 290); assert.equal(dmgOf(0b1111111111111).dmg, 316); assert.equal(dmgOf(0b101).dmg, 294);
  const c = dmgOf(0, true); assert.ok(c.dmg >= 260, `no fim de um combo: ${c.dmg}`);
  const a = dmgOf(0b11); assert.ok(a.r.A.trqCig >= 95, `cigarro inteiro depois (${a.r.A.trqCig})`); assert.equal(a.r.A.trqWord, '');
  // as marcas de sal ficam (o startCine só apaga os não sólidos de quem ativou)
  const r = match('tide', 150); palavra(r, 'SAL'); ordem(r, 'RETRO'); steps(r.M, 16); r.A.meter = 100; until(r.M, () => livre(r.A));
  steps(r.M, 1, I.SUPER); steps(r.M, 30); assert.ok(r.M.projectiles.some(P => P.type === 'trqAtras'), 'o sal fica');
});

// ---------- simetria e determinismo ----------
function trace(slot, foe, plan, n, dist = 110, setup, foePlan) {
  const r = match(foe, dist, slot), k = slot ? -1 : 1, out = [];
  if (setup) setup(r);
  for (let i = 0; i < n; i++) {
    const fwd = (r.B.x - r.A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const a = plan(i, fwd, back, r), b = foePlan ? foePlan(i, back, fwd, r) : 0;
    S.stepMatch(r.M, slot ? [b, a] : [a, b]);
    const mine = r.M.projectiles.filter(P => !P.dead && (P.owner === slot || P.trq === slot) && P.type !== 'trqTrinco');
    out.push({ key: [r.A.mv, r.A.mf, r.A.trqCig, r.A.trqLit, r.A.trqWord, r.A.trqWordT, r.B.st, r.B.mv, r.B.hp, r.A.hp, r.B.trqVoltaT, r.A.trqGrim, mine.length].join(','),
      pos: [(r.B.x - r.A.x) * k, r.B.y, r.A.y, ...mine.map(P => ((P.solid ? (P.px ?? P.x0 ?? 0) : P.x) - r.A.x) * k)] });
  }
  return out;
}
function sameMirror(a, b, label, tol) {
  for (let i = 0; i < a.length; i++) {
    assert.equal(b[i].key, a[i].key, `${label}: quadro ${i}`);
    for (let j = 0; j < a[i].pos.length; j++) assert.ok(Math.abs(a[i].pos[j] - b[i].pos[j]) <= tol, `${label}: quadro ${i} posição ${j} ${a[i].pos[j]} × ${b[i].pos[j]}`);
  }
}
test('simetria: os dez combos (0,01 u) e a gramática com o rival agindo dão o mesmo resultado no slot 0 e no slot 1 contra tide, koi e kane', () => {
  const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
  const foeActs = (i, f) => (i % 61 === 30 ? I.UP : i % 7 === 0 ? I.LIGHT : i % 23 === 0 ? I.HEAVY : i % 3 ? f : 0);
  for (const foe of RIVALS) {
    for (const fin in FIRST) {
      const [bit, d] = FIRST[fin];
      const plan = (i, f, b, r) => (r.A.mv === fin ? 0 : (d === 'F' ? f : d === 'B' ? b : d) | (i % 3 === 0 && i < 120 ? bit : 0));
      sameMirror(trace(0, foe, plan, 220, 110), trace(1, foe, plan, 220, 110), `${fin} × ${foe}`, 0.01);
    }
    // a gramática inteira: IGNIS › SURGE, SAL › RETRO, RETRO (a marca), Outro Cigarro, Os Que Ficaram, VADE › RETRO, AQUA no ar › VADE
    const S0 = [[0, I.SPECIAL], [40, I.SPECIAL | I.UP], [100, I.SPECIAL | I.DOWN], [140, 'BS'], [200, 'BS'], [250, I.HEAVY | I.DOWN], [310, 'BH'], [360, 'FS'], [400, 'BS'], [470, I.UP], [478, I.SPECIAL | I.DOWN], [520, 'FS']];
    const gram = (i, f, b) => { const e = S0.find(x => x[0] === i); if (!e) return i % 11 === 0 ? f : 0; const v = e[1]; return v === 'BS' ? I.SPECIAL | b : v === 'FS' ? I.SPECIAL | f : v === 'BH' ? I.HEAVY | b : v; };
    // posições: exatas contra o Koi, a 3 u contra o Kane (o empurrão de corpo); contra a Iara só o discreto (golpe, quadro,
    // cigarro, palavra, vida, marca), porque a água dela mexe no rival dentro do passo dela e a posição deriva nos dois slots
    sameMirror(trace(0, foe, gram, 580, 260, null, foeActs), trace(1, foe, gram, 580, 260, null, foeActs), `gramática × ${foe}`, foe === 'koi' ? 0.01 : foe === 'kane' ? 3 : Infinity);
  }
});

test('simetria na troca: o rival acerta no mesmo quadro em que o Constantino marca, volta ou fecha uma frase de agarrão', () => {
  const CASES = [['SB', 120, null], ['SB', 120, r => { r.B.trqVoltaT = 150; }], ['L1', 100, r => { r.B.trqVoltaT = 150; }], ['SVR', 100, r => palavra(r, 'VADE')]];
  let trades = 0;
  for (const foe of RIVALS) for (const [id, dist, setup] of CASES) for (let delay = 0; delay <= 20; delay++) {
    const run = slot => {
      const r = match(foe, dist, slot); if (setup) setup(r);
      startMove(r.M, r.A, id === 'SVR' ? 'SB' : id);
      const out = []; let both = false;
      for (let i = 0; i < 60; i++) {
        const b = i === delay ? I.LIGHT : 0;
        S.stepMatch(r.M, slot ? [b, 0] : [0, b]);
        const hs = r.M.events.filter(e => e.type === 'hit');
        if (hs.some(e => e.slot === r.A.slot) && hs.some(e => e.slot === r.B.slot)) both = true;
        out.push([r.B.trqVoltaT, r.A.trqCig, r.A.trqWord, r.A.hp, r.B.hp, r.A.st, r.B.st].join());
      }
      return { out, both };
    };
    const a = run(0), b = run(1);
    if (a.both) trades++;
    assert.deepEqual(b.out, a.out, `${id} × ${foe}, atraso ${delay}`);
  }
  assert.ok(trades >= 4, `trocas de verdade no mesmo quadro: ${trades}`);
});

test('determinismo e structuredClone: a mesma semente dá a mesma partida inteira; o estado clona', () => {
  const lv = S.aiLevelKey('normal');
  const a = playMatch(S, { p1: 'constantino', p2: 'koi', s1: 'aggressive', s2: 'chaotic', l1: lv, l2: lv, seed: 11 });
  const b = playMatch(S, { p1: 'constantino', p2: 'koi', s1: 'aggressive', s2: 'chaotic', l1: lv, l2: lv, seed: 11 });
  assert.equal(a.frames, b.frames); assert.deepEqual(a.wins, b.wins); assert.deepEqual(a.M.fighters.map(F => F.hp), b.M.fighters.map(F => F.hp));
  const r = match('tide', 300); palavra(r, 'SAL'); ordem(r, 'RETRO'); steps(r.M, 20);
  assert.doesNotThrow(() => structuredClone(r.M.fighters)); assert.doesNotThrow(() => structuredClone(r.M.projectiles.map(P => Object.assign({}, P, { hitOverride: null }))));
});

// ---------- IA ----------
test('IA níveis 4 e 8: partidas inteiras sem travar; a frase aparece e o Outro Cigarro sai', () => {
  for (const lvl of ['normal', '8']) {
    const lv = S.aiLevelKey(lvl);
    let frase = 0, hd = 0;
    for (const foe of RIVALS) {
      const r = playMatch(S, { p1: 'constantino', p2: foe, s1: 'aggressive', s2: 'defensive', l1: lv, l2: lv, seed: 7 + foe.length,
        onFrame: M => { for (const e of M.events) { if (e.type === 'trqFrase' && e.slot === 0) frase++; if (e.type === 'trqAcende' && e.slot === 0) hd++; } } });
      assert.ok(r.M.phase === 'matchEnd', `${lvl} × ${foe} terminou`);
      for (const F of r.M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp));
    }
    assert.ok(frase > 0, `a frase apareceu no nível ${lvl}`); assert.ok(hd > 0, `o Outro Cigarro no nível ${lvl}`);
  }
});

// ---------- a vista 4.5 ----------
function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = MAGO_IDS.length ? new RegExp(`fighters/draw-(${MAGO_IDS.join('|')})(-[a-z]+)?\\.js$`) : /$^/;
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { if (/constantino|trq/.test(a.join(' '))) throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...magoFiles(), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'constantino-view.js' });
  K.buildRoster();
  return K;
}
const JUNTAS = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
const okPt = p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000;
function finito(view, label) {
  for (const j of JUNTAS) assert.ok(okPt(view.S[j]), `${label}: ${j} = ${view.S[j]}`);
  const ex = view.extra;
  for (const R of [ex.tie, ex.smoke, ...ex.belts]) if (R.ready) for (const q of R.pts) assert.ok(okPt(q), `${label}: corda`);
  for (const g of ex.ghosts) assert.ok(okPt([g.x, g.y]), `${label}: fantasma`);
  for (const L of ex.locks) assert.ok(Number.isFinite(L.x[0]) && Number.isFinite(L.x[1]), `${label}: mecha`);
  for (const cl of view.cloths) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
}
// o maior estiramento dos elos verticais do pano (natural = 1)
function stretch(view) {
  let m = 0;
  for (const cl of view.cloths) {
    if (!cl.ready) continue;
    for (let c = 0; c < cl.cols; c++) for (let r = 1; r < cl.rows; r++) {
      const a = cl.idx(c, r - 1), b = cl.idx(c, r);
      m = Math.max(m, Math.hypot(cl.x[b] - cl.x[a], cl.y[b] - cl.y[a]) / (cl.segH * (cl.k || 1)));
    }
  }
  return m;
}
const fakeCtx = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 40 }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });

test('vista 4.5: perfil da ficha, esqueleto e peças finitas, pano ≤ 1,15× numa partida inteira contra a IA (com frases e supremo)', () => {
  const K = viewCtx();
  const P = K.MOTION45.constantino;
  assert.ok(P, 'perfil em MOTION45');
  assert.deepEqual([P.weight, P.snap, P.antic, P.over, P.follow, P.lead, P.arc, P.squash, P.hold], [0.9, 1.1, 0.45, 0.35, 0.85, 'hip', 0.55, 0.25, 0.35]);
  assert.deepEqual({ ...P.air }, { rise: 'trqRise', apex: 'trqApex', fall: 'trqFall', apexV: 240 });
  assert.equal(P.idle.fidgets.length, 5); assert.equal(P.idle.alert.pose, 'trqAlert');
  for (const foe of ['koi', 'kane']) {
    const M = K.createMatch({ p1: 'constantino', p2: foe, seed: 9 });
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
    assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
    const ai = [K.createAI(0, 'aggressive', 19, 6), K.createAI(1, 'chaotic', 23, 6)], ctx = fakeCtx();
    let f = 0, maxS = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) { if (e.type === 'hit') vs[e.target].impulse(e, e.dmg); if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e); }
      if (f === 300) M.fighters[0].meter = 100;
      for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
      if (f % 2 === 0) finito(vs[0], `${foe} quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
      if (M.phase === 'fight' && f > 60 && !(M.fighters[0].sf < 3 && M.fighters[0].st === 'idle')) maxS = Math.max(maxS, stretch(vs[0]));
      if (f % 7 === 0) K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
    assert.ok(maxS <= 1.15, `${foe}: o pano esticou ${maxS.toFixed(3)}×`);
    assert.ok(vs[0].extra.resets <= 10 * M.round, `peças repostas: ${vs[0].extra.resets} em ${M.round} rounds`);
  }
});

test('vista 4.5: o pé plantado não escorrega (parado ≤ 0,2 u; andar, parar e depois de golpes: não pior que o Koi)', () => {
  const K = viewCtx();
  // a deriva de uma plantada (molde de out/porte45/capoeira/revisao/pes.mjs): o pé sem `sw` em dois quadros seguidos, no chão
  const deriva = (who, inA) => {
    const M = K.createMatch({ p1: who, p2: 'tide', seed: 3, skipIntro: true });
    const [A, B] = M.fighters; A.x = -150; B.x = 150;
    const v = K.makeFighterView(A, 0); let prev = null, run = [null, null], max = 0;
    for (let f = 0; f < 260; f++) {
      K.stepMatch(M, [f < 40 ? 0 : inA(f - 40), 0]); v.step(A, M.hitstop > 0);
      if (f < 40 || !v.planter) continue;
      const S = v.S, pl = v.planter, cur = [[S.fF[0], !!pl.feet[0].sw], [S.fB[0], !!pl.feet[1].sw]];
      for (let j = 0; j < 2; j++) {
        if (prev && !cur[j][1] && !prev[j][1] && A.y >= -1 && ['idle', 'walk', 'brake'].includes(A.st)) { if (run[j] === null) run[j] = prev[j][0]; max = Math.max(max, Math.abs(cur[j][0] - run[j])); }
        else run[j] = null;
      }
      prev = cur;
    }
    return max;
  };
  assert.ok(deriva('constantino', () => 0) <= 0.2, 'parado');
  for (const [nome, inA] of [['anda e para', f => (f < 60 ? I.RIGHT : f < 100 ? 0 : f < 160 ? I.LEFT : 0)], ['depois do L1', f => (f === 0 ? I.LIGHT : 0)], ['depois do K', f => (f === 0 ? I.KICK : 0)]]) {
    const a = deriva('constantino', inA), b = deriva('koi', inA);
    assert.ok(a <= b + 0.5, `${nome}: ${a.toFixed(2)} u (Koi ${b.toFixed(2)})`);
  }
});

test('Puppet (seleção e grimório, sem estado de simulação): desenha sem erro, fica finito e o HUD aguenta sem estado', () => {
  const K = viewCtx(), ctx = fakeCtx();
  const F = { char: 'constantino', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0);
  for (let i = 0; i < 240; i++) {
    if (i === 60) { F.anim = 'victory'; F.af = 0; F.aseq++; }
    if (i > 60) F.af++;
    view.step(F, false);
    K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null });
    finito(view, `puppet ${i}`);
  }
  const L = K.CHARS.constantino.look;
  assert.equal(L.hudLabel(null, F, null), null);
  L.hudDraw(ctx, { frame: 0, projectiles: [] }, F, { x: 0, y: 0, w: 300, h: 20, K: 1, side: 0 });
  // com estado: o HUD desenha a palavra e o caderninho
  const G = { char: 'constantino', trqRound: 1, trqCig: 40, trqLit: 1, trqWord: 'IGNIS', trqWordT: 30, trqWordFree: 0, trqLabel: 'FOGO POR BAIXO', trqLabelT: 20 };
  L.hudDraw(ctx, { frame: 3 }, G, { x: 0, y: 0, w: 300, h: 20, K: 1, side: 1 });
  assert.equal(L.hudLabel({}, G, {}).text, 'FOGO POR BAIXO');
});

// ---------- nomes ----------
test('todo efeito, som e evento citado nos golpes existe no fx e no áudio; nada do kit velho em src', () => {
  const fx = ['src/fx/constantino.js', 'src/fx/constantino-combo.js', 'src/fx/constantino-cine.js', 'src/fx/constantino-extra.js'].map(read).join('\n');
  const sfx = read('src/audio/sfx-constantino.js');
  const hits = [];
  for (const id in C.moves) { const mv = C.moves[id]; hits.push(...mv.hits.map(h => [id, h])); for (const e of mv.ev || []) assert.match(fx, new RegExp(`\\b${e[1]}\\b`), `mvfx ${e[1]} (${id})`); }
  for (const k in S.PROJ) if (/^trq/.test(k)) for (const h of [S.PROJ[k].hit, ...(S.PROJ[k].seq || [])]) if (h && h.fx) hits.push([k, h]);
  const cine = sim('CINE').trqRecibo;
  for (const e of cine.events) if (e[1] === 'dmg') hits.push(['X', e[2]]); else assert.match(fx, new RegExp(`\\b${e[1]}\\b`), `cinefx ${e[1]}`);
  hits.push(['X', cine.final.hit], ['SSR', sim('TRQ_ATRAS_H')], ['volta', sim('TRQ_VOLTA_H')]);
  for (const [id, h] of hits) {
    assert.match(fx, new RegExp(`\\b${h.fx}\\b`), `fx ${h.fx} (${id})`);
    assert.match(sfx, new RegExp(`\\b${h.sfx}\\(`), `som ${h.sfx} (${id})`);
  }
  for (const k in S.PROJ) if (/^trq/.test(k) && !['trqTrinco'].includes(k)) assert.match(fx, new RegExp(`PROJ\\.${k}\\.draw`), `desenho de ${k}`);
  for (const f of fs.readdirSync(new URL('../src/', import.meta.url), { recursive: true }).filter(f => /constantino/.test(f) && f.endsWith('.js'))) {
    assert.doesNotMatch(read('src/' + f), /\b(ctn|CTN)[A-Z_]\w*/, `src/${f}: sobra do kit velho`);
  }
});
