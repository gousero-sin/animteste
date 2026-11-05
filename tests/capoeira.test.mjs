// Testes da malícia do Mestre da Ginga: fintas que leem a guarda, esquivas que contam, contas de
// malícia (e a malícia cheia que torna o especial malicioso), a tesoura voadora e os combos fluidos
// únicos (cada um com uma finta; os de ← terminam do outro lado; a volta ao mundo dá a volta inteira).
// Rodar: node --test tests/capoeira.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };

function match(p2 = 'storm', dist = 160) {
  const M = S.createMatch({ p1: 'capoeira', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  return M;
}
function collect(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const contas = (M, F) => (F.cpMalR === M.round ? F.cpMal | 0 : 0);
const fill = (M, F, n) => { F.cpMal = n; F.cpMalR = M.round; };

// sequência pela mesma entrada (como o verificador de sequências); devolve os eventos e o lutador B
function runString(first, alvo = 'monk', dist = 110) {
  const M = match(alvo, dist);
  const [A, B] = M.fighters;
  const bit = first[0] === 'L' ? S.IN.LIGHT : S.IN.KICK;
  const d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const ev = [];
  let sawFin = false, endFin = null;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT, back = fwd === S.IN.RIGHT ? S.IN.LEFT : S.IN.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? S.IN.UP : d === 'D' ? S.IN.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 ? bit : 0), 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (A.mv === FIN[first]) sawFin = true;
    else if (sawFin && !endFin) endFin = { side: Math.sign(B.x - A.x), x0: null };
  }
  return { M, A, B, ev, endFin };
}

test('finta de martelo lê a guarda: contra quem guarda, a queixada não se bloqueia e rende uma conta', () => {
  const M = match('storm', 170);
  const [A, B] = M.fighters;
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0), S.IN.BLOCK);
  const finta = ev.find(e => e.type === 'cpFinta' && e.slot === 0);
  assert.ok(finta, 'a finta deveria acontecer');
  assert.equal(finta.how, 'guarda', 'com o oponente guardando, a finta lê a guarda');
  assert.ok(ev.some(e => e.type === 'cpMalicia' && e.why === 'leitura'), 'o golpe sai malicioso');
  const hit = ev.find(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SN');
  assert.ok(hit, 'a queixada maliciosa acerta mesmo com a guarda');
  assert.ok(!ev.some(e => e.type === 'block' && e.attacker === 0), 'não pode ser bloqueada');
  assert.equal(hit.dmg, S.CHARS.capoeira.moves.SN.hits[0].ch.dmg, 'dano da versão maliciosa');
  assert.equal(contas(M, A), 1, 'a leitura rende uma conta');
  void B;
});

test('sem guarda a finta não lê nada: a queixada sai comum e não rende conta', () => {
  const M = match('storm', 170);
  const A = M.fighters[0];
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0), 0);
  assert.equal(ev.find(e => e.type === 'cpFinta').how, 'livre');
  const hit = ev.find(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SN');
  assert.ok(hit, 'a queixada acerta');
  assert.equal(hit.dmg, S.CHARS.capoeira.moves.SN.hits[0].dmg, 'dano comum');
  assert.equal(contas(M, A), 0);
});

test('malícia cheia: com 3 contas o especial gasta as três e sai malicioso', () => {
  const M = match('storm', 170);
  const A = M.fighters[0];
  fill(M, A, 3);
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0), 0);
  assert.ok(ev.some(e => e.type === 'cpMalicia' && e.why === 'cheia'));
  const hit = ev.find(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SN');
  assert.equal(hit.dmg, S.CHARS.capoeira.moves.SN.hits[0].ch.dmg, 'queixada maliciosa');
  assert.equal(contas(M, A), 0, 'as três contas foram gastas');
});

test('as contas não passam de três e valem só no round em que foram ganhas', () => {
  const M = match('storm', 170);
  const A = M.fighters[0];
  fill(M, A, 3);
  // finta em combo com 3 contas: continua em 3
  S.startMoveForTest(M, A, 'L1');
  collect(M, 60, (i) => (i % 6 === 0 && i < 48 ? S.IN.LIGHT : 0), 0);
  assert.ok(contas(M, A) <= 3);
  M.round++;
  assert.equal(contas(M, A), 0, 'round novo: contas zeradas');
});

test('negativa de angola: o golpe que passa por cima é esquiva que conta e a rasteira sai maliciosa', () => {
  const M = match('storm', 100);
  const [A, B] = M.fighters;
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0), (i) => (i === 0 ? S.IN.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'cpEsquiva' && e.slot === 0), 'o leve do oponente passou: esquiva');
  assert.ok(!ev.some(e => e.type === 'hit' && e.slot === 1), 'a negativa não é atingida');
  const hit = ev.find(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SD');
  assert.equal(hit.dmg, S.CHARS.capoeira.moves.SD.hits[0].ch.dmg, 'rasteira maliciosa');
  assert.equal(contas(M, A), 1);
  assert.ok(['juggle', 'down'].includes(B.st));
  // a rasteira puxa: o oponente cai mais perto do que estava
  assert.ok(Math.abs(B.x - A.x) < 100, `a rasteira deveria puxar (distância ${Math.round(Math.abs(B.x - A.x))})`);
});

test('negativa sem golpe para esquivar: rasteira comum, sem conta', () => {
  const M = match('storm', 100);
  const A = M.fighters[0];
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0), 0);
  assert.ok(!ev.some(e => e.type === 'cpEsquiva'));
  assert.equal(ev.find(e => e.type === 'hit' && e.mv === 'SD').dmg, S.CHARS.capoeira.moves.SD.hits[0].dmg);
  assert.equal(contas(M, A), 0);
});

test('vingativa esquiva o chute, conta e derruba pelas costas com a versão maliciosa', () => {
  const M = match('storm', 130);
  const [A, B] = M.fighters;
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0), (i) => (i === 0 ? S.IN.KICK : 0));
  assert.ok(ev.some(e => e.type === 'cpEsquiva' && e.slot === 0), 'esquivou o chute');
  const hit = ev.find(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SB');
  assert.ok(hit, 'a vingativa acerta');
  assert.equal(hit.dmg, S.CHARS.capoeira.moves.SB.hits[0].ch.dmg);
  assert.ok(B.x < A.x, 'terminou do outro lado');
});

test('tesoura voadora: pega o oponente no ar com as pernas, dá o mortal com ele e o crava do outro lado', () => {
  const M = match('storm', 120);
  const [A, B] = M.fighters;
  collect(M, 8, 0, (i) => (i === 0 ? S.IN.UP : 0));   // o oponente pula
  const side0 = Math.sign(B.x - A.x);
  const ev = collect(M, 60, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.UP : 0), 0);
  const hits = ev.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SU');
  assert.ok(hits.length >= 2, `a tesoura deveria pegar e cravar (${hits.length} acertos)`);
  assert.ok(ev.some(e => e.type === 'groundBounce' && e.slot === 1), 'o oponente quica no chão');
  assert.equal(Math.sign(B.x - A.x), -side0, 'o oponente terminou do outro lado');
});

test('aú de malícia: contra quem guarda, a finta lê e o batido crava sem bloqueio', () => {
  const M = match('storm', 270);
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'cpFinta' && e.how === 'guarda'));
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SF'));
  assert.ok(ev.some(e => e.type === 'groundBounce' && e.slot === 1), 'malicioso: crava e quica');
});

test('folha seca: a finta do martelo no ar lê a guarda de quem espera embaixo, crava e o mestre cai devagar', () => {
  const M = match('storm', 70);
  const [A] = M.fighters;
  collect(M, 14, 0, S.IN.BLOCK);
  collect(M, 1, S.IN.UP, S.IN.BLOCK);
  collect(M, 36, 0, S.IN.BLOCK);
  let slow = true;
  const ev = [];
  for (let i = 0; i < 40; i++) {
    ev.push(...collect(M, 1, i === 0 ? S.IN.SPECIAL : 0, S.IN.BLOCK));
    if (A.st === 'attack' && A.mv === 'JS' && A.mf >= 19 && A.vy > 231) slow = false;
  }
  const f = ev.find(e => e.type === 'cpFinta' && e.mv === 'JS');
  assert.ok(f && f.how === 'guarda', 'a finta lê a guarda no ar');
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0 && e.mv === 'JS'), 'os pés acertam quem guardava');
  assert.ok(ev.some(e => e.type === 'groundBounce' && e.slot === 1), 'malicioso: crava');
  assert.ok(slow, 'depois do mortal a queda é lenta');
});

test('cada combo fluido tem uma finta que engana o oponente atordoado (e rende uma conta)', () => {
  for (const first of Object.keys(FIN)) {
    const { ev, M, A } = runString(first);
    const fin = FIN[first];
    const f = ev.find(e => e.type === 'cpFinta' && e.mv === fin);
    assert.ok(f, `${fin}: sem finta`);
    assert.equal(f.how, 'combo', `${fin}: a finta deveria pegar o oponente atordoado`);
    assert.ok(contas(M, A) >= 1, `${fin}: deveria render conta`);
  }
});

test('combos fluidos: todos os acertos conectam contra o monge e a tempestade, a 90 e 110', () => {
  const fails = [];
  for (const alvo of ['monk', 'storm']) for (const dist of [90, 110]) for (const first of Object.keys(FIN)) {
    const { ev } = runString(first, alvo, dist);
    const fin = FIN[first], n = S.CHARS.capoeira.moves[fin].hits.length;
    // conta os acertos do primeiro combo fluido (até ele acabar)
    let got = 0, on = false, done = false;
    for (const e of ev) {
      if (done) break;
      if (e.type === 'move' && e.slot === 0) { if (e.id === fin) on = true; else if (on) done = true; }
      if (on && e.type === 'hit' && e.slot === 0 && e.mv === fin) got++;
    }
    if (got < n) fails.push(`${fin} x ${alvo} a ${dist}: ${got}/${n}`);
  }
  assert.deepEqual(fails, []);
});

test('lados: os ← terminam do outro lado; a volta ao mundo troca duas vezes e volta para onde começou', () => {
  for (const first of ['LB', 'KB']) {
    const { endFin } = runString(first);
    assert.ok(endFin && endFin.side < 0, `${FIN[first]}: o oponente deveria terminar atrás`);
  }
  const M = match('monk', 110);
  const [A, B] = M.fighters;
  const sides = [];
  for (let i = 0; i < 200; i++) {
    S.stepMatch(M, [i % 3 === 0 && i < 150 ? S.IN.KICK : 0, 0]);
    if (A.mv === 'KC') { const s = Math.sign(B.x - A.x); if (sides[sides.length - 1] !== s) sides.push(s); }
  }
  assert.deepEqual(sides, [1, -1, 1], `volta ao mundo: lados ${sides.join(' ')}`);
});

test('arrastão: o oponente vai preso à frente enquanto o mestre corre empurrando', () => {
  const M = match('monk', 110);
  const [A, B] = M.fighters;
  let x0 = null, gaps = [];
  for (let i = 0; i < 200; i++) {
    const fwd = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT;
    S.stepMatch(M, [fwd | (i % 3 === 0 && i < 150 ? S.IN.LIGHT : 0), 0]);
    if (A.mv === 'LCF' && A.mf >= 18 && A.mf <= 28 && M.hitstop === 0) { if (x0 === null) x0 = A.x; gaps.push(Math.round(B.x - A.x)); }
  }
  assert.ok(gaps.length > 5 && Math.max(...gaps) - Math.min(...gaps) <= 3 && gaps[0] > 35 && gaps[0] < 75, `distância presa: ${gaps.join(',')}`);
  assert.ok(A.x - x0 > 60, 'o mestre correu para a frente carregando');
});

test('determinismo: duas partidas IA x IA do mestre da ginga com a mesma semente terminam idênticas', () => {
  for (const p2 of ['storm', 'ronin']) {
    const r1 = playMatch(S, { p1: 'capoeira', p2, seed: 77 });
    const r2 = playMatch(S, { p1: 'capoeira', p2, seed: 77 });
    assert.equal(r1.frames, r2.frames);
    assert.deepEqual(r1.wins, r2.wins);
    assert.deepEqual(r1.counts, r2.counts);
    assert.equal(r1.M.fighters[0].hp, r2.M.fighters[0].hp);
    assert.equal(r1.M.fighters[1].hp, r2.M.fighters[1].hp);
  }
});

test('a IA usa a malícia: fintas e contas aparecem em partidas IA x IA', () => {
  let fintas = 0, contasG = 0, mal = 0;
  for (const seed of [5, 9]) {
    playMatch(S, {
      p1: 'capoeira', p2: 'storm', seed, onFrame: (M) => {
        for (const e of M.events) {
          if (e.slot !== 0) continue;
          if (e.type === 'cpFinta') fintas++;
          if (e.type === 'cpConta' && e.n > e.was) contasG++;
          if (e.type === 'cpMalicia') mal++;
        }
      },
    });
  }
  assert.ok(fintas > 3, `fintas: ${fintas}`);
  assert.ok(contasG > 2, `contas: ${contasG}`);
  assert.ok(mal >= 1, `golpes maliciosos: ${mal}`);
});
