// Testes da Raposa de Nove Caudas: as nove cargas (gastar, recusar, crescer), o eco que repete o golpe a meia força, a isca
// que estoura em quem bate e engole projétil, a troca de lugar, os fogos-fátuos que orbitam e caçam, o encanto que só
// tonteia, os golpes de cauda que enfraquecem sem cauda, o supremo que exige as nove, reset de round, determinismo e IA.
// Rodar: node --test tests/huli.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', ax = -55, bx = 55) {
  const M = S.createMatch({ p1: 'huli', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = ax; B.x = bx; A.face = 1; B.face = -1;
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
const echoes = M => M.projectiles.filter(P => P.type === 'hulEcho' && !P.dead);
const hitsBy = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
// espera até ela voltar a ficar livre
function settle(M, n = 80) { const A = M.fighters[0]; for (let i = 0; i < n && A.st !== 'idle'; i++) S.stepMatch(M, [0, 0]); }

test('o round começa com as nove caudas', () => {
  const A = match().fighters[0];
  assert.equal(A.hulTails, 9);
  assert.equal(A.hulGrow, 0);
});

test('ilusão: gasta uma cauda e deixa o eco um passo à frente', () => {
  const M = match('storm', -300, 300);
  const A = M.fighters[0];
  const ev = steps(M, 14, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(A.mv, 'SN');
  assert.equal(A.hulTails, 8);
  assert.ok(ev.some(e => e.type === 'hulSpend'));
  const E = echoes(M);
  assert.equal(E.length, 1);
  assert.ok(E[0].x > -300 + 80 && E[0].x < -300 + 140, `eco em ${E[0].x}`);
});

test('o eco repete o golpe dela depois do atraso, de onde está, a meia força', () => {
  const M = match('storm', -320, 300);
  const [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL); settle(M);
  const E = echoes(M)[0];
  assert.ok(E, 'eco');
  B.x = E.x + 80;                            // o oponente colado no eco, longe dela
  steps(M, 3);
  const ev = steps(M, 40, i => (i === 0 ? I.LIGHT : 0));
  const strike = ev.find(e => e.type === 'hulEchoStrike');
  assert.ok(strike && strike.mv === 'L1', 'o eco repetiu o arranhão');
  const h = hitsBy(ev);
  assert.equal(h.length, 1, 'só o eco acertou');
  assert.ok(h[0].dmg <= Math.ceil(S.CHARS.huli.moves.L1.hits[0].dmg * 0.5) + 1, `meia força: ${h[0].dmg}`);
  void A;
});

test('cada eco repete três vezes e depois se apaga', () => {
  const M = match('storm', -320, 400);
  steps(M, 1, I.SPECIAL); settle(M);
  let n = 0;
  for (let k = 0; k < 4; k++) { const ev = steps(M, 45, i => (i === 0 ? I.LIGHT : 0)); n += ev.filter(e => e.type === 'hulEchoStrike').length; }
  assert.equal(n, 3);
  steps(M, 40);
  assert.equal(echoes(M).length, 0, 'apagou');
});

test('isca: o golpe do oponente que toca a ilusão a estoura, e a labareda queima quem bateu', () => {
  const M = match('storm', -380, 300);
  const [, B] = M.fighters;
  steps(M, 1, I.SPECIAL); settle(M);
  const E = echoes(M)[0];
  B.x = E.x + 80; B.face = -1;
  const hp0 = B.hp;
  const ev = steps(M, 40, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'hulEchoPop'), 'estourou');
  assert.equal(echoes(M).length, 0);
  assert.ok(B.hp < hp0, 'a labareda queimou o oponente');
});

test('a ilusão engole o projétil do oponente', () => {
  // o jato da Maré cruza a arena; o ofuda do Exorcista (refeito no porte 4.5) voa só uns 345 e gruda no chão: de perto
  for (const [foe, ax, bx, type] of [['tide', -420, 300, 'tdeJet'], ['exorcist', -250, 120, 'xrcOfuda']]) {
    const M = match(foe, ax, bx);
    steps(M, 1, I.SPECIAL); settle(M);
    assert.equal(echoes(M).length, 1, `${foe}: a ilusão está de pé`);
    const ev = steps(M, 70, 0, i => (i === 0 ? I.SPECIAL : 0));
    assert.ok(ev.some(e => e.type === 'proj' && e.ptype === type), `${foe}: atirou`);
    assert.ok(ev.some(e => e.type === 'projEnd' && e.ptype === type && e.why === 'illusion'), `${foe}: engoliu`);
    assert.ok(ev.some(e => e.type === 'hulEchoPop' && e.why === 'proj'), `${foe}: a ilusão estourou`);
  }
});

test('troca: troca de lugar com o eco, invulnerável no meio; sem eco, larga um e salta para trás', () => {
  let M = match('storm', -400, 300);
  let A = M.fighters[0];
  steps(M, 1, I.SPECIAL); settle(M);
  const E = echoes(M)[0], ex = E.x, ax = A.x;
  const ev = steps(M, 12, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev.some(e => e.type === 'hulSwap' && !e.shed));
  assert.ok(Math.abs(A.x - ex) < 2, `ela foi para ${A.x}, o eco estava em ${ex}`);
  assert.ok(Math.abs(echoes(M)[0].x - ax) < 30, 'o eco ficou onde ela estava');
  assert.equal(A.hulTails, 7);
  M = match('storm', 0, 300); A = M.fighters[0];
  const ev2 = steps(M, 12, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev2.some(e => e.type === 'hulSwap' && e.shed));
  assert.ok(A.x < -150, `saltou para trás: ${A.x}`);
  assert.equal(echoes(M).length, 1, 'largou a pele');
});

test('troca: o golpe que vinha nela acerta a ilusão', () => {
  const M = match('storm', -300, 300);
  const [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL); settle(M);
  A.x = 60; B.x = 160; steps(M, 2);
  // o pesado dele vem; ela troca no meio do preparo
  const ev = steps(M, 50, i => (i === 4 ? I.SPECIAL | I.LEFT : 0), i => (i === 0 ? I.HEAVY : 0));
  assert.ok(!ev.some(e => e.type === 'hit' && e.slot === 1 && e.target === 0), 'ela não apanhou');
  assert.ok(ev.some(e => e.type === 'hulEchoPop'), 'a ilusão estourou no lugar dela');
});

test('sem cauda o truque não sai e a recusa aparece; as caudas crescem com o tempo e com os acertos', () => {
  const M = match('storm', -300, 300);
  const A = M.fighters[0];
  A.hulTails = 0; A.hulGrow = 0;
  const ev = steps(M, 6, i => (i === 0 ? I.SPECIAL : 0));
  assert.notEqual(A.mv, 'SN');
  assert.ok(ev.some(e => e.type === 'hulDeny'));
  settle(M); steps(M, 40);    // a fila de entrada esquece o toque recusado
  A.hulTails = 3; A.hulGrow = 0;
  steps(M, 152);
  assert.equal(A.hulTails, 4, 'uma cauda em 150 quadros');
  const M2 = match('storm', -55, 55);
  const A2 = M2.fighters[0];
  A2.hulTails = 3; A2.hulGrow = 0;
  steps(M2, 70, i => (i % 6 === 0 && i < 40 ? I.LIGHT : 0));
  assert.ok(A2.hulTails >= 4 && A2.hulGrow > 0.2, `os acertos adiantam: ${A2.hulTails} + ${A2.hulGrow.toFixed(2)}`);
});

test('fogo-de-raposa: três fogos orbitam e depois caçam o oponente', () => {
  const M = match('storm', -300, 300);
  const A = M.fighters[0];
  const ev = steps(M, 16, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  const W = M.projectiles.filter(P => P.type === 'hulWisp');
  assert.equal(W.length, 3);
  assert.equal(A.hulTails, 8);
  for (const P of W) assert.ok(Math.abs(P.x - A.x) < 120, 'em órbita perto dela');
  const ev2 = steps(M, 120);
  assert.ok(ev2.filter(e => e.type === 'hulWispHunt').length === 3);
  assert.ok(hitsBy(ev2).length >= 2, 'os fogos acertaram');
  void ev;
});

test('encanto: tonteia por um instante; bloqueado não tonteia', () => {
  let M = match('storm', -150, 150);
  let [A, B] = M.fighters;
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(A.hulTails, 7, 'duas caudas');
  assert.ok(ev.some(e => e.type === 'hulDazeOn'), 'encantou');
  const t0 = ev.findIndex(e => e.type === 'hulDazeOn');
  assert.ok(t0 >= 0);
  assert.equal(B.st, 'hitstun');
  assert.equal(B.anim, 'hulDazed');
  steps(M, 80);
  assert.ok(!(B.hulDazeT > 0), 'passou');
  M = match('storm', -150, 150); [A, B] = M.fighters;
  steps(M, 3, 0, I.BLOCK);
  const ev2 = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0), I.BLOCK);
  assert.ok(ev2.some(e => e.type === 'block'));
  assert.ok(!ev2.some(e => e.type === 'hulDazeOn'));
});

test('golpe de cauda bate com quantas caudas houver', () => {
  const dmg = n => {
    const M = match('storm', -60, 60);
    const A = M.fighters[0];
    A.hulTails = n;
    S.startMoveForTest(M, A, 'HB');
    const ev = steps(M, 30);
    return hitsBy(ev)[0].dmg;
  };
  const full = dmg(9), none = dmg(0);
  assert.equal(full, S.CHARS.huli.moves.HB.hits[0].dmg);
  assert.ok(none < full * 0.86 && none > full * 0.78, `sem caudas ${none}, com nove ${full}`);
});

test('supremo: só com as nove e a barra cheia; gasta todas e a raposa volta pequena', () => {
  let M = match('storm', -130, 130);
  let [A, B] = M.fighters;
  A.meter = 100; A.hulTails = 8;
  const ev = steps(M, 6, i => (i === 0 ? I.SUPER : 0));
  assert.notEqual(A.mv, 'X');
  assert.ok(ev.some(e => e.type === 'hulDeny' && e.sup));
  M = match('storm', -130, 130); [A, B] = M.fighters;
  A.meter = 100;
  const ev2 = steps(M, 460, i => (i === 0 ? I.SUPER : 0));
  assert.ok(ev2.some(e => e.type === 'cineStart' && e.id === 'hulFox'));
  assert.ok(ev2.some(e => e.type === 'hulXStart' && e.had === 9));
  assert.ok(B.hpMax - B.hp >= 250, `dano ${B.hpMax - B.hp}`);
  assert.ok(A.hulTails >= 2 && A.hulTails < 9, `depois: ${A.hulTails}`);
});

test('round novo devolve as nove caudas e apaga os ecos', () => {
  const r = playMatch(S, {
    p1: 'huli', p2: 'storm', s1: 'aggressive', s2: 'aggressive', seed: 6,
    onFrame(M) {
      const A = M.fighters[0];
      if (M.phase === 'fight' && M.phaseT === 2) assert.equal(A.hulTails, 9, `round ${M.round}`);
      assert.ok(A.hulTails >= 0 && A.hulTails <= 9);
    },
  });
  assert.equal(r.M.phase, 'matchEnd');
});

test('determinismo: a mesma partida dá o mesmo resultado', () => {
  const a = playMatch(S, { p1: 'huli', p2: 'tide', s1: 'chaotic', s2: 'aggressive', seed: 21 });
  const b = playMatch(S, { p1: 'huli', p2: 'tide', s1: 'chaotic', s2: 'aggressive', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.equal(a.M.fighters[0].hp, b.M.fighters[0].hp);
});

test('a IA usa as caudas: ilusão, troca, fogo-de-raposa e encanto aparecem em partidas', () => {
  const used = {};
  for (const [p2, seed] of [['storm', 2], ['ronin', 5], ['tide', 8], ['monk', 11]]) {
    const r = playMatch(S, { p1: 'huli', p2, s1: seed % 2 ? 'aggressive' : 'chaotic', s2: 'defensive', seed });
    for (const k in r.counts.moves) if (k.startsWith('huli.')) used[k.slice(5)] = (used[k.slice(5)] || 0) + r.counts.moves[k];
  }
  for (const id of ['SN', 'SF', 'SD']) assert.ok(used[id] > 0, `a IA não usou ${id}: ${JSON.stringify(used)}`);
  assert.ok(Object.keys(used).filter(k => ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'].includes(k)).length >= 3, 'combos fluidos');
});
