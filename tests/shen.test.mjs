// Testes de ShenHuan, o Guerreiro de Jade: o jade (começo, ganho por dano, defesa e tempo, custos e recusa), o pilar de jade
// (nasce embaixo do oponente ou à frente, erupção que lança para o lado de longe, barreira, quique uma vez por combo, racha
// com golpes e estilhaça, limite de dois, o dono atravessa, projétil do oponente se desfaz), o disco bi (ida, volta e
// ressonância), o estilhaçar com e sem pilar, o anti-aéreo, o supremo (dano e bônus por pilar), reset de round,
// determinismo e IA. No fim, as opções genéricas da parede sólida do motor (ownerPass, bounce, pushSide). Dentro do
// próprio pilar ele não está protegido; o fecho de LCF/KCF com o quique gasto joga o oponente por cima do pilar.
// Rodar: node --test tests/shen.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const PILLAR_W = 72;

function match(p2 = 'storm', ax = -55, bx = 55) {
  const M = S.createMatch({ p1: 'shen', p2, seed: 3, skipIntro: true });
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
const hitsBy = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const pillars = M => M.projectiles.filter(P => P.type === 'shnPillar' && !P.dead);
// pilar já de pé (sem aviso, já subido) em x
function pillar(M, x) {
  const [A, B] = M.fighters;
  const P = S.spawnProjectile(M, A, B, 'shnPillar', { x, warn: 0 });
  P.t = 40;
  return P;
}
const spent = (ev, why) => ev.filter(e => e.type === 'shnJadeSpend' && (!why || e.why === why)).reduce((s, e) => s + e.n, 0);
function settle(M, n = 90) { const A = M.fighters[0]; for (let i = 0; i < n && A.st !== 'idle'; i++) S.stepMatch(M, [0, 0]); }

// ---------- o jade ----------
test('o round começa com 50 de jade e sem pilares', () => {
  const M = match();
  assert.ok(Math.abs(M.fighters[0].shnJade - 50) < 0.1);
  assert.equal(pillars(M).length, 0);
});

test('o jade enche pelo dano dado, ao defender e devagar com o tempo, sem passar de 100', () => {
  let M = match('storm', -55, 55);
  let [A, B] = M.fighters;
  const j0 = A.shnJade;
  const ev = steps(M, 24, i => (i === 0 ? I.LIGHT : 0));
  const dmg = hitsBy(ev).reduce((s, e) => s + e.dmg, 0);
  assert.ok(dmg > 0, 'acertou');
  const gain = A.shnJade - j0;
  assert.ok(gain >= dmg * 0.22 - 0.01 && gain <= dmg * 0.22 + 1.5, `ganho ${gain.toFixed(2)} por ${dmg} de dano`);
  // defendendo
  M = match('storm', -60, 60); [A, B] = M.fighters;
  steps(M, 3, I.BLOCK);
  const j1 = A.shnJade;
  const ev2 = steps(M, 30, I.BLOCK, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(ev2.some(e => e.type === 'block' && e.slot === 0), 'defendeu');
  assert.ok(ev2.some(e => e.type === 'shnAbsorb' && e.n === 5));
  assert.ok(A.shnJade - j1 >= 5, `defesa ${A.shnJade - j1}`);
  // o tempo
  M = match('storm', -300, 300); [A] = M.fighters;
  const j2 = A.shnJade;
  steps(M, 100);
  assert.ok(Math.abs(A.shnJade - j2 - 3) < 0.05, `tempo ${A.shnJade - j2}`);
  A.shnJade = 99.5;
  const ev3 = steps(M, 40);
  assert.equal(A.shnJade, 100);
  assert.equal(ev3.filter(e => e.type === 'shnJadeFull').length, 1);
  void B;
});

test('custos: meia-lua 10, disco 20, pilar 35, estilhaçar 20 sem pilar e 0 com, dragão de graça, aéreos 8', () => {
  const cost = (input, setup) => {
    const M = match('storm', -400, 400);
    const A = M.fighters[0];
    if (setup) setup(M);
    A.shnJade = 100;
    const ev = steps(M, 50, input);
    return { n: spent(ev), A, ev };
  };
  assert.equal(cost(i => (i === 0 ? I.SPECIAL : 0)).n, 10);
  assert.equal(cost(i => (i === 0 ? I.SPECIAL | I.RIGHT : 0)).n, 20);
  assert.equal(cost(i => (i === 0 ? I.SPECIAL | I.DOWN : 0)).n, 35);
  assert.equal(cost(i => (i === 0 ? I.SPECIAL | I.LEFT : 0)).n, 20);
  assert.equal(cost(i => (i === 0 ? I.SPECIAL | I.LEFT : 0), M => pillar(M, -150)).n, 0);
  const su = cost(i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.equal(su.n, 0);
  assert.ok(su.ev.some(e => e.type === 'move' && e.slot === 0 && e.id === 'SU'));
  // no ar: pula e solta as placas / a queda
  const js = cost(i => (i < 3 ? I.UP : i === 12 ? I.SPECIAL : 0));
  assert.ok(js.ev.some(e => e.type === 'move' && e.id === 'JS'), 'placas cadentes');
  assert.equal(js.n, 8);
  const jsd = cost(i => (i < 3 ? I.UP : i === 12 ? I.SPECIAL | I.DOWN : i > 12 ? I.DOWN : 0));
  assert.ok(jsd.ev.some(e => e.type === 'move' && e.id === 'JSD'), 'queda do general');
  assert.equal(jsd.n, 8);
});

test('sem jade o especial não sai e a recusa aparece (com quanto falta)', () => {
  const M = match('storm', -300, 300);
  const A = M.fighters[0];
  A.shnJade = 4;
  const ev = steps(M, 8, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.notEqual(A.mv, 'SD');
  const d = ev.find(e => e.type === 'shnDeny');
  assert.ok(d, 'recusa');
  assert.equal(d.need, 35);
  assert.equal(d.have, 4);
  assert.equal(pillars(M).length, 0);
  // o dragão é de graça: sai mesmo sem jade
  settle(M); steps(M, 30);
  A.shnJade = 0;
  const ev2 = steps(M, 10, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.ok(ev2.some(e => e.type === 'move' && e.id === 'SU'));
  assert.ok(!ev2.some(e => e.type === 'shnDeny'));
});

// ---------- o pilar ----------
test('pilar: nasce embaixo do oponente (aviso antes), a erupção lança e ele cai do lado de longe', () => {
  const M = match('storm', -100, 150);
  const [A, B] = M.fighters;
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const mark = ev.find(e => e.type === 'shnPillarMark');
  assert.ok(mark, 'a rachadura de aviso');
  assert.ok(Math.abs(mark.px - 150) < 4, `nasce embaixo dele: ${mark.px}`);
  assert.ok(!hitsBy(ev).length, 'o aviso não machuca');
  const ev2 = steps(M, 14);
  assert.ok(ev2.some(e => e.type === 'shnPillarRise'));
  const h = hitsBy(ev2);
  assert.equal(h.length, 1, 'a erupção acerta');
  assert.equal(B.st, 'juggle');
  const P = pillars(M)[0];
  steps(M, 80);
  assert.ok(B.x > P.x + PILLAR_W / 2, `caiu do lado de longe: ${B.x} (pilar em ${P.x})`);
  assert.ok(B.y >= -2, 'no chão');
  void A;
});

test('pilar: longe, ele sobe à frente de ShenHuan; a erupção é bloqueável', () => {
  let M = match('storm', -400, 300);
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const mark = ev.find(e => e.type === 'shnPillarMark');
  assert.ok(Math.abs(mark.px - (-400 + 240)) < 4, `à frente: ${mark.px}`);
  M = match('storm', -100, 150);
  steps(M, 3, 0, I.BLOCK);
  const ev2 = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0), I.BLOCK);
  assert.ok(ev2.some(e => e.type === 'block' && e.slot === 1), 'bloqueou a erupção');
  assert.ok(!hitsBy(ev2).length);
});

test('barreira: o oponente não atravessa andando, mas passa pulando por cima', () => {
  let M = match('storm', -420, 160);
  let [, B] = M.fighters;
  const P = pillar(M, 0);
  steps(M, 120, 0, I.LEFT);
  assert.ok(B.x >= P.x + PILLAR_W / 2, `parou no pilar: ${B.x}`);
  M = match('storm', -420, 110); [, B] = M.fighters;
  const P2 = pillar(M, 0);
  steps(M, 100, 0, i => (i < 4 ? I.UP | I.LEFT : I.LEFT));
  assert.ok(B.x < P2.x - PILLAR_W / 2, `pulou por cima: ${B.x}`);
});

test('o dono atravessa o próprio pilar (e o oponente não)', () => {
  const M = match('storm', -200, 420);
  const A = M.fighters[0];
  const P = pillar(M, -60);
  steps(M, 70, I.RIGHT);
  assert.ok(A.x > P.x + PILLAR_W / 2, `atravessou: ${A.x}`);
});

test('quique: o arremessado com wb quica no pilar (uma vez por combo), evento com a face do pilar, e o pilar racha', () => {
  const M = match('storm', -160, -40);
  const [A, B] = M.fighters;
  const P = pillar(M, 75);
  S.startMoveForTest(M, A, 'HF');
  const ev = steps(M, 40);
  assert.ok(hitsBy(ev).length >= 1, 'acertou');
  const wb = ev.filter(e => e.type === 'wallBounce');
  assert.equal(wb.length, 1, 'um quique');
  assert.equal(wb[0].ptype, 'shnPillar');
  assert.equal(Math.round(wb[0].wx), P.x - PILLAR_W / 2, 'na face do pilar');
  assert.ok(B.wbUsed, 'gastou o quique do combo');
  assert.equal(P.hp, 2, 'rachou');
  assert.ok(ev.some(e => e.type === 'wallHit' && e.ptype === 'shnPillar'));
  assert.ok(B.x < P.x, 'voltou do pilar');
});

test('golpes do oponente racham o pilar; na terceira rachadura ele estilhaça', () => {
  const M = match('storm', -420, 120);
  const [, B] = M.fighters;
  const P = pillar(M, 0);
  const ev = steps(M, 150, 0, i => (i % 40 === 0 && i < 120 ? I.HEAVY : 0));
  const cracks = ev.filter(e => e.type === 'wallHit' && e.ptype === 'shnPillar' && e.attacker === 1);
  assert.equal(cracks.length, 3, `rachaduras: ${cracks.length}`);
  assert.ok(ev.some(e => e.type === 'projEnd' && e.ptype === 'shnPillar' && e.why === 'break'));
  assert.ok(P.dead);
  assert.ok(!hitsBy(ev, 1).length, 'o pilar segurou os golpes');
  void B;
});

test('dentro do próprio pilar ele não está protegido: o golpe mirado nele entra; atrás do pilar, o pilar segura', () => {
  // dentro: o pilar não absorve, o golpe acerta ShenHuan e o pilar não racha
  let M = match('storm', 0, 110);
  let [A, B] = M.fighters;
  let P = pillar(M, 0);
  A.x = 0; B.x = 110; B.face = -1;
  S.startMoveForTest(M, B, 'H');
  let ev = steps(M, 40);
  assert.ok(hitsBy(ev, 1).length >= 1, 'o golpe entrou nele');
  assert.ok(!ev.some(e => e.type === 'wallHit' && e.attacker === 1), 'o pilar não absorveu');
  assert.equal(P.hp, 3);
  // atrás (fora do pilar): o mesmo golpe bate no pilar
  M = match('storm', -110, 110); [A, B] = M.fighters;
  P = pillar(M, 0);
  A.x = -110; B.x = 110; B.face = -1;
  S.startMoveForTest(M, B, 'H');
  ev = steps(M, 40);
  assert.ok(!hitsBy(ev, 1).length, 'atrás do pilar ele está protegido');
  assert.ok(ev.some(e => e.type === 'wallHit' && e.attacker === 1), 'o pilar segurou e rachou');
  void A;
});

test('dentro do próprio pilar o projétil do oponente chega nele', () => {
  // versão final: o especial do gelo refeito não é projétil; o ofuda do Exorcista é o tiro reto do teste
  const M = match('exorcist', 0, 420);
  const A = M.fighters[0];
  const P = pillar(M, 0);
  A.x = 0;
  const ev = steps(M, 80, 0, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(hitsBy(ev, 1).length >= 1, 'acertou');
  assert.ok(!ev.some(e => e.type === 'projEnd' && e.why === 'blocked'), 'o pilar não o desfez');
  assert.equal(P.hp, 3);
});

test('com o quique já gasto no pilar, o fecho de LCF e KCF joga o oponente por cima do pilar para o outro lado', () => {
  for (const [want, first, bit] of [['LCF', 'LF', I.LIGHT], ['KCF', 'KF', I.KICK]]) {
    const M = match('storm', -50, 50);
    const [A, B] = M.fighters;
    const P = pillar(M, 240);
    let seen = false, bounces = 0;
    for (let i = 0; i < 240; i++) {
      S.stepMatch(M, [A.mv === want ? 0 : I.RIGHT | (i % 3 === 0 ? bit : 0), 0]);
      if (A.mv === want) seen = true;
      bounces += M.events.filter(e => e.type === 'wallBounce').length;
      if (seen && A.mv !== want && B.y >= -2 && B.st !== 'juggle') break;
    }
    assert.ok(seen, want);
    assert.equal(bounces, 1, `${want}: um quique`);
    assert.ok(B.x > P.x + PILLAR_W / 2, `${want}: caiu do outro lado (${Math.round(B.x)}, pilar em ${P.x})`);
    void first;
  }
});

test('o projétil do oponente se desfaz no pilar (e racha)', () => {
  // versão final: o especial do gelo refeito não é projétil; o ofuda do Exorcista é o tiro reto do teste
  const M = match('exorcist', -420, 300);
  const P = pillar(M, 0);
  const ev = steps(M, 80, 0, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'projEnd' && e.why === 'blocked' && e.ptype !== 'shnPillar'), 'desfez');
  assert.ok(!hitsBy(ev, 1).length);
  assert.ok(P.hp < 3);
});

test('até dois pilares: o terceiro desfaz o mais velho; o novo perto de um velho o substitui', () => {
  const M = match('storm', -420, 420);
  const [A, B] = M.fighters;
  const P1 = pillar(M, -200), P2 = pillar(M, 0);
  const ev = steps(M, 1);
  const P3 = pillar(M, 200);
  const ev2 = steps(M, 1);
  void ev; void ev2;
  assert.ok(P1.dead, 'o mais velho saiu');
  assert.ok(!P2.dead && !P3.dead);
  assert.equal(pillars(M).length, 2);
  // pelo golpe: perto de um pilar dele, o novo desfaz o velho do lugar
  A.shnJade = 100; A.x = -300; B.x = 30;
  const ev3 = steps(M, 24, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev3.some(e => e.type === 'projEnd' && e.ptype === 'shnPillar' && e.why === 'replace'));
  assert.ok(pillars(M).length <= 2);
});

test('os pilares somem depois do tempo de pé', () => {
  const M = match('storm', -420, 420);
  const A = M.fighters[0];
  A.shnJade = 100;
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'shnPillarMark'));
  const ev2 = steps(M, 330);
  assert.ok(ev2.some(e => e.type === 'shnPillarSink'));
  assert.ok(ev2.some(e => e.type === 'projEnd' && e.ptype === 'shnPillar' && e.why === 'life'));
  assert.equal(pillars(M).length, 0);
});

// ---------- disco bi, meia-lua e ressonância ----------
test('disco bi: acerta na ida e na volta e volta para a mão', () => {
  const M = match('storm', -300, 20);
  const ev = steps(M, 150, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(ev.some(e => e.type === 'shnDiscTurn'), 'virou');
  assert.ok(ev.some(e => e.type === 'shnDiscCatch'), 'voltou para a mão');
  assert.equal(hitsBy(ev).length, 2, 'ida e volta');
});

test('ressonância: o disco que atravessa um pilar dele fica mais rápido e mais forte, e o pilar soa', () => {
  const base = (() => {
    const M = match('storm', -300, 200);
    return hitsBy(steps(M, 60, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0)))[0];
  })();
  const M = match('storm', -300, 200);
  const P = pillar(M, -100);
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  const res = ev.find(e => e.type === 'shnResonate');
  assert.ok(res, 'ressoou');
  assert.equal(res.pillar, P.id);
  assert.equal(res.ptype, 'shnDisc');
  const h = hitsBy(ev)[0];
  assert.ok(h && base, 'os dois acertaram');
  assert.ok(h.dmg >= Math.round(base.dmg * 1.4), `ressoado ${h.dmg} contra ${base.dmg}`);
  assert.ok(ev.indexOf(ev.find(e => e.type === 'hit')) > -1 && P.hp === 3, 'o próprio jade não racha o pilar');
});

test('a meia-lua também ressoa atravessando o pilar; sem pilar, segue reta', () => {
  let M = match('storm', -300, 200);
  const ev0 = steps(M, 50, i => (i === 0 ? I.SPECIAL : 0));
  const h0 = hitsBy(ev0)[0];
  assert.ok(h0, 'acertou');
  assert.ok(!ev0.some(e => e.type === 'shnResonate'));
  M = match('storm', -300, 200);
  pillar(M, -80);
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'shnResonate' && e.ptype === 'shnCrescent'));
  assert.ok(hitsBy(ev)[0].dmg > h0.dmg);
});

// ---------- estilhaçar ----------
test('estilhaçar com pilar: o mais perto explode num leque de lascas contra o oponente, de graça', () => {
  const M = match('storm', -150, 250);
  const A = M.fighters[0];
  const far = pillar(M, -400 + 0), near = pillar(M, 60);
  A.shnJade = 40;
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  const sh = ev.find(e => e.type === 'shnShatter');
  assert.ok(sh, 'estilhaçou');
  assert.equal(sh.id, near.id, 'o mais perto');
  assert.ok(near.dead && !far.dead);
  assert.ok(ev.some(e => e.type === 'projEnd' && e.why === 'shatter'));
  assert.ok(hitsBy(ev).length >= 2, `lascas: ${hitsBy(ev).length}`);
  assert.equal(spent(ev), 0);
});

test('estilhaçar sem pilar: espinhos curtos à frente que custam 20 (baixo)', () => {
  const M = match('storm', -100, 60);
  const A = M.fighters[0];
  A.shnJade = 40;
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev.some(e => e.type === 'shnSpikes'));
  assert.equal(spent(ev), 20);
  assert.ok(hitsBy(ev).length >= 1);
  assert.equal(S.PROJ.shnSpikeBurst.hit.h, 'low');
});

// ---------- dragão de jade ----------
test('dragão de jade: invulnerável no começo, dois acertos', () => {
  const M = match('storm', -50, 60);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SU');
  S.startMoveForTest(M, B, 'L1');
  const ev = steps(M, 40);
  assert.equal(hitsBy(ev, 1).length, 0, 'o golpe dele passou pela invulnerabilidade');
  assert.equal(hitsBy(ev).length, 2, 'dois acertos');
  assert.equal(JSON.stringify(S.CHARS.shen.moves.SU.inv), '[1,10]');
});

// ---------- supremo ----------
test('supremo: 宁为玉碎 tira pelo menos 250; cada pilar de pé no começo soma e é absorvido pela gaiola', () => {
  const run = n => {
    const M = match('storm', -130, 130);
    const [A, B] = M.fighters;
    A.meter = 100;
    const ps = [];
    if (n > 0) ps.push(pillar(M, -420));
    if (n > 1) ps.push(pillar(M, 420));
    const ev = steps(M, 460, i => (i === 0 ? I.SUPER : 0));
    return { M, A, B, ev, ps, dmg: B.hpMax - B.hp };
  };
  const r0 = run(0);
  assert.ok(r0.ev.some(e => e.type === 'cineStart' && e.id === 'shnJade'));
  assert.ok(r0.ev.some(e => e.type === 'shnXStart' && e.bonus === 0));
  assert.ok(r0.dmg >= 250, `dano ${r0.dmg}`);
  const r2 = run(2);
  assert.ok(r2.ev.some(e => e.type === 'cineStart' && e.id === 'shnJade2'));
  const ab = r2.ev.find(e => e.type === 'shnXAbsorb');
  assert.ok(ab && ab.n === 2, 'absorveu os dois');
  assert.ok(r2.ps.every(P => P.dead));
  assert.ok(r2.dmg >= r0.dmg + 30, `com dois pilares ${r2.dmg}, sem ${r0.dmg}`);
  const r1 = run(1);
  assert.ok(r1.ev.some(e => e.type === 'cineStart' && e.id === 'shnJade1'));
  assert.ok(r1.dmg > r0.dmg && r1.dmg < r2.dmg);
});

// ---------- round, determinismo, IA ----------
test('round novo: o jade volta a 50 e não sobra pilar', () => {
  let rounds = 0;
  const r = playMatch(S, {
    p1: 'shen', p2: 'storm', s1: 'aggressive', s2: 'aggressive', seed: 6,
    onFrame(M) {
      const A = M.fighters[0];
      if (M.phase === 'fight' && M.phaseT === 2) {
        rounds++;
        assert.ok(Math.abs(A.shnJade - 50) < 1, `round ${M.round}: ${A.shnJade}`);
        assert.equal(pillars(M).length, 0);
      }
      assert.ok(A.shnJade >= 0 && A.shnJade <= 100);
      assert.ok(pillars(M).length <= 2);
    },
  });
  assert.equal(r.M.phase, 'matchEnd');
  assert.ok(rounds >= 2);
});

test('determinismo: a mesma partida dá o mesmo resultado', () => {
  const a = playMatch(S, { p1: 'shen', p2: 'tide', s1: 'chaotic', s2: 'aggressive', seed: 21 });
  const b = playMatch(S, { p1: 'shen', p2: 'tide', s1: 'chaotic', s2: 'aggressive', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.equal(a.M.fighters[0].hp, b.M.fighters[0].hp);
  assert.equal(a.M.fighters[0].shnJade, b.M.fighters[0].shnJade);
});

test('a IA usa a muralha: pilar, disco, dragão e estilhaçar aparecem, e combos fluidos', () => {
  const used = {};
  // versão final: rivais estáveis no lugar do Rōnin e do monge refeitos
  for (const [p2, seed] of [['storm', 2], ['tide', 5], ['koi', 8], ['reaper', 11]]) {
    const r = playMatch(S, { p1: 'shen', p2, s1: seed % 2 ? 'aggressive' : 'chaotic', s2: 'defensive', seed });
    for (const k in r.counts.moves) if (k.startsWith('shen.')) used[k.slice(5)] = (used[k.slice(5)] || 0) + r.counts.moves[k];
  }
  for (const id of ['SD', 'SF', 'SU', 'SB']) assert.ok(used[id] > 0, `a IA não usou ${id}: ${JSON.stringify(used)}`);
  assert.ok(Object.keys(used).filter(k => ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'].includes(k)).length >= 3, 'combos fluidos');
});

// ---------- motor: as opções genéricas da parede sólida ----------
// uma parede de teste (sem desenho) para medir solidPush sem depender de personagem
function testWall(extra) {
  return Object.assign({
    life: 600, hits: 1, solid: true, wallHp: 3, noReflect: true,
    hit: { dmg: 1, stun: 1, kb: [0, 0], h: 'mid' },
    init(M, P, F, O, o) { P.x = o.x; P.y = 0; },
    step() {},
    box(P) { return [P.x - 30, -160, 60, 160]; },
    active() { return false; },
  }, extra);
}
function wallMatch(type, def, wx) {
  S.PROJ[type] = def;
  const M = S.createMatch({ p1: 'storm', p2: 'monk', seed: 4, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -400; B.x = 400; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  const P = S.spawnProjectile(M, A, B, type, { x: wx });
  return { M, A, B, P };
}

test('motor: parede sólida sem as opções novas empurra os dois (inclusive o dono) pelo lado do centro', () => {
  const { M, A, B, P } = wallMatch('tstWallPlain', testWall(), 0);
  A.x = -10;
  steps(M, 1);
  assert.ok(A.x <= P.x - 30, `dono empurrado: ${A.x}`);
  A.x = -400; B.x = 12;
  steps(M, 1);
  assert.ok(B.x >= P.x + 30, `oponente empurrado: ${B.x}`);
  // sem `bounce`, quem vem arremessado não quica
  B.x = 120; B.st = 'juggle'; B.wb = true; B.wbUsed = false; B.vx = -900; B.vy = -200; B.stunT = 30;
  const ev = steps(M, 12);
  assert.ok(!ev.some(e => e.type === 'wallBounce'));
});

test('motor: ownerPass deixa o dono atravessar; o oponente continua barrado', () => {
  const { M, A, B, P } = wallMatch('tstWallOwner', testWall({ ownerPass: true }), 0);
  A.x = -6;
  steps(M, 1);
  assert.equal(A.x, -6, 'o dono fica onde está');
  A.x = -400; B.x = 8;
  steps(M, 1);
  assert.ok(B.x >= P.x + 30, `oponente barrado: ${B.x}`);
});

test('motor: parede com ownerPass não protege o dono que está dentro dela; fora, protege', () => {
  const { M, A, B, P } = wallMatch('tstWallOpen', testWall({ ownerPass: true }), 0);
  A.x = 0; B.x = 100; B.face = -1; A.face = 1;
  S.startMoveForTest(M, B, 'H');
  let ev = steps(M, 40);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 1), 'dentro: o golpe entra');
  assert.equal(P.hp, 3);
  steps(M, 60);
  A.x = -110; B.x = 100; B.face = -1; A.st = 'idle';
  S.startMoveForTest(M, B, 'H');
  ev = steps(M, 40);
  assert.ok(!ev.some(e => e.type === 'hit' && e.slot === 1), 'fora: a parede segura');
  assert.ok(ev.some(e => e.type === 'wallHit'));
});

test('motor: bounce quica o arremessado com wb uma vez (wbUsed), com wallSplat, evento com wx/ptype e racha a parede', () => {
  const { M, B, P } = wallMatch('tstWallBounce', testWall({ ownerPass: true, bounce: true }), 0);
  B.x = 90; B.st = 'juggle'; B.wb = true; B.wbUsed = false; B.vx = -900; B.vy = -100; B.y = -60; B.stunT = 40;
  const ev = steps(M, 10);
  const wb = ev.filter(e => e.type === 'wallBounce');
  assert.equal(wb.length, 1);
  assert.equal(wb[0].ptype, 'tstWallBounce');
  assert.equal(wb[0].wx, P.x + 30, 'a face direita da parede');
  assert.equal(wb[0].pid, P.id);
  assert.ok(B.wbUsed && !B.wb);
  assert.ok(B.vx > 0, 'voltou');
  assert.equal(B.anim, 'wallSplat');
  assert.equal(P.hp, 2);
  // uma vez por combo: de novo contra a parede, já sem quique
  B.x = 90; B.vx = -900; B.wb = true;
  const ev2 = steps(M, 8);
  assert.ok(!ev2.some(e => e.type === 'wallBounce'));
});

test('motor: pushSide escolhe para que lado o corpo sai', () => {
  const { M, B, P } = wallMatch('tstWallSide', testWall({ pushSide: () => 1 }), 0);
  B.x = -12;                    // à esquerda do centro: sem pushSide sairia pela esquerda
  steps(M, 1);
  assert.ok(B.x >= P.x + 30, `saiu pela direita: ${B.x}`);
});

test('motor: as paredes sólidas que já existiam não usam as opções novas (o comportamento delas não muda)', () => {
  for (const [id, def] of Object.entries(S.PROJ)) {
    if (!def.solid || id === 'shnPillar' || id.startsWith('tstWall')) continue;
    assert.ok(!def.ownerPass && !def.bounce && !def.pushSide, `${id} usa opção nova`);
  }
});
