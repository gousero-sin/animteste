// Testes do Monge Feiticeiro da Gravidade (monolito, variante feiticeira do monk, motor 4.5): identidade e kit, cada
// golpe acerta o rival parado, PESO E LEVEZA (marca no acerto e no bloqueio, nada no aparo, o núcleo aplica a gravidade,
// o andar e o quique depois dos dois lutadores, a QUEDA com bônus e recarga), as lajes (sobem, pairam, caem, assentam,
// esfarelam, até três, as ordens LEVE e PESADO), o poço (puxa, engole projétil, implode), a Prensa, os dez combos
// fluidos, o supremo, round novo, espelho, simetria espelhada (mecânica, especiais e os dez combos contra tide, koi e
// kane) e determinismo, a IA, nomes e efeitos referenciados, a pureza da simulação, os sons e a vista 4.5 com o Puppet.
// Rodar: node --test tests/monolito.test.mjs     (oponentes: só tide, koi e kane)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMago, magoFiles, MAGO_IDS } from './final-harness.mjs';

const S = loadMago('monolito');
const I = S.IN;
const C = S.CHARS.monolito;
const sim = name => C.onTick.constructor(`return ${name}`)();

function match(p2 = 'tide', dist = 200, o = {}, slot = 0) {
  const M = S.createMatch(Object.assign({ p1: slot ? p2 : 'monolito', p2: slot ? 'monolito' : p2, seed: 3, skipIntro: true }, o));
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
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
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const slabs = (M, slot = 0) => M.projectiles.filter(P => !P.dead && (P.type === 'mltLaje' || P.type === 'mltLajeP') && P.o.by === slot);
const mark = (M, A, B, pol, t = 600) => sim('mltMark')(M, A, B, pol, t, 'teste');
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB',
  'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const FLUID = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('identidade: motor 4.5, 49 golpes com nome, descrições, stats, rig, paleta do monge e peças físicas do feiticeiro', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge Feiticeiro da Gravidade'); assert.equal(C.short, 'MONÓLITO'); assert.equal(C.glyph, '磐');
  assert.deepEqual(Object.keys(C.moves).sort(), FULL_SET.slice().sort());
  for (const id in C.moves) assert.ok(C.moves[id].name && /[a-zà-ú]/i.test(C.moves[id].name), `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc`);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.R.weapon, 'sigil');
  // o mesmo monge: corpo e paleta do Monge da Gravidade
  const def = sim('MLT_DEF'), monk = S.CHARS.monk;
  assert.deepEqual([def.rig.scale, def.rig.lw, def.rig.tw, def.rig.hr], [0.96, 19, 27, 22]);
  assert.equal(C.look.accent, monk.look.accent); assert.equal(C.look.mlt.robe, monk.look.grv.robe); assert.equal(C.look.mlt.sash, monk.look.grv.sash);
  assert.equal(C.look.cloth.map(c => c.mlt).join(' '), 'skirt kasaya sash sleeveB sleeveF');
  const rig = read('src/fighters/draw-monolito-rig.js');
  assert.match(rig, /new PhysRope\(MLT_MALA_N/); assert.match(rig, /new PhysRope\(MLT_TAIL_N/); assert.match(rig, /new PhysRope\(MLT_TALI_N/); assert.match(rig, /new OrbitSwarm\(MLT_PEBBLES/);
  assert.match(read('src/fighters/draw-monolito-motion.js'), /defineMotion\('monolito', \{/);
  // a maioria dos golpes é feitiço: polaridade, entidade no palco ou ordem às lajes
  const src = ['monolito', 'monolito-special', 'monolito-plus', 'monolito-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
  let spells = 0;
  for (const id of FULL_SET) {
    const mv = C.moves[id];
    if (mv.proj || mv.script || mv.hits.some(h => h.mlt || h.mltPress) || /mlt\w*Fx|mltRoll|mltSolePebble|mltRosary|mltStair|mltPend|mltCrack|mltMo/.test(JSON.stringify(mv.ev || []))) spells++;
  }
  assert.ok(spells >= 40, `feitiços ${spells}`);
  void src;
});

// ---------- cada golpe sai e acerta o rival parado ----------
const AIR = new Set(['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JS', 'JSD']);
const LAUNCH = { LU2: 'LU', KU2: 'KU' };
const DIST = { SN: [170, 190], SF: [230, 250], SD: [200, 320], HD: [170, 240], HB: [70, 90], JS: [200, 260] };
for (const id of FULL_SET.filter(x => x !== 'X')) {
  test(`golpe ${id} sai e acerta o rival parado`, () => {
    let total = 0;
    for (const d of DIST[id] || [70, 100]) {
      const M = match('tide', d), [A, B] = M.fighters;
      if (AIR.has(id)) { A.y = -120; A.vy = 0; A.st = 'air'; }
      if (id === 'SU') { B.y = -160; B.vy = 0; B.st = 'air'; }
      if (LAUNCH[id]) { S.startMoveForTest(M, A, LAUNCH[id]); for (let i = 0; i < 40 && B.st !== 'juggle'; i++) steps(M, 1); steps(M, 2); }
      S.startMoveForTest(M, A, id);
      const ev = steps(M, id === 'SF' ? 280 : 90);
      total += hits(ev).filter(e => !LAUNCH[id] || e.mv === id).length;
    }
    assert.ok(total >= 1, `${id} não acertou`);
  });
}

// ---------- PESO E LEVEZA ----------
test('peso: estado no rival, zerado no começo; feitiço LEVE marca 180 no acerto e 90 no bloqueio; PESADO idem; o golpe sem polaridade não marca', () => {
  let M = match('tide', 100), [A, B] = M.fighters;
  assert.equal(B.mltPeso, 0); assert.equal(A.mltPeso, 0);
  S.startMoveForTest(M, A, 'L1'); steps(M, 30);
  assert.equal(B.mltPeso, 0, 'L1 sem polaridade');
  M = match('tide', 100); [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'HU');
  for (let i = 0; i < 30 && !B.mltPeso; i++) steps(M, 1);
  assert.equal(B.mltPeso, -1); assert.ok(B.mltPesoT > 170 && B.mltPesoT <= 180, `${B.mltPesoT}`);
  assert.equal(A.mltPeso, 0, 'nada no monge');
  // bloqueado: metade
  M = match('tide', 100); [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'HU');
  for (let i = 0; i < 30 && !B.mltPeso; i++) steps(M, 1, 0, I.BLOCK);
  assert.equal(B.mltPeso, -1); assert.ok(B.mltPesoT <= 90 && B.mltPesoT > 80, `bloqueio ${B.mltPesoT}`);
  // PESADO pela rasteira do KCD (golpe com mlt: 1)
  M = match('tide', 90); [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'KCD');
  for (let i = 0; i < 20 && !B.mltPeso; i++) steps(M, 1);
  assert.equal(B.mltPeso, 1);
  // o tempo acaba e a marca some (o relógio para no congelamento do impacto)
  steps(M, 320);
  assert.equal(B.mltPeso, 0);
});

test('peso: aparo não marca', () => {
  const M = match('tide', 100), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'HU');
  // o aparo: aperta o bloqueio pouco antes do ativo
  steps(M, 1); steps(M, 7, 0, i => (i === 5 ? I.BLOCK : 0));
  const ev = steps(M, 20);
  assert.ok(ev.some(e => e.type === 'parry') || B.st === 'parry' || B.mltPeso === 0);
  assert.equal(B.mltPeso, 0);
});

test('peso: o núcleo aplica a gravidade (LEVE 0,7, PESADO 1,6), o andar 0,8 e o pulo muda de altura', () => {
  const apex = pol => {
    const M = match('tide', 400), [A, B] = M.fighters;
    if (pol) mark(M, A, B, pol, 900);
    steps(M, 2);
    if (pol === -1) assert.equal(B.grav, sim('MLT_GRAV_LEVE'));
    if (pol === 1) assert.equal(B.grav, sim('MLT_GRAV_PESADO'));
    let top = 0;
    steps(M, 80, 0, i => { top = Math.min(top, B.y); return i === 0 ? I.UP : 0; });
    return top;
  };
  const n = apex(0), l = apex(-1), h = apex(1);
  assert.ok(l < n * 1.3, `leve ${l} normal ${n}`);
  assert.ok(h > n * 0.75, `pesado ${h} normal ${n}`);
  const M = match('tide', 500), [A, B] = M.fighters;
  mark(M, A, B, 1, 900); steps(M, 2);
  const x0 = B.x; steps(M, 30, 0, I.LEFT);
  const walk = Math.abs(B.x - x0);
  const N = match('tide', 500), [, B2] = N.fighters, x1 = B2.x; steps(N, 30, 0, I.LEFT);
  const ratio = walk / Math.abs(B2.x - x1);
  assert.ok(ratio > 0.7 && ratio < 0.9, `andar ${ratio.toFixed(2)}`);
});

test('QUEDA: golpe PESADO no rival LEVE no ar — bônus (+20 e +20%), crava, fica PESADO 120, recarga 240 sem outra Queda', () => {
  const M = match('tide', 260), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000;
  mark(M, A, B, -1, 900);
  // o rival pula alto (leve) e a Mão que Pesa desce nele
  steps(M, 2, 0, I.UP);
  for (let i = 0; i < 40 && B.y > -200; i++) steps(M, 1);
  S.startMoveForTest(M, A, 'SD');
  let ev = [];
  for (let i = 0; i < 44 && !ev.some(e => e.type === 'mltQueda'); i++) ev = ev.concat(steps(M, 1));
  const q = ev.find(e => e.type === 'mltQueda');
  assert.ok(q, 'Queda');
  const h = hits(ev).find(e => e.proj);
  assert.equal(h.dmg, Math.round(sim('MLT_HIT_COL').dmg * (1 + sim('MLT_QUEDA_MUL'))) + sim('MLT_QUEDA_ADD'), `dano ${h.dmg}`);
  assert.equal(sim('MLT_QUEDA_ADD'), 20); assert.equal(sim('MLT_QUEDA_MUL'), 0.2);
  assert.equal(B.mltPeso, 1); assert.ok(B.mltPesoT <= 120 && B.mltPesoT > 100, `${B.mltPesoT}`);
  assert.ok(B.mltQuedaCD > 230);
  assert.ok(B.gb || B.gbUsed || B.st === 'down', 'cravado');
  // dentro da recarga, LEVE e PESADO de novo não dão outra Queda
  steps(M, 40);
  mark(M, A, B, -1, 900); B.y = -220; B.vy = 0; B.st = 'air';
  const P = S.spawnProjectile(M, A, B, 'mltColuna', { x: B.x });
  ev = steps(M, 30);
  assert.ok(!ev.some(e => e.type === 'mltQueda'), 'sem Queda na recarga');
  void P;
});

test('LEVE: o feitiço no chão ergue o rival (sobe ao apanhar), o golpe de corpo não; PESADO: o empurrão cai para 0,75', () => {
  const kb = (pol, id) => {
    const M = match('tide', 90), [A, B] = M.fighters;
    if (pol) mark(M, A, B, pol, 900);
    S.startMoveForTest(M, A, id);
    for (let i = 0; i < 30 && !(A.hitMask & 1); i++) steps(M, 1);
    return [B.st, B.vx, B.vy];
  };
  assert.equal(kb(0, 'K')[0], 'hitstun');
  assert.equal(kb(-1, 'K')[0], 'hitstun');
  const l = kb(-1, 'LCD');
  assert.equal(l[0], 'juggle'); assert.ok(l[2] < -300, `${l[2]}`);
  const n = kb(0, 'H'), p = kb(1, 'H');
  assert.ok(Math.abs(p[1]) < Math.abs(n[1]) * 0.8, `${p[1]} x ${n[1]}`);
});

// ---------- as lajes ----------
test('lajes: nasce a 170, sobe em 16, paira a 215 por 300 e cai sozinha; assenta, fica 420 e esfarela', () => {
  const M = match('tide', 600), [A] = M.fighters;
  S.startMoveForTest(M, A, 'SN');
  steps(M, 12);
  let L = slabs(M);
  assert.equal(L.length, 1); assert.ok(Math.abs(L[0].o.rx - (A.x + 170)) < 2);
  assert.equal(L[0].o.st, 'sobe');
  steps(M, 18);
  assert.equal(L[0].o.st, 'paira'); assert.ok(Math.abs(L[0].o.ry + 215) < 6, `${L[0].o.ry}`);
  steps(M, 300);
  assert.ok(L[0].o.st === 'cai' || L[0].o.st === 'chao', L[0].o.st);
  steps(M, 20);
  assert.equal(L[0].o.st, 'chao');
  const ev = steps(M, 430);
  assert.ok(ev.some(e => e.type === 'mltCrumble'));
  assert.equal(slabs(M).length, 0);
  void L;
});

test('lajes: até três (a quarta esfarela a mais velha); PESADO derruba as que pairam, LEVE ergue as do chão', () => {
  const M = match('tide', 700), [A] = M.fighters;
  for (let k = 0; k < 4; k++) { A.x = -600 + k * 150; S.startMoveForTest(M, A, 'SN'); steps(M, 40); }
  assert.equal(slabs(M).length, 3);
  assert.ok(slabs(M).every(P => P.o.st === 'paira'));
  S.startMoveForTest(M, A, 'HD'); steps(M, 14);
  assert.ok(slabs(M).every(P => P.o.st === 'cai' || P.o.st === 'chao'));
  steps(M, 30);
  assert.ok(slabs(M).every(P => P.o.st === 'chao'));
  S.startMoveForTest(M, A, 'SU'); steps(M, 8);
  assert.ok(slabs(M).every(P => P.o.st === 'sobe' || P.o.st === 'paira'));
});

test('lajes: subindo acerta quem está em cima (LEVE); caindo acerta quem está embaixo (PESADO, derruba)', () => {
  let M = match('tide', 340), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SN');
  let ev = steps(M, 40);
  B.x = A.x + 170;
  ev = steps(M, 2);
  // o rival foi para baixo da laje que paira; a Mão que Pesa derruba
  M = match('tide', 340); [A, B] = M.fighters;
  B.x = A.x + 170;
  S.startMoveForTest(M, A, 'SN');
  ev = steps(M, 30);
  assert.ok(hits(ev).some(e => e.proj && e.mv === 'mltLaje'), 'a laje subindo acerta');
  assert.equal(B.mltPeso, -1);
  steps(M, 80);
  B.x = A.x + 170; B.st = 'idle';
  S.startMoveForTest(M, A, 'HD');
  ev = steps(M, 40);
  assert.ok(hits(ev).some(e => e.proj && e.mv === 'mltLaje'), 'a laje caindo acerta');
});

test('poço: puxa o rival, engole o projétil dele no centro e implode no fim', () => {
  let M = match('tide', 420), [A, B] = M.fighters;
  const x0 = B.x;
  S.startMoveForTest(M, A, 'SF');
  steps(M, 80);
  assert.ok(B.x < x0 - 30, `puxou ${x0} → ${B.x}`);
  const ev = steps(M, 200);
  assert.ok(ev.some(e => e.type === 'mltImplode'));
  // um jato da Iara que passa pelo poço some
  M = match('tide', 500); [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SF');
  steps(M, 20);
  const W = M.projectiles.find(P => P.type === 'mltPoco' || P.type === 'mltPocoP');
  const Q = S.spawnProjectile(M, B, A, 'tdeJet', {});
  Q.x = W.o.rx + 120; Q.y = W.o.ry; Q.vx = -700; Q.vy = 0;
  const ev2 = steps(M, 40);
  assert.ok(ev2.some(e => e.type === 'mltSwallow'), 'engoliu');
});

test('Prensa: agarrão que não se bloqueia; cada laje do palco soma 12 e esfarela', () => {
  const run = n => {
    const M = match('tide', 700), [A, B] = M.fighters;
    for (let k = 0; k < n; k++) { A.x = -600 + k * 140; S.startMoveForTest(M, A, 'SN'); steps(M, 30); }
    A.x = 0; B.x = 80; B.hp = B.hpMax = 3000;
    S.startMoveForTest(M, A, 'HB');
    const ev = steps(M, 50, 0, I.BLOCK);
    return [hits(ev).filter(e => e.mv === 'HB').map(e => e.dmg), slabs(M).length];
  };
  const [d0, s0] = run(0), [d2, s2] = run(2);
  assert.equal(d0.length, 2); assert.equal(d2.length, 2);
  assert.equal(d2[1] - d0[1], 24, `${d0} / ${d2}`);
  assert.equal(s0, 0); assert.equal(s2, 0);
});

// ---------- combos fluidos ----------
const DIRS = { '': 0, F: I.RIGHT, D: I.DOWN, U: I.UP, B: I.LEFT };
const FIN = { L: { '': 'LC', F: 'LCF', D: 'LCD', U: 'LCU', B: 'LCB' }, K: { '': 'KC', F: 'KCF', D: 'KCD', U: 'KCU', B: 'KCB' } };
test('os dez combos fluidos encadeiam a 90 e 110 (tide, koi, kane); ← termina do outro lado', () => {
  for (const foe of ['tide', 'koi', 'kane']) for (const b of ['L', 'K']) for (const d of ['', 'F', 'D', 'U', 'B']) for (const dist of [90, 110]) {
    const M = match(foe, dist), [A, B] = M.fighters, bits = (b === 'L' ? I.LIGHT : I.KICK) | DIRS[d], side0 = Math.sign(B.x - A.x);
    const seen = [];
    steps(M, 160, i => { if (A.st === 'attack' && !seen.includes(A.mv)) seen.push(A.mv); return i % 9 === 0 && i < 40 ? bits : (i < 40 ? DIRS[d] : 0); });
    assert.ok(seen.includes(FIN[b][d]), `${foe} ${b}${d}@${dist}: ${seen.join('>')}`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), side0, `${foe} ${FIN[b][d]} troca de lado`);
  }
});

test('combos fluidos: todos os acertos conectam, dano nas faixas (leve 110–135, chute 125–150), multi, cancela no X, último big 2', () => {
  for (const id of FLUID) {
    const mv = C.moves[id], sum = mv.hits.reduce((s, h) => s + h.dmg, 0), kick = id.startsWith('K');
    assert.ok(sum >= (kick ? 125 : 110) && sum <= (kick ? 150 : 135), `${id} ${sum}`);
    assert.ok(mv.multi && mv.cancel.includes('X') && mv.cw, `${id} multi/cancel/cw`);
    assert.equal(mv.hits[mv.hits.length - 1].big, 2, `${id} último big 2`);
    for (const foe of ['tide', 'koi', 'kane']) {
      const M = match(foe, 90), [A] = M.fighters;
      S.startMoveForTest(M, A, id);
      const n = hits(steps(M, 100)).filter(e => e.mv === id).length;
      assert.equal(n, mv.hits.length, `${id} x ${foe}: ${n}/${mv.hits.length}`);
    }
  }
  // Pena e Chumbo fecha na Queda
  const M = match('tide', 90), [A] = M.fighters;
  S.startMoveForTest(M, A, 'LCU');
  assert.ok(steps(M, 80).some(e => e.type === 'mltQueda'), 'LCU termina na Queda');
});

// ---------- supremo ----------
test('O Monólito: barra cheia, cinemática, 278 de dano, os sete momentos; depois o peso volta a zero', () => {
  for (const slot of [0, 1]) {
    const M = match('tide', 220, {}, slot), A = M.fighters[slot], B = M.fighters[1 - slot];
    B.hp = B.hpMax = 3000; A.meter = 100;
    let cine = false;
    const press = i => { if (M.cine) cine = true; return i === 0 ? I.SUPER : 0; };
    const ev = steps(M, 420, slot ? 0 : press, slot ? press : 0);
    assert.ok(cine, 'cinemática');
    assert.ok(3000 - B.hp >= 276 && 3000 - B.hp <= 282, `dano ${3000 - B.hp}`);
    for (const n of ['mltXFloat', 'mltXRing', 'mltXSlabs', 'mltXRip', 'mltXRaise', 'mltXInvert', 'mltXCrash', 'mltXSettle']) assert.ok(ev.some(e => e.name === n), `evento ${n}`);
    assert.equal(B.mltPeso, 0);
    assert.ok(Math.abs(B.x - A.x) >= 100, `separados ${Math.abs(B.x - A.x).toFixed(1)}`);
  }
});

// ---------- round, espelho, simetria, determinismo ----------
test('round novo: peso, recarga da Queda, lajes e poço zerados', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  mark(M, A, B, 1, 900); B.mltQuedaCD = 99;
  S.startMoveForTest(M, A, 'SN'); steps(M, 30);
  B.hp = 0; B.st = 'ko';
  const r = M.round;
  for (let i = 0; i < 900 && M.round === r; i++) steps(M, 1);
  assert.notEqual(M.round, r);
  steps(M, 2);
  assert.equal(B.mltPeso, 0); assert.equal(B.mltQuedaCD, 0); assert.equal(slabs(M).length, 0);
  assert.equal(B.grav, 1);
});

test('espelho: monólito contra monólito, cada um escreve o peso só no outro', () => {
  const M = S.createMatch({ p1: 'monolito', p2: 'monolito', seed: 5, skipIntro: true });
  const [A, B] = M.fighters; A.x = -45; B.x = 45; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  S.startMoveForTest(M, A, 'HU');
  steps(M, 30);
  assert.equal(B.mltPeso, -1); assert.equal(A.mltPeso, 0);
  assert.equal(M.projectiles.filter(P => P.type === 'mltNucleo').length, 2);
});

// a mesma luta espelhada, SEM tolerância: o rival com entradas espelhadas; compara, quadro a quadro, estado, golpe,
// quadro do golpe, posição e velocidade dos dois (x espelhado, 3 casas), vida, peso, gravidade e as lajes e o poço
const f3 = v => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3);
function mirrorTrace(slot, foe, seq, n, fseq = () => 0, o = {}) {
  const M = S.createMatch({ p1: slot ? foe : 'monolito', p2: slot ? 'monolito' : foe, seed: 7, skipIntro: true });
  const me = M.fighters[slot], ot = M.fighters[1 - slot], k = slot ? -1 : 1, dist = o.dist || 160, base = o.wall ? 960 - dist / 2 : 0;
  me.x = (base - dist / 2) * k; ot.x = (base + dist / 2) * k; me.face = k; ot.face = -k;
  S.stepMatch(M, [0, 0]);
  if (o.setup) o.setup(M, me, ot);
  const mirror = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0), out = [];
  for (let i = 0; i < n; i++) {
    const a = seq(i, me, ot), b = fseq(i, ot, me);
    S.stepMatch(M, slot ? [mirror(b), mirror(a)] : [a, b]);
    const pr = M.projectiles.filter(P => !P.dead && P.type !== 'mltNucleo').map(P => `${(P.o && P.o.by !== undefined ? P.o.by : P.owner) === slot ? 'm' : 'o'}:${P.type}:${(P.o && P.o.st) || ''}:${f3((P.o && P.o.rx !== undefined ? P.o.rx : P.x) * k)}:${f3(P.o && P.o.ry !== undefined ? P.o.ry : P.y)}`).sort().join('|');
    out.push([me.st, me.mv || '', me.mf, f3(me.x * k), f3(me.y), f3(me.vx * k), f3(me.vy), me.hp, ot.st, ot.mv || '', ot.anim || '', ot.hp,
      f3(ot.x * k), f3(ot.y), f3(ot.vx * k), f3(ot.vy), ot.mltPeso || 0, ot.mltPesoT || 0, ot.mltQuedaCD || 0, f3(ot.grav), pr].join(','));
  }
  return out;
}
const firstDiff = (a, b) => { const i = a.findIndex((x, j) => x !== b[j]); return i < 0 ? null : `quadro ${i}: ${a[i]} | ${b[i]}`; };
const SPEC = { SN: I.SPECIAL, SF: I.SPECIAL | I.RIGHT, SD: I.SPECIAL | I.DOWN, SU: I.SPECIAL | I.UP, SB: I.SPECIAL | I.LEFT, HD: I.HEAVY | I.DOWN, HB: I.HEAVY | I.LEFT, HU: I.HEAVY | I.UP };
for (const foe of ['tide', 'koi', 'kane']) {
  test(`simetria exata (slot 0 = slot 1) x ${foe}: a mecânica, os especiais, os dez combos, as cordas de três etapas e a Queda`, () => {
    const bad = [];
    const check = (name, seq, n, fseq, o) => { const r = firstDiff(mirrorTrace(0, foe, seq, n, fseq, o), mirrorTrace(1, foe, seq, n, fseq, o)); if (r) bad.push(`${name}: ${r}`); };
    const mech = i => [I.SPECIAL, 0, 0, I.SPECIAL | I.RIGHT, 0, I.HEAVY | I.UP, I.SPECIAL | I.DOWN, 0, I.HEAVY | I.DOWN, I.SPECIAL | I.UP, I.LIGHT, I.KICK | I.DOWN][Math.floor(i / 26) % 12] * (i % 26 === 0 ? 1 : 0);
    check('mecânica', mech, 700, i => [0, I.UP, 0, I.LEFT, I.BLOCK, 0, I.RIGHT, 0][Math.floor(i / 33) % 8]);
    check('mecânica com especiais do rival', mech, 900, i => [I.SPECIAL, 0, I.SPECIAL | I.RIGHT, I.UP, I.SPECIAL | I.DOWN, 0, I.HEAVY, I.SPECIAL | I.UP, I.LIGHT, I.KICK][Math.floor(i / 21) % 10] * (i % 21 === 0 ? 1 : 0));
    for (const id in SPEC) {
      check(`${id} parado`, i => (i === 0 ? SPEC[id] : 0), 300);
      check(`${id} rival pulando`, i => (i === 6 ? SPEC[id] : 0), 200, i => (i < 3 ? I.UP : 0));
    }
    check('X', i => (i === 0 ? I.SUPER : 0), 360, () => 0, { setup: (M, me) => { me.meter = 100; } });
    for (const b of ['L', 'K']) for (const d of ['', 'F', 'D', 'U', 'B']) {
      const bits = (b === 'L' ? I.LIGHT : I.KICK) | DIRS[d], cord = i => DIRS[d] | (i % 3 === 0 && i < 150 ? (b === 'L' ? I.LIGHT : I.KICK) : 0);
      check(`${FIN[b][d]} do neutro`, (i, me) => (me.mv === FIN[b][d] ? 0 : (i % 9 === 0 && i < 40 ? bits : (i < 40 ? DIRS[d] : 0))), 150);
      check(`corda ${b}${d}`, cord, 240, () => 0, { dist: 110 });
      check(`corda ${b}${d} na parede`, cord, 240, () => 0, { dist: 110, wall: true });
    }
    for (const [nm, first, inp, at] of [['HU › SD', I.HEAVY | I.UP, I.SPECIAL | I.DOWN, 22], ['SU › SD', I.SPECIAL | I.UP, I.SPECIAL | I.DOWN, 28], ['HU › HD', I.HEAVY | I.UP, I.HEAVY | I.DOWN, 26]])
      check(nm, i => (i === 0 ? first : i === at ? inp : 0), 200, () => 0, { dist: 90 });
    assert.deepEqual(bad, []);
  });
}

test('lição 2: a laje parada e o poço antes da implosão ficam sólidos e fora do palco (a IA e os kits do rival não os veem)', () => {
  const M = match('tide', 300), [A] = M.fighters;
  S.startMoveForTest(M, A, 'SN'); steps(M, 40);
  const L = slabs(M)[0];
  assert.equal(L.type, 'mltLajeP'); assert.ok(S.PROJ.mltLajeP.solid); assert.ok(Math.abs(L.x) > 1e5, `${L.x}`);
  // o dono trocado: no nome do rival (kits que contam os projéteis do rival não a veem); o monge fica em o.by
  assert.equal(L.owner, 1); assert.equal(L.o.by, 0);
  const N = M.projectiles.find(P => P.type === 'mltNucleo'); assert.equal(N.owner, 1); assert.equal(N.o.by, 0);
  assert.ok(Math.abs(L.o.rx - (A.x + 170)) < 2);
  S.startMoveForTest(M, A, 'SF'); steps(M, 30);
  const W = M.projectiles.find(P => P.type === 'mltPocoP');
  assert.ok(W && S.PROJ.mltPocoP.solid && Math.abs(W.x) > 1e5);
  // caindo, a laje volta ao palco, no nome dele, e acerta; depois do acerto, parada de novo
  S.startMoveForTest(M, A, 'HD');
  let seen = false;
  for (let i = 0; i < 30 && !seen; i++) {
    steps(M, 1);
    const F = slabs(M).find(P => P.o.st === 'cai' && !P.o.hit);
    if (F) { assert.equal(F.type, 'mltLaje'); assert.equal(F.owner, 0); assert.ok(Math.abs(F.x - F.o.rx) < 1); seen = true; }
  }
  assert.ok(seen, 'a laje caiu');
  steps(M, 40);
  assert.ok(slabs(M).every(P => P.type === 'mltLajeP' && P.owner === 1));
  // nada de função no estado da partida (o replay copia M com structuredClone)
  S.startMoveForTest(M, A, 'SD'); steps(M, 12);
  assert.doesNotThrow(() => structuredClone(M.projectiles));
});

// a peça parada é sólida e está no nome do rival: o motor a trata como parede dele. No quadro da troca de tipo (fim da
// subida, acerto, pouso) o P.x ainda é a posição de verdade; a caixa tem de estar fora do palco mesmo assim
const PARKED = new Set(['mltLajeP', 'mltPocoP', 'mltNucleo']);
function parkedCheck(M, label) {
  const half = sim('ARENA').half;
  let swap = 0;
  for (const P of M.projectiles) {
    if (P.dead || !PARKED.has(P.type)) continue;
    const b = S.PROJ[P.type].box(P);
    assert.ok(b[0] > half + 1000, `${label}: ${P.type} (${P.o.st || ''}) com caixa no palco em x ${b[0]}`);
    if (Math.abs(P.x) < 1e5) swap++;
  }
  for (const e of M.events) {
    assert.ok(!(e.type === 'wallHit' && PARKED.has(e.ptype)), `${label}: ${e.ptype} absorveu um golpe`);
    assert.ok(!(e.type === 'projEnd' && e.why === 'break' && /^mlt/.test(e.ptype)), `${label}: ${e.ptype} quebrou como parede`);
  }
  return swap;
}
test('lição 2: no quadro em que a laje vira parada (fim da subida, acerto, pouso) a caixa já está fora do palco', () => {
  // fim da subida (sobe → paira)
  let M = match('tide', 300), [A] = M.fighters, swaps = { sobe: 0, acerto: 0, pouso: 0 };
  S.startMoveForTest(M, A, 'SN');
  for (let i = 0; i < 40; i++) { steps(M, 1); swaps.sobe += parkedCheck(M, `subida ${i}`); }
  // acerto: a laje cai no rival (onContact troca o tipo no meio do combate)
  S.startMoveForTest(M, A, 'HD');
  for (let i = 0; i < 50; i++) { steps(M, 1); swaps.acerto += parkedCheck(M, `acerto ${i}`); }
  assert.ok(slabs(M).some(P => P.o.hit || P.o.st === 'chao'), 'a laje caiu');
  // pouso sem acerto (rival longe) e o monge batendo bem onde a laje para
  M = match('tide', 700); [A] = M.fighters;
  S.startMoveForTest(M, A, 'SN'); steps(M, 40);
  S.startMoveForTest(M, A, 'HD');
  for (let i = 0; i < 60; i++) { steps(M, 1); swaps.pouso += parkedCheck(M, `pouso ${i}`); }
  assert.ok(slabs(M).some(P => P.o.st === 'chao'), 'a laje pousou');
  for (const k in swaps) assert.ok(swaps[k] >= 1, `quadro da troca não visto (${k})`);
  // e em lutas inteiras contra a IA (nível 8), quadro a quadro
  for (const foe of ['tide', 'koi', 'kane']) {
    const L = S.createMatch({ p1: 'monolito', p2: foe, seed: 31 });
    const ai = [S.createAI(0, 'aggressive', 7, 8), S.createAI(1, 'chaotic', 11, 8)];
    for (let f = 0; f < 60 * 60 * 6 && L.phase !== 'matchEnd'; f++) { S.stepMatch(L, [S.aiInput(ai[0], L), S.aiInput(ai[1], L)]); parkedCheck(L, `${foe} quadro ${f}`); }
  }
});

test('determinismo: a mesma semente dá a mesma luta entre IAs', () => {
  const run = () => {
    const M = S.createMatch({ p1: 'monolito', p2: 'kane', seed: 21 });
    const ai = [S.createAI(0, 'aggressive', 3, 8), S.createAI(1, 'chaotic', 5, 8)], out = [];
    for (let f = 0; f < 3000 && M.phase !== 'matchEnd'; f++) { S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]); if (f % 10 === 0) out.push(M.fighters.map(F => [F.st, F.hp, Math.round(F.x)].join()).join(';') + ';' + (M.fighters[1].mltPeso || 0)); }
    return out;
  };
  assert.deepEqual(run(), run());
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar contra tide, koi e kane; usa a mecânica (marca e lajes)', () => {
  for (const lv of [4, 8]) for (const foe of ['tide', 'koi', 'kane']) {
    const M = S.createMatch({ p1: 'monolito', p2: foe, seed: 9 });
    const ai = [S.createAI(0, 'aggressive', 9, lv), S.createAI(1, 'defensive', 13, lv)];
    const seen = new Set();
    let f = 0, marks = 0, laid = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const e of M.events) { if (e.type === 'mltPeso' && e.pol) marks++; if (e.type === 'mltSlab' && e.st === 'sobe') laid++; }
      if (M.fighters[0].st === 'attack') seen.add(M.fighters[0].mv);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `nível ${lv} x ${foe}`);
    assert.ok(marks >= 1 && laid >= 1, `nível ${lv} x ${foe}: marcas ${marks}, lajes ${laid}`);
    assert.ok(seen.size >= 8, `nível ${lv}: ${[...seen].join(' ')}`);
  }
});

// ---------- nomes, efeitos e sons referenciados; pureza ----------
const MOVE_SRC = ['monolito', 'monolito-special', 'monolito-plus', 'monolito-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['monolito', 'monolito-combo', 'monolito-cine', 'monolito-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + ['rig', '', 'motion'].map(f => read(`src/fighters/draw-monolito${f ? '-' + f : ''}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-monolito.js');
test('todos os sons, impactos, mvfx, eventos, cenas do supremo e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(mlt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g`).test(SFX_SRC), `som ausente: ${n}`);
  for (const [, n] of FX_SRC.matchAll(/(mlt\w+): \['(mlt\w+)'/g)) void n;
  for (const n of uniq(FX_SRC, /\['(mlt\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g`).test(SFX_SRC), `som do MVFX_SFX: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(mlt\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /\bev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(mlt\w+)'/g).concat(uniq(MOVE_SRC, /name: '(mlt\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(mlt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of ['mltXFloat', 'mltXRing', 'mltXSlabs', 'mltXRip', 'mltXRaise', 'mltXInvert', 'mltXCrash', 'mltXSettle']) assert.ok(new RegExp(`\\b${n}\\(e, G`).test(FX_SRC), `cena do supremo ausente: ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(mlt\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} = `).test(FX_SRC), `peça ausente: FXD.${n}`);
  for (const t of ['mltLaje', 'mltLajeP', 'mltPoco', 'mltPocoP', 'mltColuna', 'mltPedra', 'mltConta', 'mltOrbita']) assert.ok(new RegExp(`PROJ\\.${t}\\.draw = `).test(FX_SRC), `desenho do ${t}`);
  for (const n of ['fid.mltToss', 'fid.mltBead', 'fid.mltMudra', 'mltRise', 'mltApex', 'mltFall', 'mltBrake', 'mltAlert', 'mltReady', 'mltRoot', 'mltLotus', 'cine.mltMonolito', 'intro', 'victory'])
    assert.ok(C.anims[n] || C.lib[n], `animação/pose: ${n}`);
  for (const n of ['mltFloat', 'mltSlam', 'mltCrushed', 'mltSunk', 'mltPressed', 'mltHang']) assert.ok(S.CHARS.tide.anims[n], `reação do rival: ${n}`);
  for (const n of uniq(MOVE_SRC, /playAnim\(\w+, '(\w+)'\)/g).concat(uniq(MOVE_SRC, /'(mlt[A-Z]\w+|airHit|hitMid|hitLow)'\)/g))) assert.ok(S.CHARS.tide.anims[n] || C.anims[n] || C.lib[n], `animação: ${n}`);
});

test('pureza da simulação: sem Math.random, DOM nem apresentação; prefixo mlt em todo global novo; prefixo livre fora do monolito', () => {
  const src = (MOVE_SRC + read('src/fighters/monolito.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  for (const m of src.matchAll(/^(?:function|const|let|class) ([A-Za-z_$][\w$]*)/gm)) assert.match(m[1], /^(mlt|MLT)/, `global sem prefixo: ${m[1]}`);
  const allSrc = (MOVE_SRC + FX_SRC + SFX_SRC).replace(/\/\/.*$/gm, '');
  for (const m of allSrc.matchAll(/^(?:function|const|let|class) ([A-Za-z_$][\w$]*)/gm)) assert.match(m[1], /^(mlt|MLT)/, `global sem prefixo: ${m[1]}`);
  // o prefixo é só dele (nenhum outro arquivo de src usa mlt…)
  const others = fs.readdirSync(new URL('../src/moves/', import.meta.url)).filter(f => !f.startsWith('monolito')).map(f => read('src/moves/' + f)).join('\n');
  assert.doesNotMatch(others, /\bmlt[A-Z]\w*|\bMLT_/);
});

test('todos os sons SFX.mlt* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('mlt'));
  assert.ok(names.length >= 30, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1, { pitch: 1.1 });
});

// ---------- vista 4.5 e desenho (Puppet sem env.M) ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const others = MAGO_IDS.filter(x => x !== 'monolito');
  const alien = new RegExp(`fighters/draw-(${others.join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { if (/monolito|mlt/.test(a.join(' '))) throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  // as peças de efeito do feiticeiro (desenho das lajes, do poço, das peças e da cena do supremo) com o mínimo do fx
  const fxStub = `const FXD = {}, FXP = { hitTypes: {}, moves: {}, events: {} }, MVFX_SFX = {}, ELEMENT_SFX = {}, PROJ_SFX = {}, Supreme = { extra: {} };
    const Effects = { spawn() { return null; }, list: [], time: 0 }; const fxPos = (e, env) => (e.follow ? e.follow(env) : e.p);`;
  const fx = ['src/fx/monolito-extra.js', 'src/fx/monolito-combo.js', 'src/fx/monolito-cine.js'];
  const code = [...magoFiles('monolito'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n')
    + '\n;' + fxStub + '\n;' + fx.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, PROJ, FXD, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'monolito-view.js' });
  K.buildRoster();
  return K;
}
function mockCanvas2D() {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic', shadowColor: '', shadowBlur: 0,
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {}, setLineDash() {},
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); },
    quadraticCurveTo(a, b, c, d) { check(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); },
    ellipse(x, y, rx, ry, rot, a0, a1) { check(x, y, rx, ry, rot, a0, a1); assert.ok(rx >= 0 && ry >= 0); },
    rect(x, y, w, h) { check(x, y, w, h); }, fillRect(x, y, w, h) { check(x, y, w, h); }, strokeRect(x, y, w, h) { check(x, y, w, h); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, transform() {}, setTransform() {},
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }; }, canvas: { width: 1280, height: 720 },
    fillText(t, x, y) { check(x, y); }, strokeText(t, x, y) { check(x, y); }, measureText() { return { width: 40 }; },
  };
}
function checkView(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j}`);
  }
  const ex = view.extra;
  for (const r of [ex.mala, ex.tail, ...ex.tali]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const q of ex.aura.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: seixo`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
  assert.equal(ex.clothResets, 0, `${label}: clothResets`);
  assert.equal(ex.ropeResets, 0, `${label}: ropeResets`);
  assert.ok(Number.isFinite(ex.stone[0]) && Number.isFinite(ex.stone[1]), `${label}: pedra da palma`);
}

test('vista 4.5 + Puppet (env.M null, sem F.ib) + partida inteira contra a IA: esqueleto finito, cordas, pano, HUD, lajes, poço e a cena do supremo', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.monolito, 'MOTION45.monolito');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'monolito', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45);
  for (let i = 0; i < 90; i++) {
    pView.step(puppetF, false);
    K.drawShadow(ctx2d, pView.S);
    K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null });
  }
  checkView(pView, 'Puppet');
  for (const [seed, foe] of [[11, 'tide'], [12, 'kane']]) {
    const M = K.createMatch({ p1: 'monolito', p2: foe, seed });
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
    const ai = [K.createAI(0, 'aggressive', 7), K.createAI(1, 'chaotic', 7)];
    let f = 0, superSeen = false, drawn = new Set();
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) {
        if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
        if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      }
      const A = M.fighters[0];
      if (f === 600 && M.phase === 'fight' && !M.cine) A.meter = 100;
      if (A.st === 'cine') superSeen = true;
      for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
      if (f % 7 === 0 || A.st === 'cine') {
        checkView(vs[0], `f${f}`);
        K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
        K.CHARS.monolito.look.hudDraw(ctx2d, M, A, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
        K.CHARS.monolito.look.hudDraw(ctx2d, M, A, { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 });
        assert.ok(K.CHARS.monolito.look.hudLabel(M, A, M.fighters[1]));
        for (const P of M.projectiles) if (K.PROJ[P.type].draw && P.type.startsWith('mlt')) { K.PROJ[P.type].draw(ctx2d, P, P.x, P.y, { frame: f }, { M }); drawn.add(P.type); }
        if (M.cine && M.cine.id === 'mltMonolito') K.FXD.mltXScene.draw(ctx2d, { ax: A.x, vx: A.x + 200, side: A.face, life: 6 }, 0.1, { M, alpha: 0 });
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
    assert.ok(drawn.size >= 2, [...drawn].join(' '));
    void superSeen;
  }
});

for (const id of ['L1', 'H', 'HF', 'SU', 'HB', 'LCF', 'KCB']) {
  test(`vista 4.5: ${id} mantém a pose exata das hitboxes nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'monolito', p2: 'tide', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.monolito.moves[id], A = K.CHARS.monolito.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 10; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) {
          const d = view.tgt[k] - ref[k];
          if (k === 0 || k === 18) assert.ok(Math.abs(((d % 360) + 540) % 360 - 180) < 1e-3, `${id} f${F.mf} canal ${k}`);
          else assert.equal(view.tgt[k], ref[k], `${id} f${F.mf} canal ${k}`);
        }
      }
      checkView(view, `${id} ${i}`);
    }
    assert.ok(actives >= 1);
  });
}
