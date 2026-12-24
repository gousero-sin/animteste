// Testes do Holy, o Serafim do Vazio (motor 5.0 + 3DMatrix) · simulação: identidade, 49 golpes, as TRÊS RODAS (dois pontos
// de corte por inclinação, corredor livre, cadência, reinclinação, sono), o Coro, os especiais, combos, supremo, replay,
// simetria e IA. A vista (rodas 3D, asas, rosto, efeitos, sons, HUD) fica em tests/holy-vista.test.mjs.
// Rodar: node --test tests/holy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, simFiles } from './harness.mjs';
import fs from 'node:fs';

const S = loadSim(), I = S.IN, C = S.CHARS.holy;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => S.CHARS.holy.onTick.constructor(`return ${name}`)();
const IDS = ('L1 L2 H HF HU K KD JL JK JH JLD JHD JKD SN SF SD SU SB HD HB JS JSD X LF LU LD LB KF KU KB '
  + 'LC LF2 LCF LD2 LCD LU2 LCU LB2 LCB K2 KC KF2 KCF KD2 KCD KU2 KCU KB2 KCB').split(' ');
const COMBOS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const R = [92, 128, 166], rad = d => d * Math.PI / 180;

function match(p2 = 'kane', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'holy', p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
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
const run = (M, F, id, n, a = 0, b = 0, each) => { S.startMoveForTest(M, F, id); return steps(M, n, a, b, each); };
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const wake = (M, F, i, deg) => sim('bhWake')(M, F, i, deg);
const wheel = (M, i, slot = 0) => sim('mxOf')(M, slot, 'bhRoda').find(E => E.i === i);
const points = E => sim('bhPoints')(E);
const lim = () => { const A = sim('ARENA'); return A.half - A.wallPad; };

test('identidade e kit: motor 5, 49 golpes com nome, descrições, números da ficha', () => {
  assert.equal(C.engine, 5); assert.equal(C.short, 'HOLY'); assert.equal(C.glyph, '熾');
  assert.equal(IDS.length, 49);
  for (const id of IDS) { assert.ok(C.moves[id], id); assert.ok(C.moves[id].name, `${id} sem nome`); }
  const names = IDS.map(id => C.moves[id].name);
  assert.equal(new Set(names).size, names.length, 'nomes repetidos');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok((C.moves[id].desc || '').length > 40, `desc de ${id}`);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity], [960, 1, 225, 200, 540, 1260, 2, 3200]);
  assert.equal(C.R.s, 1.06);
  assert.ok(C.desc.length >= 40 && C.desc.length <= 230, `desc ${C.desc.length}`);
  assert.match(read('src/fighters/draw-holy-motion.js'), /defineMotion\('holy', \{/);
});

test('os golpes comuns acertam nas distâncias do elenco, iguais nos dois slots', () => {
  const bad = [];
  const at = (id, dist, slot) => {
    const M = S.createMatch(slot ? { p1: 'kane', p2: 'holy', seed: 5, skipIntro: true } : { p1: 'holy', p2: 'kane', seed: 5, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], f = slot ? -1 : 1;
    A.x = -f * dist / 2; B.x = f * dist / 2; A.face = f; B.face = -f;
    S.stepMatch(M, [0, 0]);
    const ev = run(M, A, id, 40);
    return hitsOf(ev, slot).map(h => h.dmg).join();
  };
  for (const [ids, ds] of [['L1 LF LU LD LB K KF KU KD KB', [90, 110]], ['L1 H HF HU K KD', [60, 110]]])
    for (const id of ids.split(' ')) for (const d of ds) {
      const a = at(id, d, 0), b = at(id, d, 1);
      if (!a) bad.push(`${id} não acerta a ${d}`);
      if (a !== b) bad.push(`${id} a ${d}: ${a} contra ${b}`);
    }
  assert.deepEqual(bad, []);
});

test('três rodas nascem dormindo, uma vez por lutador, e dormindo não cortam', () => {
  const M = match('kane', 200), [A, B] = M.fighters;
  assert.equal(sim('mxOf')(M, 0, 'bhRoda').length, 3);
  B.x = A.x + 92; const hp = B.hp;
  steps(M, 120, 0, 0, () => { B.x = A.x + 92; });
  assert.equal(B.hp, hp);
  assert.equal(sim('bhAwake')(A), 0);
});

test('os dois pontos de corte batem com o ângulo pedido (erro < 1 u), nas duas direções do rosto', () => {
  for (const face of [1, -1]) for (let i = 0; i < 3; i++) for (const deg of [0, 45, 90, -20, -45]) {
    const M = match('kane', 900), [A] = M.fighters;
    A.face = face; M.fighters[1].x = face * 440; A.x = -face * 440;
    wake(M, A, i, deg); steps(M, 60);
    const E = wheel(M, i), p = points(E);
    assert.equal(p.length, 2);
    const want = s => [E.x + s * face * R[i] * Math.cos(rad(deg)), E.y - s * R[i] * Math.sin(rad(deg))];
    for (const [k, s] of [[0, 1], [1, -1]]) {
      const w = want(s), d = Math.hypot(p[k][0] - w[0], p[k][1] - w[1]);
      assert.ok(d < 1, `roda ${i} a ${deg}°, rosto ${face}: ${d.toFixed(2)} u`);
    }
    // a fatia que machuca fica mesmo em volta dos dois pontos
    for (const q of sim('mxSliceOf')(M, E)) {
      const m = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2];
      assert.ok(Math.min(...p.map(z => Math.hypot(m[0] - z[0], m[1] - z[1]))) < 42, 'fatia longe do ponto');
    }
  }
});

test('corredor livre: com as três acordadas nas inclinações de sempre cabe um corpo em pé na frente dele', () => {
  const M = match('kane', 900), [A] = M.fighters;
  wake(M, A, 0, 0); wake(M, A, 1, 90); wake(M, A, 2, -20); steps(M, 60);
  const free = [];
  for (let d = 30; d < 260; d += 2) {
    const box = [A.x + d - 21, -170, 42, 170];
    if ([0, 1, 2].every(i => !sim('mxSliceHit')(sim('mxSliceOf')(M, wheel(M, i)), [box]))) free.push(d);
  }
  assert.ok(free.some(d => d < 92), 'dentro da roda pequena'); assert.ok(free.some(d => d > 190), 'fora das três');
  // por cima: um salto comum passa
  const jump = [A.x + 92 - 21, -420, 42, 130];
  assert.ok(![0, 2].some(i => sim('mxSliceHit')(sim('mxSliceOf')(M, wheel(M, i)), [jump])));
});

test('roda acordada corta 16 a cada 48 quadros, é bloqueável e dorme em 300', () => {
  const M = match('kane', 300), [A, B] = M.fighters;
  wake(M, A, 0, 0); steps(M, 30);
  const at = []; let f = 0;
  steps(M, 200, 0, 0, () => { f++; B.x = A.x + 92; B.vx = 0; for (const e of M.events) if (e.type === 'hit' && e.slot === 0) at.push([f, e.dmg]); });
  assert.ok(at.length >= 3, `${at.length} cortes`);
  assert.equal(at[0][1], 16);
  for (let i = 1; i < at.length; i++) assert.ok(at[i][0] - at[i - 1][0] >= 48, `intervalo ${at[i][0] - at[i - 1][0]}`);
  steps(M, 200); assert.equal(sim('bhAwake')(A), 0, 'dormiu');
  const M2 = match('kane', 300), [A2, B2] = M2.fighters;
  wake(M2, A2, 0, 0); steps(M2, 30, 0, I.BLOCK); const hp = B2.hp;
  const ev = steps(M2, 40, 0, I.BLOCK, () => { B2.x = A2.x + 92; });
  assert.ok(ev.some(e => e.type === 'block')); assert.equal(hitsOf(ev).length, 0); assert.ok(hp - B2.hp < 10);
});

test('golpe forte ou derrubada no Holy faz dormir só a roda mais nova; golpe leve não', () => {
  // as duas na diagonal: na frente o corte passa por cima da cabeça
  const M = match('kane', 84), [A, B] = M.fighters;
  wake(M, A, 2, 45); wake(M, A, 1, 45); B.x = 400; steps(M, 30); B.x = A.x + 84; steps(M, 1);
  run(M, B, 'L1', 30); assert.ok(A.hp < A.hpMax, 'o leve acertou'); assert.equal(sim('bhAwake')(A), 2);
  B.x = A.x + 84; A.vx = B.vx = 0; steps(M, 12);
  run(M, B, 'H', 40);
  assert.equal(sim('bhAwake')(A), 1); assert.ok(A.bhW[2].on > 0 && A.bhW[1].on === 0, 'a mais nova');
});

test('reinclinar: segurar o especial gira a roda e corta só quem está no caminho', () => {
  const go = (hold, place) => {
    const M = match('kane', 600), [A, B] = M.fighters;
    wake(M, A, 1, 0); steps(M, 40);
    const ev = steps(M, 60, i => (i < 12 ? I.SPECIAL | hold : 0), 0, () => { B.x = A.x + place[0]; B.y = place[1]; B.vy = 0; });
    return { M, A, ev };
  };
  const up = go(I.UP, [118, -110]);
  assert.ok(up.ev.some(e => e.type === 'bhTilt'), 'trocou o especial pelo gesto');
  assert.ok(Math.abs(up.A.bhW[1].th - 90) < 1, `inclinação ${up.A.bhW[1].th}`);
  assert.ok(hitsOf(up.ev).length >= 1, 'no caminho corta');
  assert.equal(hitsOf(go(I.UP, [-240, 0]).ev).length, 0, 'fora do caminho não');
  // um toque solta o especial inteiro
  const M = match('kane', 600), [A] = M.fighters; wake(M, A, 1, 0);
  const ev = steps(M, 20, i => (i < 2 ? I.SPECIAL | I.UP : 0));
  assert.ok(!ev.some(e => e.type === 'bhTilt')); assert.equal(A.mv, 'SU');
});

test('cada especial acorda a sua roda na inclinação dela', () => {
  for (const [id, i, deg] of [['SN', 0, 0], ['SD', 2, -20], ['SU', 1, 90], ['JS', 1, 0], ['JSD', 2, 0], ['SF', 0, 45]]) {
    const M = match('kane', 1200), [A] = M.fighters;
    if (id[0] === 'J') { A.y = -220; A.st = 'air'; }
    run(M, A, id, 95);
    assert.ok(A.bhW[i].on > 180, `${id} acordou ${A.bhW.map(w => w.on)}`);
    assert.ok(Math.abs(A.bhW[i].th - deg) < 1, `${id} em ${A.bhW[i].th}`);
  }
});

test('Roda dos Olhos cruza o plano duas vezes: longe e perto; no meio do laço ninguém se machuca', () => {
  const M = match('kane', 1200), [A] = M.fighters, x0 = A.x;
  const z = []; const cross = [];
  run(M, A, 'SN', 80, 0, 0, () => { const E = wheel(M, 0); if (E.mode === 'roll') z.push([E.z, E.x - x0]); });
  for (let i = 1; i < z.length; i++) if (z[i - 1][0] * z[i][0] < 0) cross.push(z[i][1]);
  assert.equal(cross.length, 2, `cruzamentos ${cross}`);
  assert.ok(Math.abs(cross[0] - 340) < 25 && Math.abs(cross[1] - 100) < 25, `longe e perto: ${cross}`);
  assert.ok(Math.min(...z.map(q => q[0])) < -150 && Math.max(...z.map(q => q[0])) > 150);
  const dmg = d => { const Q = match('kane', d); return hitsOf(run(Q, Q.fighters[0], 'SN', 80)).length; };
  assert.ok(dmg(340) >= 1, 'longe'); assert.ok(dmg(110) >= 1, 'perto'); assert.equal(dmg(222), 0, 'no meio do laço');
});

test('Coro: sem as três é um pulso curto; com as três corta o círculo inteiro, quebra a guarda e as rodas dormem', () => {
  let M = match('kane', 150), [A, B] = M.fighters;
  let ev = run(M, A, 'HD', 60); assert.equal(hitsOf(ev)[0].dmg, 58);
  M = match('kane', 210); [A, B] = M.fighters;
  for (let i = 0; i < 3; i++) wake(M, A, i, 90); steps(M, 30); B.x = A.x + 150; steps(M, 1);
  let first = 0, f = 0;
  ev = run(M, A, 'HD', 70, 0, I.BLOCK, () => { f++; if (!first && M.events.some(e => /guardBreak|gbreak/i.test(e.type))) first = f; });
  assert.ok(first >= 26, `quebra no quadro ${first}`); assert.equal(sim('bhAwake')(A), 0);
  M = match('kane', 210); [A, B] = M.fighters; for (let i = 0; i < 3; i++) wake(M, A, i, 90); steps(M, 30); B.x = A.x - 150; steps(M, 1);
  assert.ok(hitsOf(run(M, A, 'HD', 70)).some(h => h.dmg === 84), 'acerta também atrás');
});

test('Horizonte puxa até 130 u e a roda acordada espera lá (assinatura); bloqueado, não puxa', () => {
  const M = match('kane', 340), [A, B] = M.fighters;
  wake(M, A, 1, 0); steps(M, 20);
  const ev = run(M, A, 'HB', 70);
  assert.ok(ev.some(e => e.type === 'bhSig'), 'a roda cortou depois do puxão');
  const M2 = match('kane', 340), [A2, B2] = M2.fighters; const x = B2.x;
  run(M2, A2, 'HB', 50); assert.ok(Math.abs(B2.x - A2.x) < 175 && Math.abs(B2.x - A2.x) > 95, `${B2.x - A2.x}`);
  const M3 = match('kane', 340), B3 = M3.fighters[1]; run(M3, M3.fighters[0], 'HB', 50, 0, I.BLOCK); assert.ok(Math.abs(B3.x - x) < 70);
  void B;
});

test('Seis Asas Fechadas: absorve e abre cortando; sem toque, só recupera', () => {
  const M = match('kane', 110), [A, B] = M.fighters; const hp = A.hp;
  S.startMoveForTest(M, A, 'SB'); steps(M, 2); const ev = run(M, B, 'L1', 60);
  assert.equal(A.hp, hp, 'não perdeu vida'); assert.ok(ev.some(e => e.type === 'bhBloom')); assert.ok(hitsOf(ev).length >= 1);
  const M2 = match('kane', 110); assert.equal(hitsOf(run(M2, M2.fighters[0], 'SB', 60)).length, 0);
});

test('Carro de Fogo engole um projétil e avança', () => {
  const M = match('storm', 420), [A, B] = M.fighters; const x = A.x, hp = A.hp;
  S.startMoveForTest(M, A, 'SF'); steps(M, 8);
  S.spawnProjectile(M, B, A, Object.keys(S.PROJ).includes('iceShard') ? 'iceShard' : 'thunderSpear', {});
  const ev = steps(M, 50);
  assert.ok(A.x - x > 120, `avançou ${A.x - x}`); assert.equal(A.hp, hp); void ev;
});

function combo(slot, foe, fin, dist = 100, wall = 0) {
  const M = S.createMatch(slot ? { p1: foe, p2: 'holy', seed: 5, skipIntro: true } : { p1: 'holy', p2: foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], f = slot ? -1 : 1;
  A.x = -f * dist / 2; B.x = f * dist / 2; A.face = f; B.face = -f;
  if (wall) { B.x = f * wall * lim(); A.x = B.x - f * dist; }
  S.stepMatch(M, [0, 0]); B.hp = B.hpMax = 4000;
  const k = fin[0] === 'K', d = fin[2] || '';
  const bits = (k ? I.KICK : I.LIGHT) | (d === 'F' ? (f > 0 ? I.RIGHT : I.LEFT) : d === 'B' ? (f > 0 ? I.LEFT : I.RIGHT) : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0);
  const rows = []; let saw = false; const hits = [];
  for (let i = 0; i < 170; i++) {
    const inp = i < 40 && i % 8 < 2 ? bits : 0;
    S.stepMatch(M, slot ? [0, inp] : [inp, 0]);
    if (A.mv === fin) saw = true;
    for (const e of M.events) if (e.type === 'hit' && e.slot === slot && e.mv === fin) hits.push(e.dmg);
    rows.push([+(A.x * f).toFixed(6), +A.y.toFixed(6), +(B.x * f).toFixed(6), +B.y.toFixed(6), B.hp, A.st, A.mv]);
  }
  return { M, A, B, rows, saw, hits, dmg: 4000 - B.hp, side: (B.x - A.x) * f };
}
test('os dez combos saem pela sequência, acertam os três tempos, têm dano na faixa e são iguais nos dois slots', () => {
  const bad = [];
  for (const fin of COMBOS) for (const foe of ['tide', 'koi', 'kane']) {
    const a = combo(0, foe, fin), b = combo(1, foe, fin);
    if (!a.saw) { bad.push(`${fin} ${foe} não saiu`); continue; }
    const sum = C.moves[fin].hits.reduce((t, h) => t + h.dmg, 0), K = fin[0] === 'K';
    if (sum < (K ? 125 : 110) || sum > (K ? 150 : 135)) bad.push(`${fin} total ${sum}`);
    if (a.hits.length < 3) bad.push(`${fin} ${foe} acertou ${a.hits.length} de 3`);
    const i = a.rows.findIndex((r, k) => JSON.stringify(r) !== JSON.stringify(b.rows[k]));
    if (i >= 0) bad.push(`${fin} ${foe} difere no quadro ${i}: ${a.rows[i]} / ${b.rows[i]}`);
  }
  assert.deepEqual(bad, []);
  for (const fin of ['LCB', 'KCB']) assert.ok(combo(0, 'kane', fin).side < 0, `${fin} termina do outro lado`);
});
test('combos na parede: não travam e ficam dentro da arena', () => {
  for (const fin of COMBOS) { const r = combo(0, 'kane', fin, 100, 1); assert.ok(r.saw, fin); assert.ok(Math.abs(r.A.x) <= lim() + 1 && ['idle', 'walk'].includes(r.A.st), `${fin} ${r.A.st}`); }
});

test('supremo: 285 nos dois slots e no canto, e as rodas voltam', () => {
  for (const [slot, wall] of [[0, 0], [1, 0], [0, 1], [0, -1]]) {
    const M = S.createMatch(slot ? { p1: 'kane', p2: 'holy', seed: 3, skipIntro: true } : { p1: 'holy', p2: 'kane', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], f = slot ? -1 : 1;
    A.x = -f * 60; B.x = f * 60; A.face = f; B.face = -f;
    if (wall) { B.x = wall * lim(); A.x = B.x - wall * 120; A.face = wall; B.face = -wall; }
    S.stepMatch(M, [0, 0]); A.meter = 100; const hp = B.hp;
    S.startMoveForTest(M, A, 'X');
    const ev = steps(M, 620);
    assert.ok(ev.some(e => e.type === 'cineStart') && ev.some(e => e.type === 'cineEnd'));
    assert.equal(hp - B.hp, 285, `slot ${slot} parede ${wall}`);
    assert.equal(sim('mxOf')(M, slot, 'bhRoda').length, 3);
  }
});

test('round novo zera as rodas; replay com structuredClone dá o mesmo resultado; espelho é simétrico', () => {
  const M = match('kane', 200), [A] = M.fighters; wake(M, A, 0, 45); wake(M, A, 2, 0); steps(M, 5);
  M.fighters[1].hp = 1; let g = 0;
  while (M.round === 1 && g++ < 2000) { M.fighters[1].hp = Math.min(M.fighters[1].hp, 1); if (g === 1) S.startMoveForTest(M, A, 'HF'); S.stepMatch(M, [g % 40 < 2 ? I.LIGHT | I.RIGHT : I.RIGHT, 0]); }
  steps(M, 5);
  assert.equal(M.round, 2); assert.equal(sim('bhAwake')(A), 0); assert.equal(sim('mxOf')(M, 0, 'bhRoda').length, 3);

  const N = S.createMatch({ p1: 'holy', p2: 'holy', seed: 9, skipIntro: true });
  const inp = i => [I.SPECIAL, I.SPECIAL | I.DOWN, I.LIGHT, I.SPECIAL | I.UP, I.KICK, I.HEAVY | I.DOWN][Math.floor(i / 45) % 6] * (i % 45 < 3 ? 1 : 0);
  steps(N, 150, inp, inp);
  const D = structuredClone(N); steps(N, 200, inp, inp); steps(D, 200, inp, inp);
  const snap = Q => JSON.stringify([Q.fighters.map(F => [F.x, F.y, F.hp, F.st, F.bhW]), sim('mxAll')(Q)]);
  assert.equal(snap(D), snap(N));
  const [P, Q] = N.fighters;
  assert.ok(Math.abs(P.x + Q.x) < 1e-6 && P.hp === Q.hp, `espelho ${P.x} ${Q.x} ${P.hp} ${Q.hp}`);
});

test('emprestado pelo Roux: o golpe de outro corpo não quebra nem deixa roda presa', () => {
  for (const id of ['SN', 'SD', 'SU', 'SF', 'HD', 'HB', 'SB', 'X']) {
    const M = S.createMatch({ p1: 'roux', p2: 'kane', seed: 4, skipIntro: true }), [A, B] = M.fighters;
    A.x = -80; B.x = 80; S.stepMatch(M, [0, 0]); A.meter = 100;
    assert.ok(sim('mxBorrow')(M, A, B, 'holy', id), id);
    steps(M, 700); assert.equal(A.char, 'roux');
  }
});

test('IA: acorda rodas, usa Horizonte e Coro; as partidas terminam', () => {
  const D = sim('AI_PLUS').holy;
  assert.ok(D && D.aiHook && D.combos.length >= 6);
  const seen = {}, moves = {}; let used = 0, n = 0;
  for (const foe of ['kane', 'tide', 'wind', 'holy', 'destiny']) for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'holy', p2: foe, seed: 40 + n });
    const a = S.createAI(0, 'aggressive', 7 + n, lv), b = S.createAI(1, 'defensive', 9 + n, lv);
    let u = 0;
    while (M.phase !== 'matchEnd' && M.frame < 28800) { S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]); for (const e of M.events) if (e.slot === 0) { if (/^bh/.test(e.type)) seen[e.type] = (seen[e.type] || 0) + 1; if (e.type === 'move' && e.id === 'HB') seen.HB = 1; if (e.type === 'move') moves[e.id] = (moves[e.id] || 0) + 1; if (e.type === 'bhWake') u = 1; } }
    assert.equal(M.phase, 'matchEnd', foe); used += u; n++;
  }
  assert.ok(seen.bhWake && seen.HB && seen.bhChoir, JSON.stringify([seen, moves]));
  assert.ok(used / n > 0.5, `mecânica em ${used}/${n}`);
});

test('o custo da mecânica: até 0,15 ms por quadro fora do vm', () => {
  const src = simFiles().map(read).join('\n;\n');
  const N = new Function(src + '\n;buildRoster(); return { createMatch, stepMatch, bhWake, mxWorldStep, mxWorld };')();
  const M = N.createMatch({ p1: 'holy', p2: 'holy', seed: 1, skipIntro: true });
  N.stepMatch(M, [0, 0]); M.fighters[0].x = -600; M.fighters[1].x = 600;
  for (const F of M.fighters) for (let k = 0; k < 3; k++) N.bhWake(M, F, k, 30 * k);
  const W = N.mxWorld(M), spin = n => { for (let i = 0; i < n; i++) { for (const F of M.fighters) for (const w of F.bhW) w.on = 300; N.mxWorldStep(M, W); } };
  spin(2000); const t = performance.now(); spin(4000);
  const ms = (performance.now() - t) / 4000;
  assert.ok(ms < 0.15, `${ms.toFixed(4)} ms`);
});
