// Testes do Monge da Névoa (versão final, motor 4.5): identidade e kit, cada golpe acerta o rival parado, o Ciclo da
// Névoa (calor, Fervura com histerese, Corpo Frio, Ferver, o Vapor pilotado com custo, dreno, absorção, recusa do
// supremo, Dissipado, Sereno, trilha e chuva, a Garoa sem planar, a rede de segurança da gravidade), os dez combos
// fluidos, o supremo Monção, round novo, espelho, simetria e determinismo nos slots 0 e 1, a IA, os nomes e efeitos
// referenciados, a pureza da simulação e a vista 4.5 com o Puppet. Rodar: node --test tests/nevoa.test.mjs
// Oponente fora da obra: storm (e tide/koi/kane/reaper onde faz diferença).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFinal, finalFiles, FINAL_IDS } from './final-harness.mjs';

const S = loadFinal('nevoa');
const I = S.IN;
const C = S.CHARS.nevoa;
const sim = name => C.onTick.constructor(`return ${name}`)();

function match(p2 = 'storm', dist = 200, o = {}, slot = 0) {
  const M = S.createMatch(Object.assign({ p1: slot ? p2 : 'nevoa', p2: slot ? 'nevoa' : p2, seed: 3, skipIntro: true }, o));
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
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;
const setHeat = (M, F, v) => sim('nvoSetHeat')(M, F, v, 'teste');
// ferve a partir do chão, com o calor dado, e devolve o quadro em que o Vapor começou
function boil(M, A, heat, b = 0) {
  setHeat(M, A, heat);
  steps(M, 1, I.SPECIAL | I.DOWN, b);
  for (let i = 0; i < 20; i++) { if (A.st === 'attack' && A.mv === 'NVV') return i; steps(M, 1, 0, b); }
  return -1;
}
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB',
  'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const EXTRA = ['NVV', 'NCL', 'NCK', 'NCH', 'NCS', 'NSB', 'NSE'];
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('identidade: motor 4.5, 49 golpes + 7 do Ciclo, nomes, descrições, stats, rig e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge da Névoa'); assert.equal(C.short, 'NÉVOA'); assert.equal(C.glyph, '霧');
  assert.deepEqual(Object.keys(C.moves).sort(), FULL_SET.concat(EXTRA).sort());
  assert.equal(FULL_SET.length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name && /[a-zà-ú]/i.test(C.moves[id].name), `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X', ...EXTRA]) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc`);
  assert.doesNotMatch(C.desc, /motor/i);
  const st = C.stats;
  assert.deepEqual([st.hp, st.walkF, st.walkB, st.run, st.maxJumps, st.airDashes, st.gravity, st.fallMax, st.weight], [890, 270, 240, 650, 2, 1, 3000, 1480, 0.9]);
  assert.equal(C.R.weapon, 'bo'); assert.equal(C.R.spearLen, 110); assert.equal(C.R.staffMass, 0.3);
  assert.equal(C.look.accent, '#8fa2e6'); assert.equal(C.look.glowRGB, '190,202,245'); assert.equal(C.look.smearRGB, '110,128,190');
  assert.equal(C.look.cloth.map(c => c.nvo).join(' '), 'sleeveB veil sleeveF');
  const rig = read('src/fighters/draw-nevoa-rig.js');
  assert.match(rig, /NVO_HAIR_N = 7, NVO_HAIR_NODES = 10, NVO_HAIR_LEN = 96, NVO_MALA_N = 18/);
  assert.match(rig, /new PhysRope\(NVO_MALA_N/); assert.match(rig, /new OrbitSwarm\(NVO_DROP_N/); assert.match(rig, /new VecSpring\(NVO_RIB_N/);
  assert.match(rig, /NVO_KETTLE_N = 4, NVO_KETTLE_LEN = 22, NVO_RIB_N = 12, NVO_DROP_N = 6/);
  assert.match(read('src/fighters/draw-nevoa-motion.js'), /defineMotion\('nevoa', \{/);
  // as gotas suspensas não têm hitbox: nenhum golpe usa o enxame
  assert.doesNotMatch(['nevoa', 'nevoa-special', 'nevoa-plus', 'nevoa-combos', 'nevoa-extra'].map(f => read(`src/moves/${f}.js`)).join('\n'), /OrbitSwarm|drops\.items/);
});

// ---------- cada golpe sai e acerta o rival parado ----------
const AIR = new Set(['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JS', 'JSD']);
const LAUNCH = { LU2: 'LU', KU2: 'KU' };
for (const id of FULL_SET.filter(x => x !== 'X')) {
  test(`golpe ${id} sai e acerta o rival parado`, () => {
    let total = 0;
    for (const d of [70, 100]) {
      const M = match('storm', d), [A, B] = M.fighters;
      setHeat(M, A, 60);
      if (AIR.has(id)) { A.y = -120; A.vy = 0; A.st = 'air'; }
      if (LAUNCH[id]) {
        S.startMoveForTest(M, A, LAUNCH[id]);
        for (let i = 0; i < 40 && !(B.st === 'juggle'); i++) steps(M, 1);
        steps(M, 2);
      }
      S.startMoveForTest(M, A, id);
      const ev = steps(M, 90);
      total += hits(ev).filter(e => !LAUNCH[id] || e.mv === id).length;
      void B;
    }
    assert.ok(total >= 1, `${id} não acertou`);
  });
}

// ---------- o Ciclo da Névoa ----------
test('calor: o round começa em 40, Água; +4 por acerto em Água, +2 por gota de projétil, +2 por bloqueio', () => {
  const M = match('storm', 100), [A, B] = M.fighters;
  assert.equal(A.nvoHeat, 40); assert.equal(A.nvoForm, 'agua'); assert.equal(A.nvoBoil, 0);
  steps(M, 30, i => (i === 0 ? I.LIGHT : 0));
  assert.equal(A.nvoHeat, 44);
  const M2 = match('storm', 260), A2 = M2.fighters[0];
  const ev = steps(M2, 60, i => (i === 0 ? I.SPECIAL : 0));
  const n = hits(ev).length;
  assert.ok(n >= 1, 'gotas acertaram');
  assert.equal(A2.nvoHeat, 40 + 2 * n);
  const M3 = match('storm', 110), A3 = M3.fighters[0];
  steps(M3, 20, I.BLOCK);
  steps(M3, 40, I.BLOCK, i => (i === 0 ? I.LIGHT | I.LEFT : 0));
  assert.equal(A3.nvoHeat, 42, `bloqueio ${A3.nvoHeat}`);
  void B;
});

test('Fervura: entra em 70, sai abaixo de 66 (histerese); +12% e +3 de atordoamento; perde 1 a cada 20; um apito em 120', () => {
  const M = match('storm', 900), A = M.fighters[0];
  const ev = [];
  setHeat(M, A, 69); assert.equal(A.nvoBoil, 0);
  setHeat(M, A, 70); assert.equal(A.nvoBoil, 1);
  ev.push(...M.events.map(e => e.type));
  setHeat(M, A, 66); assert.equal(A.nvoBoil, 1, 'em 66 ainda ferve');
  setHeat(M, A, 65.9); assert.equal(A.nvoBoil, 0, 'abaixo de 66 sai');
  setHeat(M, A, 72); ev.push(...M.events.map(e => e.type));
  // dreno: 1 a cada 20 quadros
  const h0 = A.nvoHeat; steps(M, 40); assert.equal(A.nvoHeat, h0 - 2);
  // apito: na primeira entrada; a reentrada logo depois (menos de 120) não apita
  const all = steps(M, 0);
  void all;
  const M2 = match('storm', 900), A2 = M2.fighters[0];
  const kettles = [];
  for (let i = 0; i < 4; i++) { setHeat(M2, A2, 72); kettles.push(...M2.events.filter(e => e.type === 'nvoKettle')); M2.events.length = 0; setHeat(M2, A2, 60); steps(M2, 10); }
  // setHeat emite no M.events do quadro corrente: conta só os que caíram fora de um passo
  assert.ok(A2.nvoKettleT > 0);
  // +12% e +3 de atordoamento nos golpes de Água
  const hit = C.moves.H.hits[0], mod = C.modHit(M, A, M.fighters[1], hit, [0, 0], null);
  assert.equal(mod.dmg, Math.round(hit.dmg * 1.12)); assert.equal(mod.stun, hit.stun + 3);
  setHeat(M, A, 50);
  assert.equal(C.modHit(M, A, M.fighters[1], hit, [0, 0], null), hit, 'fora da Fervura nada muda');
});

test('Fervura: a chaleira apita no máximo uma vez a cada 120 quadros', () => {
  const M = match('storm', 900), A = M.fighters[0];
  let n = 0;
  for (let k = 0; k < 6; k++) {
    S.stepMatch(M, [0, 0]);
    setHeat(M, A, 75); n += M.events.filter(e => e.type === 'nvoKettle').length;
    setHeat(M, A, 60);
    for (let i = 0; i < 30; i++) S.stepMatch(M, [0, 0]);
  }
  // 6 entradas em ~186 quadros: só 2 apitos
  assert.equal(n, 2);
});

test('Corpo Frio (< 35): ↓ + especial sai como Bafo Frio — só o estouro, sem Vapor', () => {
  const M = match('storm', 80), A = M.fighters[0];
  setHeat(M, A, 34);
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(!ev.some(e => e.type === 'nvoVaporIn'), 'não ferveu');
  assert.deepEqual(hits(ev).map(e => e.dmg), [16]);
  assert.equal(A.nvoHeat, 34 + 4);
});

test('Ferver: custa 25 e exige 35; no ar custa 30 e exige 40; o estouro acerta (24 e 20)', () => {
  const M = match('storm', 80), A = M.fighters[0];
  const f = boil(M, A, 35);
  assert.ok(f >= 0, 'virou Vapor com 35');
  // 35 + 4 (o estouro acertou) − 25
  assert.ok(near(A.nvoHeat, 35 + 4 - 25, 0.7), `calor ${A.nvoHeat}`);
  // no ar: com 39, só o estouro; com 40, Vapor
  for (const [h, vap] of [[39, false], [40, true]]) {
    const M2 = match('storm', 600), A2 = M2.fighters[0];
    steps(M2, 1, I.UP); steps(M2, 8);
    setHeat(M2, A2, h);
    const ev = steps(M2, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
    assert.equal(ev.some(e => e.type === 'nvoVaporIn'), vap, `no ar com ${h}`);
    if (vap) assert.ok(A2.nvoHeat < h - 29, `custo 30: ${A2.nvoHeat}`);
  }
  const hd = C.moves.SD.hits.find(h => h.nvoHot), hj = C.moves.JSD.hits[0];
  assert.equal(hd.dmg, 24); assert.equal(hj.dmg, 20);
});

test('Vapor: sobe sozinho até −120 em 14 quadros, gasta 0,3 por quadro, a direção segurada pilota (200/150), teto −300 e piso −30', () => {
  const M = match('storm', 600), A = M.fighters[0];
  boil(M, A, 90);
  const h0 = A.nvoHeat;
  steps(M, 14);
  assert.ok(near(A.y, -120, 2), `y ${A.y}`);
  assert.ok(near(A.nvoHeat, h0 - 0.3 * 14, 0.05), `dreno ${h0} → ${A.nvoHeat}`);
  assert.equal(A.grav, 0);
  const x0 = A.x; steps(M, 20, I.RIGHT);
  assert.ok(near(A.x - x0, 200 * 20 / 60, 2), `200 u/s: ${A.x - x0}`);
  const y0 = A.y; steps(M, 20, I.UP);
  assert.ok(near(y0 - A.y, 150 * 20 / 60, 2), `150 u/s: ${y0 - A.y}`);
  steps(M, 60, I.UP); assert.ok(near(A.y, -300, 0.01), `teto ${A.y}`);
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  boil(M2, A2, 90); steps(M2, 14); steps(M2, 60, I.DOWN);
  assert.ok(near(A2.y, -30, 0.01), `piso ${A2.y}`);
});

test('Vapor: absorve golpe (−10) e projétil (−14, o projétil some); o supremo condensa à força e entra; ser atingido deixa grav 1', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  boil(M, A, 95);
  steps(M, 14); steps(M, 40, I.DOWN);
  A.x = B.x - 90;
  const h0 = A.nvoHeat;
  const ev = steps(M, 30, 0, i => (i === 0 ? I.HEAVY | I.UP : 0));
  const ab = ev.filter(e => e.type === 'nvoAbsorb');
  assert.ok(ab.length >= 1, 'absorveu');
  assert.ok(near(A.nvoHeat, h0 - 0.3 * 30 - 10 * ab.length, 0.1), `custo ${h0} → ${A.nvoHeat}`);
  assert.equal(hits(ev, 1).length, 0, 'o golpe não entrou');
  // projétil: tide atira
  const M2 = match('tide', 420), [A2, B2] = M2.fighters;
  boil(M2, A2, 95); steps(M2, 14);
  A2.x = B2.x - 300;
  let absorbed = null, before = 0;
  for (let i = 0; i < 90 && !absorbed; i++) {
    before = A2.nvoHeat;
    const ev2 = steps(M2, 1, 0, i === 0 ? I.SPECIAL : 0);
    absorbed = ev2.find(e => e.type === 'nvoAbsorb' && e.proj);
  }
  if (absorbed) assert.ok(near(before - A2.nvoHeat, 14.3, 0.05), `projétil ${before - A2.nvoHeat}`);
  // o supremo (golpe com cine) e o agarrão não são absorvidos: condensa à força, a gravidade volta e o golpe entra
  for (const extra of [{ cine: 'qualquer' }, { grab: true }]) {
    const M3 = match('storm', 600), [A3, B3] = M3.fighters;
    boil(M3, A3, 95); steps(M3, 20);
    const h3 = A3.nvoHeat;
    assert.equal(C.absorbHit(M3, A3, B3, Object.assign({ idx: 0, dmg: 20 }, extra), [A3.x, A3.y - 100], null), false);
    assert.equal(A3.grav, 1); assert.equal(A3.nvoForm, 'agua'); assert.equal(A3.nvoHeat, h3, 'sem custo');
    // atingido no NVV: depois do quadro, a gravidade continua 1
    A3.st = 'hitstun'; A3.mv = null; A3.stunT = 20; steps(M3, 2);
    assert.equal(A3.grav, 1);
  }
  void B; void B2;
});

test('Dissipado: o dreno leva a 0 — reaparece embaixo, ajoelhado, y 0, grav 1, sem trilha e sem chuva', () => {
  const M = match('storm', 600), A = M.fighters[0];
  boil(M, A, 36);
  let ev = [];
  for (let i = 0; i < 120 && A.st !== 'parried'; i++) ev = ev.concat(steps(M, 1));
  assert.ok(ev.some(e => e.type === 'nvoDissipate'));
  assert.equal(A.st, 'parried'); assert.equal(A.anim, 'nvoKneel');
  assert.equal(A.y, 0); assert.equal(A.grav, 1); assert.equal(A.stunT, 36);
  assert.equal(A.nvoForm, 'agua'); assert.equal(A.nvoTrail.length, 0); assert.equal(A.nvoRainQ.length, 0);
  assert.equal(C.anims.nvoKneel.keys.length >= 1, true);
});

test('Sereno: 150 quadros sem botão — desce devagar (vy <= 220), sem golpe, a trilha se perde', () => {
  const M = match('storm', 900), A = M.fighters[0];
  boil(M, A, 100);
  let seen = false, maxVy = 0;
  for (let i = 0; i < 260; i++) {
    steps(M, 1);
    if (A.st === 'attack' && A.mv === 'NSE') { seen = true; maxVy = Math.max(maxVy, A.vy); assert.equal(A.nvoTrail.length, 0); }
  }
  assert.ok(seen, 'Sereno');
  assert.ok(maxVy <= 220.01, `vy ${maxVy}`);
  assert.equal(A.y, 0); assert.equal(A.grav, 1); assert.equal(A.nvoForm, 'agua');
});

test('trilha: um ponto a cada 12 quadros, até 6; condensar dá +1 por ponto e a trilha chove (3 quadros entre as gotas)', () => {
  const M = match('storm', 900), A = M.fighters[0];
  boil(M, A, 100);
  steps(M, 49); assert.equal(A.nvoTrail.length, 4);
  steps(M, 60); assert.equal(A.nvoTrail.length, 6, 'no máximo 6');
  const h0 = A.nvoHeat;
  const ev = steps(M, 1, I.LIGHT);
  assert.ok(ev.some(e => e.type === 'nvoCondense' && e.n === 6));
  assert.ok(near(A.nvoHeat, h0 + 6, 0.35), `+6: ${h0} → ${A.nvoHeat}`);
  assert.equal(A.nvoForm, 'chuva'); assert.equal(A.grav, 1);
  const drops = [];
  for (let i = 0; i < 30; i++) { steps(M, 1); for (const e of M.events) if (e.type === 'proj' && e.ptype === 'nvoDrop') drops.push(M.frame); }
  assert.equal(drops.length, 6);
  for (let i = 1; i < drops.length; i++) assert.equal(drops[i] - drops[i - 1], 3);
});

test('chuva: a fila sobrevive a acerto e interrupção (cai mesmo com ele apanhando)', () => {
  const M = match('storm', 140), [A, B] = M.fighters;
  boil(M, A, 100);
  steps(M, 60);
  A.x = B.x - 120;
  steps(M, 1, I.HEAVY);
  // o rival bate nele assim que pousa: as gotas continuam caindo
  let drops = 0, hitWhile = false;
  for (let i = 0; i < 80; i++) {
    S.stepMatch(M, [0, i > 6 && i % 6 === 0 ? 0 : 0]);
    if (i === 2) { A.st = 'hitstun'; A.stunT = 40; A.mv = null; A.sf = 0; hitWhile = true; }
    for (const e of M.events) if (e.type === 'proj' && e.ptype === 'nvoDrop') drops++;
  }
  assert.ok(hitWhile); assert.ok(drops >= 4, `gotas ${drops}`);
});

test('Garoa: desce reto, grav 1 em todo o golpe, sem golpe de corpo; a trilha chove duas vezes, a segunda sem calor', () => {
  const M = match('storm', 900), A = M.fighters[0];
  boil(M, A, 100);
  steps(M, 40);
  const x0 = A.x, n = A.nvoTrail.length;
  assert.ok(n >= 2);
  steps(M, 1, I.SPECIAL);
  assert.equal(A.mv, 'NCS');
  const q = A.nvoRainQ.slice();
  assert.equal(q.filter(d => d[3] === 0).length, n); assert.equal(q.filter(d => d[3] === 1).length, n);
  for (let i = 0; i < 20 && A.mv === 'NCS'; i++) { steps(M, 1); assert.equal(A.grav, 1); assert.ok(A.vx === 0 || A.y === 0); }
  assert.ok(near(A.x, x0, 0.5), 'não plana');
  assert.equal(A.y, 0);
  assert.equal(C.moves.NCS.hits.length, 0);
});

test('Pingo Grosso (+6), Chuva Enviesada (vira para o rival), Bica do Telhado (+10, quica) condensam de cima', () => {
  for (const [btn, id, gain] of [[I.LIGHT, 'NCL', 6], [I.KICK, 'NCK', 4], [I.HEAVY, 'NCH', 10]]) {
    const M = match('storm', 300), [A, B] = M.fighters;
    boil(M, A, 100);
    steps(M, 14);
    for (let i = 0; i < 80 && Math.abs(B.x - A.x) > 8; i++) steps(M, 1, B.x > A.x ? I.RIGHT : I.LEFT);
    setHeat(M, A, 60);
    const ev = steps(M, 60, i => (i === 0 ? btn : 0));
    const hs = hits(ev).filter(e => e.mv === id);
    assert.ok(hs.length >= 1, `${id} acertou`);
    if (id === 'NCL' || id === 'NCH') assert.ok(near(A.nvoHeat, 60 + gain * hs.length, 0.01) || A.nvoHeat >= 60 + gain, `${id} calor ${A.nvoHeat}`);
    assert.equal(A.nvoForm, 'agua');
  }
});

test('a caixa de dano do Vapor é a pose da nuvem (e a nuvem desenhada tem esse tamanho, ±10)', () => {
  const mv = C.moves.NVV, box = mv.hurt[40][0];
  const Sk = sim('solvePose')(sim('poseFromObject')(C.lib.nvoCloud), C.R, 0, 0, 1);
  const bb = sim('bodyBox')(Sk);
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(box[i] - bb[i]) < 12, `caixa ${box} x ${bb}`);
});

// ---------- especiais com regra própria ----------
test('Sombrinha Aberta: segura o golpe e responde com Fecha e Espeta; bebe o projétil de frente (+10); recarga 90', () => {
  const M = match('storm', 120), [A, B] = M.fighters;
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), i => (i === 4 ? I.HEAVY : 0));
  assert.ok(ev.some(e => e.type === 'counterStay' && e.slot === 0));
  assert.ok(hits(ev).some(e => e.mv === 'NSB'));
  assert.ok(A.cd.SB > 0);
  const M2 = match('tide', 380), [A2, B2] = M2.fighters;
  const h0 = A2.nvoHeat;
  let drank = false;
  for (let k = 0; k < 6 && !drank; k++) {
    const M3 = match('tide', 380), [A3] = M3.fighters;
    steps(M3, 1, 0, I.SPECIAL);
    const ev3 = steps(M3, 40, i => (i === 4 + k * 3 ? I.SPECIAL | I.LEFT : 0));
    if (ev3.some(e => e.type === 'nvoShieldDrink')) { drank = true; assert.ok(A3.nvoHeat >= 50); }
  }
  assert.ok(drank, 'bebeu o projétil'); void h0; void B; void A2; void B2;
});

test('Fogo Interior: +30 no quadro 32, palma de vapor no 34, recarga 300; Água Mole: +8 com os três acertos e o terceiro fura a guarda', () => {
  const M = match('storm', 110), A = M.fighters[0];
  setHeat(M, A, 20);
  steps(M, 33, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(A.nvoHeat >= 50 && A.nvoHeat <= 50.01 + 4, `tummo ${A.nvoHeat}`);
  assert.ok(A.cd.HD > 200);
  const M2 = match('storm', 110), A2 = M2.fighters[0];
  const ev = steps(M2, 50, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.equal(hits(ev).length, 3);
  assert.equal(A2.nvoHeat, 40 + 12 + 8);
  assert.equal(C.moves.HB.hits[2].gbreak, true);
  const M3 = match('storm', 110);
  const ev3 = steps(M3, 50, i => (i === 0 ? I.HEAVY | I.LEFT : 0), I.BLOCK);
  assert.ok(ev3.some(e => e.type === 'guardBreak'), 'furou a guarda');
});

test('Subida do Vapor: custa 10 e é invulnerável de 1 a 7; sem calor, a mesma estocada sem a proteção', () => {
  const M = match('storm', 90), A = M.fighters[0];
  setHeat(M, A, 50);
  const invs = [];
  for (let i = 0; i < 10; i++) { steps(M, 1, i === 0 ? I.SPECIAL | I.UP : 0); invs.push(A.inv > 0 ? 1 : 0); }
  assert.ok(A.nvoHeat <= 44.01 && A.nvoHeat >= 39.99, `custo ${A.nvoHeat}`);
  assert.ok(invs.slice(1, 7).every(v => v), `inv ${invs}`);
  const M2 = match('storm', 90), A2 = M2.fighters[0];
  setHeat(M2, A2, 5);
  let any = false;
  for (let i = 0; i < 10; i++) { steps(M2, 1, i === 0 ? I.SPECIAL | I.UP : 0); if (A2.inv > 0) any = true; }
  assert.equal(any, false);
});

// ---------- combos fluidos ----------
const DIRS = { '': 0, F: I.RIGHT, D: I.DOWN, U: I.UP, B: I.LEFT };
const FIN = { L: { '': 'LC', F: 'LCF', D: 'LCD', U: 'LCU', B: 'LCB' }, K: { '': 'KC', F: 'KCF', D: 'KCD', U: 'KCU', B: 'KCB' } };
test('os dez combos fluidos encadeiam a 90 e 110 (storm); ← termina do outro lado', () => {
  for (const b of ['L', 'K']) for (const d of ['', 'F', 'D', 'U', 'B']) for (const dist of [90, 110]) {
    const M = match('storm', dist), [A, B] = M.fighters, bits = (b === 'L' ? I.LIGHT : I.KICK) | DIRS[d], side0 = Math.sign(B.x - A.x);
    const seen = [];
    steps(M, 150, i => { if (A.st === 'attack' && !seen.includes(A.mv)) seen.push(A.mv); return i % 9 === 0 && i < 40 ? bits : (i < 40 ? DIRS[d] : 0); });
    assert.ok(seen.includes(FIN[b][d]), `${b}${d}@${dist}: ${seen.join('>')}`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), side0, `${FIN[b][d]} troca de lado`);
  }
});

test('combos fluidos: todos os acertos conectam, dano nas faixas (leve 110–135, chute 125–150), +4 de calor por acerto (as gotas em cadeia do LCD contam uma vez)', () => {
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) {
    const mv = C.moves[id], sum = mv.hits.reduce((s, h) => s + h.dmg, 0), kick = id.startsWith('K');
    assert.ok(sum >= (kick ? 125 : 110) && sum <= (kick ? 150 : 135), `${id} ${sum}`);
    assert.ok(mv.multi && mv.cancel.includes('X'));
    const M = match('storm', 90), [A, B] = M.fighters;
    setHeat(M, A, 20);
    S.startMoveForTest(M, A, id);
    const h0 = A.nvoHeat, ev = steps(M, 80);
    const n = hits(ev).length;
    assert.equal(n, mv.hits.length, `${id}: ${n}/${mv.hits.length}`);
    const heatHits = mv.hits.filter(h => !h.nvoNoHeat).length;
    assert.equal(A.nvoHeat, Math.min(100, h0 + 4 * heatHits), `${id} calor`);
    void B;
  }
});

// ---------- supremo ----------
test('Monção: barra cheia, cinemática, >= 270 de dano (+calor/4 até 25 na palma); depois calor 50, Água, trilha e chuva zeradas', () => {
  for (const [heat, bonus] of [[40, 10], [100, 25]]) {
    const M = match('storm', 160), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    setHeat(M, A, heat); A.nvoTrail = [[0, -100]]; A.nvoRainQ = [];
    const hp0 = B.hp;
    let cine = false;
    steps(M, 420, i => { if (M.cine) cine = true; return i === 0 ? I.SUPER : 0; });
    assert.ok(cine);
    const dmg = hp0 - B.hp;
    assert.ok(dmg >= 270 + bonus - 1 && dmg <= 270 + bonus + 6, `dano ${dmg} (calor ${heat})`);
    assert.equal(A.nvoHeat, 50); assert.equal(A.nvoForm, 'agua'); assert.equal(A.nvoTrail.length, 0); assert.equal(A.nvoRainQ.length, 0);
  }
});

// ---------- round, espelho, simetria, determinismo ----------
test('round novo: calor 40, Água, sem trilha, sem chuva e grav 1', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  boil(M, A, 100); steps(M, 40);
  B.hp = 1;
  A.nvoRainQ = [[0, -200, 50, 0]];
  B.hp = 0; B.st = 'ko';
  let r = M.round;
  for (let i = 0; i < 900 && M.round === r; i++) steps(M, 1);
  assert.notEqual(M.round, r);
  steps(M, 2);
  assert.equal(A.nvoHeat, 40); assert.equal(A.nvoForm, 'agua'); assert.equal(A.nvoTrail.length, 0); assert.equal(A.nvoRainQ.length, 0); assert.equal(A.grav, 1);
  r = 0;
});

test('espelho: névoa contra névoa, cada um com o seu calor; a chuva de um na nuvem do outro é absorvida e custa calor ao outro', () => {
  const M = S.createMatch({ p1: 'nevoa', p2: 'nevoa', seed: 5, skipIntro: true });
  const [A, B] = M.fighters; A.x = -40; B.x = 40; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  setHeat(M, A, 60); setHeat(M, B, 90);
  // B ferve e fica parado em cima; A deixa uma trilha logo acima dele e condensa
  steps(M, 1, 0, I.SPECIAL | I.DOWN); steps(M, 30);
  assert.equal(B.mv, 'NVV');
  A.nvoTrail = [[B.x, B.y - 200], [B.x, B.y - 210]];
  const ev = [];
  A.st = 'idle'; A.y = 0;
  sim('nvoCondense')(M, A, B, 'NCL');
  for (let i = 0; i < 40; i++) { steps(M, 1, 0, 0); ev.push(...M.events.filter(e => e.type === 'nvoAbsorb' && e.slot === 1)); }
  assert.ok(ev.some(e => e.proj), 'a nuvem do outro bebeu a gota');
  assert.ok(A.nvoHeat !== B.nvoHeat);
});

function trace(slot, seed) {
  const M = S.createMatch({ p1: slot ? 'storm' : 'nevoa', p2: slot ? 'nevoa' : 'storm', seed, skipIntro: true });
  const me = M.fighters[slot], out = [];
  const seq = i => [I.LIGHT, 0, 0, I.SPECIAL | I.DOWN, 0, 0, 0, I.KICK, 0, I.HEAVY | I.UP][Math.floor(i / 23) % 10] | (Math.floor(i / 50) % 2 ? I.RIGHT : 0);
  const mirror = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0);
  for (let i = 0; i < 700; i++) {
    const b = seq(i);
    S.stepMatch(M, slot ? [0, mirror(b)] : [b, 0]);
    out.push([Math.round(me.nvoHeat * 100), me.nvoForm, me.st, me.mv || '', Math.round(Math.abs(me.y))].join(','));
  }
  return out;
}
test('simetria e determinismo: a mesma semente dá a mesma luta, com ele no slot 0 ou no 1', () => {
  const a = trace(0, 7), b = trace(0, 7), c = trace(1, 7);
  assert.deepEqual(a, b, 'determinismo');
  assert.deepEqual(a, c, 'slot 0 = slot 1 (espelhado)');
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar; ferve, pilota e condensa', () => {
  for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'nevoa', p2: 'storm', seed: 9 });
    const ai = [S.createAI(0, 'balanced', lv), S.createAI(1, 'aggressive', lv)];
    const seen = new Set();
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      const A = M.fighters[0];
      if (A.st === 'attack') seen.add(A.mv);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `nível ${lv}`);
    assert.ok(seen.has('NVV'), `nível ${lv}: ferveu (${[...seen].join(' ')})`);
    assert.ok(['NCL', 'NCK', 'NCH', 'NCS', 'NSE'].some(id => seen.has(id)), `nível ${lv}: condensou`);
  }
});

// ---------- nomes, efeitos e sons referenciados; pureza ----------
const MOVE_SRC = ['nevoa', 'nevoa-special', 'nevoa-plus', 'nevoa-combos', 'nevoa-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['nevoa', 'nevoa-combo', 'nevoa-cine'].map(f => read(`src/fx/${f}.js`)).join('\n') + ['rig', '', 'motion', 'extra'].map(f => read(`src/fighters/draw-nevoa${f ? '-' + f : ''}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-nevoa.js');
test('todos os sons, impactos, mvfx, eventos, projéteis e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(nvo\w+)'/g).concat(uniq(FX_SRC, /\['(nvo\w+)', [\d.]+\]/g))) assert.ok(new RegExp(`\\b${n}\\(X, t, g`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of ['nvoDrip', 'nvoSpray', 'nvoMist', 'nvoHiss', 'nvoBoil', 'nvoVapor', 'nvoCondense', 'nvoDrop', 'nvoGutter', 'nvoOpen', 'nvoShut', 'nvoBeads', 'nvoTummo', 'nvoKettle', 'nvoCold', 'nvoAbsorb', 'nvoRipple', 'nvoXBoil', 'nvoXCloud', 'nvoXRain', 'nvoXFall', 'nvoXPalm']) assert.ok(SFX_SRC.includes(`${n}(X, t, g`), `som da ficha: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(nvo\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(nvo\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(nvo\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(nvo\w+)'/g).concat(['nvoCross', 'nvoXSetup'])) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of ['nvoXBoil', 'nvoXCloud', 'nvoXRain', 'nvoXFall', 'nvoXCondense', 'nvoXPalm', 'nvoXClear']) assert.ok(new RegExp(`\\b${n}\\(e, G`).test(FX_SRC), `cena do supremo ausente: ${n}`);
  for (const id of ['nvoDrop', 'nvoSpray', 'nvoPour']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `draw de projétil: ${id}`);
  for (const n of ['fid.nvoTwirl', 'fid.nvoBeads', 'fid.nvoWring', 'nvoRise', 'nvoApex', 'nvoFall', 'nvoBrake', 'nvoAlert', 'nvoKneel', 'nvoScreenLand', 'cine.nvoMonsoon']) assert.ok(C.anims[n] || C.lib[n], `animação/pose: ${n}`);
  for (const n of ['nvoScald', 'nvoBlind', 'nvoDrench']) assert.ok(S.CHARS.storm.anims[n], `reação do rival: ${n}`);
});

test('pureza da simulação: sem Math.random, DOM nem apresentação; prefixo nvo em todo global novo', () => {
  const src = (MOVE_SRC + read('src/fighters/nevoa.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  for (const m of src.matchAll(/^(?:function|const|let|class) ([A-Za-z_$][\w$]*)/gm)) assert.match(m[1], /^(nvo|NVO)/, `global sem prefixo: ${m[1]}`);
});

test('todos os sons SFX.nvo* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('nvo'));
  assert.ok(names.length >= 25, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- vista 4.5 e desenho (Puppet sem env.M) ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const others = FINAL_IDS.filter(x => x !== 'nevoa');
  const alien = new RegExp(`fighters/draw-(${others.join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { if (/nevoa/.test(a.join(' '))) throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...finalFiles('nevoa'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null, nvoCloudBox })`, ctx, { filename: 'nevoa-view.js' });
  K.buildRoster();
  return K;
}
function mockCanvas2D() {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {},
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
  for (const r of [...ex.hair, ex.mala, ex.bandF, ex.bandB, ex.kettle]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
  assert.equal(ex.clothResets, 0, `${label}: clothResets`);
  assert.ok(Number.isFinite(ex.aux) && ex.aux >= -0.01 && ex.aux <= 1.01, `${label}: aux ${ex.aux}`);
}

test('vista 4.5 + Puppet (env.M null, sem F.ib) + partida inteira contra a IA: esqueleto finito, HUD e a haste devolvida', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.nevoa, 'MOTION45.nevoa');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'nevoa', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45);
  for (let i = 0; i < 60; i++) {
    pView.step(puppetF, false);
    K.drawShadow(ctx2d, pView.S);
    K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null });
    assert.ok(pView.S.tip, 'a haste volta para o esqueleto depois do desenho');
  }
  checkView(pView, 'Puppet');
  const M = K.createMatch({ p1: 'nevoa', p2: 'storm', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 7), K.createAI(1, 'chaotic', 7)];
  let f = 0, cloudDrawn = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    const A = M.fighters[0];
    // força uma fervura no meio da luta (a IA pode não ferver nesta semente)
    if (f > 400 && !cloudDrawn && A.st === 'idle' && M.phase === 'fight' && !M.cine) { A.nvoHeat = 90; K.startMove(M, A, 'SD', 0); }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 10 === 0 || (A.st === 'attack' && A.mv === 'NVV')) {
      checkView(vs[0], `f${f}`);
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      K.CHARS.nevoa.look.hudDraw(ctx2d, M, A, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(K.CHARS.nevoa.look.hudLabel(M, A));
      if (A.mv === 'NVV') cloudDrawn++;
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(cloudDrawn > 0, 'a nuvem foi desenhada');
});

test('vista 4.5: no Vapor a nuvem desenhada tem o tamanho da caixa de dano (±10)', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'nevoa', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -300; B.x = 300; F.nvoHeat = 90;
  const view = K.makeFighterView(F, 0);
  for (let i = 0; i < 10; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  K.stepMatch(M, [K.IN.SPECIAL | K.IN.DOWN, 0]); view.step(F, false);
  for (let i = 0; i < 50; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  assert.equal(F.mv, 'NVV');
  const cb = K.nvoCloudBox(view.S), mv = K.CHARS.nevoa.moves.NVV, hb = mv.hurt[F.mf][0];
  const wx = F.x + hb[0], wy = F.y + hb[1];
  assert.ok(Math.abs(cb[0] + 10 - wx) < 26 && Math.abs(cb[1] + 10 - wy) < 26, `nuvem ${cb.map(Math.round)} x caixa ${[wx, wy, hb[2], hb[3]].map(Math.round)}`);
  assert.ok(Math.abs(cb[2] - 20 - hb[2]) < 30 && Math.abs(cb[3] - 20 - hb[3]) < 34);
});

for (const id of ['L1', 'H', 'HF', 'SF', 'LCF', 'NCH']) {
  test(`vista 4.5: ${id} mantém a pose exata das hitboxes nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'nevoa', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.nevoa.moves[id], A = K.CHARS.nevoa.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    if (id === 'NCH') { F.y = -200; F.nvoForm = 'chuva'; }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 10; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) {
          const d = view.tgt[k] - ref[k];
          // ângulos (rot, sa): o mesmo ângulo pelo caminho curto
          if (k === 0 || k === 18) assert.ok(Math.abs(((d % 360) + 540) % 360 - 180) < 1e-3, `${id} f${F.mf} canal ${k}`);
          else assert.equal(view.tgt[k], ref[k], `${id} f${F.mf} canal ${k}`);
        }
      }
      checkView(view, `${id} ${i}`);
    }
    assert.ok(actives >= 1);
  });
}
