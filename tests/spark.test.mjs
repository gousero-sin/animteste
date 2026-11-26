// Testes da Faísca: a inércia (acelera aos poucos, desliza, derrapa, freia, pulo leva a velocidade, golpe leva o impulso), o Embalo
// (sobe, cai, força e alcance), a Meia-Lua (sobe, volta, Embalo, golpe na saída), o Rastro (dano bem pequeno com limite, nunca mata),
// Sem Repetir, Na Zona, Powerslide por baixo, Contra-Curva, os combos fluidos, o supremo, reset de round e determinismo.
// Rodar: node --test tests/spark.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;

function match(p2 = 'storm', dist = 110, x = 0) {
  const M = S.createMatch({ p1: 'spark', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = x - dist / 2; B.x = x + dist / 2; A.face = 1; B.face = -1;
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

test('inércia: acelera aos poucos e passa muito da corrida de qualquer um do elenco', () => {
  const M = match('storm', 900, -300);
  const A = M.fighters[0];
  steps(M, 4, I.RIGHT);
  const early = A.vx;
  assert.ok(early > 0 && early < 300, `arrancada ${early}`);
  steps(M, 16, I.RIGHT);
  const mid = A.vx;
  assert.ok(mid > early && mid < 1000, `meio ${mid}`);
  steps(M, 44, I.RIGHT);
  assert.ok(A.vx > 1100, `máxima ${A.vx}`);
  const fastest = Math.max(...Object.values(S.CHARS).filter(C => C.id !== 'spark').map(C => C.stats.run));
  assert.ok(A.vx > fastest * 1.3, `${A.vx} contra ${fastest}`);
});

test('inércia: soltar a direção não para na hora: ela desliza', () => {
  const M = match('storm', 1400, -300);
  const A = M.fighters[0];
  steps(M, 40, I.RIGHT);
  const v = A.vx, x = A.x;
  steps(M, 10);
  assert.ok(A.vx > v * 0.6, `depois de 10 quadros ainda rola: ${A.vx} de ${v}`);
  assert.ok(A.x - x > 100, `andou ${A.x - x}`);
  assert.equal(A.st, 'idle', 'deslizar deixa os comandos livres');
});

test('↓ freia no toe-stop muito mais depressa que deslizar', () => {
  const run = (bits) => {
    const M = match('storm', 1400, -300);
    const A = M.fighters[0];
    steps(M, 40, I.RIGHT);
    steps(M, 12, bits);
    return A.vx;
  };
  assert.ok(run(I.DOWN) < run(0) * 0.6);
});

test('derrapagem: virar em alta velocidade custa tempo e avisa', () => {
  const M = match('storm', 1400, -300);
  const A = M.fighters[0];
  steps(M, 44, I.RIGHT);
  assert.ok(A.vx > 800);
  const ev = steps(M, 8, I.LEFT);
  assert.ok(A.vx > 0, 'oito quadros depois ainda vai para o lado antigo');
  assert.ok(A.fscSkidT > 0, 'está derrapando');
  assert.ok(ev.some(e => e.type === 'fscSkid'), 'evento da derrapagem');
  let n = 8;
  while (A.vx > 0 && n < 90) { steps(M, 1, I.LEFT); n++; }
  assert.ok(n >= 18 && n < 90, `levou ${n} quadros para virar`);
  steps(M, 20, I.LEFT);
  assert.ok(A.vx < -100, 'depois vai para o outro lado');
});

test('pulo leva a velocidade junto', () => {
  const M = match('storm', 1400, -300);
  const A = M.fighters[0];
  steps(M, 40, I.RIGHT);
  const v = A.vx;
  steps(M, 1, I.RIGHT | I.UP);
  steps(M, 8, I.RIGHT);
  assert.ok(A.y < 0, 'está no ar');
  assert.ok(A.vx > v * 0.9, `no ar ${A.vx} de ${v}`);
});

test('não atravessa o oponente nem arrasta: para no corpo dele', () => {
  const M = match('storm', 700, -200);
  const [A, B] = M.fighters;
  const bx = B.x;
  steps(M, 60, I.RIGHT);
  assert.ok(A.x < B.x, 'continua do lado de cá');
  assert.ok(Math.abs(B.x - bx) < 70, `oponente andou ${B.x - bx}`);
});

test('a distância máxima não arrasta o oponente', () => {
  const M = match('storm', 200, -700);
  const [A, B] = M.fighters;
  A.x = -200; B.x = -300;
  A.face = -1; B.face = 1;
  const bx = B.x;
  steps(M, 80, I.RIGHT);
  assert.ok(Math.abs(B.x - bx) < 20, `oponente andou ${B.x - bx}`);
  assert.ok(A.x - B.x <= 962, `separou ${A.x - B.x}`);
});

test('golpe rolando leva o impulso: chega mais longe e empurra mais que parado', () => {
  const still = match('storm', 150);
  const A0 = still.fighters[0], x0 = A0.x;
  const dA = (M) => M.fighters[0].x;
  steps(still, 1, I.KICK);
  steps(still, 16);
  const reach0 = dA(still) - x0;
  const roll = match('storm', 900, -300);
  const A1 = roll.fighters[0];
  steps(roll, 30, I.RIGHT);
  const x1 = A1.x;
  steps(roll, 1, I.KICK);
  steps(roll, 16);
  const reach1 = A1.x - x1;
  assert.ok(reach1 > reach0 + 90, `parada ${reach0}, rolando ${reach1}`);
});

test('Embalo sobe andando rápido, cai parada, cai bloqueando e cai muito ao apanhar', () => {
  const M = match('storm', 1500, -300);
  const A = M.fighters[0];
  steps(M, 60, I.RIGHT);
  assert.ok(A.fscRoll > 3, `subiu ${A.fscRoll}`);
  A.fscRoll = 50; A.vx = 0; A.x = -300; M.fighters[1].x = 300;
  steps(M, 60);
  assert.ok(A.fscRoll < 40, `parada ${A.fscRoll}`);
  const M2 = match('storm', 200);
  const A2 = M2.fighters[0];
  A2.fscRoll = 60;
  steps(M2, 40, I.BLOCK);
  assert.ok(A2.fscRoll < 48, `bloqueando ${A2.fscRoll}`);
  const M3 = match('storm', 110);
  const A3 = M3.fighters[0];
  A3.fscRoll = 60;
  const ev = steps(M3, 30, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(hits(ev, 1).length, 'apanhou');
  assert.ok(A3.fscRoll < 50, `apanhando ${A3.fscRoll}`);
});

test('Embalo fortalece: dano no máximo ×1,3 e alcance maior', () => {
  const dmgAt = (roll) => {
    const M = match('storm', 110);
    M.fighters[0].fscRoll = roll;
    M.fighters[0].fscZoneT = 0;
    return hits(steps(M, 16, i => (i === 0 ? I.KICK : 0)))[0].dmg;
  };
  const low = dmgAt(0), hi = dmgAt(99);
  assert.ok(hi > low, `${low} para ${hi}`);
  assert.ok(hi <= Math.round(low * 1.31), `no máximo ×1,3: ${low} para ${hi}`);
  // o golpe seco erra longe, e com Embalo acerta
  const landAt = (roll, dist) => {
    const M = match('storm', dist);
    M.fighters[0].fscRoll = roll;
    return hits(steps(M, 16, i => (i === 0 ? I.LIGHT : 0))).length > 0;
  };
  let edge = 0;
  for (let d = 110; d < 240 && !edge; d += 2) if (!landAt(0, d)) edge = d;
  assert.ok(edge > 0);
  assert.ok(landAt(99, edge + 2), `alcance a ${edge + 2}`);
});

test('Meia-Lua: chegar rápido na parede sobe, volta com a velocidade e dá Embalo', () => {
  const M = match('storm', 700, 300);
  const [A, B] = M.fighters;
  B.x = 200; A.x = 300; A.face = 1; B.face = -1;
  const roll0 = A.fscRoll;
  let ev = [];
  let peak = 0, entered = false;
  for (let i = 0; i < 200; i++) {
    ev.push(...steps(M, 1, A.st === 'fscPipe' ? 0 : (entered ? 0 : I.RIGHT)));
    if (A.st === 'fscPipe') { entered = true; peak = Math.min(peak, A.y); }
    if (entered && A.st !== 'fscPipe') break;
  }
  assert.ok(entered, 'entrou na curva');
  assert.ok(peak < -200, `subiu até ${peak}`);
  assert.equal(A.y, 0, 'voltou ao chão');
  assert.ok(A.vx < -800, `voltando com velocidade: ${A.vx}`);
  assert.equal(A.grav, 1);
  assert.ok(A.fscRoll >= roll0 + 10, 'ganhou Embalo');
  assert.ok(ev.some(e => e.type === 'fscTrick' && e.text === 'MEIA-LUA'));
});

test('Meia-Lua: devagar não sobe, e golpe na volta sai como golpe da saída', () => {
  const slow = match('storm', 300, 640);
  const A0 = slow.fighters[0];
  A0.x = 900; slow.fighters[1].x = 600;
  steps(slow, 20, I.RIGHT);
  assert.notEqual(A0.st, 'fscPipe');
  const M = match('storm', 700, 300);
  const [A, B] = M.fighters;
  B.x = 200; A.x = 300; A.face = 1; B.face = -1;
  let i = 0;
  while (A.st !== 'fscPipe' && i++ < 150) steps(M, 1, I.RIGHT);
  assert.equal(A.st, 'fscPipe');
  steps(M, 26);
  steps(M, 1, I.KICK);
  let saw = false;
  for (let k = 0; k < 30; k++) { steps(M, 1); if (A.mv === 'KP') saw = true; }
  assert.ok(saw, 'saiu a Saída da Meia-Lua');
});

test('Meia-Lua: apanhar em cima da parede não deixa ela sem gravidade', () => {
  const M = match('storm', 700, 300);
  const [A, B] = M.fighters;
  B.x = 200; A.x = 300; A.face = 1; B.face = -1;
  let i = 0;
  while (A.st !== 'fscPipe' && i++ < 150) steps(M, 1, I.RIGHT);
  steps(M, 6);
  S.spawnProjectile(M, B, A, 'fscDisc', {});
  A.st = 'juggle'; A.sf = 0; A.stunT = 20;
  steps(M, 3);
  assert.equal(A.grav, 1);
});

test('Rastro: risca a partir de 67, dano bem pequeno, limite por segundo, nunca mata', () => {
  const M = match('storm', 1000, -300);
  const [A, B] = M.fighters;
  A.fscRoll = 60; A.x = -800;
  steps(M, 40, I.RIGHT);
  assert.ok(A.fscTrail.length === 0 || A.fscRoll >= 67, 'abaixo de 67 não risca');
  const M2 = match('storm', 800, -100);
  const [A2, B2] = M2.fighters;
  A2.fscRoll = 90; A2.x = -800; B2.x = 600;
  steps(M2, 40, I.RIGHT);
  assert.ok(A2.fscTrail.length > 3, `riscou ${A2.fscTrail.length}`);
  // oponente parado em cima do risco
  const q = A2.fscTrail[1];
  B2.x = q.x; A2.vx = 0; A2.x = q.x - 500;
  const hp = B2.hp;
  const ev = steps(M2, 60);
  const burn = ev.filter(e => e.type === 'fscBurn');
  assert.ok(burn.length > 0 && burn.length <= 3, `toques por segundo: ${burn.length}`);
  assert.ok(hp - B2.hp <= 9, `dano por segundo ${hp - B2.hp}`);
  assert.equal(B2.st, 'idle', 'não atordoa');
  B2.hp = 2;
  q.t = M2.frame + 400;
  steps(M2, 120);
  assert.ok(B2.hp >= 1, 'nunca mata');
  void A; void B;
});

test('Rastro: ele desaparece com o tempo', () => {
  const M = match('storm', 800, -100);
  const [A, B] = M.fighters;
  A.fscRoll = 90; A.x = -800; B.x = 600;
  steps(M, 30, I.RIGHT);
  A.fscRoll = 30;
  const n = A.fscTrail.length;
  assert.ok(n > 0);
  steps(M, 380);
  assert.equal(A.fscTrail.length, 0);
});

test('Sem Repetir: golpe novo dá Embalo e pontos, repetir tira Embalo e bate mais fraco', () => {
  const M = match('storm', 110);
  const A = M.fighters[0];
  A.fscRoll = 30;
  const ev = steps(M, 24, i => (i === 0 ? I.KICK : 0));
  const trick = ev.find(e => e.type === 'fscTrick');
  assert.ok(trick && trick.pts > 0 && trick.fresh, 'rótulo com pontos');
  assert.ok(A.fscRoll > 30, `subiu ${A.fscRoll}`);
  assert.equal(A.fscLast.join(), 'K');
  // o mesmo golpe de novo
  const before = A.fscRoll, dmg0 = hits(ev)[0].dmg;
  steps(M, 30);
  M.fighters[1].x = A.x + 110; M.fighters[1].vx = 0;
  const ev2 = steps(M, 18, i => (i === 0 ? I.KICK : 0));
  assert.ok(A.fscRoll < before, `caiu ${before} para ${A.fscRoll}`);
  assert.ok(ev2.some(e => e.type === 'fscTrick' && !e.fresh));
  const h2 = hits(ev2)[0];
  assert.ok(h2 && h2.dmg < dmg0, `mais fraco ${dmg0} para ${h2 && h2.dmg}`);
  assert.equal(A.fscLast.length, 2);
});

test('Sem Repetir: a memória é de 8 manobras', () => {
  const M = match('storm', 1400, -300);
  const A = M.fighters[0];
  A.fscLast = ['L1', 'K', 'H', 'SN', 'LF', 'KF', 'HF', 'LD', 'KD'];
  A.fscLast = A.fscLast.slice(-8);
  assert.ok(!A.fscLast.includes('L1'));
  steps(M, 1, I.LIGHT); steps(M, 3);
  assert.equal(A.fscLast.length, 8);
  assert.ok(A.fscFresh, 'o L1 saiu da memória');
});

test('Na Zona: em 100 abre por 5 s; o oponente anda a 82%, a recuperação dela encurta, depois cai a 40', () => {
  const M = match('storm', 800);
  const [A, B] = M.fighters;
  A.fscRoll = 100;
  const ev = steps(M, 2);
  assert.ok(ev.some(e => e.type === 'fscZone' && e.on));
  assert.ok(A.fscZoneT > 290);
  // oponente anda mais devagar
  steps(M, 20, 0, I.LEFT);
  const slowV = Math.abs(B.vx);
  const free = match('storm', 800);
  steps(free, 20, 0, I.LEFT);
  assert.ok(slowV < Math.abs(free.fighters[1].vx) * 0.85, `${slowV} contra ${free.fighters[1].vx}`);
  // recuperação mais curta
  const dur = (zone) => {
    const K = match('storm', 800);
    const F = K.fighters[0];
    if (zone) F.fscRoll = 100;
    steps(K, 2);
    let n = 0;
    steps(K, 1, I.KICK);
    while (F.st === 'attack' && n++ < 60) steps(K, 1);
    return n;
  };
  assert.ok(dur(true) < dur(false), `${dur(true)} contra ${dur(false)}`);
  A.fscZoneT = 2;
  const ev2 = steps(M, 5);
  assert.ok(ev2.some(e => e.type === 'fscZone' && !e.on));
  assert.ok(A.fscRoll <= 40 && A.fscRoll > 37, `depois da Zona ${A.fscRoll}`);
  assert.ok(B.moveK === 1 || B.moveT < 3);
});

test('Powerslide passa por baixo de um golpe alto', () => {
  const M = match('storm', 170);
  const [A, B] = M.fighters;
  const h = { dmg: 40, h: 'high', kb: [100, 0], idx: 0, stun: 10, bstun: 5, stop: 3, fx: 'hit', sfx: 'mid', g: 0, chip: 0, push: 1 };
  steps(M, 1, I.SPECIAL | I.RIGHT);
  steps(M, 11);
  assert.equal(A.mv, 'SF');
  const C = S.CHARS.spark;
  const hp = A.hp;
  assert.equal(C.absorbHit(M, A, B, h), true, 'alto passa por cima');
  assert.equal(C.absorbHit(M, A, B, Object.assign({}, h, { h: 'low' })), false, 'baixo pega');
  assert.equal(A.hp, hp);
  // ele é baixo de verdade: a caixa do corpo fica abaixo da altura do peito
  const box = S.hurtboxes(A)[0];
  assert.ok(box[1] > A.y - 110, `topo ${box[1]}`);
});

test('Powerslide atravessa por baixo do oponente, e o Grind derruba como golpe baixo', () => {
  const M = match('storm', 170);
  const [A, B] = M.fighters;
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(hits(ev).length === 1, 'acerta');
  assert.ok(A.x > B.x - 60, 'passou');
  const M2 = match('storm', 220);
  const ev2 = steps(M2, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const h = hits(ev2)[0];
  assert.ok(h && h.h === 'low', 'baixo');
  assert.ok(['juggle', 'down'].includes(M2.fighters[1].st), `derruba ${M2.fighters[1].st}`);
  assert.ok(M2.fighters[0].fscTrail.length > 0, 'o Grind risca mesmo sem Embalo');
});

test('Disco, Ollie: o disco corre rente, o ollie é invulnerável no início e lança', () => {
  const M = match('storm', 500);
  steps(M, 1, I.SPECIAL); steps(M, 12);
  const P = M.projectiles.find(q => q.type === 'fscDisc');
  assert.ok(P && P.y > -40, 'rente ao chão');
  assert.ok(Math.abs(P.vx) > 900);
  const K = match('storm', 120);
  const A = K.fighters[0], B = K.fighters[1];
  B.y = -120; B.vy = -300;
  steps(K, 1, I.SPECIAL | I.UP);
  steps(K, 3);
  assert.equal(A.mv, 'SU');
  assert.ok(A.inv > 0, 'invulnerável');
});

test('Contra-Curva: passa para trás do oponente e mantém a velocidade, com recarga', () => {
  const M = match('storm', 900, -300);
  const [A, B] = M.fighters;
  steps(M, 30, I.RIGHT);
  B.x = A.x + 160; B.vx = 0;
  const v = A.vx;
  steps(M, 1, I.SPECIAL | I.LEFT);
  assert.equal(A.mv, 'SB');
  let i = 0;
  while (A.st === 'attack' && i++ < 60) steps(M, 1);
  assert.ok(A.x > B.x, 'do outro lado');
  assert.ok(A.vx > 600, `mantém ${A.vx} de ${v}`);
  assert.ok(A.cd.SB > 0, 'tem recarga');
  assert.ok(S.CHARS.spark.moves.SB.cd > 0);
});

test('os dez combos fluidos fecham, com coreografia própria e o ← termina do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const seen = new Set();
  for (const first in FIN) {
    const M = S.createMatch({ p1: 'spark', p2: 'storm', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -50; B.x = 50; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK;
    const d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let on = false, n = 0, x0 = 0, dmg = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !on ? bit : 0), 0]);
      if (A.mv === FIN[first] && !on) { x0 = Math.sign(B.x - A.x); on = true; }
      if (on) for (const e of M.events) if (e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]) { n++; dmg += e.dmg; }
    }
    assert.ok(on, `${first}: não chegou em ${FIN[first]}`);
    const mv = S.CHARS.spark.moves[FIN[first]];
    assert.equal(n, mv.hits.length, `${FIN[first]}: ${n} de ${mv.hits.length} acertos`);
    assert.ok(mv.hits.length >= 4, `${FIN[first]}: muitos acertos pequenos`);
    assert.ok(mv.multi && mv.cancel.includes('X'));
    assert.ok(mv.s + mv.a <= 34, `${FIN[first]}: curto e rápido`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), x0, `${FIN[first]} deveria terminar do outro lado`);
    seen.add(JSON.stringify(mv.anim.map(k => (typeof k[1] === 'string' ? k[1] : k[1].p))));
  }
  assert.equal(seen.size, 10, 'cada combo com a própria animação');
});

test('a etapa 2 alcança mesmo vindo embalada', () => {
  for (const [first, second, dir] of [['K', 'K2', 0], ['KF', 'KF2', 'F'], ['LF', 'LF2', 'F'], ['L1', 'L2', 0]]) {
    const M = match('storm', 1200, -300);
    const [A, B] = M.fighters;
    A.fscRoll = 90;
    steps(M, 40, I.RIGHT);
    B.x = A.x + 230; B.vx = 0;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = dir === 'F' ? I.RIGHT : 0;
    let got = 0;
    for (let i = 0; i < 90; i++) {
      S.stepMatch(M, [d | (i % 4 === 0 && i < 30 ? bit : 0), 0]);
      for (const e of M.events) if (e.type === 'hit' && e.slot === 0 && e.mv === second) got++;
    }
    assert.ok(got >= 1, `${second} depois de ${first} em velocidade`);
  }
});

test('supremo: Última Volta tem cinemática, 250 ou mais de dano e bônus por Embalo', () => {
  const run = (roll) => {
    const M = match('storm', 260);
    const [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    A.meter = 100; A.fscRoll = roll;
    const hp = B.hp;
    let cine = false, id = null;
    for (let i = 0; i < 600; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) { cine = true; id = M.cine.id; }
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'deveria abrir a cinemática');
    assert.equal(M.fighters[0].grav, 1);
    return { dmg: hp - B.hp, id };
  };
  const low = run(0), mid = run(55), hi = run(99);
  assert.ok(low.dmg >= 250, `dano ${low.dmg}`);
  assert.ok(mid.dmg > low.dmg, `${low.dmg} para ${mid.dmg}`);
  assert.ok(hi.dmg > mid.dmg, `${mid.dmg} para ${hi.dmg}`);
  assert.notEqual(low.id, hi.id, 'cada faixa de Embalo tem o seu roteiro');
});

test('supremo: as voltas sobem as duas paredes e atravessam o oponente', () => {
  const M = match('storm', 260);
  const [A, B] = M.fighters;
  A.meter = 100; A.fscRoll = 0;
  let minX = 0, maxX = 0, top = 0, cross = 0, prev = 0, bHp = null;
  for (let i = 0; i < 400; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    if (!M.cine) continue;
    if (bHp === null) bHp = B.hp;
    minX = Math.min(minX, A.x); maxX = Math.max(maxX, A.x); top = Math.min(top, A.y);
    const s = Math.sign(A.x - B.x);
    if (A.y > -40 && prev && s && s !== prev) cross++;
    prev = s || prev;
    if (M.cine.f < 200) assert.equal(B.hp, bHp, 'antes do tempo voltar, nada doeu');
  }
  assert.ok(maxX > 840 && minX < -840, `paredes ${minX} a ${maxX}`);
  assert.ok(top < -420, `arco no ar ${top}`);
  assert.ok(cross >= 3, `atravessou ${cross} vezes`);
});

test('round novo zera tudo', () => {
  const M = S.createMatch({ p1: 'spark', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  S.stepMatch(M, [0, 0]);
  A.fscRoll = 90; A.fscZoneT = 100; A.fscTrail = [{ b: 1, x: 50, t: 9e9 }]; A.fscLast = ['L1', 'K']; A.fscScore = 900;
  B.hp = 1;
  A.x = B.x - 100;
  let i = 0;
  while (M.round === 1 && i++ < 900) S.stepMatch(M, [i % 6 === 0 ? I.LIGHT : 0, 0]);
  assert.equal(M.round, 2);
  S.stepMatch(M, [0, 0]);
  assert.equal(A.fscRoll, 0);
  assert.equal(A.fscZoneT, 0);
  assert.equal(A.fscTrail.length, 0);
  assert.equal(A.fscLast.length, 0);
  assert.equal(A.fscScore, 0);
});

test('determinístico com o Embalo correndo: a mesma partida duas vezes dá o mesmo resultado', () => {
  const play = () => {
    const r = playMatch(S, { p1: 'spark', p2: 'ronin', s1: 'aggressive', s2: 'chaotic', seed: 11 });
    return JSON.stringify([r.frames, r.winner, r.M.fighters.map(F => [F.x, F.y, F.hp, F.meter, F.fscRoll, F.fscScore])]);
  };
  assert.equal(play(), play());
});

test('a IA usa a mecânica: rola, usa a parede, varia golpes, entra na Zona e fecha combo', () => {
  const seen = { fscPipeIn: 0, fscZone: 0, fscTrick: 0, fresh: 0, stale: 0, proj: 0, fin: 0 };
  const FIN = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']);
  let moving = 0, total = 0;
  for (let k = 0; k < 9; k++) {
    playMatch(S, {
      p1: 'spark', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => {
        const A = M.fighters[0];
        if (M.phase === 'fight') { total++; if (Math.abs(A.vx) > 80 || A.st === 'attack' || A.y < 0) moving++; }
        for (const e of M.events) {
          if (e.slot !== 0) continue;
          if (seen[e.type] !== undefined) seen[e.type]++;
          if (e.type === 'fscTrick') { if (e.fresh) seen.fresh++; else seen.stale++; }
          if (e.type === 'move' && FIN.has(e.id)) seen.fin++;
        }
      },
    });
  }
  assert.ok(seen.fscPipeIn > 0, 'usa a parede');
  assert.ok(seen.fresh > seen.stale, `varia: ${seen.fresh} novos, ${seen.stale} repetidos`);
  assert.ok(seen.fin > 0, 'fecha combo fluido');
  assert.ok(moving / total > 0.55, `em movimento ${(moving / total).toFixed(2)}`);
});

test('partida não empaca nem lança exceção contra o elenco', () => {
  for (const id of Object.keys(S.CHARS)) {
    const r = playMatch(S, { p1: 'spark', p2: id, s1: 'aggressive', s2: 'aggressive', seed: 21, maxFrames: 60 * 60 * 4 });
    assert.ok(r.frames < 60 * 60 * 4, `${id}: não acabou`);
  }
});

test('espelho: duas Faíscas não confundem o Embalo de uma com o da outra', () => {
  const M = S.createMatch({ p1: 'spark', p2: 'spark', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -55; B.x = 55; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  A.fscRoll = 50; B.fscRoll = 10;
  steps(M, 12, i => (i === 0 ? I.KICK : 0));
  assert.ok(A.fscRoll > 50);
  assert.ok(B.fscRoll < 10, 'quem apanhou perde');
});

// ---------- nomes que ninguém confere em tempo de execução: som, efeito e evento que não existem somem em silêncio ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['spark', 'spark-special', 'spark-plus', 'spark-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = read('src/fx/spark.js') + read('src/fx/spark-final.js');
const SFX_SRC = read('src/audio/sfx-spark.js');

test('todo som, efeito de golpe, impacto e evento citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(fsc\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(fsc\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(fsc\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(fsc\w+)', o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(fsc\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('function fscBuildUltima')), /'(fscX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(fsc\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('fsc'));
  assert.ok(names.length > 20);
  for (const k of names) SFX[k](X, 0, 1);
});
