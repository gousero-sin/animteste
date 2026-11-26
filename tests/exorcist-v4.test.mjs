// Testes do Monge Exorcista no motor 4.0: o corpo e o tecido do Kairos, o rito em três tempos (selar, expulsar, aprisionar
// ou recuperar), as argolas e os dez combos fluidos. Rodar: node --test tests/exorcist-v4.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, playMatch, simFiles } from './harness.mjs';

const S = loadSim();
const I = S.IN, C = S.CHARS.exorcist;
const FLUIDS = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const SEAL_MIDWAY = ['LC', 'LCD', 'LCB', 'KCU'];
const CAPTURE_DMG = 52, X_RING_BONUS = 24, SOUL_MULT = 1.1;

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'exorcist', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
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
const spirit = M => M.projectiles.find(P => !P.dead && P.type === 'exSpirit');
const kinds = (M, t) => M.projectiles.filter(P => !P.dead && P.type === t);
const idle = F => { F.mv = null; F.st = 'idle'; F.stunT = 0; F.vx = 0; F.vy = 0; F.y = 0; };
// sela o oponente e arranca a alma com o giro do L3
function expel(M) {
  const [A, B] = M.fighters;
  B.sealT = 300;
  S.startMoveForTest(M, A, 'L3');
  const ev = steps(M, 20);
  assert.ok(ev.some(e => e.type === 'exExpel'), 'o giro deveria arrancar a alma de quem está selado');
  assert.ok(spirit(M), 'a alma deveria estar solta');
  return ev;
}
const hold = (M, n) => steps(M, n, 0, 0);

test('identidade: motor 4, sem número de motor no texto, a mecânica no desc', () => {
  assert.equal(C.engine, 4);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.match(C.desc, /alma/i);
  assert.equal(C.R.weapon, 'shakujo');
  assert.ok(C.look.cloth.length >= 4, 'manto, saia, talismãs e mangas têm física');
});

test('todo especial e o supremo têm desc curto para a lista de golpes', () => {
  for (const id of ['SN', 'SF', 'SU', 'SD', 'SB', 'JS', 'JSD', 'X']) {
    assert.ok(C.moves[id].desc, `${id} sem desc`);
    assert.ok(C.moves[id].desc.length <= 90, `${id}: desc longo demais (${C.moves[id].desc.length})`);
  }
});

test('a vista real é a do Kairos: corpo próprio, tecido e aparelho, sem NaN em nenhum combo fluido', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view)\.js/.test(f));
  const code = [...simFiles(), ...views].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, createMatch, stepMatch, startMove, makeFighterView, FighterViewV4, KairosBody, CHARS })`, vm.createContext({ console }));
  K.buildRoster();
  for (const id of FLUIDS) {
    const M = K.createMatch({ p1: 'exorcist', p2: 'storm', seed: 5, skipIntro: true });
    const F = M.fighters[0]; F.x = -55; M.fighters[1].x = 55;
    const view = K.makeFighterView(F, 0);
    assert.ok(view instanceof K.FighterViewV4 && view.body instanceof K.KairosBody, 'vista do motor 4');
    K.startMove(M, F, id, 0);
    for (let i = 0; i < 90; i++) {
      K.stepMatch(M, [0, 0]);
      view.step(F, M.hitstop > 0);
      for (const n of ['hip', 'neck', 'head', 'hF', 'tip', 'butt']) assert.ok(view.S[n].every(Number.isFinite), `${id}: ${n} inválido no quadro ${i}`);
      assert.ok(view.cloths.every(cl => Number.isFinite(cl.x[0])), `${id}: tecido inválido`);
    }
  }
});

test('os dez combos fluidos terminam em expulsar, arremesso forte e emenda no supremo', () => {
  for (const id of FLUIDS) {
    const mv = C.moves[id], last = mv.hits[mv.hits.length - 1];
    assert.ok(mv.multi && mv.cancel.includes('X'), `${id}: combo fluido`);
    assert.equal(last.expel, true, `${id}: o último golpe expulsa`);
    assert.equal(last.big, 2, `${id}: o último golpe é forte`);
  }
});

test('coreografia própria: nenhum combo repete a sequência de poses de outro', () => {
  const seq = id => C.moves[id].anim.map(k => (typeof k[1] === 'string' ? k[1] : k[1].p || '')).join('>');
  const all = FLUIDS.map(seq);
  assert.equal(new Set(all).size, FLUIDS.length);
});

test('quatro combos trazem o tapa do talismã no meio e por isso arrancam a alma sozinhos', () => {
  for (const id of SEAL_MIDWAY) {
    const M = match();
    S.startMoveForTest(M, M.fighters[0], id);
    const ev = steps(M, 200);
    assert.ok(ev.some(e => e.type === 'seal'), `${id} deveria selar no meio`);
    assert.ok(ev.some(e => e.type === 'exExpel'), `${id} deveria arrancar a alma no fim`);
  }
  for (const id of FLUIDS.filter(i => !SEAL_MIDWAY.includes(i))) {
    const M = match();
    S.startMoveForTest(M, M.fighters[0], id);
    const ev = steps(M, 200);
    assert.ok(!ev.some(e => e.type === 'exExpel'), `${id}: sem selo prévio não arranca`);
    assert.ok(ev.some(e => e.type === 'seal'), `${id}: sem selo prévio, sela`);
    const M2 = match();
    M2.fighters[1].sealT = 400;
    S.startMoveForTest(M2, M2.fighters[0], id);
    assert.ok(steps(M2, 200).some(e => e.type === 'exExpel'), `${id}: com selo prévio, arranca`);
  }
});

test('o martelo do chão e o machado cravam mesmo: o oponente quica no chão', () => {
  for (const id of ['LCD', 'KCD']) {
    const M = match();
    S.startMoveForTest(M, M.fighters[0], id);
    const ev = steps(M, 90);
    assert.ok(ev.some(e => e.type === 'groundBounce'), `${id} deveria quicar`);
  }
});

test('expulsar em quem não está selado só sela; golpe bloqueado não faz nada', () => {
  let M = match();
  S.startMoveForTest(M, M.fighters[0], 'L3');
  const ev = steps(M, 20);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o giro deveria acertar');
  assert.ok(M.fighters[1].sealT > 0, 'sela');
  assert.ok(!spirit(M), 'sem alma solta');
  M = match();
  M.fighters[1].sealT = 200;
  steps(M, 3, 0, I.BLOCK);
  S.startMoveForTest(M, M.fighters[0], 'L3');
  assert.ok(steps(M, 20, 0, I.BLOCK).some(e => e.type === 'block'), 'deveria bloquear');
  assert.ok(!spirit(M), 'bloqueado não expulsa');
});

test('com a alma solta o selo não acaba, e o especial recusado avisa', () => {
  const M = match();
  expel(M);
  const B = M.fighters[1];
  B.x = 700; M.fighters[0].x = -700; // o dono longe da alma
  idle(B);
  const P = spirit(M); P.x = -300;
  for (let i = 0; i < 200; i++) {
    steps(M, 1);
    assert.ok(B.sealT > 0, `o selo acabou no quadro ${i}`);
  }
  const ev = steps(M, 4, 0, I.SPECIAL);
  assert.ok(ev.some(e => e.type === 'exDeny'), 'o especial selado avisa');
  assert.ok(!B.mv || !S.CHARS.storm.moves[B.mv].special, 'selado não solta especial');
});

test('o dono encosta na alma: ela volta e o selo vai embora, sem argola para o monge', () => {
  const M = match();
  expel(M);
  const [A, B] = M.fighters, P = spirit(M);
  hold(M, 30);
  idle(B); B.x = P.x + 30; B.y = 0;
  const ev = hold(M, 2);
  assert.ok(ev.some(e => e.type === 'exBack' && e.why === 'touch'), 'deveria voltar');
  assert.equal(B.sealT, 0, 'o selo vai junto');
  assert.ok(!spirit(M));
  assert.equal(A.exRing || 0, 0);
  assert.ok(A.exCd > 0, 'recarga de expulsar');
});

test('apanhando ele não recupera, e a alma ainda saindo não pode ser pega', () => {
  const M = match();
  expel(M);
  const B = M.fighters[1], P = spirit(M);
  B.st = 'hitstun'; B.stunT = 60; B.sf = 0; B.x = P.x; B.y = 0;
  assert.ok(!hold(M, 1).some(e => e.type === 'exBack'), 'quem está apanhando não encosta');
  const M2 = match();
  M2.fighters[1].sealT = 200;
  S.startMoveForTest(M2, M2.fighters[0], 'L3');
  steps(M2, 12);
  const Q = spirit(M2);
  assert.ok(Q && Q.t < 24, 'a alma acabou de sair');
  S.spawnProjectile(M2, M2.fighters[0], M2.fighters[1], 'ofuda', {}).x = Q.x;
  assert.ok(!steps(M2, 1).some(e => e.type === 'exCapture'), 'ainda não pode ser presa');
});

test('o talismã pega a alma: argola, golpe sem bloqueio, selo novo e medidor arrancado', () => {
  const M = match('storm', 500);
  const [A, B] = M.fighters;
  B.sealT = 300; A.x = B.x - 100;
  expel(M);
  hold(M, 12);
  idle(A); idle(B);
  B.x = 900; B.meter = 60; A.x = 0; A.face = 1;
  const P = spirit(M); P.x = 180; P.y = -170;
  const hp0 = B.hp, m0 = A.meter;
  S.startMoveForTest(M, A, 'SN');
  const ev = steps(M, 26, 0, I.BLOCK);
  assert.ok(ev.some(e => e.type === 'exCapture' && e.rings === 1), 'deveria prender');
  assert.equal(A.exRing, 1);
  assert.ok(!spirit(M));
  assert.equal(B.hp, hp0 - CAPTURE_DMG, 'dano sem bloqueio nem escalonamento');
  assert.ok(B.meter < 50, `medidor arrancado (${B.meter})`);
  assert.ok(A.meter > m0, 'o monge ganha medidor');
  assert.ok(B.sealT > 60, 'selo novo');
});

test('o rosário, o pilar, a barreira e o círculo também pegam a alma', () => {
  for (const id of ['SF', 'SU', 'SD', 'SB']) {
    const M = match('storm', 500);
    const [A, B] = M.fighters;
    B.sealT = 300; A.x = B.x - 100;
    expel(M);
    hold(M, 12);
    idle(A); idle(B);
    B.x = 900; A.x = 0; A.face = 1;
    const P = spirit(M);
    P.x = id === 'SF' ? 200 : 60; P.y = -170;
    S.startMoveForTest(M, A, id);
    const ev = steps(M, 26);
    assert.ok(ev.some(e => e.type === 'exCapture'), `${id} deveria prender a alma`);
  }
});

test('a recarga impede arrancar de novo logo em seguida, e no máximo três argolas', () => {
  const M = match();
  const [A, B] = M.fighters;
  A.exCd = 100; B.sealT = 200;
  S.startMoveForTest(M, A, 'L3');
  steps(M, 20);
  assert.ok(!spirit(M), 'em recarga só sela');
  const M2 = match('storm', 500);
  M2.fighters[0].exRing = 3; M2.fighters[0].x = 200; M2.fighters[1].x = 300; M2.fighters[1].sealT = 300;
  expel(M2);
  hold(M2, 12);
  const [A2, B2] = M2.fighters;
  idle(A2); idle(B2); B2.x = 900; A2.x = 0; A2.face = 1;
  const P = spirit(M2); P.x = 60; P.y = -170;
  S.startMoveForTest(M2, A2, 'SB'); // SB gasta uma e prende uma
  steps(M2, 26);
  assert.equal(A2.exRing, 3);
});

test('a alma solta aumenta o dano do monge', () => {
  const dmgOf = out => {
    const M = match();
    const [A, B] = M.fighters;
    if (out) { B.sealT = 300; S.spawnProjectile(M, A, B, 'exSpirit', { px: -600, py: -170, side: -1 }); B.x = 55; }
    const hp = B.hp;
    S.startMoveForTest(M, A, 'L1');
    steps(M, 12);
    return hp - B.hp;
  };
  const a = dmgOf(false), b = dmgOf(true);
  assert.equal(b, Math.round(a * SOUL_MULT));
});

test('especial com argola gasta uma e sai reforçado', () => {
  // três talismãs
  let M = match('storm', 900);
  let [A] = M.fighters;
  A.exRing = 2;
  S.startMoveForTest(M, A, 'SN');
  assert.equal(A.exRing, 1);
  steps(M, 12);
  assert.equal(kinds(M, 'ofuda').length + kinds(M, 'ofudaSide').length, 3);
  // sem argola, um só
  M = match('storm', 900); [A] = M.fighters;
  S.startMoveForTest(M, A, 'SN'); steps(M, 12);
  assert.equal(kinds(M, 'ofuda').length + kinds(M, 'ofudaSide').length, 1);
  // o rosário vai mais longe
  const reach = ring => {
    const M3 = match('storm', 1400), F = M3.fighters[0];
    F.exRing = ring;
    S.startMoveForTest(M3, F, 'SF');
    let far = F.x;
    for (let i = 0; i < 40; i++) { steps(M3, 1); for (const P of kinds(M3, 'rosary')) far = Math.max(far, P.x); }
    return far - F.x;
  };
  assert.ok(reach(1) > reach(0) * 1.3, 'o rosário reforçado alcança mais');
  // o segundo pilar sobe sobre o oponente, seja ele onde estiver
  M = match('storm', 800); [A] = M.fighters;
  A.exRing = 1;
  S.startMoveForTest(M, A, 'SU');
  steps(M, 9);
  const P = kinds(M, 'exFarPillar')[0];
  assert.ok(P && Math.abs(P.x - M.fighters[1].x) < 2, 'pilar sobre o oponente');
  assert.ok(steps(M, 30).some(e => e.type === 'hit' && e.slot === 0), 'o pilar acerta');
  assert.ok(M.fighters[1].sealT > 0);
  // o círculo reforçado arranca mesmo sem selo
  M = match('storm', 110); [A] = M.fighters;
  A.exRing = 1;
  S.startMoveForTest(M, A, 'SB');
  assert.ok(steps(M, 14).some(e => e.type === 'exExpel'), 'expulsa sem selo prévio');
  // o círculo normal, sem selo, só sela
  M = match('storm', 110); [A] = M.fighters;
  S.startMoveForTest(M, A, 'SB');
  assert.ok(!steps(M, 14).some(e => e.type === 'exExpel'));
  // golpe comum não gasta
  M = match(); [A] = M.fighters;
  A.exRing = 2;
  S.startMoveForTest(M, A, 'L1');
  assert.equal(A.exRing, 2);
});

test('o supremo queima as argolas: dano a mais por argola e zera a conta', () => {
  const total = rings => {
    const M = match('storm', 200), [A, B] = M.fighters;
    A.meter = 100; A.exRing = rings; B.hp = B.hpMax = 5000;
    S.startMoveForTest(M, A, 'X');
    steps(M, 90);
    assert.ok(M.cine, 'a cinemática abriu');
    steps(M, 200);
    assert.equal(A.exRing, 0);
    return B.hpMax - B.hp;
  };
  const a = total(0), b = total(3);
  assert.ok(a >= 250, `supremo de ${a}`);
  assert.equal(b, a + 3 * X_RING_BONUS);
});

test('a alma solta some quando o oponente cai e não sobrevive ao round', () => {
  const M = match();
  expel(M);
  const B = M.fighters[1];
  B.koed = true; B.hp = 0;
  hold(M, 2);
  assert.ok(!spirit(M));
});

test('determinismo: a mesma partida com o rito repete igual', () => {
  const run = () => {
    const out = [];
    playMatch(S, { p1: 'exorcist', p2: 'puppeteer', s1: 'aggressive', s2: 'aggressive', l1: 'mestre', l2: 'mestre', seed: 11, maxFrames: 60 * 40, onFrame(M) {
      const [A, B] = M.fighters;
      out.push(`${A.x.toFixed(2)},${B.x.toFixed(2)},${A.hp},${B.hp},${A.exRing || 0},${B.sealT},${M.projectiles.length}`);
    } });
    return out.join('|');
  };
  assert.equal(run(), run());
});

test('a IA usa o rito: arranca e prende almas ao longo das partidas', () => {
  let exp = 0, cap = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    playMatch(S, { p1: 'exorcist', p2: 'storm', l1: 'mestre', l2: 'normal', seed, maxFrames: 60 * 60 * 3, onFrame(M) {
      for (const e of M.events) { if (e.type === 'exExpel') exp++; if (e.type === 'exCapture') cap++; }
    } });
  }
  assert.ok(exp > 0, 'a IA deveria expulsar');
  assert.ok(cap > 0, `a IA deveria prender (expulsou ${exp})`);
});
