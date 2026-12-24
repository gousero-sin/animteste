// Testes do Emiscero, o Olho do Furacão (motor 5.0 + 3DMatrix) · mecânica: o furacão (nível, raio, fome), as pedras que só
// ferem no plano, o vento que nunca vence o andar, o olho seguro, a volta por trás e pela frente (uma por combo), o Apertar,
// a Tromba, o Chamar de Volta, o Soltar, o Montar o Vento, a Pressão Zero, o espelho, a parede, o round novo e o custo.
// Identidade, golpes, combos, simetria e IA: tests/emiscero.test.mjs. Desenho e som: tests/emiscero-vista.test.mjs.
// Rodar: node --test tests/emiscero-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.emiscero;
const sim = name => C.onStart.constructor(`return ${name}`)();
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const lim = () => { const A = sim('ARENA'); return A.half - A.wallPad; };

function match(p2 = 'kane', dist = 900, p1 = 'emiscero') {
  const M = S.createMatch({ p1, p2, seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; B.hp = B.hpMax = 5000;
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
const run = (M, F, id, n, a, each) => { S.startMoveForTest(M, F, id); return steps(M, n, a, 0, each); };
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const tor = (M, slot = 0) => sim('emsTor')(M, slot);
const stones = (M, slot = 0) => sim('mxOf')(M, slot, 'emsPedra');
// planta o furacão num ponto e num nível
function withTor(lvl = 1, x = 0, p2 = 'kane', dist = 900) {
  const M = match(p2, dist), [A, B] = M.fighters;
  const E = sim('emsPlant')(M, A, B, x, lvl);
  steps(M, 40);
  assert.equal(tor(M).lvl, lvl);
  return { M, A, B, E };
}
// põe o rival parado num ponto (sem golpe nem inércia)
function put(F, x, st = 'idle') { F.x = x; F.y = 0; F.vx = F.vy = 0; F.st = st; F.anim = st; F.mv = null; F.sf = 0; F.comboHits = 0; F.inv = 0; F.stunT = 0; F.juggle = 0; }

test('Semente do Vento planta um furacão no nível 1; outra Semente manda o mesmo andar até 260 u para onde se segura', () => {
  const M = match(), [A] = M.fighters;
  assert.equal(tor(M), null);
  run(M, A, 'SN', 60);
  const E = tor(M);
  assert.ok(E, 'nasceu'); assert.equal(E.lvl, 1); assert.ok(E.x > A.x + 60, 'à frente');
  const x0 = E.x, id = E.id;
  run(M, A, 'SN', 90, I.RIGHT);
  assert.equal(tor(M).id, id, 'o mesmo furacão');
  assert.ok(tor(M).x - x0 > 150 && tor(M).x - x0 <= 261, `andou ${tor(M).x - x0}`);
  const x1 = tor(M).x;
  run(M, A, 'SN', 90, I.LEFT);
  assert.ok(tor(M).x < x1 - 150, 'volta para o outro lado');
  assert.equal(sim('mxOf')(M, 0, 'emsFuracao').length, 1);
});

test('cresce: três acertos de base ou um especial sobem um nível, até o 5; o raio vai de 60 a 190', () => {
  const R = sim('EMS_R');
  assert.equal(R[1], 60); assert.equal(R[5], 190);
  const { M, A, B } = withTor(1, -430);
  for (let k = 1; k <= 3; k++) {
    put(A, 100); put(B, 190); A.face = 1; steps(M, 1);
    assert.equal(hitsOf(run(M, A, 'L1', 40)).length, 1);
    assert.equal(tor(M).lvl, k < 3 ? 1 : 2, `depois de ${k}`);
  }
  for (let k = 3; k <= 6; k++) {
    put(A, 100); put(B, 190); A.face = 1; steps(M, 1);
    assert.ok(hitsOf(run(M, A, 'SD', 60)).length >= 1);
    assert.equal(tor(M).lvl, Math.min(5, k));
  }
  steps(M, 100);
  assert.ok(Math.abs(tor(M).R - 190) < 1, `raio ${tor(M).R}`);
});

test('fome: perde um nível a cada 300 quadros sem acerto dele e some no zero', () => {
  const { M, B } = withTor(2, -300); put(B, 700);
  const t0 = tor(M).hungry;
  steps(M, 299 - t0); assert.equal(tor(M).lvl, 2);
  steps(M, 2); assert.equal(tor(M).lvl, 1);
  steps(M, 297); assert.ok(tor(M));
  const ev = steps(M, 5); assert.equal(tor(M), null); assert.equal(stones(M).length, 0, 'as pedras vão junto');
  assert.ok(ev.some(e => e.type === 'mxEnd' && e.kind === 'emsFuracao'));
});

test('uma pedra por nível, cada uma com raio, altura e fase; volta de 96 a 60 quadros; cruza o plano duas vezes por volta', () => {
  for (const [lvl, turn] of [[1, 96], [5, 60]]) {
    const { M, B } = withTor(lvl, 0); put(B, 800);
    assert.equal(stones(M).length, lvl);
    assert.equal(new Set(stones(M).map(E => `${Math.round(E.y)}`)).size, lvl, 'alturas');
    const E = stones(M)[0]; let cross = 0, z = E.z;
    steps(M, turn, 0, 0, () => { if ((E.z > 0) !== (z > 0)) cross++; z = E.z; });
    assert.equal(cross, 2, `nível ${lvl}`);
  }
});

test('a pedra só fere com |z| ≤ 26: 14 de dano, novo acerto depois de 40 quadros, bloqueável', () => {
  const { M, B } = withTor(3, 0);
  let n = 0; const last = {};
  for (let i = 0; i < 700; i++) {
    put(B, 112 + (i % 3) * 8); B.comboHits = 0;
    const before = new Map(stones(M).map(E => [E.id, E.n]));
    S.stepMatch(M, [0, 0]);
    for (const E of stones(M)) if (before.has(E.id) && E.n > before.get(E.id)) {
      n++; assert.ok(Math.abs(E.z) <= 26, `z ${E.z}`);
      if (last[E.id] !== undefined) assert.ok(i - last[E.id] >= 40, `rehit ${i - last[E.id]}`);
      last[E.id] = i;
    }
    for (const e of M.events) if (e.type === 'hit') assert.equal(e.dmg, 14);
  }
  assert.ok(n >= 6, `acertos ${n}`);
  const G = withTor(4, 0); put(G.B, 125); const hp = G.B.hp;
  const ev = steps(G.M, 200, 0, I.BLOCK);
  assert.ok(ev.some(e => e.type === 'block' && e.proj)); assert.ok(hp - G.B.hp < 30, 'bloqueando não sangra');
});

test('o olho é seguro em todos os níveis, também apertado', () => {
  for (let lvl = 1; lvl <= 5; lvl++) for (const tight of [0, 90]) {
    const { M, B } = withTor(lvl, 0); tor(M).tight = tight;
    for (let i = 0; i < 260; i++) {
      put(B, (i % 2 ? 1 : -1) * 32); const hp = B.hp;
      S.stepMatch(M, [0, 0]);
      assert.equal(B.hp, hp, `nível ${lvl} aperto ${tight} quadro ${i}`);
    }
  }
});

test('o vento puxa para o centro, até 35% do andar do rival, menos no bloqueio, e nunca vence quem anda para fora', () => {
  const w = S.CHARS.kane.stats, pull = (inp, st) => {
    const { M, B } = withTor(5, 0); for (const E of stones(M)) E.cd = 9999;
    put(B, 100, st); steps(M, 4, 0, inp); const x = B.x; steps(M, 20, 0, inp); return (x - B.x) * 3;
  };
  const idle = pull(0), guard = pull(I.BLOCK, 'block');
  assert.ok(idle > 15 && idle <= w.walkF * 0.35 + 1, `parado ${idle}`);
  assert.ok(guard >= 0 && guard < idle * 0.7, `bloqueando ${guard} contra ${idle}`);
  for (const foe of ['kane', 'tide', 'ronin', 'wind']) for (let lvl = 1; lvl <= 5; lvl++) {
    const { M, B } = withTor(lvl, 0, foe); for (const E of stones(M)) E.cd = 9999;
    put(B, 40); const x = B.x; B.face = 1; steps(M, 30, 0, I.RIGHT);
    assert.ok(B.x > x + 30, `${foe} nível ${lvl}: ${B.x - x}`);
  }
});

test('Arrancar do Chão: aviso de 16, a volta passa por trás e pela frente, até três pedradas, sai para o lado que se segura', () => {
  assert.ok(C.moves.HB.s >= 16);
  for (const [dir, sg] of [[I.RIGHT, 1], [I.LEFT, -1]]) {
    const { M, A, B } = withTor(4, 0); put(A, -60); put(B, 40); A.face = 1; steps(M, 1);
    const z = [], xs = []; let t = 0;
    const ev = run(M, A, 'HB', 110, dir, () => { if (B.mxZ) { z.push(B.mxZ); xs.push(B.x); } if (B.st === 'grabbed') t++; });
    assert.ok(Math.min(...z) < -50 && Math.max(...z) > 50, `z ${Math.min(...z)} a ${Math.max(...z)}`);
    assert.ok(Math.max(...xs) - Math.min(...xs) > 90, 'x real');
    assert.ok(t >= 40 && t <= 75, `na órbita ${t}`);
    const rocks = ev.filter(e => e.type === 'hit' && e.mv === 'mx:emsPedra').length;
    assert.ok(rocks >= 1 && rocks <= 3, `pedradas ${rocks}`);
    const out = ev.find(e => e.type === 'emsLargar'); assert.ok(out); assert.equal(Math.sign(out.dir), sg);
    steps(M, 60); assert.equal(B.mxZ || 0, 0, 'mxZ volta a zero');
    assert.notEqual(B.st, 'grabbed');
  }
});

test('uma volta por combo; sem furacão é um puxão curto; apanhar no meio solta o rival', () => {
  const { M, A, B } = withTor(3, 0); put(A, -60); put(B, 40); A.face = 1; steps(M, 1);
  run(M, A, 'HB', 78); assert.ok(tor(M).volta, 'gasta');
  let again = 0;
  put(A, B.x - 90); A.face = 1; const c = B.comboHits; B.comboHits = Math.max(1, c); B.st = 'hitstun'; B.stunT = 60; B.sf = 0; B.y = 0;
  run(M, A, 'HB', 60, 0, () => { if (B.st === 'grabbed') again++; });
  assert.equal(again, 0, 'segunda volta no mesmo combo');
  steps(M, 200); assert.ok(!tor(M).volta, 'livre no combo seguinte');
  const N = match('kane', 130), [P, Q] = N.fighters; let g = 0;
  const ev = run(N, P, 'HB', 70, 0, () => { if (Q.st === 'grabbed') g++; });
  assert.ok(hitsOf(ev).length >= 1); assert.equal(g, 0);
  // o dono sai do golpe no meio da volta: ninguém fica preso
  const K = withTor(3, 0); put(K.A, -60); put(K.B, 40); K.A.face = 1; steps(K.M, 1);
  run(K.M, K.A, 'HB', 40); assert.equal(K.B.st, 'grabbed');
  K.A.st = 'hitstun'; K.A.stunT = 20; K.A.sf = 0; K.A.mv = null; steps(K.M, 3);
  assert.notEqual(K.B.st, 'grabbed');
});

test('Apertar: o raio cai à metade e as pedras cruzam o dobro por 90 quadros', () => {
  const { M, A, B } = withTor(4, 300); put(B, 800); put(A, -500);
  const count = n => { let c = 0; const z = new Map(stones(M).map(E => [E.id, E.z])); steps(M, n, 0, 0, () => { for (const E of stones(M)) { if (z.has(E.id) && (E.z > 0) !== (z.get(E.id) > 0)) c++; z.set(E.id, E.z); } }); return c; };
  const slow = count(66), R = tor(M).R;
  run(M, A, 'SD', 24); assert.ok(tor(M).tight > 60);
  assert.ok(Math.abs(tor(M).R - R / 2) < 6, `raio ${tor(M).R} de ${R}`);
  const fast = count(66); assert.ok(fast >= slow * 1.6, `${fast} contra ${slow}`);
  steps(M, 90); assert.equal(tor(M).tight, 0); assert.ok(Math.abs(tor(M).R - R) < 6);
});

test('Tromba: coluna debaixo do rival com furacão; sem ele sobe do punho; antiaéreo', () => {
  const { M, A, B } = withTor(2, 200); put(A, -120); put(B, 150); steps(M, 1);
  const ev = run(M, A, 'SU', 60);
  const E = ev.find(e => e.type === 'mxSpawn' && e.kind === 'emsTromba'); assert.ok(E); assert.ok(Math.abs(E.px - 150) < 40, `x ${E.px}`);
  assert.ok(hitsOf(ev).length >= 1);
  const N = match('kane', 120), [P, Q] = N.fighters; Q.y = -150; Q.st = 'air'; Q.vy = 0;
  assert.ok(hitsOf(run(N, P, 'SU', 40)).length >= 1, 'pega no ar');
});

test('Chamar de Volta: o furacão vem, varre o caminho e fica 60 quadros em volta dele', () => {
  const { M, A, B } = withTor(2, 420); put(A, -200); put(B, 150); steps(M, 1);
  const ev = run(M, A, 'SB', 60);
  assert.ok(hitsOf(ev).length >= 1, 'varreu o rival no caminho');
  assert.ok(Math.abs(tor(M).x - A.x) < 40, `veio ${tor(M).x - A.x}`); assert.ok(tor(M).guard > 0);
  steps(M, 30, I.LEFT); assert.ok(Math.abs(tor(M).x - A.x) < 60, 'acompanha');
  steps(M, 90); assert.equal(tor(M).guard, 0);
});

test('Soltar: 30 + 14 por pedra, as pedras saem em espiral 3D e o furacão volta ao nível 1', () => {
  const { M, A, B } = withTor(5, 0); put(A, -60); put(B, 60); steps(M, 1);
  const ev = run(M, A, 'HD', 24);
  const free = sim('mxOf')(M, 0, 'emsSolta'); assert.equal(free.length, 5, 'cinco soltas');
  assert.equal(tor(M).lvl, 1);
  const z = []; const r0 = Math.abs(free[0].x - tor(M).x) + Math.abs(free[0].z);
  ev.push(...steps(M, 30, 0, 0, () => z.push(free[0].z)));
  assert.ok(Math.max(...z) - Math.min(...z) > 80, 'espiral em profundidade');
  assert.ok(Math.abs(free[0].x) + Math.abs(free[0].z) > r0);
  assert.ok(C.moves.HD.hits.some(h => h.dmg === 30)); assert.equal(sim('MXK').emsSolta.hit.dmg, 14);
  assert.ok(hitsOf(ev).length >= 2);
});

test('Montar o Vento: até 40 quadros na borda e a saída é do jogador; Pressão Zero puxa o furacão para a queda', () => {
  const out = [];
  for (const dir of [I.LEFT, I.RIGHT]) {
    const { M, A, B } = withTor(3, 60); put(A, -100); put(B, 900); steps(M, 1, I.UP); steps(M, 12);
    let ride = 0, z = 0; S.startMoveForTest(M, A, 'JS');
    steps(M, 90, dir, 0, () => { if (A.mv === 'JS' && A.emsRide) ride++; z = Math.max(z, Math.abs(A.mxZ || 0)); });
    assert.ok(ride > 10 && ride <= 40, `na borda ${ride}`); assert.ok(z > 30, 'dá a volta'); assert.equal(A.y, 0); assert.equal(A.mxZ || 0, 0);
    out.push(A.x);
  }
  assert.ok(out[1] - out[0] > 120, `saídas ${out}`);
  const { M, A } = withTor(2, 400); put(A, -200); steps(M, 1, I.UP); steps(M, 14); run(M, A, 'JSD', 50);
  assert.ok(Math.abs(tor(M).x - A.x) < 40, `pulou ${tor(M).x} para ${A.x}`);
});

test('Atravessar pelo furacão sai do outro lado com as pedras em volta; sem furacão é só a investida', () => {
  const { M, A, B } = withTor(3, 0); put(A, -150); put(B, 170); steps(M, 1);
  const ev = run(M, A, 'SF', 60);
  assert.ok(A.x > 0 || hitsOf(ev).length, 'passou'); assert.ok(ev.some(e => e.type === 'mxSpawn' && e.kind === 'emsRodopio'));
  const N = match('kane', 190); const e2 = run(N, N.fighters[0], 'SF', 60);
  assert.ok(hitsOf(e2).length >= 1); assert.ok(!e2.some(e => e.kind === 'emsRodopio'));
});

test('derrubar o Emiscero tira dois níveis; apanhar sem cair não tira', () => {
  const { M, A, B } = withTor(4, 600); put(A, -100); put(B, 0); B.face = -1; steps(M, 1);
  S.startMoveForTest(M, B, 'L1'); steps(M, 40); assert.equal(tor(M).lvl, 4);
  put(A, -100); A.st = 'juggle'; A.stunT = 20; A.y = -30; A.vy = 100; steps(M, 30);
  assert.equal(tor(M).lvl, 2);
});

test('do nível 4 em diante o furacão desvia o projétil do rival; antes, passa', () => {
  const drift = lvl => {
    const { M, B } = withTor(lvl, 0, 'tide'); put(B, 420); put(M.fighters[0], -440);
    const P = { id: ++M.pid, type: 'emsTiro', owner: 1, x: 300, y: -110, vx: -600, vy: 0, face: -1, t: 0, life: 200, hits: 1, hitCD: 0, dead: false, hp: 1, o: {} };
    sim('PROJ').emsTiro = { life: 200, hits: 1, w: 20, h: 20, hit: { dmg: 1, stun: 1, kb: [0, 0] }, init() {} };
    M.projectiles.push(P); let y = 0; steps(M, 45, 0, 0, () => { if (!P.dead) y = P.y; });
    return y;
  };
  assert.ok(Math.abs(drift(3) + 110) < 5, `nível 3 ${drift(3)}`); assert.ok(drift(4) < -200, `nível 4 ${drift(4)}`);
});

test('parede do palco: o furacão para no limite e nada vira NaN', () => {
  for (const sd of [1, -1]) {
    const { M, A, B } = withTor(5, sd * lim()); put(A, sd * (lim() - 120)); put(B, sd * lim()); A.face = sd; steps(M, 1);
    for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HB', 'HD']) {
      put(A, sd * (lim() - 100)); put(B, sd * (lim() - 5)); A.face = sd;
      run(M, A, id, 90, sd > 0 ? I.RIGHT : I.LEFT, () => {
        for (const E of sim('mxAll')(M)) assert.ok(Number.isFinite(E.x) && Number.isFinite(E.y) && Number.isFinite(E.z), id);
        assert.ok(Math.abs(B.x) <= lim() + 1 && Math.abs(tor(M) ? tor(M).x : 0) <= lim() + 1, id);
      });
    }
  }
});

test('round novo: sem furacão, sem pedras, sem resto', () => {
  const { M, A, B } = withTor(5, 0); A.meter = 40;
  B.hp = 1; put(A, -60); put(B, 40); A.face = 1; steps(M, 1); S.startMoveForTest(M, A, 'H');
  steps(M, 900, 0, 0);
  assert.ok(M.round >= 2, `round ${M.round}`); assert.equal(tor(M), null); assert.equal(sim('mxAll')(M).length, 0);
  assert.equal(M.fighters[1].mxZ || 0, 0);
});

test('espelho: dois furacões no nível 5, cada um puxa e fere só o rival', () => {
  const M = match('emiscero', 500), [A, B] = M.fighters; A.hp = A.hpMax = 5000;
  sim('emsPlant')(M, A, B, 90, 5); sim('emsPlant')(M, B, A, -90, 5);
  steps(M, 240, 0, 0, () => { assert.ok(Math.abs(A.x + B.x) < 1e-6, `${A.x} ${B.x}`); assert.equal(A.hp, B.hp); });
  assert.equal(tor(M, 0).lvl, tor(M, 1).lvl); assert.ok(A.hp < 5000, 'as pedras pegaram');
});

test('custo: dois furacões no nível 5, até 0,15 ms por quadro da simulação inteira', () => {
  const N = new Function(simFiles().map(read).join('\n;\n') + '\n;buildRoster(); return { createMatch, stepMatch, emsPlant, mxWorld, PROJ };')();
  const M = N.createMatch({ p1: 'emiscero', p2: 'emiscero', seed: 1, skipIntro: true });
  N.stepMatch(M, [0, 0]);
  const [A, B] = M.fighters; N.emsPlant(M, A, B, 60, 5); N.emsPlant(M, B, A, -60, 5);
  const loop = n => { for (let i = 0; i < n; i++) { for (const F of M.fighters) { F.hp = 900; } if (i % 250 === 0) { N.emsPlant(M, A, B, 60, 5); N.emsPlant(M, B, A, -60, 5); } N.stepMatch(M, [0, 0]); M.timer = 99; } };
  loop(2000);
  const t = performance.now(); loop(4000); const ms = (performance.now() - t) / 4000;
  assert.ok(ms < 0.15, `${ms.toFixed(4)} ms`);
});
