// Testes de Sigma, a Própria Singularidade (motor 5.0 MoveGo): identidade e 49 golpes; cada golpe acerta o rival;
// Micro-Singularidades físicas (MoveGo na simulação: voo, acerto, estabilização, puxão suave, Colapso Binário);
// Distorção Temporal em projéteis (dilatação no horizonte/Domo, Lente Relativística na Lança de Fótons, Inversão Causal);
// Teleporte com Buraco Branco (em Micro-Singularidade e sem ela); respeito a pinv, reflect e radar engolido; simetria
// bit a bit nos slots 0 e 1 (inclusive Sigma × Sigma) e nos dez combos contra tide, koi e kane; determinismo e replay
// com structuredClone; supremo ≥ 260; IA; auditoria de efeitos/sons/pureza; vista 5.0 (esqueleto, sobretudos sem esticar,
// fratura de fase na queda e Puppet da seleção).
// Rodar: node --test tests/sigma.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.sigma;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const MoveGoWorld = sim('MoveGoWorld'), mgHash = sim('mgHash');
const sgmSpawnOrb = sim('sgmSpawnOrb'), sgmOrbAt = sim('sgmOrbAt');
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

function match(p2 = 'tide', dist = 200, p1 = 'sigma', o = {}) {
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
const world = F => MoveGoWorld.adopt(F.sgmW, 2, 0);
const orbAt = (F, i) => sgmOrbAt(world(F), i, [0, 0]);
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, descrições, status, MoveGo na simulação e perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Sigma, a Própria Singularidade');
  assert.equal(C.short, 'SIGMA');
  assert.equal(C.glyph, '奇');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc > 40`);
  }
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.weight], [960, 256, 224, 620, 2, 0.94]);
  assert.equal(C.R.s, 1.04);
  assert.match(read('src/fighters/draw-sigma-motion.js'), /defineMotion\('sigma', \{/);
  assert.match(read('src/moves/sigma-extra.js'), /new MoveGoWorld\(SGM_NB, SGM_NJ/);
});

// ---------- cada golpe acerta ----------
test('cada golpe visível sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [80, 120, 175, 250, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 12, 18, 24, 30, 36, 42] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 95)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// ---------- mecânica 1: Micro-Singularidades físicas (MoveGo) & Colapso Binário ----------
test('Micro-Singularidade: voa, acerta o rival, estabiliza em órbita, puxa de leve e funde em Colapso Binário', () => {
  const M = match('kane', 320), [A, B] = M.fighters;
  const ev = run(M, A, 'SN', 15);
  assert.equal(A.sgmS[0], 1, 'nasceu voando');
  assert.ok(ev.some(e => e.type === 'sgmOrbSpawn'));
  const ev2 = steps(M, 35);
  assert.ok(hitsOf(ev2).length >= 1, 'acertou no voo');
  assert.equal(A.sgmS[0], 2, 'estabilizou em órbita');
  // puxão suave sobre o rival próximo
  const p0 = orbAt(A, 0);
  B.x = p0[0] + 120; B.st = 'idle'; B.vx = 0;
  const xBefore = B.x;
  steps(M, 20);
  assert.ok(B.x < xBefore - 2, `curvatura puxou o rival (${xBefore.toFixed(1)} → ${B.x.toFixed(1)})`);
  // Colapso Binário: duas Micro-Singularidades próximas se atraem e fundem causando 52 de dano
  const M2 = match('kane', 180), [A2, B2] = M2.fighters;
  B2.x = 120; A2.x = -120;
  sgmSpawnOrb(M2, A2, 60, -105, 80, 0, 2, 1);
  sgmSpawnOrb(M2, A2, 175, -105, -80, 0, 2, 1);
  const hp0 = B2.hp;
  const evM = steps(M2, 65);
  assert.ok(evM.some(e => e.type === 'sgmBinaryMerge'), 'fundiram em Colapso Binário');
  assert.ok(hp0 - B2.hp >= 48, `dano do Colapso Binário (${hp0 - B2.hp})`);
  assert.equal(A2.sgmS.join(''), '00', 'as duas foram consumidas na fusão');
});

// ---------- mecânica 2: Distorção Temporal em Projéteis ----------
test('Distorção Temporal: Lança de Fótons congela 10 q na Micro-Singularidade e dispara acelerada com +14 de dano', () => {
  const M = match('kane', 520), [A, B] = M.fighters;
  sgmSpawnOrb(M, A, A.x + 180, -112, 0, 0, 2, 1);
  const hp0 = B.hp;
  S.startMoveForTest(M, A, 'SF');
  const ev = steps(M, 75);
  assert.ok(ev.some(e => e.type === 'sgmLensHold'), 'congelou no horizonte da singularidade');
  assert.ok(ev.some(e => e.type === 'sgmLensBoost'), 'acelerou em Lente Relativística');
  assert.ok(hp0 - B.hp >= 50, `dano aumentado pela lente (${hp0 - B.hp}, base 38 → 52)`);
});

test('Distorção Temporal em projétil rival: Domo congela a 12% da velocidade e Inversão Causal (HB) reverte contra o rival', () => {
  const M = match('sigma', 420, 'sigma'), [A, B] = M.fighters;
  // A abre o Domo Temporal; B dispara uma Lança de Fótons nele
  S.startMoveForTest(M, A, 'HD');
  steps(M, 14);
  assert.ok(A.sgmDomeT > 60, 'Domo aberto');
  S.startMoveForTest(M, B, 'SF');
  steps(M, 26);
  const P = M.projectiles.find(q => !q.dead && q.type === 'sgmFoton');
  assert.ok(P && P.sgmDil > 0, 'projétil do rival entrou em dilatação');
  const x0 = P.x;
  steps(M, 8);
  const moved = Math.abs(P.x - x0);
  // normal em 8 quadros seria ~98 u; dilatado a 12% anda ~12 u
  assert.ok(moved < 28, `projétil realmente em câmera lenta (${moved.toFixed(1)} u em 8 q)`);
  // agora Sigma estala Inversão Causal (HB): o projétil vira de A e acerta B!
  const hpB0 = B.hp;
  S.startMoveForTest(M, A, 'HB');
  const ev = steps(M, 55);
  assert.ok(ev.some(e => e.type === 'sgmTimeInvert'), 'flecha do tempo invertida');
  assert.ok(B.hp < hpB0, `projétil invertido acertou o criador (${hpB0} → ${B.hp})`);
});

// ---------- mecânica 3: Teleporte com Buraco Branco (SB) ----------
test('Buraco Branco (SB): converte Micro-Singularidade em explosão de 44 e sem ela surge atrás do rival (34)', () => {
  // Com Micro-Singularidade perto do rival
  const M = match('kane', 380), [A, B] = M.fighters;
  sgmSpawnOrb(M, A, B.x - 25, -100, 0, 0, 2, 1);
  const hp0 = B.hp;
  const ev = run(M, A, 'SB', 40);
  assert.ok(ev.some(e => e.type === 'sgmWhiteHole' && e.orb === 1), 'irrompeu da Micro-Singularidade');
  assert.equal(A.sgmS[0], 0, 'singularidade consumida');
  assert.ok(hp0 - B.hp >= 42, `dano ampliado do Buraco Branco (${hp0 - B.hp})`);
  assert.ok(A.cd.SB > 0, 'recarga aplicada');
  // Sem Micro-Singularidade: surge atrás do rival
  const M2 = match('kane', 260), [A2, B2] = M2.fighters;
  const bx0 = B2.x, hp2 = B2.hp;
  const ev2 = run(M2, A2, 'SB', 40);
  assert.ok(ev2.some(e => e.type === 'sgmWhiteHole' && e.orb === 0));
  assert.ok(A2.x > bx0, `apareceu atrás do rival (${A2.x.toFixed(0)} > ${bx0})`);
  assert.ok(hp2 - B2.hp >= 32, `dano base da erupção (${hp2 - B2.hp})`);
});

// ---------- respeito a pinv, reflect e radar engolido ----------
test('Micro-Singularidade em voo respeita reflect, pinv e radar engolido', () => {
  // reflect do storm
  {
    const M = match('storm', 360), [A, B] = M.fighters, hp0 = B.hp;
    S.startMoveForTest(M, A, 'SN');
    let started = false;
    const ev = [];
    for (let i = 0; i < 70; i++) {
      const R = M.projectiles.find(P => !P.dead && P.type === 'sgmOrbe');
      if (!started && R && Math.abs(B.x - R.x) < 160) { S.startMoveForTest(M, B, 'SN'); started = true; }
      ev.push(...steps(M, 1));
    }
    assert.ok(started, 'giro começou');
    assert.ok(ev.some(e => e.type === 'sgmOrbReflected'), 'singularidade rebatida');
    assert.equal(B.hp, hp0, 'nenhum dano ao refletir');
  }
  // pinv
  {
    const M = match('kane', 260), [A, B] = M.fighters, hp0 = B.hp;
    S.startMoveForTest(M, A, 'SN');
    for (let i = 0; i < 40; i++) { B.pinv = 1; steps(M, 1); }
    assert.equal(B.hp, hp0, 'respeitou pinv');
  }
  // radar engolido
  {
    const M = match('kane', 360), [A, B] = M.fighters, hp0 = B.hp;
    S.startMoveForTest(M, A, 'SN');
    let R = null;
    for (let i = 0; i < 25 && !R; i++) { steps(M, 1); R = M.projectiles.find(P => !P.dead && P.type === 'sgmOrbe'); }
    assert.ok(R, 'radar nasceu');
    sim('killProj')(M, R, 'swallow');
    steps(M, 45);
    assert.equal(B.hp, hp0, 'engolido não deu dano');
  }
});

// ---------- câmera ----------
test('cameraPoints retorna Micro-Singularidades ativas e null quando não há nenhuma', () => {
  const M = match('kane', 300), [A] = M.fighters;
  assert.equal(C.cameraPoints(A), null);
  sgmSpawnOrb(M, A, 140, -100, 0, 0, 2, 1);
  const pts = C.cameraPoints(A);
  assert.ok(pts && pts.length === 1);
  assert.ok(Math.abs(pts[0][0] - 140) < 1);
});

// ---------- simetria espelhada (slots 0 e 1) e Sigma × Sigma ----------
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'sigma', p2: slot ? 'sigma' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -170 * k; B.x = 170 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [], fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.SPECIAL : i === 55 ? I.SPECIAL | fwd : i === 120 ? I.HEAVY | I.DOWN : i === 175 ? I.SPECIAL | back : i === 240 ? I.SPECIAL | I.DOWN : i === 290 ? I.HEAVY | back : 0);
  for (let i = 0; i < 360; i++) {
    const a = plan(i);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    const W = world(A), q = [0, 0];
    const orbs = [0, 1].map(j => { sgmOrbAt(W, j, q); return A.sgmS[j] ? `${A.sgmS[j]}:${Math.round(q[0] * k * 100)}:${Math.round(q[1] * 100)}` : '0'; }).join('|');
    rows.push([A.mv, A.mf, Math.round(A.x * k * 100), B.st, B.hp, Math.round((B.x - A.x) * k * 100), Math.round(B.y * 100), orbs, A.sgmDomeT].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1 contra tide, koi e kane, quadro a quadro', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  }
});

function mirrorScript(slot, k) {
  const M = S.createMatch({ p1: 'sigma', p2: 'sigma', seed: 13, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -190 * k; B.x = 190 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [], q = [0, 0];
  const snap = F => {
    const W = world(F);
    return [0, 1].map(j => (F.sgmS[j] ? `${F.sgmS[j]}:${Math.round(sgmOrbAt(W, j, q)[0] * k * 100)}:${Math.round(q[1] * 100)}` : '0')).join('|');
  };
  const planA = (i, f, b) => (i === 2 ? I.SPECIAL : i === 45 ? I.SPECIAL | f : i === 100 ? I.HEAVY | I.DOWN : i === 155 ? I.SPECIAL | b : i === 220 ? I.HEAVY | b : 0);
  const planB = (i, f, b) => (i === 18 ? I.SPECIAL | f : i === 70 ? I.SPECIAL | I.DOWN : i === 130 ? I.SPECIAL | f : i === 185 ? I.SPECIAL | b : 0);
  for (let i = 0; i < 340 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT;
    const fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    const a = planA(i, fa, ba), b = planB(i, fb, bb);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([Math.round(A.x * k * 100), A.hp, A.st, A.mv, A.mf, snap(A), Math.round(B.x * k * 100), B.hp, B.st, B.mv, B.mf, snap(B)].join(','));
  }
  return rows;
}
test('Sigma × Sigma: espelho bit a bit igual nos dois slots (um gerente, fases ordenadas)', () => {
  const a = mirrorScript(0, 1), b = mirrorScript(1, -1);
  const i = a.findIndex((r, k) => r !== b[k]);
  assert.equal(i, -1, `espelho difere no quadro ${i}\n${a[i]}\n${b[i]}`);
});

// ---------- dez combos fluidos espelhados ----------
const FIRST = {
  LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'],
  KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'],
};
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'sigma', p2: slot ? 'sigma' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 250; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
    rows.push({ key: [A.mv, A.mf, A.sgmS.join(''), B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos encadeiam, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} × ${foe}: combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} × ${foe}: ${a.hits} acertos`);
      assert.equal(a.rows.length, b.rows.length, `${fin} × ${foe}: duração`);
      const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
      assert.equal(i, -1, `${fin} × ${foe}: difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
      assert.ok(dpos < 0.01, `${fin} × ${foe}: posição difere ${dpos.toFixed(2)} u`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} × ${foe}: troca de lado`);
    }
  }
});

// ---------- determinismo e replay ----------
test('determinismo e replay: structuredClone com Float64Array segue bit a bit igual', () => {
  const M = match('tide', 320), [A] = M.fighters;
  run(M, A, 'SN', 10);
  steps(M, 8);
  assert.notEqual(A.sgmS[0], 0);
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].sgmW), '[object Float64Array]');
  const plan = i => (i === 15 ? I.SPECIAL | I.RIGHT : i === 55 ? I.HEAVY | I.DOWN : i === 95 ? I.SPECIAL | I.LEFT : i % 9 === 0 ? I.LIGHT : 0);
  const trace = MM => {
    const out = [];
    for (let i = 0; i < 180; i++) {
      S.stepMatch(MM, [plan(i), i % 13 === 0 ? I.KICK : 0]);
      out.push(mgHash(MM.fighters[0].sgmW) + ':' + MM.fighters[1].hp + ':' + MM.fighters[0].sgmS.join('') + ':' + MM.fighters[0].sgmDomeT);
    }
    return out;
  };
  assert.deepEqual(trace(copy), trace(M));
  const r1 = playMatch(S, { p1: 'sigma', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  const r2 = playMatch(S, { p1: 'sigma', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  assert.equal(mgHash(r1.M.fighters[0].sgmW), mgHash(r2.M.fighters[0].sgmW));
});

// ---------- supremo ----------
test('supremo Horizonte do Big Crunch: ≥ 260 de dano (290) e limpa o palco', () => {
  const M = match('kane', 210), [A, B] = M.fighters;
  sgmSpawnOrb(M, A, 40, -100, 0, 0, 2, 1);
  A.meter = 100;
  const hp0 = B.hp;
  const ev = steps(M, 1, I.SUPER).concat(steps(M, 420));
  assert.ok(ev.some(e => e.type === 'cineStart'), 'abriu cinemática');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  assert.equal(A.sgmS.join(''), '00', 'limpou singularidades na cena');
});

// ---------- IA ----------
test('IA usa as mecânicas e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, {
      p1: 'sigma', p2: foe, seed: 9 + n, l1: level, l2: level,
      onFrame: M => {
        for (const e of M.events) if (e.slot === 0 && (e.type === 'sgmOrbSpawn' || e.type === 'sgmWhiteHole' || e.type === 'sgmDomeOpen')) mech++;
      },
    });
    assert.equal(r.M.phase, 'matchEnd', `${level} × ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used >= 3, `mecânica usada em ${used}/${n} partidas`);
});

// ---------- auditoria de efeitos, sons e pureza ----------
const MOVE_SRC = ['sigma', 'sigma-special', 'sigma-plus', 'sigma-combos', 'sigma-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['sigma', 'sigma-combo', 'sigma-cine', 'sigma-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-sigma.js');
const SFX_SRC = read('src/audio/sfx-sigma.js');

test('todos os sons, impactos, mvfx, eventos e cinefx referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(sgm\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(sgm\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(sgm\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(sgm\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(sgm\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const ev of ['sgmXSky', 'sgmXOrbs', 'sgmXLancesFreeze', 'sgmXUnfreeze', 'sgmXWb', 'sgmXCompress', 'sgmXSettle']) assert.ok(new RegExp(`\\b${ev}\\(`).test(FX_SRC), `cinefx ausente: ${ev}`);
  for (const n of ['fid.sgmPinch', 'fid.sgmClock', 'fid.sgmHalo', 'cine.sgmBigCrunch', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});

test('pureza da simulação: sem Math.random, sem trigonometria JS no mundo MoveGo, prefixo sgm/SGM em todos os globais', () => {
  const src = (MOVE_SRC + read('src/fighters/sigma.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const worldSrc = read('src/moves/sigma-extra.js').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**']) assert.ok(!worldSrc.includes(bad), `mundo MoveGo: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(sgm|SGM)/, `global sem prefixo: ${n}`);
});

test('todos os sons SFX.sgm* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('sgm'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.25 }); }
});

// ---------- vista 5.0, sobretudo sem esticar e Puppet ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...simFiles(), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'sigma-view.js' });
  K.buildRoster();
  return K;
}
function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j}`);
  }
  const ex = view.extra;
  for (const fl of ex.mantle) for (let i = 0; i < fl.n; i++) assert.ok(Number.isFinite(fl.x[i]) && Number.isFinite(fl.y[i]), `${label}: sobretudo`);
  for (const R of [ex.rib0, ex.rib1]) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: fita`);
}

function mantleMeter() {
  const acc = [0, 1].map(() => ({ n: 0, ang: 0, fan: 0, cross: 0, up: 0, stretch: 0 }));
  const COLS = 3, ROWS = 4;
  acc.measure = view => {
    const S = view.S, f = Math.sign(S.face) || 1;
    let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const nx = -uy * f, ny = ux * f;
    view.extra.mantle.forEach((fl, k) => {
      const a = acc[k]; a.n++;
      for (let c = 0; c < COLS; c++) {
        const i1 = (ROWS - 1) * COLS + c, dx = fl.x[i1] - fl.x[c], dy = fl.y[i1] - fl.y[c];
        const cos = -(dx * ux + dy * uy) / (Math.hypot(dx, dy) || 1);
        a.ang = Math.max(a.ang, Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI);
        if (dx * ux + dy * uy > 0) a.up++;
      }
      const b0 = (ROWS - 1) * COLS, w0 = Math.hypot(fl.x[COLS - 1] - fl.x[0], fl.y[COLS - 1] - fl.y[0]) || 1;
      a.fan = Math.max(a.fan, Math.hypot(fl.x[b0 + COLS - 1] - fl.x[b0], fl.y[b0 + COLS - 1] - fl.y[b0]) / w0);
      const top = Math.sign((fl.x[COLS - 1] - fl.x[0]) * nx + (fl.y[COLS - 1] - fl.y[0]) * ny);
      let crossed = 0;
      for (let r = 1; r < ROWS && !crossed; r++) for (let c = 1; c < COLS; c++) {
        const p = r * COLS + c;
        if (Math.sign((fl.x[p] - fl.x[p - 1]) * nx + (fl.y[p] - fl.y[p - 1]) * ny) !== top) { crossed = 1; break; }
      }
      a.cross += crossed;
      a.stretch = Math.max(a.stretch, fl.stretch());
    });
  };
  acc.check = label => acc.forEach((a, k) => {
    const who = `${label}, aba ${k ? 'traseira' : 'dianteira'}`;
    assert.ok(a.ang <= 36.5, `${who}: ângulo ${a.ang.toFixed(1)}°`);
    assert.ok(a.fan <= 1.15, `${who}: leque ${a.fan.toFixed(2)}×`);
    assert.equal(a.cross, 0, `${who}: fileiras cruzadas ${a.cross}`);
    assert.equal(a.up, 0, `${who}: virou para cima ${a.up}`);
    assert.ok(a.stretch <= 1.02, `${who}: esticou ${a.stretch.toFixed(3)}`);
  });
  return acc;
}

test('Sobretudo de Horizonte: cone ≤ 36°, sem cruzamento, sem apontar para cima, sem esticar (1500 q andando, parado, pulo, golpes)', () => {
  const K = viewCtx(), I2 = K.IN;
  const M = K.createMatch({ p1: 'sigma', p2: 'kane', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -500; B.x = 700;
  const v = K.makeFighterView(A, 0), acc = mantleMeter();
  const step = (n, inp) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [typeof inp === 'function' ? inp(i) : inp, 0]); v.step(A, M.hitstop > 0); acc.measure(v); } };
  const plan = i => { const k = i % 300; return k < 90 ? I2.RIGHT : k < 120 ? 0 : k < 210 ? I2.LEFT : k < 230 ? 0 : k < 232 ? I2.RIGHT : k < 236 ? 0 : I2.RIGHT; };
  for (let i = 0; i < 1500; i++) { step(1, plan(i)); if (A.x > 400) A.x = -500; }
  A.x = -300; step(240, 0);
  for (const dir of [0, I2.RIGHT, I2.LEFT, I2.RIGHT]) { step(1, I2.UP | dir); step(65, dir); A.x = Math.max(-500, Math.min(300, A.x)); }
  B.x = A.x + 180; B.face = -1;
  for (const inp of [I2.HEAVY, I2.KICK, I2.KICK | I2.LEFT, I2.KICK | I2.DOWN, I2.KICK | I2.UP, I2.SPECIAL, I2.SPECIAL | I2.LEFT]) {
    step(1, inp); step(50, 0); B.x = A.x + 180; B.hp = B.hpMax;
  }
  acc.check('andar, parar, pular e golpear');
});

test('vista 5.0: partida inteira contra a IA com esqueleto finito, sobretudo íntegro e HUD sem NaN', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.sigma, 'perfil registrado');
  const M = K.createMatch({ p1: 'sigma', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.sigma.look, meter = mantleMeter();
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 5) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    meter.measure(vs[0]);
    if (f % 3 === 0) finite(vs[0], `q${f}`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(L.hudLabel(M, M.fighters[0]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  meter.check('partida contra a IA');
  assert.equal(vs[0].extra.mantleResets, 0, 'sobretudo nunca disparou');
});

test('Puppet da seleção (env.M null) desenha Sigma em todas as animações de cena sem erro', () => {
  const K = viewCtx();
  const F = { char: 'sigma', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.sgmPinch', 'fid.sgmClock', 'fid.sgmHalo']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 150; i++) {
      F.af++; view.step(F, false);
      K.drawShadow(ctx, view.S);
      K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null });
    }
    finite(view, anim);
  }
});

test('simetria temporal avançada: domos sobrepostos + HB, SB simultâneo perto de SF e HB com rival pulando', () => {
  // 1) Domos sobrepostos em Sigma × Sigma + SF de A + HB de B
  const runOverlapping = swap => {
    const M = S.createMatch({ p1: 'sigma', p2: 'sigma', skipIntro: true, seed: 21 });
    const A = M.fighters[swap ? 1 : 0], B = M.fighters[swap ? 0 : 1];
    const d = swap ? -1 : 1;
    A.x = -120 * d; B.x = 120 * d; A.face = d; B.face = -d;
    const fA = d > 0 ? I.RIGHT : I.LEFT, bB = d > 0 ? I.RIGHT : I.LEFT;
    for (let i = 0; i < 120; i++) {
      let inA = 0, inB = 0;
      if (i === 1) { inA = I.HEAVY | I.DOWN; inB = I.HEAVY | I.DOWN; }
      if (i === 40) inA = I.SPECIAL | fA;
      if (i === 52) inB = I.HEAVY | bB;
      S.stepMatch(M, swap ? [inB, inA] : [inA, inB]);
    }
    return { Ahp: A.hp, Bhp: B.hp, Ainv: A.sgmInverts, Binv: B.sgmInverts };
  };
  assert.deepEqual(runOverlapping(false), runOverlapping(true), 'domos sobrepostos + HB');

  // 2) SB simultâneo perto de SF dilatado (impede dupla inversão dependente de slot)
  const runSimulSB = swap => {
    const M = S.createMatch({ p1: 'sigma', p2: 'sigma', skipIntro: true, seed: 22 });
    const A = M.fighters[swap ? 1 : 0], B = M.fighters[swap ? 0 : 1];
    const d = swap ? -1 : 1;
    A.x = -180 * d; B.x = 180 * d; A.face = d; B.face = -d;
    const fA = d > 0 ? I.RIGHT : I.LEFT, bA = d > 0 ? I.LEFT : I.RIGHT, bB = d > 0 ? I.RIGHT : I.LEFT;
    for (let i = 0; i < 120; i++) {
      let inA = 0, inB = 0;
      if (i === 1) inB = I.HEAVY | I.DOWN;
      if (i === 18) inA = I.SPECIAL | fA;
      if (i === 40) { inA = I.SPECIAL | bA; inB = I.SPECIAL | bB; }
      S.stepMatch(M, swap ? [inB, inA] : [inA, inB]);
    }
    return { Ahp: A.hp, Bhp: B.hp, Ainv: A.sgmInverts, Binv: B.sgmInverts };
  };
  assert.deepEqual(runSimulSB(false), runSimulSB(true), 'SB simultâneo perto de SF dilatado');

  // 3) Sigma × Tide com Tide pulando exatamente no quadro da Inversão Causal (HB f=10)
  const runJumpHB = swap => {
    const M = S.createMatch({ p1: swap ? 'tide' : 'sigma', p2: swap ? 'sigma' : 'tide', skipIntro: true, seed: 23 });
    const A = M.fighters[swap ? 1 : 0], B = M.fighters[swap ? 0 : 1];
    const d = swap ? -1 : 1;
    A.x = -170 * d; B.x = 170 * d; A.face = d; B.face = -d;
    const bA = d > 0 ? I.LEFT : I.RIGHT;
    for (let i = 0; i < 110; i++) {
      let inA = 0, inB = 0;
      if (i === 1) inA = I.HEAVY | I.DOWN;
      if (i === 20) inB = I.SPECIAL;
      if (i === 40) inA = I.HEAVY | bA;
      if (i === 50) inB = I.UP;
      S.stepMatch(M, swap ? [inB, inA] : [inA, inB]);
    }
    return { Ahp: A.hp, Bhp: B.hp, Ainv: A.sgmInverts, By: Math.round(B.y * 100) };
  };
  assert.deepEqual(runJumpHB(false), runJumpHB(true), 'HB vs tide pulando');
});

test('vista 5.0: Buraco Branco sem esmagar no hitstop e fratura de fase reencaixa no Round 2', () => {
  const K = viewCtx();
  // 1) SB no hitstop mantém S.face = F.face, P.vis = 1 e pose aberta (armSpan > 90)
  const M1 = K.createMatch({ p1: 'sigma', p2: 'tide', seed: 4, skipIntro: true });
  const [A1, B1] = M1.fighters; A1.x = -170; B1.x = 170;
  const v1 = K.makeFighterView(A1, 0);
  for (let i = 0; i < 10; i++) { K.stepMatch(M1, [0, 0]); v1.step(A1, M1.hitstop > 0); }
  K.startMove(M1, A1, 'SB', 0);
  let checked = 0;
  for (let i = 0; i < 24; i++) {
    K.stepMatch(M1, [0, 0]); v1.step(A1, M1.hitstop > 0);
    if (A1.mv === 'SB' && A1.mf === 13 && M1.hitstop > 0) {
      checked++;
      assert.equal(v1.S.face, A1.face, 'face alinhada no hitstop de SB');
      assert.equal(v1.S.P[K.PX.vis], 1, 'visível no hitstop de SB');
      assert.ok(Math.abs(v1.S.hF[0] - v1.S.hB[0]) > 90, 'pose aberta sem esmagar');
    }
  }
  assert.ok(checked >= 5, `hitstop verificado em ${checked} quadros`);

  // 2) KO no Round 1 com peças desacopladas reencaixa no quadro 0 do Round 2
  const M2 = K.createMatch({ p1: 'sigma', p2: 'kane', seed: 5, skipIntro: true });
  const [A2, B2] = M2.fighters; A2.x = -70; B2.x = 70; A2.hp = 10;
  const v2 = K.makeFighterView(A2, 0);
  K.startMove(M2, B2, 'H', 0);
  let sawR2 = false;
  for (let i = 0; i < 600; i++) {
    K.stepMatch(M2, [0, 0]);
    for (const e of M2.events) if (e.type === 'hit' && e.target === 0) v2.impulse(e, e.dmg);
    v2.step(A2, M2.hitstop > 0);
    if (M2.round === 2) {
      sawR2 = true;
      assert.equal(v2.S.free || 0, 0, 'nenhuma peça solta no quadro 0 do Round 2');
      assert.ok(Math.hypot(v2.S.head[0] - v2.S.neck[0], v2.S.head[1] - v2.S.neck[1]) < 40, 'cabeça no lugar no Round 2');
      break;
    }
  }
  assert.ok(sawR2, 'chegou ao Round 2');
});
