// Testes da Cultivadora das Espadas Voadoras: a Formação (cinco espadas, cada uma em órbita, voando, cravada ou voltando), enviar
// uma, em leque e em linha, cravar no chão e na parede, voltar sozinha, o Chamado (a volta acerta quem está no caminho), a recusa
// sem espadas, o Círculo (rebate projétil e segura golpe gastando espadas), a força por espada em órbita, o mergulho que deixa a
// espada cravada, o supremo com dano por espada, round novo, determinismo e IA.
// Rodar: node --test tests/jian.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'jian', p2, seed: 3, skipIntro: true });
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
const avail = F => F.feiSw.filter(s => s.st === 'orbit').length;
const states = F => F.feiSw.map(s => s.st);
// manda todas as espadas para fora, cravadas longe, sem passar por golpe
function strip(F, x = 800, t = 2000) { for (const s of F.feiSw) { s.st = 'stuck'; s.x = x; s.y = 0; s.a = 1.2; s.t = t; s.wall = 0; } }

test('o round começa com as cinco espadas em órbita', () => {
  const A = match().fighters[0];
  assert.equal(A.feiSw.length, 5);
  assert.equal(states(A).join(' '), 'orbit orbit orbit orbit orbit');
});

test('espada voadora: uma sai como projétil, acerta de longe e crava no chão', () => {
  const M = match('storm', 600);
  const A = M.fighters[0];
  steps(M, 1, I.SPECIAL); const ev = steps(M, 14);
  assert.ok(ev.some(e => e.type === 'feiLaunch'), 'lançou');
  assert.equal(avail(A), 4);
  assert.ok(M.projectiles.some(P => P.type === 'feiSword'), 'voando');
  const ev2 = steps(M, 60);
  assert.ok(hits(ev2).length >= 1, 'acertou');
  const st = ev2.find(e => e.type === 'feiStick');
  assert.ok(st, 'cravou');
  assert.equal(st.py, 0, 'no chão');
  assert.equal(A.feiSw.filter(s => s.st === 'stuck').length, 1);
});

test('cravada, a espada volta sozinha depois de FEI_STUCK quadros e chega na órbita', () => {
  const M = match('storm', 600);
  const A = M.fighters[0];
  steps(M, 1, I.SPECIAL); steps(M, 80);
  const s = A.feiSw.find(q => q.st === 'stuck');
  assert.ok(s);
  const ev = steps(M, 300);
  assert.ok(ev.some(e => e.type === 'feiRecall' && e.why === 'auto'), 'chamou sozinha');
  assert.ok(ev.some(e => e.type === 'feiHome'), 'chegou');
  assert.equal(avail(A), 5);
});

test('leque: três espadas com menos de cinco; as cinco quando todas estão em órbita', () => {
  let M = match('storm', 700);
  let A = M.fighters[0];
  steps(M, 1, I.SPECIAL | I.RIGHT); let ev = steps(M, 20);
  assert.equal(ev.filter(e => e.type === 'feiLaunch').length, 5, 'leque completo');
  assert.ok(ev.some(e => e.type === 'feiFan' && e.five));
  M = match('storm', 700); A = M.fighters[0];
  A.feiSw[4].st = 'stuck'; A.feiSw[4].t = 2000; A.feiSw[4].x = -900;
  steps(M, 1, I.SPECIAL | I.RIGHT); ev = steps(M, 20);
  assert.equal(ev.filter(e => e.type === 'feiLaunch').length, 3, 'leque de três');
  assert.equal(avail(A), 1);
});

test('linha: fila rente que atravessa o oponente (baixo) e crava na parede', () => {
  const M = match('storm', 500);
  const A = M.fighters[0];
  steps(M, 1, I.SPECIAL | I.DOWN);
  const ev = steps(M, 120);
  assert.equal(ev.filter(e => e.type === 'feiLaunch').length, 3);
  const h = hits(ev).filter(e => e.mv === 'feiLine');
  assert.ok(h.length >= 2, `a fila acerta mais de uma vez (${h.length})`);
  assert.ok(h.every(e => e.h === 'low'), 'golpe baixo');
  const walls = ev.filter(e => e.type === 'feiStick' && e.wall === 1);
  assert.ok(walls.length >= 2, 'cravou na parede');
});

test('chamado: ↓ + pesado chama todas de volta e a volta acerta quem está entre ela e a espada', () => {
  const M = match('storm', 260);
  const [A, B] = M.fighters;
  strip(A, 700);
  const ev = steps(M, 1, I.HEAVY | I.DOWN).concat(steps(M, 90));
  assert.equal(ev.filter(e => e.type === 'feiRecall' && e.why === 'call').length, 5);
  const back = hits(ev).filter(e => e.mv === 'feiReturn');
  assert.ok(back.length >= 1, 'a volta cortou');
  // a volta puxa na direção dela
  assert.ok(back[0].dir === -1, 'puxou para ela');
  assert.equal(avail(A), 5);
  void B;
});

test('sem espadas, os especiais que enviam não saem e a recusa aparece; ↑ especial ainda sai', () => {
  const M = match('storm', 500);
  const A = M.fighters[0];
  strip(A);
  const ev = steps(M, 1, I.SPECIAL).concat(steps(M, 10));
  assert.notEqual(A.mv, 'SN');
  assert.ok(ev.some(e => e.type === 'feiEmpty'), 'avisou');
  steps(M, 30);
  steps(M, 1, I.SPECIAL | I.UP); steps(M, 3);
  assert.equal(A.mv, 'SU');
});

test('círculo: rebate o projétil gastando uma espada, que crava longe', () => {
  // o jato da Maré é o tiro rebatível do teste (o ofuda do Exorcista refeito tem noReflect: ver o teste seguinte)
  assert.ok(!S.PROJ.tdeJet.noReflect, 'o tiro do teste precisa ser rebatível');
  const M = match('tide', 420);
  const [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL | I.LEFT); steps(M, 8);
  assert.ok(A.feiRing, 'o círculo fechou');
  const ev = steps(M, 1, 0, I.SPECIAL).concat(steps(M, 60));
  const rh = ev.find(e => e.type === 'feiRingHit');
  assert.ok(rh, 'segurou o projétil');
  assert.ok(ev.some(e => e.type === 'reflect' && e.slot === 0), 'rebateu');
  assert.ok(hits(ev).some(e => e.mv === 'tdeJet'), 'o tiro voltou e acertou quem atirou');
  assert.equal(avail(A), 4);
  assert.ok(A.feiSw.some(s => s.st === 'stuck' || s.st === 'back'), 'a espada foi arrancada');
  void B;
});

test('círculo: o projétil que não se rebate (noReflect) é desfeito, também gastando uma espada', () => {
  assert.ok(S.PROJ.xrcOfuda.noReflect);
  const M = match('exorcist', 420);
  const [A] = M.fighters, hp = A.hp;
  steps(M, 1, I.SPECIAL | I.LEFT); steps(M, 8);
  const ev = steps(M, 1, 0, I.SPECIAL).concat(steps(M, 60));
  assert.ok(ev.some(e => e.type === 'projEnd' && e.ptype === 'xrcOfuda' && e.why === 'ring'), 'desfez');
  assert.ok(ev.some(e => e.type === 'feiRingHit') && !ev.some(e => e.type === 'reflect'));
  assert.equal(A.hp, hp, 'não tomou dano');
  assert.equal(avail(A), 4);
});

test('círculo: segura o golpe de corpo (sem dano) e gasta uma espada; sem espadas, abre', () => {
  const M = match('storm', 110);
  const [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL | I.LEFT); steps(M, 10);
  const hp = A.hp;
  const ev = steps(M, 1, 0, I.HEAVY).concat(steps(M, 30));
  assert.equal(A.hp, hp, 'não tomou dano');
  assert.ok(ev.some(e => e.type === 'feiRingHit'));
  assert.equal(avail(A), 4);
  for (const s of A.feiSw) if (s.st === 'orbit') { s.st = 'stuck'; s.t = 900; }
  steps(M, 2);
  assert.equal(A.feiRing, null, 'sem espadas o círculo abre');
  void B;
});

test('força: golpe de corpo bate menos sem espadas e mais com as cinco', () => {
  const dmg = n => {
    const M = match('storm', 100);
    const A = M.fighters[0];
    for (let i = n; i < 5; i++) { A.feiSw[i].st = 'stuck'; A.feiSw[i].t = 5000; A.feiSw[i].x = -900; }
    S.startMoveForTest(M, A, 'H');
    const h = hits(steps(M, 30));
    return h.length ? h[0].dmg : 0;
  };
  const d0 = dmg(0), d3 = dmg(3), d5 = dmg(5);
  assert.ok(d0 < d3 && d3 < d5, `${d0} < ${d3} < ${d5}`);
});

test('lâmina que desce: no pouso a espada fica cravada onde ela caiu', () => {
  const M = match('storm', 400);
  const A = M.fighters[0];
  steps(M, 1, I.UP); steps(M, 14);
  const ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 50));
  const st = ev.find(e => e.type === 'feiStick' && e.why === 'ride');
  assert.ok(st, 'cravou no pouso');
  assert.ok(Math.abs(st.px - A.x) < 80);
});

test('supremo: dano a mais por espada em órbita, e todas voltam para a órbita', () => {
  const run = n => {
    const M = match('storm', 260);
    const [A, B] = M.fighters;
    steps(M, 30);
    for (let i = n; i < 5; i++) { A.feiSw[i].st = 'stuck'; A.feiSw[i].t = 5000; A.feiSw[i].x = -900; }
    A.meter = 100;
    const ev = steps(M, 1, I.SUPER).concat(steps(M, 420));
    assert.ok(ev.some(e => e.type === 'cineFinal'));
    return { dmg: B.hpMax - B.hp, A, call: ev.find(e => e.type === 'feiLotusCall') };
  };
  const r5 = run(5), r0 = run(0);
  assert.ok(r5.dmg >= 250 && r0.dmg >= 250, `${r5.dmg} ${r0.dmg}`);
  assert.equal(r5.call.extra, 60);
  assert.equal(r0.call.extra, 0);
  assert.ok(r5.dmg - r0.dmg >= 50, 'as cinco somam dano');
  assert.equal(avail(r0.A), 5, 'voltaram todas');
});

test('cada combo fluido conecta todos os golpes contra quem está de pé', () => {
  const FIRST = { LC: ['L1', I.LIGHT, 0], LCF: ['LF', I.LIGHT, 'F'], LCD: ['LD', I.LIGHT, I.DOWN], LCU: ['LU', I.LIGHT, I.UP], LCB: ['LB', I.LIGHT, 'B'], KC: ['K', I.KICK, 0], KCF: ['KF', I.KICK, 'F'], KCD: ['KD', I.KICK, I.DOWN], KCU: ['KU', I.KICK, I.UP], KCB: ['KB', I.KICK, 'B'] };
  const fails = [];
  for (const want in FIRST) {
    const [, bit, dir] = FIRST[want];
    const M = match('storm', 100);
    const [A, B] = M.fighters;
    let n = 0, seen = false;
    for (let i = 0; i < 200; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const d = dir === 'F' ? fwd : dir === 'B' ? back : dir;
      S.stepMatch(M, [A.mv === want ? 0 : d | (i % 3 === 0 ? bit : 0), 0]);
      if (A.mv === want) seen = true;
      n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === want).length;
      if (seen && A.mv !== want) break;
    }
    const need = S.CHARS.jian.moves[want].hits.length;
    if (n < need) fails.push(`${want}: ${n}/${need}`);
  }
  assert.deepEqual(fails, []);
});

test('o ← combo fluido termina com o oponente do outro lado', () => {
  for (const want of ['LCB', 'KCB']) {
    const M = match('storm', 100);
    const [A, B] = M.fighters;
    const bit = want[0] === 'L' ? I.LIGHT : I.KICK;
    let seen = false;
    for (let i = 0; i < 200; i++) {
      const back = B.x >= A.x ? I.LEFT : I.RIGHT;
      S.stepMatch(M, [A.mv === want ? 0 : back | (i % 3 === 0 ? bit : 0), 0]);
      if (A.mv === want) seen = true;
      if (seen && A.mv !== want) break;
    }
    assert.ok(seen, want);
    assert.ok(B.x < A.x, `${want}: o oponente ficou do outro lado`);
  }
});

test('round novo: as cinco voltam para a órbita e o círculo some', () => {
  const M = match('storm', 300);
  const A = M.fighters[0];
  strip(A); A.feiRing = { t: 50, n0: 1, hits: 0 };
  M.round++;
  steps(M, 1);
  assert.equal(avail(A), 5);
  assert.equal(A.feiRing, null);
});

test('determinismo: a mesma semente repete a mesma luta, com o estado das espadas igual', () => {
  const run = () => playMatch(S, { p1: 'jian', p2: 'ronin', s1: 'aggressive', s2: 'chaotic', seed: 17 });
  const a = run(), b = run();
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.deepEqual(a.M.fighters[0].feiSw, b.M.fighters[0].feiSw);
});

test('IA: manda espadas, chama de volta, fecha o círculo e termina a luta', () => {
  let launch = 0, call = 0, ring = 0, home = 0;
  for (const [p2, seed] of [['storm', 5], ['tide', 9], ['crown', 13]]) {
    const r = playMatch(S, {
      p1: 'jian', p2, s1: 'defensive', s2: 'aggressive', seed,
      onFrame(M) {
        for (const e of M.events) {
          if (e.slot !== 0) continue;
          if (e.type === 'feiLaunch') launch++;
          if (e.type === 'feiRecall' && e.why === 'call') call++;
          if (e.type === 'feiRingOn') ring++;
          if (e.type === 'feiHome') home++;
        }
      },
    });
    assert.equal(r.M.phase, 'matchEnd');
  }
  assert.ok(launch > 10, `lançou ${launch}`);
  assert.ok(call > 0, `chamou ${call}`);
  assert.ok(ring > 0, `círculo ${ring}`);
  assert.ok(home > 10, `voltaram ${home}`);
});
