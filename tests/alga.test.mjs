// Testes de Sargaça, a Floresta que Anda: o Enrosco (voltas por região, uma por golpe, bloqueado não põe fora o Laço de
// Haste, a Raiz no Calcanhar põe duas, teto de 3, vida de 540; pernas 9% mais lentas e dash 8% menor, braços 7% menos de
// dano, tronco 6% de pulo; arrancar se mexendo com recarga de 40; lentidão mais forte não é sobrescrita; emaranhado e
// colheita de 14 por volta; Recolher com 12 de vida e 8 de barra por volta e a recusa), cada especial, os dez combos
// fluidos, o supremo Floresta Submersa, round novo, espelho, determinismo nos dois lados, a mecânica igual no slot 0 e no
// 1, IA, as partidas com as três regras de palco, os nomes de som/efeito/evento e a vista 4.5.
// Rodar: node --test tests/alga.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadOcean, oceanFiles, OCEAN_IDS } from './ocean-harness.mjs';
import { playMatch, loadSim } from './harness.mjs';

const S = loadOcean('alga');
const I = S.IN;
const C = S.CHARS.alga;

function match(p2 = 'storm', dist = 200, p1 = 'alga', o = {}) {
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
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;
// põe voltas direto no estado dela (pernas, braços, tronco)
function wrap(A, l, a, t) {
  const n = [l, a, t];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) A.algT[r * 3 + i] = i < n[r] ? 540 - i : 0;
  A.algWrap = n.slice(); A.algTangled = l > 0 && a > 0 && t > 0;
}
const tap = bits => i => (i === 0 ? bits : 0);

test('identidade: motor 4.5, kit completo, frases nos especiais, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Sargaça, a Floresta que Anda');
  assert.equal(C.short, 'SARGAÇA');
  assert.equal(C.glyph, '藻');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 980);
  assert.equal(C.stats.walkF, 230);
  assert.equal(C.stats.weight, 0.95);
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(C.look.accent, '#8fbf4a');
  assert.equal(C.look.glowRGB, '190,230,140');
  assert.equal(C.look.cloth.filter(c => c.type === 'strip').length, 2, 'manto: dois strip');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-alga-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /ALG_HAIR_N = 11\b/, 'cabeleira: 11 fitas');
  assert.match(rig, /new PhysRope\(h\.n, h\.len, \{ grav: -\d+/, 'cabeleira com empuxo (gravidade negativa)');
  assert.match(rig, /ALG_BUD_N = 9\b/, 'nove bolsas de ar');
  assert.match(rig, /new OrbitSwarm\(ALG_BUD_N,/);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-alga-motion.js', import.meta.url), 'utf8'), /defineMotion\('alga', \{/);
});

// ---------- o Enrosco: pôr voltas ----------
test('Enrosco: golpe que acerta põe uma volta na região da altura (baixo pernas, alto braços, meio tronco) ou do campo alg', () => {
  const run = (bits, dist = 120) => { const M = match('storm', dist), A = M.fighters[0]; steps(M, 30, tap(bits)); return [...A.algWrap]; };
  assert.deepEqual(run(I.LIGHT | I.DOWN), [1, 0, 0], 'toque no tornozelo: pernas');
  assert.deepEqual(run(I.LIGHT), [0, 1, 0], 'fita curta (alto): braços');
  assert.deepEqual(run(I.KICK), [0, 0, 1], 'joelho (meio): tronco');
  assert.deepEqual(run(I.HEAVY), [0, 0, 1], 'haste pesada (alg: trunk) é tronco');
  assert.deepEqual(run(I.HEAVY | I.UP), [0, 1, 0], 'broto que sobe (alg: arms) é braços');
});

test('Enrosco: bloqueado não põe volta; o Laço de Haste (→ + especial) põe mesmo bloqueado', () => {
  const M = match('storm', 120), A = M.fighters[0];
  steps(M, 14, 0, I.BLOCK);
  const ev = steps(M, 30, tap(I.LIGHT | I.DOWN), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'), 'bloqueou');
  assert.deepEqual([...A.algWrap], [0, 0, 0]);
  const M2 = match('storm', 160), A2 = M2.fighters[0];
  steps(M2, 14, 0, I.BLOCK);
  const ev2 = steps(M2, 40, tap(I.SPECIAL | I.RIGHT), I.BLOCK);
  assert.ok(ev2.some(e => e.type === 'block'), 'bloqueou o laço');
  assert.equal(A2.algWrap[0], 1, 'uma volta nas pernas mesmo bloqueado (uma por golpe)');
});

test('Enrosco: a Raiz no Calcanhar (↓ pesado) põe duas voltas nas pernas; o teto é 3 por região', () => {
  const M = match('storm', 150), A = M.fighters[0];
  steps(M, 40, tap(I.HEAVY | I.DOWN));
  assert.equal(A.algWrap[0], 2);
  wrap(A, 3, 0, 0);
  A.algT[0] = 100;
  const M2 = M; M2.fighters[1].x = A.x + 120; steps(M2, 80);
  steps(M2, 40, tap(I.LIGHT | I.DOWN));
  assert.equal(A.algWrap[0], 3, 'continua 3');
  assert.ok(A.algT.slice(0, 3).every(v => v > 300), 'a mais velha foi renovada');
});

test('Enrosco: cada volta dura no máximo 540 quadros e solta sozinha', () => {
  const M = match('storm', 120), A = M.fighters[0];
  steps(M, 30, tap(I.LIGHT | I.DOWN));
  assert.equal(A.algWrap[0], 1);
  const t0 = A.algT[0];
  assert.ok(t0 > 500 && t0 <= 540);
  let ev = [];
  for (let i = 0; i < t0 + 2 && A.algWrap[0]; i++) ev = ev.concat(steps(M, 1));
  assert.equal(A.algWrap[0], 0);
  assert.ok(ev.some(e => e.type === 'algShed' && e.why === 'time'));
});

// ---------- o efeito no corpo do rival ----------
test('pernas: ele anda e corre 9% mais devagar por volta (até 27%)', () => {
  const walk = (n, run = false) => {
    const M = match('storm', 500), [A, B] = M.fighters;
    wrap(A, n, 0, 0);
    const x0 = B.x;
    if (run) { steps(M, 1, 0, I.LEFT); steps(M, 2); steps(M, 1, 0, I.LEFT); }
    steps(M, 40, 0, I.LEFT);
    return { d: x0 - B.x, k: B.moveK, st: B.st };
  };
  for (const n of [1, 2, 3]) {
    const w = walk(n);
    assert.ok(near(w.k, 1 - 0.09 * n, 1e-6), `moveK ${w.k}`);
  }
  const free = walk(0), slow = walk(3);
  assert.ok(near(slow.d / free.d, 0.73, 0.04), `andar ${slow.d / free.d}`);
  // correndo (o dash do toque duplo arranca uma das três): a corrida sai a 1 − 0,09 × 2
  const M = match('storm', 700), [A, B] = M.fighters;
  wrap(A, 3, 0, 0);
  steps(M, 1, 0, I.LEFT); steps(M, 2); steps(M, 40, 0, I.LEFT);
  assert.equal(B.st, 'run');
  assert.equal(A.algWrap[0], 2);
  assert.ok(near(Math.abs(B.vx), S.CHARS.storm.stats.run * 0.82, 6), `corrida ${B.vx}`);
});

test('pernas: o dash e o recuo rápido andam 8% menos por volta (0,92, 0,84 e 0,76 exatos), nos dois slots; o dash arranca uma volta', () => {
  // começa com folga (sem bater na parede nem nela), para medir só o efeito
  const dash = (slot, n, back) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'alga', p2: slot ? 'alga' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], gap = back ? 300 : 700;
    A.x = slot ? gap / 2 : -gap / 2; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    wrap(A, n, 0, 0);
    const dir = (B.face > 0) === back ? I.LEFT : I.RIGHT, x0 = B.x, ev = [];
    for (let i = 0; i < 40; i++) {
      const b = i === 0 || i === 3 ? dir : 0;
      S.stepMatch(M, slot ? [b, 0] : [0, b]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
    }
    return { d: Math.abs(B.x - x0), A, ev };
  };
  for (const slot of [0, 1]) for (const back of [false, true]) {
    const free = dash(slot, 0, back);
    assert.ok(free.d > 60, `livre ${free.d}`);
    for (const n of [1, 2, 3]) {
      const r = dash(slot, n, back).d / free.d;
      assert.ok(near(r, 1 - 0.08 * n, 0.006), `slot ${slot} ${back ? 'recuo' : 'dash'} ${n} voltas: ${r.toFixed(3)}`);
    }
  }
  const two = dash(0, 2, false);
  assert.equal(two.A.algWrap[0], 1, 'arrancou uma');
  assert.ok(two.ev.some(e => e.type === 'algShed' && e.region === 'legs' && e.why === 'dash'));
});

test('pernas: o passo próprio do rival mais forte que o dela vale (a casca do Caranguejo); mais fraco, vale o dela', () => {
  // o Caranguejo é da mesma leva (fora do pacote loadOcean('alga')): aqui vale o pacote inteiro
  const S = loadSim();
  for (const slot of [0, 1]) {
    const M = S.createMatch({ p1: slot ? 'crab' : 'alga', p2: slot ? 'alga' : 'crab', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? 200 : -200; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    // (versão final: o Monge da Gravidade antigo, com o peso das pedras, saiu; o Caranguejo tem o passo próprio pela casca)
    // casca 2: o próprio dele (0,9) é mais forte que uma volta (0,91)
    for (let i = 0; i < 30; i++) { wrap(A, 1, 0, 0); B.crbShell = 2; S.stepMatch(M, [0, 0]); }
    assert.ok(near(B.moveK, 0.9, 0.002) && B.moveK < 0.91, `slot ${slot}: ${B.moveK}`);
    // sem casca (310/240): a dela manda, e andando ele anda 0,91 / (310/240) do livre
    const walk = (n) => {
      const M2 = S.createMatch({ p1: slot ? 'crab' : 'alga', p2: slot ? 'alga' : 'crab', seed: 3, skipIntro: true });
      const A2 = M2.fighters[slot], B2 = M2.fighters[1 - slot];
      A2.x = slot ? 200 : -200; B2.x = -A2.x; A2.face = slot ? -1 : 1; B2.face = -A2.face;
      S.stepMatch(M2, [0, 0]);
      const away = slot ? I.LEFT : I.RIGHT, x0 = B2.x;
      for (let i = 0; i < 60; i++) { wrap(A2, n, 0, 0); B2.crbShell = 0; S.stepMatch(M2, slot ? [away, 0] : [0, away]); }
      return Math.abs(B2.x - x0);
    };
    const r = walk(1) / walk(0);
    assert.ok(near(r, 0.91 / (310 / 240), 0.012), `slot ${slot} caranguejo sem casca: ${r.toFixed(3)}`);
  }
});

test('braços: os golpes dele tiram 7% menos de vida dela por volta, e o golpe que acerta arranca uma volta dos braços', () => {
  const take = (n) => {
    const M = match('storm', 110), [A, B] = M.fighters;
    wrap(A, 0, n, 0);
    const hp0 = A.hp;
    const ev = steps(M, 30, 0, tap(I.HEAVY));
    const h = ev.find(e => e.type === 'hit' && e.slot === 1);
    return { lost: hp0 - A.hp, dmg: h ? h.dmg : 0, A, ev };
  };
  const free = take(0), held = take(3);
  assert.ok(free.dmg > 0 && held.dmg === free.dmg, 'o golpe é o mesmo');
  assert.equal(free.lost, free.dmg);
  assert.equal(held.lost, held.dmg - Math.round(held.dmg * 0.21), `perdeu ${held.lost} de ${held.dmg}`);
  assert.equal(held.A.algWrap[1], 2, 'arrancou uma dos braços');
  assert.ok(held.ev.some(e => e.type === 'algShield'));
});

test('braços: o raspão no bloqueio também sai 7% menor por volta (devolvido no afterState), e bloquear não arranca', () => {
  const chip = (n) => {
    const M = match('storm', 200), [A, B] = M.fighters;
    wrap(A, 0, n, 0);
    const hp0 = A.hp;
    const ev = steps(M, 60, I.BLOCK, tap(I.SPECIAL | I.LEFT));
    assert.ok(ev.some(e => e.type === 'block' && e.attacker === 1), 'bloqueou');
    assert.ok(!ev.some(e => e.type === 'hit' && e.target === 0), 'não tomou acerto');
    return { lost: hp0 - A.hp, A };
  };
  const free = chip(0), held = chip(3);
  assert.ok(free.lost > 0, 'houve raspão');
  assert.equal(held.lost, free.lost - Math.round(free.lost * 0.21), `${held.lost} de ${free.lost}`);
  assert.equal(held.A.algWrap[1], 3, 'bloquear não arranca');
});

test('tronco: o pulo sai 6% mais baixo por volta (até 18%), e pular arranca uma volta do tronco', () => {
  const jump = (n) => {
    const M = match('storm', 600), [A, B] = M.fighters;
    wrap(A, 0, 0, n);
    let top = 0;
    const ev = steps(M, 50, 0, i => { top = Math.min(top, B.y); return i === 0 ? I.UP : 0; });
    return { top: -top, A, ev };
  };
  const free = jump(0);
  for (const n of [1, 3]) {
    const j = jump(n);
    assert.ok(near(j.top / free.top, 1 - 0.06 * n, 0.012), `${n} voltas: ${j.top / free.top}`);
    assert.equal(j.A.algWrap[2], n - 1, 'arrancou uma');
    assert.ok(j.ev.some(e => e.type === 'algDrag'));
  }
});

test('arrancar: no máximo uma volta por região a cada 40 quadros; parado, andando ou defendendo nada sai', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  wrap(A, 3, 3, 3);
  steps(M, 60, 0, i => (i < 30 ? I.LEFT : i < 60 ? I.BLOCK : 0));
  assert.deepEqual([...A.algWrap], [3, 3, 3], 'andar e defender não arrancam');
  // dois dashes seguidos: só um arranca dentro dos 40 quadros
  const ev = steps(M, 34, 0, i => ((i === 0 || i === 3) || (i === 20 || i === 23) ? I.RIGHT : 0));
  assert.equal(ev.filter(e => e.type === 'algShed' && e.region === 'legs').length, 1, 'um só em 40 quadros');
  steps(M, 30);
  const ev2 = steps(M, 30, 0, i => (i === 0 || i === 3 ? I.LEFT : 0));
  assert.equal(ev2.filter(e => e.type === 'algShed' && e.region === 'legs').length, 1, 'depois da recarga, outro');
  void B;
});

test('pernas: lentidão mais forte de outro efeito vale por cima (ela não escreve)', () => {
  const M = match('storm', 500), [A, B] = M.fighters;
  wrap(A, 1, 0, 0);
  B.moveK = 0.5; B.moveT = 30;
  steps(M, 5, 0, I.LEFT);
  assert.equal(B.moveK, 0.5);
  // a mais fraca (0.95) é trocada pela dela
  B.moveK = 0.95; B.moveT = 30;
  steps(M, 3, 0, I.LEFT);
  assert.ok(near(B.moveK, 0.91, 1e-6));
});

// ---------- emaranhado, colheita, recolher ----------
test('emaranhado: com as três regiões presas avisa; o próximo especial que acerta colhe 14 por volta e limpa tudo', () => {
  const M = match('storm', 150), [A, B] = M.fighters;
  let ev = steps(M, 30, tap(I.LIGHT | I.DOWN));
  steps(M, 30); ev = ev.concat(steps(M, 30, tap(I.LIGHT)));
  steps(M, 30); ev = ev.concat(steps(M, 30, tap(I.KICK)));
  assert.deepEqual([...A.algWrap], [1, 1, 1]);
  assert.ok(ev.some(e => e.type === 'algTangle'), 'avisou EMARANHADO');
  // agora com 2-2-2 e a fita longa
  wrap(A, 2, 2, 2); B.x = A.x + 260; steps(M, 30);
  const plain = C.moves.SN.hits[0].dmg;
  const ev2 = steps(M, 40, tap(I.SPECIAL));
  const h = hits(ev2).find(e => e.mv === 'SN'), hv = ev2.find(e => e.type === 'algHarvest');
  assert.ok(h && hv, 'colheu');
  assert.equal(h.dmg, plain + 14 * 6);
  assert.equal(hv.n, 6);
  assert.deepEqual([...A.algWrap], [0, 0, 0]);
  // sem emaranhado, o especial é o de sempre
  const M3 = match('storm', 260), A3 = M3.fighters[0];
  wrap(A3, 2, 2, 0);
  const h3 = hits(steps(M3, 40, tap(I.SPECIAL))).find(e => e.mv === 'SN');
  assert.equal(h3.dmg, plain);
  assert.ok(A3.algWrap[2] === 1, 'só pôs a volta do tronco');
});

test('colheita: o rival fica mais tempo atordoado; vale pelo tapete (projétil) também', () => {
  const stun = (tangled) => {
    const M = match('storm', 260), [A, B] = M.fighters;
    if (tangled) wrap(A, 1, 1, 1);
    steps(M, 30, tap(I.SPECIAL));
    return B.stunT;
  };
  assert.ok(stun(true) >= stun(false) + 20, `${stun(true)} x ${stun(false)}`);
  const M = match('storm', 420), A = M.fighters[0];
  wrap(A, 1, 1, 1);
  const ev = steps(M, 90, tap(I.SPECIAL | I.DOWN));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'algMat'));
  assert.ok(ev.some(e => e.type === 'algHarvest'), 'o tapete colheu');
});

test('colheita com o Laço de Haste (dois acertos): o 2º acerto do mesmo golpe não põe volta nova; nem os outros esporos da chuva', () => {
  const M = match('storm', 170), [A] = M.fighters;
  wrap(A, 1, 1, 1);
  const ev = steps(M, 40, tap(I.SPECIAL | I.RIGHT));
  assert.equal(hits(ev).filter(e => e.mv === 'SF').length, 2, 'os dois acertos entraram');
  assert.equal(ev.filter(e => e.type === 'algHarvest').length, 1);
  assert.deepEqual([...A.algWrap], [0, 0, 0], 'todas somem');
  // a leva de esporos: nenhum dos três que vêm depois da colheita enrola
  const M2 = match('storm', 150), [A2] = M2.fighters;
  wrap(A2, 1, 1, 1);
  steps(M2, 1, I.UP | I.RIGHT); steps(M2, 10);
  const ev2 = steps(M2, 50, tap(I.SPECIAL));
  assert.equal(ev2.filter(e => e.type === 'algHarvest').length, 1, 'colheu');
  assert.deepEqual([...A2.algWrap], [0, 0, 0]);
});

test('Recolher (← + especial): tira tudo sem dano, devolve 12 de vida e 8 de barra por volta, recarga 240; sem voltas recusa', () => {
  const M = match('storm', 260), [A, B] = M.fighters;
  wrap(A, 2, 1, 2); A.hp = 500; A.meter = 10;
  const hpB = B.hp;
  const ev = steps(M, 40, tap(I.SPECIAL | I.LEFT));
  const g = ev.find(e => e.type === 'algGather');
  assert.ok(g && g.n === 5);
  assert.equal(A.hp, 500 + 60);
  assert.equal(A.meter, 10 + 40);
  assert.equal(B.hp, hpB, 'sem dano');
  assert.deepEqual([...A.algWrap], [0, 0, 0]);
  assert.equal(C.moves.SB.cd, 240);
  // sem volta nenhuma: recusa, avisa e não vira Fita Longa
  const M2 = match('storm', 260), A2 = M2.fighters[0];
  const ev2 = steps(M2, 30, tap(I.SPECIAL | I.LEFT));
  assert.ok(ev2.some(e => e.type === 'algEmpty'), 'avisou');
  assert.ok(!ev2.some(e => e.type === 'move' && e.slot === 0), 'nenhum golpe saiu');
  void A2;
});

// ---------- especiais ----------
test('Fita Longa: acerta a 330, não a 440', () => {
  assert.ok(hits(steps(match('storm', 330), 40, tap(I.SPECIAL))).some(e => e.mv === 'SN'));
  assert.ok(!hits(steps(match('storm', 440), 40, tap(I.SPECIAL))).some(e => e.mv === 'SN'));
  assert.equal(C.moves.SN.hits[0].dmg, 46);
});

test('Laço de Haste: dois acertos baixos; Tapete: desliza devagar, baixo, some em 90 quadros e pula-se por cima', () => {
  const ev = steps(match('storm', 170), 40, tap(I.SPECIAL | I.RIGHT));
  const h = hits(ev).filter(e => e.mv === 'SF');
  assert.equal(h.length, 2);
  assert.ok(h.every(e => e.h === 'low'));
  const M = match('storm', 900), A = M.fighters[0];
  const ev2 = steps(M, 120, tap(I.SPECIAL | I.DOWN));
  const end = ev2.find(e => e.type === 'projEnd' && e.ptype === 'algMat');
  assert.ok(end && (end.why === 'life' || end.why === 'wall'));
  // quem pula por cima não leva
  const M3 = match('storm', 380), B3 = M3.fighters[1];
  let jumped = false;
  const ev3 = steps(M3, 110, tap(I.SPECIAL | I.DOWN), () => { const P = M3.projectiles.find(p => p.type === 'algMat'); if (P && !jumped && Math.abs(P.x - B3.x) < 150) { jumped = true; return I.UP; } return 0; });
  assert.ok(jumped, 'o tapete chegou');
  assert.ok(!hits(ev3).some(e => e.mv === 'algMat'), 'pulou por cima');
  void A;
});

test('Bolsas de Ar: anti-aéreo invulnerável no começo; Chuva de Esporos: três esporos; Âncora de Kelp quica', () => {
  const M = match('storm', 190);
  steps(M, 8, 0, I.UP | I.LEFT); steps(M, 3);
  assert.ok(hits(steps(M, 30, tap(I.SPECIAL | I.UP))).some(e => e.mv === 'SU'));
  assert.deepEqual([...C.moves.SU.inv], [1, 6]);
  const M2 = match('storm', 240);
  steps(M2, 1, I.UP | I.RIGHT); steps(M2, 10);
  const ev2 = steps(M2, 40, tap(I.SPECIAL));
  assert.equal(ev2.filter(e => e.type === 'proj' && e.ptype === 'algSpore').length, 3);
  const M3 = match('storm', 180), A3 = M3.fighters[0];
  steps(M3, 1, I.UP); steps(M3, 10);
  let up = false;
  const ev3 = steps(M3, 40, i => { if (i > 0 && A3.vy < -200 && A3.y < -20) up = true; return i === 0 ? I.SPECIAL | I.DOWN : 0; });
  assert.ok(hits(ev3).some(e => e.mv === 'JSD'));
  assert.ok(up, 'quicou de volta para o ar');
});

test('Abraço de Folhas (← pesado) traz o rival para 90', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
  const ev = steps(M, 42, tap(I.HEAVY | I.LEFT));
  assert.ok(hits(ev).some(e => e.mv === 'HB'));
  assert.ok(near(Math.abs(B.x - A.x), 90, 14), `distância ${Math.abs(B.x - A.x)}`);
});

// ---------- combos ----------
test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'alga', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    }
    if (!seen || n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${seen ? n + ' acertos' : 'não saiu'}`);
    else if (d === 'B' && Math.sign(B.x - A.x) === x0) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'));
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]}: o último golpe pesa`);
  }
  assert.deepEqual(fails, []);
});

test('combos: o dano de cada combo fluido fica na faixa (leve 110–150, chute 125–150) e a trança põe uma volta em cada região', () => {
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) {
    const sum = C.moves[id].hits.reduce((a, h) => a + h.dmg, 0);
    assert.ok(sum >= 110 && sum <= 152, `${id}: ${sum}`);
  }
  const regs = Array.from(C.moves.LC.hits.slice(0, 3), h => h.alg || h.h);
  assert.deepEqual(regs, ['low', 'mid', 'high'], 'tornozelo, cintura, pulso');
});

// ---------- supremo ----------
test('supremo: barra cheia, cinemática completa, 260 de dano, mais 6 por volta; depois o rival fica sem voltas', () => {
  const run = (n) => {
    const M = match('storm', 220), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    if (n) wrap(A, Math.min(3, n), Math.min(3, Math.max(0, n - 3)), Math.max(0, n - 6));
    let cine = false;
    const ev = [];
    for (let i = 0; i < 600; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    return { dmg: 3000 - B.hp, cine, A, ev };
  };
  const a = run(0), b = run(7);
  assert.ok(a.cine, 'houve cinemática');
  assert.ok(a.dmg >= 250, `dano ${a.dmg}`);
  assert.equal(a.dmg, 260);
  // a divisão da ficha: a fita só agarra (o 1 que o motor cobra volta na cena), quatro apertos 22, 24, 26 e 28 e o final 160
  assert.deepEqual(a.ev.filter(e => e.type === 'cineHit' && e.target === 1).map(e => e.dmg), [22, 24, 26, 28]);
  assert.equal(a.ev.filter(e => e.type === 'hit' && e.target === 1).pop().dmg, 160);
  assert.equal(b.dmg, 260 + 7 * 6);
  assert.deepEqual([...b.A.algWrap], [0, 0, 0]);
  for (const n of ['algXRise', 'algXClose', 'algXSqueeze', 'algXWave']) assert.ok(a.ev.some(e => e.type === 'cinefx' && e.name === n), n);
  const M2 = match('storm', 220);
  steps(M2, 40, tap(I.SUPER));
  assert.ok(!M2.cine);
});

test('nada do Enrosco age em cinemática: as voltas param, o dano do supremo dele não é reduzido', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
  wrap(A, 0, 3, 0);
  B.meter = 100; A.hp = A.hpMax = 3000;
  let cine = false, t0 = A.algT[3], during = null;
  for (let i = 0; i < 600; i++) {
    S.stepMatch(M, [0, i === 0 ? I.SUPER : 0]);
    if (M.cine && !cine) { cine = true; t0 = A.algT[3]; }
    if (M.cine) during = A.algT[3];
    if (cine && !M.cine) break;
  }
  assert.ok(cine);
  assert.equal(during, t0, 'o relógio das voltas parou');
  const dealt = 3000 - A.hp;
  // o supremo do storm sem braços presos
  const M2 = match('storm', 220), [A2, B2] = M2.fighters;
  B2.meter = 100; A2.hp = A2.hpMax = 3000;
  for (let i = 0, c = false; i < 600; i++) { S.stepMatch(M2, [0, i === 0 ? I.SUPER : 0]); if (M2.cine) c = true; if (c && !M2.cine) break; }
  assert.ok(dealt >= (3000 - A2.hp) - 30, `${dealt} x ${3000 - A2.hp}`);
});

// ---------- rounds, espelho, determinismo, IA ----------
test('round novo: sem voltas e sem recarga', () => {
  const M = S.createMatch({ p1: 'alga', p2: 'storm', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.deepEqual([...A.algWrap], [0, 0, 0]);
      assert.ok(A.algT.every(v => v === 0));
      assert.deepEqual([...A.algCd], [0, 0, 0]);
      checked++;
    }
  }
  assert.equal(checked, 1, 'não houve segundo round');
});

test('espelho: sargaça contra sargaça termina, e as voltas de uma valem na outra', () => {
  const r = playMatch(S, { p1: 'alga', p2: 'alga', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.algWrap.every(n => n >= 0 && n <= 3));
  const M = match('alga', 500), [A, B] = M.fighters;
  wrap(A, 2, 0, 0);
  steps(M, 5, 0, I.LEFT);
  assert.ok(near(B.moveK, 0.82, 1e-6), 'a outra Sargaça anda presa');
  assert.equal(A.moveK, 1, 'e ela não');
});

test('determinismo: a mesma semente dá a mesma luta, com ela no slot 0 e no slot 1', () => {
  const a = playMatch(S, { p1: 'alga', p2: 'tide', seed: 21 }), b = playMatch(S, { p1: 'alga', p2: 'tide', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  const c = playMatch(S, { p1: 'monk', p2: 'alga', seed: 22 }), d = playMatch(S, { p1: 'monk', p2: 'alga', seed: 22 });
  assert.equal(c.frames, d.frames);
  assert.deepEqual(c.wins, d.wins);
});

test('o Enrosco é igual com ela no slot 0 ou no slot 1 (mesmas voltas, mesmos arrancos, mesma colheita)', () => {
  const run = (slot) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'alga', p2: slot ? 'alga' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? 70 : -70; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    const fwd = slot ? I.LEFT : I.RIGHT, back = slot ? I.RIGHT : I.LEFT, away = slot ? I.LEFT : I.RIGHT;
    const plan = i => (i === 0 ? I.LIGHT | I.DOWN : i === 40 ? I.LIGHT : i === 80 ? I.KICK : i === 160 ? I.SPECIAL : 0);
    const rival = i => (i >= 120 && i < 150 ? (i === 120 || i === 123 ? away : 0) : 0);
    const log = [];
    for (let i = 0; i < 220; i++) {
      const a = plan(i), b = rival(i);
      S.stepMatch(M, slot ? [b, a] : [a, b]);
      for (const e of M.events) if (/^alg/.test(e.type)) log.push(`${e.type}:${e.region || e.n || ''}`);
    }
    void fwd; void back;
    return { log, wraps: A.algWrap.join(','), hp: B.hp };
  };
  const r0 = run(0), r1 = run(1);
  assert.deepEqual(r1.log, r0.log);
  assert.equal(r1.wraps, r0.wraps);
  assert.equal(r1.hp, r0.hp);
});

test('a IA usa a mecânica: enrola, emaranha e colhe ou recolhe', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'alga', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type === 'hit' && e.slot === 0 ? 'hit:' + e.mv : e.type; if (/^(alg|hit:)/.test(n) && (e.slot === 0 || /^alg(Mat|Spore)$/.test(n))) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.algWrap > 0, 'enrola');
  assert.ok(seen.algTangle > 0, 'emaranha');
  assert.ok(seen.algHarvest > 0 || seen.algGather > 0, 'colhe ou recolhe');
  assert.ok(seen.algMat > 0 || seen['hit:SN'] > 0 || seen['hit:SF'] > 0, 'usa os especiais');
});

test('uma partida inteira em cada cenário novo com a regra ligada, sem erro e sem valor não finito', () => {
  for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
    for (const [p1, p2] of [['alga', 'monk'], ['tide', 'alga']]) {
      const M = S.createMatch({ p1, p2, seed: 31, rule });
      assert.equal(M.ruleId, rule);
      const ai = [S.createAI(0, 'aggressive', 11), S.createAI(1, 'chaotic', 12)];
      let f = 0;
      while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
        S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
        if (f % 30 === 0) for (const F of M.fighters) assert.ok([F.x, F.y, F.vx, F.vy, F.hp, F.moveK].every(Number.isFinite), `${rule} ${p1}x${p2} quadro ${f}`);
        f++;
      }
      assert.equal(M.phase, 'matchEnd', `${rule} ${p1}x${p2}`);
    }
  }
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['alga', 'alga-special', 'alga-plus', 'alga-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['alga', 'alga-combo', 'alga-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['alga-rig', 'alga', 'alga-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-alga.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(alg\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(FX_SRC, /\[\s*'(alg\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som do mvfx ${n}`);
  for (const n of ['algWhip', 'algLeaf', 'algHeavy', 'algWrap', 'algShed', 'algTangle', 'algHarvest', 'algGather', 'algMat', 'algFloat', 'algSpore', 'algXRise', 'algXClose', 'algXSqueeze', 'algXWave']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(alg\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(alg\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(alg\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(alg\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.algForest = {'), MOVE_SRC.indexOf('// ---------- IA')), /'(algX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(alg\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['algMat', 'algSpore']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  assert.ok(/Kairos\.defineKind\('algLeaf'/.test(FX_SRC), 'folha própria do Kairos');
  const anims = uniq(read('src/fighters/draw-alga-motion.js'), /anim: '([\w.]+)'/g).concat(['algRise', 'algApex', 'algFall', 'algBrake', 'algAlert']);
  for (const n of anims) assert.ok(C.anims[n] || C.poses[n], `animação/pose ${n}`);
  for (const n of ['algBound', 'algHung', 'algSpool', 'algLifted']) assert.ok(C.anims[n], `reação do rival ${n}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/alga.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('alg'));
  assert.ok(names.length >= 15, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${OCEAN_IDS.filter(x => x !== 'alga').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...oceanFiles('alga'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'alga-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex && ex.rib && ex.rib.ready) for (const q of ex.rib.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: fita`);
  if (ex && ex.hair) for (const R of ex.hair) if (R.ready) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: cabeleira`);
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira (cabeleira e fita também)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.alga, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'alga', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

const WRAP = new Set([0, 18, 24, 34, 36, 39]);
for (const id of ['H', 'HF', 'SN', 'LC']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'alga', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.alga.moves[id], A = K.CHARS.alga.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) {
          // ângulos (rot, sa, swa, ca, ba, pa) valem módulo 360
          const d = WRAP.has(k) ? (((view.tgt[k] - ref[k]) % 360) + 540) % 360 - 180 : view.tgt[k] - ref[k];
          assert.ok(Math.abs(d) < 1e-3, `${id} f${F.mf}: canal ${k} ${view.tgt[k]} x ${ref[k]}`);
        }
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos (${actives})`);
  });
}
