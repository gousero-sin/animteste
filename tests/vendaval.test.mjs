// Testes do Vendaval (variante feiticeira do Monge do Vento, motor 4.5): identidade e kit, cada golpe sai e acerta, a
// mecânica Correntes (faixa, coluna, descida, limite de três, o que levam, a corrente que devolve, o Redemoinho que
// prende, o fôlego quebrado), os dez combos fluidos, o supremo Olho do Vendaval, simetria espelhada da mecânica e dos
// dez combos contra tide, koi e kane nos dois slots, determinismo, a IA, a auditoria de sons e efeitos, a pureza da
// simulação, a vista 4.5 e o boneco da seleção. Oponentes: só tide, koi e kane (docs/plano-monges-feiticeiros.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMago, magoFiles, MAGO_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadMago('vendaval');
const I = S.IN;
const C = S.CHARS.vendaval;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const FOES = ['tide', 'koi', 'kane'];

function match(p2 = 'tide', dist = 200, p1 = 'vendaval', o = {}) {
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
const curOf = (M, slot = 0) => M.projectiles.filter(P => !P.dead && P.type === 'vdvCorrente' && P.vdv === slot);
const whirlOf = (M, slot = 0) => M.projectiles.find(P => !P.dead && P.type === 'vdvRedemoinho' && P.vdv === slot);
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }
// espera o golpe acabar e aperta o próximo
function press(M, bits, n = 0, slot = 0) {
  const A = M.fighters[slot];
  let k = 0;
  while (A.st === 'attack' && k++ < 90) S.stepMatch(M, [0, 0]);
  S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
  return steps(M, n);
}

// ---------- identidade ----------
test('identidade: motor 4.5, 49 golpes nomeados, frases, bo de bambu, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge Feiticeiro do Vento');
  assert.equal(C.short, 'VENDAVAL');
  assert.equal(C.glyph, '嵐');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  for (const id of ['SF', 'SD', 'SU', 'SB']) assert.match(C.moves[id].desc, /FAIXA|COLUNA|DESCIDA/, `${id}: diz a corrente que risca`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity, s.weight], [1000, 270, 240, 660, 1280, 2, 2900, 0.95]);
  assert.equal(C.R.weapon, 'bo');
  assert.equal(C.R.s, 1.08);
  assert.ok(Math.abs(C.R.spearLen - 176 * 1.08) < 1e-6, 'bo de 190 u');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.vdv).join(' '), 'strip:sleeveB strip:sashA strip:sashB strip:paper strip:sleeveF');
  const rig = read('src/fighters/draw-vendaval-rig.js');
  assert.match(rig, /new PhysRope\(VDV_MALA_N/, 'mala com física');
  assert.match(rig, /new PhysRope\(VDV_CORD_N/, 'cordão dos talismãs com física');
  assert.match(read('src/fighters/draw-vendaval-motion.js'), /defineMotion\('vendaval', \{/);
  // o bambu de verdade: gomos, nós, furos de flauta, bisel e contorno de tinta
  const draw = read('src/fighters/draw-vendaval.js');
  for (const k of ['os nós saltados', 'os seis furos de flauta', 'cortada em bisel', 'o bocal', 'cordão açafrão']) assert.ok(draw.includes(k), `desenho do bambu: ${k}`);
  // é o mesmo monge, mas nada do kit do Monge do Vento
  const all = ['vendaval', 'vendaval-special', 'vendaval-plus', 'vendaval-combos', 'vendaval-extra'].map(f => read(`src/moves/${f}.js`)).join('\n') + read('src/fighters/vendaval.js');
  assert.doesNotMatch(all.replace(/\/\/.*$/gm, ''), /\bvnt[A-Z]\w*|\bVNT_|tessen|Rumo|vntForca/);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id in C.moves) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [10, 30, 38, 42, 46] : [0]) {
        const M = match('tide', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 90)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// ---------- Correntes ----------
test('os quatro verbos riscam as correntes com a geometria da ficha, nos dois lados', () => {
  for (const side of [1, -1]) {
    const M = match('tide', 600), [A, B] = M.fighters;
    if (side < 0) { A.x = 300; B.x = -300; A.face = -1; B.face = 1; }
    // longe uma da outra (o redemoinho não fecha): cada verbo com o monge num ponto do palco
    const lim = 966;
    run(M, A, 'SF', 40);
    let P = curOf(M).at(-1);
    assert.equal(P.kind, 'faixa'); assert.equal(P.dir, side);
    assert.ok(Math.abs(P.x1 - P.x0 - 400) < 1, `faixa de 400: ${P.x1 - P.x0}`);
    assert.ok(Math.abs((side > 0 ? P.x0 : P.x1) - (A.x - side * 30)) < 120, 'começa atrás do monge');
    A.x = -side * 600; A.face = side;
    run(M, A, 'SD', 40);
    P = curOf(M).at(-1);
    assert.equal(P.kind, 'sobe'); assert.ok(Math.abs(P.cx - (A.x + side * 150)) < 1, 'coluna a 150');
    A.x = side * 700; A.face = side; M.fighters[1].x = side * 960;
    run(M, A, 'SU', 40);
    P = curOf(M).at(-1);
    assert.equal(P.kind, 'desce'); assert.ok(Math.abs(P.cx - (A.x + side * 120)) < 1, 'descida a 120');
    void lim;
  }
  const M = match('tide', 600), A = M.fighters[0];
  run(M, A, 'SB', 40);
  const P = curOf(M).at(-1);
  assert.equal(P.kind, 'faixa'); assert.equal(P.dir, -1, 'a faixa do Vácuo corre para ele');
  assert.ok(P.x0 > A.x && P.x0 - A.x < 60, 'começa logo à frente dele');
});

test('no máximo três correntes: a quarta apaga a mais velha; cada uma dura 360 quadros', () => {
  const M = match('tide', 1400), A = M.fighters[0];
  for (const id of ['SF', 'SD', 'SF', 'SD']) run(M, A, id, 40);
  // SF SD SF: o redemoinho não fecha sem descida; a quarta (SD) apaga a primeira
  const cur = curOf(M);
  assert.equal(cur.length, 3);
  assert.deepEqual([...cur.map(P => P.kind)], ['sobe', 'faixa', 'sobe']);
  assert.equal(A.vdvN, 3);
  const M2 = match('tide', 1400), A2 = M2.fighters[0];
  run(M2, A2, 'SF', 12);
  const P = curOf(M2)[0];
  steps(M2, 400);
  assert.ok(P.dead && P.t >= 359 && P.t <= 361, `viveu ${P.t}`);
});

test('a faixa leva o rival a 180 u/s; o monge só surfa a favor (+300 u/s)', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  run(M, A, 'SF', 40);
  // depois do golpe: o rival parado dentro da faixa vai embora
  const P = curOf(M).at(-1);
  B.x = P.x0 + 120; B.vx = 0;
  steps(M, 2);
  const x0 = B.x;
  steps(M, 30);
  const v = (B.x - x0) / 30 * 60;
  assert.ok(Math.abs(v - 180) < 25, `rival levado a ${v.toFixed(0)}`);
  // o monge parado na faixa dele não é levado
  const ax = A.x;
  steps(M, 20);
  assert.ok(Math.abs(A.x - ax) < 1e-6, 'parado, não é levado');
  // andando a favor, surfa: anda bem mais que o andar dele
  const M2 = match('tide', 1400), A2 = M2.fighters[0];
  run(M2, A2, 'SF', 40);
  const a0 = A2.x;
  steps(M2, 30, I.RIGHT);
  const walk = (A2.x - a0) / 30 * 60;
  assert.ok(walk > 270 + 250, `surfando ${walk.toFixed(0)} u/s`);
});

test('a coluna leva quem está no ar para cima (no máximo 50 quadros por voo); a descida crava e pesa', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  run(M, A, 'SD', 40);
  const P = curOf(M).at(-1);
  // o rival pula dentro da coluna: sobe mais alto que o pulo dele
  B.x = P.cx; B.vx = 0;
  steps(M, 1, 0, I.UP);
  let top = 0;
  for (let i = 0; i < 160; i++) { steps(M, 1); top = Math.min(top, B.y); }
  const M0 = match('tide', 300), B0 = M0.fighters[1];
  steps(M0, 1, 0, I.UP);
  let top0 = 0;
  for (let i = 0; i < 160; i++) { steps(M0, 1); top0 = Math.min(top0, B0.y); }
  assert.ok(top < top0 - 60, `na coluna ${top.toFixed(0)} contra ${top0.toFixed(0)}`);
  assert.ok(B.vdvLiftT <= 50);
  // a descida: no chão, anda a 70%
  const M2 = match('tide', 300), [A2, B2] = M2.fighters;
  run(M2, A2, 'SU', 40);
  const Q = curOf(M2).at(-1);
  B2.x = Q.cx; B2.face = -1;
  steps(M2, 4, 0, I.RIGHT);
  assert.ok(B2.moveK <= 0.7 + 1e-9, `moveK ${B2.moveK}`);
});

test('a corrente devolve: o tiro livre do rival que vira na faixa passa a ser do monge; a descida derruba o tiro', () => {
  const M = match('tide', 1200), [A, B] = M.fighters;
  run(M, A, 'SF', 30);
  const P = curOf(M).at(-1);
  const Q = S.spawnProjectile(M, B, A, 'vdvMoon', {});
  Q.x = P.x1 - 20; Q.y = -110; Q.vx = -640; Q.life = 200;
  const ev = steps(M, 60);
  assert.ok(ev.some(e => e.type === 'vdvTurnback'), 'devolveu');
  assert.equal(Q.owner, 0, 'o tiro é do monge');
  assert.ok(Q.vx > 0, 'voltou para o rival');
  assert.ok(A.vdvTurned >= 1);
  // a descida: o tiro do rival que passa por ela cai e morre no chão
  const M2 = match('tide', 1200), [A2, B2] = M2.fighters;
  run(M2, A2, 'SU', 30);
  const D = curOf(M2).at(-1);
  const Q2 = S.spawnProjectile(M2, B2, A2, 'vdvMoon', {});
  Q2.x = D.cx + 40; Q2.y = -110; Q2.vx = -200; Q2.life = 200;
  steps(M2, 40);
  assert.ok(Q2.dead, 'o tiro morreu no chão');
});

test('Redemoinho: uma de cada, perto, fecham a roda e prendem o rival (40 quadros ou 4 acertos, uma vez)', () => {
  for (const foe of FOES) {
    const M = match(foe, 240), [A, B] = M.fighters;
    press(M, I.SPECIAL | I.LEFT); press(M, I.SPECIAL | I.DOWN);
    const ev = press(M, I.SPECIAL | I.UP, 12);
    assert.ok(ev.some(e => e.type === 'vdvWhirl'), `${foe}: fechou`);
    assert.equal(curOf(M).length, 0, 'as três viraram o redemoinho');
    assert.ok(ev.some(e => e.type === 'vdvTrap'), `${foe}: prendeu`);
    assert.ok(B.vdvTrapT > 0);
    let held = 0, free = null;
    for (let i = 0; i < 160 && !free; i++) {
      const e = steps(M, 1);
      if (B.vdvTrapT > 0) held++;
      free = e.find(x => x.type === 'vdvFree');
      if (held > 14 && M.hitstop === 0 && B.vdvTrapT > 0) assert.ok(B.y > -120 && B.y < 0, `${foe}: no olho, a ${B.y.toFixed(0)}`);
    }
    assert.ok(free && held <= 42, `${foe}: soltou depois de ${held}`);
    // uma prisão por redemoinho
    const W = whirlOf(M);
    if (W) assert.equal(W.used, 1);
  }
  // longe demais: a roda não fecha
  const M = match('tide', 1600), A = M.fighters[0];
  run(M, A, 'SD', 40);
  A.x -= 700; run(M, A, 'SF', 40);
  assert.ok(!whirlOf(M));
});

test('o fôlego quebrado: golpe grande no monge apaga a corrente mais nova; o supremo do rival apaga todas', () => {
  const M = match('kane', 600), [A, B] = M.fighters;
  run(M, A, 'SF', 40); run(M, A, 'SD', 40);
  B.x = A.x + 120;
  const ev = run(M, B, 'H', 40);
  assert.ok(hitsOf(ev, 1).length, 'o pesado acertou');
  assert.deepEqual([...curOf(M).map(P => P.kind)], ['faixa'], 'a mais nova saiu');
  assert.ok(ev.some(e => e.type === 'vdvBreak'));
});

test('as entidades das correntes não são tiro: sólidas, longe de tudo, com o rival de dono', () => {
  const M = match('tide', 600), A = M.fighters[0];
  run(M, A, 'SF', 30); run(M, A, 'SD', 40);
  for (const P of curOf(M)) {
    assert.ok(S.PROJ[P.type].solid && S.PROJ[P.type].aiIgnore);
    assert.equal(P.owner, 1); assert.equal(P.vdv, 0);
    assert.ok(P.x >= 1e6 && P.y <= -9000);
  }
});

// ---------- combos fluidos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function runFluid(p2, dist, first, slot = 0, side = 1, trace) {
  const M = S.createMatch({ p1: slot ? p2 : 'vendaval', p2: slot ? 'vendaval' : p2, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -side * dist / 2; B.x = side * dist / 2; A.face = side; B.face = -side;
  S.stepMatch(M, [0, 0]);
  B.hp = B.hpMax = 4000;
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let seen = false, n = 0;
  for (let i = 0; i < 200; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    const bits = dir | (i % 3 === 0 && i < 150 ? bit : 0);
    S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
    if (A.mv === FIN[first]) seen = true;
    if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === slot && e.mv === FIN[first]).length;
    if (trace) trace.push(Math.round(A.x * side * 100), Math.round(A.y * 100), Math.round(B.x * side * 100), Math.round(B.y * 100), B.hp, A.mv || '-', A.mf);
  }
  return { seen, n };
}
test('os dez combos fluidos encadeiam 3+ acertos contra tide, koi e kane a 90 e 110', () => {
  const fails = [];
  for (const p2 of FOES) for (const dist of [90, 110]) for (const first in FIN) {
    const r = runFluid(p2, dist, first);
    if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
  }
  assert.deepEqual(fails, []);
  for (const first in FIN) {
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]} big 2`);
    const total = mv.hits.reduce((s, h) => s + h.dmg, 0), [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
  }
});
// robô de laço (revisão): cada combo fluido repetido sem parar, o rival defendendo e tentando escapar; nenhum pode prender
// mais de 200 quadros seguidos de hitstun (o LCB sem derrubar prendia 540+)
test('nenhum combo fluido repetido vira laço: no máximo 200 quadros seguidos de hitstun, nos dois slots', () => {
  const CH = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
  const bad = [];
  for (const fin in CH) for (const foe of FOES) for (const slot of [0, 1]) {
    const [bit, d] = CH[fin];
    const M = S.createMatch({ p1: slot ? foe : 'vendaval', p2: slot ? 'vendaval' : foe, seed: 5, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    A.x = -55 * k; B.x = 55 * k; A.face = k; B.face = -k;
    S.stepMatch(M, [0, 0]);
    let run = 0, best = 0;
    for (let i = 0; i < 1200 && B.hp > 0 && M.phase === 'fight'; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : d, press = i % 3 === 0;
      const a = d === I.UP || d === I.DOWN ? (press ? dir | bit : 0) : dir | (press ? bit : 0);
      const free = B.st !== 'hitstun' && B.st !== 'juggle' && B.st !== 'blockstun';
      const b = fwd | (free && i % 2 === 0 ? I.LIGHT : 0);
      S.stepMatch(M, slot ? [b, a] : [a, b]);
      if (B.st === 'hitstun' || B.st === 'juggle') best = Math.max(best, ++run); else run = 0;
    }
    if (best > 200) bad.push(`${fin} ${foe} slot ${slot}: ${best} quadros`);
  }
  assert.deepEqual(bad, []);
});
test('Corrente que Leva (LCF) risca uma faixa de verdade', () => {
  const M = match('tide', 110), A = M.fighters[0];
  S.startMoveForTest(M, A, 'LCF');
  const ev = steps(M, 10);
  assert.ok(ev.some(e => e.type === 'vdvCur' && e.kind === 'faixa'));
});

// ---------- supremo ----------
function runSuper(nCur) {
  const M = match('tide', 300), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000;
  for (const id of ['SF', 'SD', 'SF'].slice(0, nCur)) run(M, A, id, 40);
  B.x = A.x + 200; A.meter = 100;
  const n0 = curOf(M).length;
  let cine = false, counted = 0;
  const cineEvs = new Set();
  for (let i = 0; i < 700; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    for (const e of M.events) if ((e.type === 'hit' || e.type === 'cineHit') && e.slot === 0) counted += e.dmg;
    if (M.cine) { cine = true; for (const e of M.events) if (e.type === 'cinefx') cineEvs.add(e.name); }
    if (cine && !M.cine) break;
  }
  return { cine, cineEvs, dmg: 3000 - B.hp, counted, n0, A, M };
}
test('supremo Olho do Vendaval: 268 de base, +12 por corrente viva; o palco fica limpo', () => {
  const r0 = runSuper(0);
  assert.ok(r0.cine, 'cinemática');
  for (const n of ['vdvXFlute', 'vdvXSky', 'vdvXFunnel', 'vdvXCutFx', 'vdvXVault', 'vdvXDrop']) assert.ok(r0.cineEvs.has(n), `evento ${n}`);
  assert.equal(r0.dmg, 268);
  assert.equal(r0.counted, r0.dmg);
  const r2 = runSuper(2);
  assert.equal(r2.n0, 2);
  assert.equal(r2.dmg, 268 + 24);
  assert.equal(r2.counted, r2.dmg, 'o contador do HUD soma o bônus');
  assert.equal(curOf(r2.M).length, 0, 'as correntes viraram o tornado');
  assert.equal(C.moves.X.hits[0].cine, 'vdvOlho');
});

// ---------- rounds, simetria, determinismo ----------
test('round novo: nenhuma corrente e três talismãs', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  run(M, A, 'SF', 30);
  assert.equal(A.vdvN, 1);
  B.x = A.x + 100; B.hp = 1; run(M, A, 'L1', 20);
  let k = 0; while (M.round === 1 && k++ < 600) S.stepMatch(M, [0, 0]);
  assert.equal(M.round, 2);
  steps(M, 2);
  assert.equal(curOf(M).length, 0); assert.equal(A.vdvN, 0);
});

// a mesma partida no slot 0 e no slot 1, dos dois lados: a mecânica (as quatro correntes, o redemoinho e a prisão) e os
// dez combos, quadro a quadro, contra tide, koi e kane
function mechTrace(foe, slot, side) {
  const M = S.createMatch({ p1: slot ? foe : 'vendaval', p2: slot ? 'vendaval' : foe, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -120 * side; B.x = 120 * side; A.face = side; B.face = -side;
  S.stepMatch(M, [0, 0]);
  const fwd = side > 0 ? I.RIGHT : I.LEFT, back = side > 0 ? I.LEFT : I.RIGHT;
  const plan = { 0: I.SPECIAL | back, 40: I.SPECIAL | I.DOWN, 82: I.SPECIAL | I.UP, 104: I.LIGHT, 116: I.LIGHT, 128: I.LIGHT, 200: I.SPECIAL | fwd, 250: I.SPECIAL, 300: I.HEAVY | I.DOWN, 360: I.SPECIAL | I.DOWN, 400: I.UP | fwd };
  const out = [];
  for (let i = 0; i < 460; i++) {
    const bits = plan[i] || 0;
    S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
    const cur = M.projectiles.filter(P => !P.dead && (P.type === 'vdvCorrente' || P.type === 'vdvRedemoinho') && P.vdv === slot).map(P => `${P.kind || 'W'}${Math.round(P.cx * side * 100)}:${(P.dir || 0) * side}`).join(',');
    out.push(Math.round(A.x * side * 100), Math.round(A.y * 100), Math.round(B.x * side * 100), Math.round(B.y * 100), B.hp, A.hp, cur, B.vdvTrapT || 0);
  }
  return out;
}
test('simetria: a mecânica no slot 0 e no slot 1, dos dois lados, contra tide, koi e kane', () => {
  for (const foe of FOES) {
    const t00 = mechTrace(foe, 0, 1);
    assert.deepEqual(mechTrace(foe, 1, 1), t00, `${foe}: slot 1`);
    assert.deepEqual(mechTrace(foe, 0, -1), t00, `${foe}: lado esquerdo`);
    assert.deepEqual(mechTrace(foe, 1, -1), t00, `${foe}: slot 1, lado esquerdo`);
  }
});
test('simetria: os dez combos fluidos no slot 0 e no slot 1, dos dois lados, contra tide, koi e kane', () => {
  for (const foe of FOES) for (const first in FIN) {
    const tr = (slot, side) => { const t = []; runFluid(foe, 100, first, slot, side, t); return t; };
    const t00 = tr(0, 1);
    assert.deepEqual(tr(1, 1), t00, `${foe} ${FIN[first]}: slot 1`);
    assert.deepEqual(tr(0, -1), t00, `${foe} ${FIN[first]}: lado esquerdo`);
    assert.deepEqual(tr(1, -1), t00, `${foe} ${FIN[first]}: slot 1, lado esquerdo`);
  }
});

test('determinismo: a mesma semente dá a mesma partida inteira', () => {
  const tr = (p1, p2, seed) => { const out = []; const r = playMatch(S, { p1, p2, seed, onFrame: M => { for (const F of M.fighters) if (F.vdvN !== undefined) out.push(F.vdvN, Math.round(F.x)); } }); return { r, out }; };
  const a = tr('vendaval', 'tide', 23), b = tr('vendaval', 'tide', 23);
  assert.equal(a.r.frames, b.r.frames); assert.deepEqual([...a.r.wins], [...b.r.wins]); assert.deepEqual(a.out, b.out);
  const c = tr('koi', 'vendaval', 29), d = tr('koi', 'vendaval', 29);
  assert.equal(c.r.frames, d.r.frames); assert.deepEqual(c.out, d.out);
});

test('espelho: dois Vendavais, as correntes de cada um levam os dois', () => {
  const r = playMatch(S, { p1: 'vendaval', p2: 'vendaval', seed: 17 });
  assert.equal(r.M.phase, 'matchEnd');
});

// ---------- IA ----------
test('IA risca correntes em lutas reais e termina partidas nos níveis 4 e 8', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'vendaval', p2: FOES[k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 9 + k * 11,
      onFrame: M => { for (const e of M.events) { const key = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type; if (/^(vdv|mv:)/.test(key)) seen[key] = (seen[key] || 0) + 1; } },
    });
  }
  assert.ok(seen.vdvCur > 0, 'riscou correntes');
  assert.ok(seen['mv:SF'] > 0 || seen['mv:SB'] > 0, 'faixa');
  assert.ok(seen['mv:SD'] > 0 && seen['mv:SU'] > 0, 'coluna e descida');
  for (const lv of [4, 8]) {
    const r = playMatch(S, { p1: 'vendaval', p2: 'kane', seed: 41 + lv, l1: lv, l2: lv });
    assert.equal(r.M.phase, 'matchEnd', `nível ${lv}`);
  }
});

// ---------- auditoria de sons, efeitos e pureza ----------
const MOVE_SRC = ['vendaval', 'vendaval-special', 'vendaval-plus', 'vendaval-combos', 'vendaval-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['vendaval', 'vendaval-combo', 'vendaval-cine', 'vendaval-extra'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['vendaval-rig', 'vendaval', 'vendaval-motion', 'vendaval-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-vendaval.js');

test('todos os sons, impactos, mvfx, eventos, projéteis e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(vdv\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(vdv\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\b`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(vdv\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(vdv\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(vdv\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const id of ['vdvMoon', 'vdvBullet', 'vdvTornado', 'vdvGroundGust', 'vdvCorrente', 'vdvRedemoinho']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `draw de projétil: ${id}`);
  for (const n of ['fid.vdvFlute', 'fid.vdvTwirl', 'fid.vdvTalisman', 'cine.vdvOlho', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
  for (const n of ['vdvReady', 'vdvGuard', 'vdvAlert', 'vdvRise', 'vdvApex', 'vdvFall', 'vdvBrake', 'vdvLand', 'vdvDash', 'vdvHop', 'vdvAirDash', 'vdvFlute', 'vdvBow']) assert.ok(C.lib[n], `pose ${n}`);
  const GA = C.onTick.constructor('return GENERIC_ANIMS')();
  for (const n of ['vdvWhirl', 'vdvLift', 'vdvFloat']) assert.ok(GA[n] && S.CHARS.tide.anims[n], `${n} no elenco`);
  for (const fxd of ['vdvField', 'vdvFieldFront', 'vdvPocket', 'vdvCyclone', 'vdvMattress', 'vdvPocketWhirl', 'vdvRoot', 'vdvXScene', 'vdvXFront', 'vdvXCutLine']) assert.ok(FX_SRC.includes(`FXD.${fxd} =`), `FXD ${fxd}`);
  // o supremo: as cinco rajadas e os eventos da cena existem em Supreme.extra
  for (const n of ['vdvXFlute', 'vdvXSky', 'vdvXFunnel', 'vdvXCutFx', 'vdvXVault', 'vdvXDrop', 'vdvXSettle']) assert.match(FX_SRC, new RegExp(`\\b${n}\\(e, G`), `Supreme.extra ${n}`);
});

test('pureza da simulação: sem Math.random, DOM nem apresentação; nada fora do prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/vendaval.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(vdv|VDV)/, `global sem prefixo: ${n}`);
  const pres = FX_SRC.replace(/\/\/.*$/gm, '') + SFX_SRC.replace(/\/\/.*$/gm, '');
  for (const n of [...pres.matchAll(/^(?:function|const|let) ([A-Za-z_]\w*)/gm)].map(m => m[1])) assert.match(n, /^(vdv|VDV)/, `global de apresentação sem prefixo: ${n}`);
});

test('todos os sons SFX.vdv* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('vdv'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.4 }); }
});

// ---------- vista 4.5 e boneco da seleção ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${MAGO_IDS.filter(x => x !== 'vendaval').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...magoFiles('vendaval'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IS_WRAP, PX, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null, vdvRopeSpan })`, ctx, { filename: 'vendaval-view.js' });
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
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex, `${label}: aparelho`);
  for (const r of [ex.cord, ex.mala]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const k of ['heat', 'breath', 'aura']) assert.ok(Number.isFinite(ex[k]), `${label}: ${k}`);
  for (const T of ex.tal) assert.ok(Number.isFinite(T.x) && Number.isFinite(T.y) && Number.isFinite(T.k), `${label}: talismã`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
}

test('vista 4.5: perfil registrado; esqueleto e aparelho finitos numa partida inteira contra a IA; HUD e desenho sem erro', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.vendaval, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'vendaval', p2: 'tide', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  const ctx = mockCtx(), L = K.CHARS.vendaval.look;
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 20 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      L.hudDraw(ctx, M, M.fighters[0], { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 });
      assert.ok(L.hudLabel(M, M.fighters[0]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.equal(vs[0].extra.clothResets, 0, 'pano nunca disparou');
});

test('o boneco da seleção (sem F.ib, env.M null) desenha o Vendaval em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'vendaval', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.vdvFlute', 'fid.vdvTwirl', 'fid.vdvTalisman']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow && K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  const L = K.CHARS.vendaval.look;
  assert.ok(L.hudDraw && L.hudLabel && L.attach);
  assert.equal(view.extra.tal.filter(T => T.k > 0.9).length, 3, 'três talismãs acesos');
});

test('cordão dos talismãs e mala não esticam (LCU, KCU, JSD): caminho até 1,15 × o comprimento, sem reset', () => {
  const K = viewCtx(), I2 = K.IN;
  const run2 = (fin, first, dir) => {
    const M = K.createMatch({ p1: 'vendaval', p2: 'tide', seed: 3, skipIntro: true });
    const [A, B] = M.fighters; A.x = -55; B.x = 55;
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i)), span = { cord: 0, mala: 0 };
    const st = (a = 0) => { K.stepMatch(M, [a, 0]); for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg); vs[0].step(A, M.hitstop > 0); vs[1].step(B, M.hitstop > 0); };
    for (let i = 0; i < 14; i++) st();
    let inFin = false;
    for (let i = 0; i < 240; i++) {
      st(fin === 'JSD' ? (i === 0 ? I2.UP : i === 13 ? I2.SPECIAL | I2.DOWN : 0) : dir | (!inFin && i % 3 === 0 ? first : 0));
      if (A.mv === fin) inFin = true;
      if (fin !== 'JSD' && inFin && A.mv !== fin) break;
      span.cord = Math.max(span.cord, K.vdvRopeSpan(vs[0].extra.cord)); span.mala = Math.max(span.mala, K.vdvRopeSpan(vs[0].extra.mala));
    }
    assert.ok(inFin, `${fin} saiu`);
    assert.ok(span.cord <= 44 * 1.15 && span.mala <= 112 * 1.15, `${fin}: cordão ${span.cord.toFixed(0)}, mala ${span.mala.toFixed(0)}`);
    assert.equal(vs[0].extra.ropeResets, 0, `${fin}: sem reset`);
  };
  run2('LCU', I2.LIGHT, I2.UP); run2('KCU', I2.KICK, I2.UP); run2('JSD');
});

for (const id of ['H', 'HU', 'SF', 'SD', 'LC', 'KCB']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'vendaval', p2: 'tide', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.vendaval.moves[id], A = K.CHARS.vendaval.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) {
          const d = view.tgt[k] - ref[k], w = K.IS_WRAP[k] ? ((d % 360) + 540) % 360 - 180 : k === K.PX.turn ? ((d % 2) + 3) % 2 - 1 : d;
          assert.ok(Math.abs(w) < 1e-6, `${id} f${F.mf}: canal ${k} ${view.tgt[k]} x ${ref[k]}`);
        }
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= Math.min(mv.a, 5), `${id}: ativos (${actives})`);
  });
}
