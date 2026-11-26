// Testes do Senhor do Sono: Sono (somar, bloquear, reduzir com o tempo, reduzir acertando), as faixas (Sonolento a 90%, Pesado com
// comandos atrasados, igual para humano e IA), Adormecer (cochilo, botões encurtam, ×1,35, volta a 40, desperto), O Sonhar (entrada,
// gravidade, pesadelo, reserva, acordar paga tudo, quebrar paga metade, sem laço), a areia, os combos fluidos, o supremo, o reset de
// round, o determinismo, o espelho e os nomes de efeitos e sons.
// Rodar: node --test tests/dream.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'dream', p2, seed: 3, skipIntro: true });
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
// deixa o oponente pronto para ser levado ao Sonhar
function heavy(M, v = 80) { M.fighters[1].snoSleep = v; }

test('golpes de areia somam Sono; bloqueado soma metade', () => {
  let M = match('storm', 110);
  steps(M, 12, i => (i === 0 ? I.LIGHT : 0));
  const hit = M.fighters[1].snoSleep;
  assert.ok(hit > 0, 'o acerto soma');
  M = match('storm', 110);
  steps(M, 12, 0, I.BLOCK);   // bloqueio já segurado há tempo: não é aparo
  steps(M, 12, i => (i === 0 ? I.LIGHT : 0), I.BLOCK);
  assert.equal(M.fighters[1].snoSleep, hit / 2, 'o bloqueio soma metade');
});

test('o Sono baixa devagar com o tempo, só depois de uma pausa', () => {
  const M = match('storm', 500);
  const B = M.fighters[1];
  B.snoSleep = 50; B.snoGainT = 30;
  steps(M, 25);
  assert.equal(B.snoSleep, 50, 'durante a pausa não baixa');
  steps(M, 200);
  assert.ok(B.snoSleep < 50 && B.snoSleep > 45, `baixa devagar: ${B.snoSleep}`);
});

test('acertar o Senhor do Sono reduz o Sono mais que o tempo', () => {
  const M = match('storm', 100);
  const [, B] = M.fighters;
  B.snoSleep = 50; B.snoGainT = 999;
  steps(M, 22, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(M.fighters[0].st === 'hitstun' || M.fighters[0].comboHits > 0 || M.fighters[0].hp < M.fighters[0].hpMax, 'o golpe entrou');
  assert.ok(B.snoSleep <= 43, `caiu para ${B.snoSleep}`);
});

test('Sonolento: anda a 90%', () => {
  const walked = (sleep) => {
    const M = match('storm', 700);
    const B = M.fighters[1];
    B.snoSleep = sleep; B.snoGainT = 999;
    const x0 = B.x;
    steps(M, 60, 0, I.LEFT);
    return x0 - B.x;
  };
  const free = walked(0), sleepy = walked(40);
  assert.ok(Math.abs(sleepy / free - 0.9) < 0.02, `${sleepy} contra ${free}`);
});

test('Pesado: o comando chega atrasado, até 3 quadros, e vale para IA e humano pelo mesmo caminho', () => {
  const firstMoveAt = (sleep) => {
    const M = match('storm', 500);
    const B = M.fighters[1];
    B.snoSleep = sleep; B.snoGainT = 999;
    steps(M, 2);
    for (let i = 0; i < 12; i++) {
      S.stepMatch(M, [0, i === 0 ? I.LIGHT : 0]);
      if (B.st === 'attack') return i;
    }
    return -1;
  };
  const base = firstMoveAt(0);
  assert.equal(firstMoveAt(70), base + 1, 'pouco acima de 67: 1 quadro');
  assert.equal(firstMoveAt(85), base + 2);
  assert.equal(firstMoveAt(99), base + 3, 'o máximo são 3');
  assert.equal(firstMoveAt(60), base, 'abaixo de Pesado não atrasa');
  // o buffer entra pelo próprio stepMatch: a IA passa pelo mesmo atraso
  const M = match('storm', 500);
  M.fighters[1].snoSleep = 99; M.fighters[1].snoGainT = 999;
  steps(M, 2);
  assert.equal(M.fighters[1].inDelay, 3);
});

test('atraso não perde toques: o que entrou sai, na ordem, mesmo se o atraso mudar', () => {
  const M = match('storm', 500);
  const B = M.fighters[1];
  B.snoSleep = 99; B.snoGainT = 999;
  steps(M, 2);
  S.stepMatch(M, [0, I.LIGHT]);
  B.snoSleep = 10;
  steps(M, 6);
  assert.equal(B.inDelay, 0);
  assert.equal(B.inQ.length, 0, 'a fila esvazia');
  assert.equal(B.mv || B.lastMv, 'L1', 'o golpe saiu');
});

test('adormecer: em 100 cochila de pé assim que estiver livre; por até 90 quadros; volta a 40 e desperta', () => {
  const M = match('storm', 500);
  const B = M.fighters[1];
  B.snoSleep = 99.5; B.snoGainT = 99;
  // chega a 100 pelo caminho real: a nuvem
  B.x = -180;
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'snoNod'), 'a areia levou a 100');
  assert.ok(ev.some(e => e.type === 'snoNapOn'));
  assert.equal(B.st, 'snoNap');
  let n = ev.length ? M.frame - ev.find(e => e.type === 'snoNapOn').frame0 || 0 : 0;
  n = B.sf;
  while (B.st === 'snoNap' && n < 200) { steps(M, 1); n++; }
  assert.ok(n >= 85 && n <= 92, `dormiu ${n} quadros`);
  assert.equal(B.snoSleep, 40);
  assert.ok(B.snoWakeT > 0, 'desperto');
  assert.equal(B.st === 'idle' || B.st === 'walk', true);
});

test('adormecer: quem está no meio de um golpe ou no ar só dorme quando fica livre', () => {
  const M = match('storm', 500);
  const B = M.fighters[1];
  B.y = -200; B.vy = -200; B.st = 'air';
  B.snoSleep = 100; B.snoNapPend = true;
  steps(M, 3);
  assert.notEqual(B.st, 'snoNap', 'no ar não cochila');
  for (let i = 0; i < 80 && B.st !== 'snoNap'; i++) steps(M, 1);
  assert.equal(B.st, 'snoNap', 'pousou, dormiu');
  assert.equal(B.y, 0);
});

test('adormecer: apertar botões encurta, mas nunca menos que o mínimo', () => {
  const napLen = (bits) => {
    const M = match('storm', 500);
    const B = M.fighters[1];
    B.snoSleep = 100; B.snoNapPend = true;
    steps(M, 2);
    let n = 0;
    while (B.st === 'snoNap' && n < 200) { S.stepMatch(M, [0, bits(n)]); n++; }
    return n;
  };
  const idle = napLen(() => 0), some = napLen(i => (i % 12 === 0 ? I.LIGHT : 0)), wild = napLen(i => (i % 2 === 0 ? I.LIGHT | I.KICK | I.UP : 0));
  assert.ok(some < idle - 20, `${some} contra ${idle}`);
  assert.ok(wild >= 24 && wild < some, `mashing ${wild}`);
});

test('qualquer golpe acorda; o primeiro faz ×1,35 e só ele', () => {
  const dmgOf = (asleep) => {
    const M = match('storm', 120);
    const B = M.fighters[1];
    if (asleep) { B.snoSleep = 100; B.snoNapPend = true; steps(M, 2); assert.equal(B.st, 'snoNap'); }
    const ev = steps(M, 26, i => (i === 0 ? I.LIGHT : 0));
    return { dmg: hits(ev)[0].dmg, B, ev };
  };
  const awake = dmgOf(false), nap = dmgOf(true);
  assert.equal(nap.dmg, Math.round(awake.dmg * 1.35));
  assert.notEqual(nap.B.st, 'snoNap', 'o golpe acorda');
  assert.ok(nap.ev.some(e => e.type === 'snoNapHit'));
  assert.equal(nap.B.snoSleep, 40);
});

test('quem acorda tem respiro: por um tempo o Sono não sobe, e não dá para dormir em laço', () => {
  const M = match('storm', 120);
  const B = M.fighters[1];
  B.snoSleep = 100; B.snoNapPend = true;
  steps(M, 2);
  steps(M, 26, i => (i === 0 ? I.LIGHT : 0));
  const after = B.snoSleep;
  assert.ok(B.snoWakeT > 0);
  steps(M, 20, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(B.snoSleep <= after, 'golpes não somam logo depois de acordar');
  assert.notEqual(B.st, 'snoNap');
});

test('O Sonhar: ↓ + pesado entra em quem está Pesado ou dormindo; em quem não está, é só uma varrida', () => {
  let M = match('storm', 400);
  steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(M.fighters[0].snoRealmT, 0, 'sem Sono não abre');
  M = match('storm', 400);
  heavy(M);
  const ev = steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'snoRealmOn'));
  assert.ok(M.fighters[0].snoRealmT > 0);
  assert.ok(M.fighters[1].snoSleep <= 30, 'o Sono cai ao entrar');
  assert.equal(M.fighters[1].inDelay, 0, 'os atrasos somem no sonho');
  M = match('storm', 400);
  M.fighters[1].snoSleep = 100; M.fighters[1].snoNapPend = true;
  steps(M, 2);
  steps(M, 22, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(M.fighters[0].snoRealmT > 0, 'dormindo também');
});

test('O Sonhar: gravidade a 70% para os dois', () => {
  const M = match('storm', 500);
  heavy(M);
  steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  const [A, B] = M.fighters;
  assert.equal(A.grav, 0.7); assert.equal(B.grav, 0.7);
  // pula mais alto
  const peak = (M0, slot) => { let top = 0; for (let i = 0; i < 90; i++) { S.stepMatch(M0, slot === 1 ? [0, i === 0 ? I.UP : 0] : [i === 0 ? I.UP : 0, 0]); top = Math.min(top, M0.fighters[slot].y); } return top; };
  const inDream = peak(M, 1), M2 = match('storm', 500), awake = peak(M2, 1);
  assert.ok(inDream < awake * 1.25, `${inDream} contra ${awake}`);
  A.snoRealmT = 1;
  steps(M, 2);
  assert.equal(A.grav, 1); assert.equal(B.grav, 1);
});

test('Dano de Sonho: pouco dano real, o resto vai para a reserva; acordar sozinho paga tudo', () => {
  const M = match('storm', 260);
  heavy(M);
  steps(M, 40, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  const [A, B] = M.fighters;
  assert.ok(A.snoRealmT > 0);
  A.x = B.x - 110;
  const hp0 = B.hp;
  steps(M, 30, i => (i === 0 ? I.HEAVY : 0));
  const real = hp0 - B.hp;
  assert.ok(real > 0 && real < 45, `dano real ${real}`);
  const res = B.snoDreamDmg;
  assert.ok(res > real, `reserva ${res}`);
  const hp1 = B.hp;
  A.snoRealmT = 2;
  const ev = steps(M, 4);
  const off = ev.find(e => e.type === 'snoRealmOff');
  assert.ok(off && off.why === 'wake');
  assert.equal(off.paid, res, 'paga a reserva inteira');
  assert.equal(hp1 - B.hp, res);
  assert.equal(B.snoDreamDmg, 0);
});

test('Dano de Sonho: a reserva pode matar quando acorda', () => {
  const M = match('storm', 400);
  heavy(M);
  steps(M, 24, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  const [A, B] = M.fighters;
  B.hp = 40; B.snoDreamDmg = 100; A.snoRealmT = 2;
  steps(M, 4);
  assert.equal(B.hp, 0);
  assert.equal(B.st, 'ko');
});

test('quebrar o sonho: acertar o Senhor do Sono acaba com o Sonhar e paga só 50%, sem atordoar quem quebrou', () => {
  const M = match('storm', 400);
  heavy(M);
  steps(M, 40, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  const [A, B] = M.fighters;
  B.snoDreamDmg = 100;
  B.x = A.x + 100; B.face = -1;
  const hp = B.hp;
  const ev = steps(M, 16, 0, i => (i === 0 ? I.LIGHT : 0));
  const off = ev.find(e => e.type === 'snoRealmOff');
  assert.ok(off && off.why === 'break', 'o sonho quebrou');
  assert.equal(off.paid, 50);
  assert.equal(hp - B.hp, 50);
  assert.equal(A.snoRealmT, 0);
  assert.equal(A.grav, 1);
  assert.equal(hits(ev, 1).length, 1, 'o golpe de quem quebrou entrou');
  assert.ok(!['hitstun', 'juggle'].includes(B.st), 'quem quebrou não fica atordoado');
});

test('bloquear um golpe do oponente não quebra o sonho; só o acerto', () => {
  const M = match('storm', 400);
  heavy(M);
  steps(M, 40, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  const [A, B] = M.fighters;
  B.x = A.x + 100; B.face = -1; A.face = 1;
  steps(M, 16, I.BLOCK, i => (i === 2 ? I.LIGHT : 0));
  assert.ok(A.snoRealmT > 0);
});

test('Sonhar não entra em laço: recarga depois que acaba, e o Sono não sobe durante ele', () => {
  const M = match('storm', 400);
  heavy(M);
  steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  const [A, B] = M.fighters;
  const s0 = B.snoSleep;
  B.x = A.x + 110;
  steps(M, 16, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(B.snoSleep <= s0, 'golpes não somam Sono no sonho');
  // acaba e tenta entrar de novo com tudo cheio
  A.snoRealmT = 1; steps(M, 2);
  assert.ok(A.snoRealmCd > 700, 'recarga');
  B.x = 400; A.x = -400; B.snoWakeT = 0; B.snoSleep = 90; B.snoGainT = 9999;
  steps(M, 60);
  steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(A.snoRealmT, 0, 'na recarga o portão é só uma varrida');
  // recarga vencida, abre de novo
  A.snoRealmCd = 0; B.snoSleep = 90;
  steps(M, 40);
  steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(A.snoRealmT > 0, 'só depois abre outra vez');
});

test('no Sonhar os especiais saem no formato pesadelo', () => {
  const inDream = () => { const M = match('storm', 700); heavy(M); steps(M, 44, i => (i === 0 ? I.HEAVY | I.DOWN : 0)); return M; };
  for (const [bits, type] of [[I.SPECIAL, 'snoCloud'], [I.SPECIAL | I.RIGHT, 'snoMoth'], [I.SPECIAL | I.DOWN, 'snoQuick'], [I.SPECIAL | I.UP, 'snoWhirl']]) {
    const M = inDream();
    steps(M, 18, i => (i === 0 ? bits : 0));
    const P = M.projectiles.find(q => q.type === type);
    assert.ok(P, `${type} sai`);
    assert.ok(P.o.night, `${type} é pesadelo`);
    const Awake = match('storm', 700);
    steps(Awake, 18, i => (i === 0 ? bits : 0));
    const Q = Awake.projectiles.find(q => q.type === type);
    assert.ok(Q && !Q.o.night, `${type} acordado é normal`);
    const w = b => b[2] * b[3];
    assert.ok(w(S.PROJ[type].box(P)) > w(S.PROJ[type].box(Q)), `${type} é maior`);
  }
});

test('Punhado: a nuvem fica no ar e soma Sono a quem atravessa; quem pula por cima escapa', () => {
  const M = match('storm', 340);
  const [, B] = M.fighters;
  steps(M, 18, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(M.projectiles.some(P => P.type === 'snoCloud'));
  const P = M.projectiles.find(q => q.type === 'snoCloud');
  B.x = P.x + P.face * 120;
  const s0 = B.snoSleep;
  steps(M, 30);
  assert.ok(B.snoSleep > s0 + 10, `somou ${B.snoSleep - s0}`);
  assert.ok(M.projectiles.some(q => q.type === 'snoCloud'), 'continua no ar');
  const M2 = match('storm', 340);
  const B2 = M2.fighters[1];
  steps(M2, 18, i => (i === 0 ? I.SPECIAL : 0));
  const Q = M2.projectiles.find(q => q.type === 'snoCloud');
  B2.x = Q.x + 120; B2.y = -560; B2.vy = 0; B2.grav = 0;
  steps(M2, 5);
  assert.equal(B2.snoSleep, 0, 'lá em cima não respira a areia');
});

test('Mariposa: lenta, teleguiada de leve; se pegar soma muito Sono; um golpe a destrói', () => {
  let M = match('storm', 500);
  let [, B] = M.fighters;
  steps(M, 18, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  const P = M.projectiles.find(q => q.type === 'snoMoth');
  assert.ok(P);
  assert.ok(Math.hypot(P.vx, P.vy) <= 320, 'lenta');
  B.y = -180; B.vy = -30; B.grav = 0; B.st = 'air';
  const vy0 = P.vy;
  steps(M, 20);
  assert.notEqual(P.vy, vy0, 'procura o alvo');
  // pega
  M = match('storm', 260); [, B] = M.fighters;
  const ev = steps(M, 90, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(ev.some(e => e.type === 'hit' && e.mv === 'snoMoth'), 'a mariposa pega');
  assert.ok(B.snoSleep >= 28, `Sono ${B.snoSleep}`);
  // destrói: a ponta de um golpe encosta nela
  M = match('storm', 500); [, B] = M.fighters;
  steps(M, 18, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  const Q = M.projectiles.find(q => q.type === 'snoMoth');
  const dead = [];
  for (let i = 0; i < 40 && !Q.dead; i++) {
    // fica longe até a hora e entra na caixa do golpe no quadro ativo
    Q.x = B.x + B.face * 320; Q.y = -320;
    const mv = B.st === 'attack' && S.CHARS.storm.moves[B.mv], h = mv && mv.hits[0], k = h ? B.mf - h.f : -1;
    if (h && k >= -1 && k < h.n - 1) { const b = S.worldBox(B, h.boxes[Math.max(0, k + 1)][0]); Q.x = b[0] + b[2] / 2; Q.y = b[1] + b[3] / 2; }
    S.stepMatch(M, [0, i === 0 ? I.HEAVY | I.LEFT : 0]);
    dead.push(...M.events.filter(e => e.type === 'snoMothDead'));
  }
  assert.equal(dead.length, 1, 'o golpe destrói a mariposa');
  assert.equal(B.snoSleep, 0, 'quem destruiu não soma Sono');
});

test('Areia que Engole: quem pisa anda devagar e soma Sono; quem pula não sente', () => {
  const M = match('storm', 300);
  const [A, B] = M.fighters;
  steps(M, 22, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const P = M.projectiles.find(q => q.type === 'snoQuick');
  assert.ok(P);
  B.x = P.x;
  const s0 = B.snoSleep;
  steps(M, 20);
  assert.ok(B.snoSleep > s0 + 4);
  assert.ok(B.moveK <= 0.6);
  B.y = -200; B.vy = 0; B.grav = 0; B.st = 'air';
  const s1 = B.snoSleep;
  steps(M, 8);
  assert.ok(B.snoSleep <= s1 + 0.01, 'no ar não soma');
  void A;
});

test('Redemoinho é anti-aéreo e invulnerável no começo', () => {
  const M = match('storm', 150);
  const [A, B] = M.fighters;
  B.y = -200; B.vy = -40; B.st = 'air';
  const ev = steps(M, 28, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.ok(hits(ev).length > 0, 'pega no ar');
  const M2 = match('storm', 100);
  steps(M2, 4, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.ok(M2.fighters[0].inv > 0);
  void A;
});

test('Sair da Vigília: invulnerável, reaparece atrás de quem está perto e tem recarga', () => {
  const M = match('storm', 200);
  const [A, B] = M.fighters;
  steps(M, 6, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(A.mv, 'SB');
  assert.ok(A.cd.SB > 100, 'recarga');
  assert.ok(A.inv > 0, 'invulnerável');
  const side0 = Math.sign(B.x - A.x);
  steps(M, 24);
  assert.notEqual(Math.sign(B.x - A.x), side0, 'do outro lado');
  steps(M, 30);
  steps(M, 8, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.notEqual(A.mv, 'SB', 'na recarga não sai');
});

test('os dez combos fluidos fecham, somam Sono e o ← termina do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  for (const first in FIN) {
    const M = S.createMatch({ p1: 'dream', p2: 'storm', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -50; B.x = 50; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK;
    const d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first]) { if (!seen) x0 = Math.sign(B.x - A.x); seen = true; }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    }
    assert.ok(seen, `${first}: não chegou em ${FIN[first]}`);
    assert.ok(n >= 3, `${FIN[first]}: só ${n} acertos`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), x0, `${FIN[first]} deveria terminar do outro lado`);
    const mv = S.CHARS.dream.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), `${FIN[first]}: precisa de multi e cancelar no supremo`);
    assert.ok(mv.hits.reduce((a, h) => a + (h.sleep || 0), 0) >= 10, `${FIN[first]}: soma Sono`);
    assert.ok(mv.ev && mv.ev.length > 0, `${FIN[first]}: tem peça`);
  }
  // nenhum combo fluido reaproveita a animação de outro
  const anims = Object.values(FIN).map(id => JSON.stringify(S.MOVES.dream[id].anim));
  assert.equal(new Set(anims).size, 10);
  const pieces = Object.values(FIN).map(id => S.MOVES.dream[id].ev.map(e => e[1]).join());
  assert.equal(new Set(pieces).size, 10, 'cada combo tem a própria peça');
});

test('supremo: cinemática completa, 250 ou mais de dano e cobra a reserva inteira', () => {
  const run = (reserve) => {
    const M = match('storm', 240);
    const [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    A.meter = 100;
    if (reserve) { A.snoRealmT = 300; B.snoDreamDmg = reserve; }
    const hp = B.hp;
    let cine = false;
    for (let i = 0; i < 700; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'deveria abrir a cinemática');
    assert.equal(B.snoDreamDmg, 0);
    assert.equal(A.snoRealmT, 0, 'o sonho acaba');
    return hp - B.hp;
  };
  const base = run(0), withReserve = run(120);
  assert.ok(base >= 250, `dano ${base}`);
  assert.ok(withReserve >= base + 100, `com reserva ${withReserve}`);
});

test('reset de round: nada do sono passa de um round para o outro', () => {
  const M = match('storm', 300);
  heavy(M);
  steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  const [A, B] = M.fighters;
  B.snoDreamDmg = 80;
  B.hp = 1;
  A.x = B.x - 100; A.face = 1;
  for (let i = 0; i < 700 && M.round === 1; i++) S.stepMatch(M, [i % 12 === 0 ? I.LIGHT : 0, 0]);
  assert.equal(M.round, 2, 'o segundo round começou');
  for (let i = 0; i < 4; i++) S.stepMatch(M, [0, 0]);
  assert.equal(A.snoRealmT, 0); assert.equal(A.snoRealmCd, 0);
  assert.equal(B.snoSleep, 0); assert.equal(B.snoDreamDmg, 0); assert.equal(B.snoNapT, 0); assert.equal(B.snoWakeT, 0);
  assert.equal(B.inDelay, 0); assert.equal(B.inQ.length, 0);
  assert.equal(A.grav, 1); assert.equal(B.grav, 1);
});

test('determinístico com o sono correndo: a mesma partida duas vezes dá o mesmo resultado', () => {
  const play = () => {
    const r = playMatch(S, { p1: 'dream', p2: 'ronin', s1: 'aggressive', s2: 'chaotic', seed: 11 });
    return JSON.stringify([r.frames, r.winner, r.M.fighters.map(F => [F.x, F.y, F.hp, F.meter, F.snoSleep, F.snoRealmT, F.snoDreamDmg])]);
  };
  assert.equal(play(), play());
});

test('partida não empaca e a IA usa a mecânica: soma Sono, faz dormir, abre o Sonhar', () => {
  const seen = {};
  for (let k = 0; k < 8; k++) {
    const r = playMatch(S, {
      p1: 'dream', p2: ['ronin', 'storm', 'hood', 'crown'][k % 4], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) if (/^sno/.test(e.type)) seen[e.type] = (seen[e.type] || 0) + 1; },
    });
    assert.equal(r.M.phase, 'matchEnd', 'a partida termina');
  }
  assert.ok(seen.snoTier > 0, 'soma Sono');
  assert.ok(seen.snoRealmOn > 0, 'abre o Sonhar');
  assert.ok(seen.snoRealmOff > 0);
});

test('espelho: o Sono de um não se confunde com o do outro', () => {
  const M = S.createMatch({ p1: 'dream', p2: 'dream', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -250; B.x = 250; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  A.snoSleep = 10; B.snoSleep = 80;
  steps(M, 24, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(A.snoRealmT > 0);
  assert.equal(B.snoRealmT, 0);
  assert.ok(B.snoSleep <= 30);
  assert.ok(A.snoSleep >= 9, 'o dele continua');
});

test('o gancho de atraso é invisível para quem não usa: sem atraso, o comando passa no mesmo quadro', () => {
  const M = S.createMatch({ p1: 'ronin', p2: 'storm', seed: 3, skipIntro: true });
  S.stepMatch(M, [0, 0]);
  S.stepMatch(M, [S.IN.LIGHT, 0]);
  assert.equal(M.fighters[0].st, 'attack');
  assert.equal(M.fighters[0].inQ.length, 0);
});

// ---------- nomes que ninguém confere em tempo de execução: som, efeito e evento que não existem somem em silêncio ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['dream', 'dream-special', 'dream-plus', 'dream-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = read('src/fx/dream.js') + read('src/fx/dream-pieces.js') + read('src/fx/dream-cine.js');
const SFX_SRC = read('src/audio/sfx-dream.js');

test('todo som, efeito de golpe, impacto e evento citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(sno\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(FX_SRC, /\[\s*'(sno\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som mvfx ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(sno\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  const evs = uniq(evLines, /\[\d+, '(sno\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(sno\w+)', o:/g));
  const cine = MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.snoLastDream'), MOVE_SRC.indexOf('// ---------- a IA'));
  const cineNames = uniq(cine, /'(snoX\w+)'/g).filter(n => n !== 'snoXSnap' || true);
  for (const n of new Set(evs)) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(sno\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of cineNames) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(sno\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('sno'));
  assert.ok(names.length > 25);
  for (const k of names) SFX[k](X, 0, 1);
});

test('nada da simulação lê apresentação', () => {
  for (const f of ['src/fighters/dream.js', 'src/moves/dream.js', 'src/moves/dream-special.js', 'src/moves/dream-plus.js', 'src/moves/dream-combos.js']) {
    const src = read(f).replace(/\/\/.*$/gm, '');
    for (const bad of ['Math.random', 'Kairos', 'Effects.', 'Date.', 'Particles.', 'Camera.']) assert.ok(!src.includes(bad), `${f} usa ${bad}`);
  }
});
