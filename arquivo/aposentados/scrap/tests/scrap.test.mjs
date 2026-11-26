// Testes da Sucateira (motor 3.0): os 49 golpes do guia, o ímã como arma longa do rig, a POLARIDADE (carga, campo
// nos dois sentidos, inversão com puxão e repelão, bloqueio), o CICLO DA SUCATA (chão, voo, órbita, disparo), a
// Ponte de Ferro nos dois polos, o Escudo nos dois polos, o supremo Ferro-Velho (≥ 250, bônus por peça), os 10
// combos fluidos contra storm e monk a 90 e 110, o ímã que gruda (scGrip) e o determinismo.
// Rodar: node --test tests/scrap.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.scrap;
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X',
  'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };

function fight(p2 = 'storm', dist = 260) {
  const M = S.createMatch({ p1: 'scrap', p2, seed: 7, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  return M;
}
const run = (M, n, a = 0, b = 0) => { for (let i = 0; i < n; i++) S.stepMatch(M, [a, b]); };
function collect(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [typeof a === 'function' ? a(i) : a, b]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return ev;
}
const pieces = (M, st) => M.projectiles.filter(P => P.type === 'scrapPiece' && (!st || P.sc === st));
// magnetiza direto para testar só a inversão
const charge = (M, q) => { const B = M.fighters[1]; B.scMag = q; B.scMagT = 300; };

function mash(first, p2, dist) {
  const M = fight(p2, dist);
  const [A, B] = M.fighters;
  const bit = first[0] === 'L' ? S.IN.LIGHT : S.IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const side0 = Math.sign(B.x - A.x);
  const seq = [];
  let last = null, lastMf = 0, finEnd = null;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT, back = fwd === S.IN.RIGHT ? S.IN.LEFT : S.IN.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? S.IN.UP : d === 'D' ? S.IN.DOWN : 0;
    const wasFin = A.mv === FIN[first];
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 ? bit : 0), 0]);
    if (A.mv && (A.mv !== last || A.mf < lastMf)) seq.push({ id: A.mv, hits: 0 });
    last = A.mv; lastMf = A.mf;
    for (const e of M.events) if (e.type === 'hit' && e.slot === 0 && seq.length) seq[seq.length - 1].hits++;
    if (wasFin && A.mv !== FIN[first] && !finEnd) finEnd = { side: Math.sign(B.x - A.x) };
  }
  return { seq, side0, finEnd };
}

test('tem os 49 golpes do guia, cada um com nome em português', () => {
  for (const id of FULL_SET) {
    assert.ok(C.moves[id], `sem ${id}`);
    assert.ok(C.moves[id].name, `${id} sem nome`);
  }
  assert.equal(FULL_SET.length, 49);
});

test('identidade: motor 3.0, o ímã é arma longa do rig e bate longe', () => {
  assert.equal(C.engine, 3);
  assert.equal(C.name, 'Sucateira');
  assert.equal(C.short, 'POLOS');
  assert.equal(C.glyph, '磁');
  assert.equal(C.rig.weapon, 'magnet');
  assert.ok(C.rig.staffMass >= 1);
  assert.ok(S.moveReach(C, 'L1') > 130, `alcance do leve ${S.moveReach(C, 'L1')}`);
  assert.ok(C.look.hudLabel, 'rótulo de HUD');
});

test('o HUD mostra o polo e as cargas', () => {
  const M = fight();
  const [A, B] = M.fighters;
  charge(M, 2);
  run(M, 1);
  let lab = C.look.hudLabel(M, A, B);
  assert.equal(lab.text, 'ATRAI ●●○');
  A.scPol = -1;
  lab = C.look.hudLabel(M, A, B);
  assert.equal(lab.text, 'REPELE ●●○');
});

test('carga: cada golpe que acerta magnetiza uma vez, até 3, e a carga acaba com o tempo', () => {
  const M = fight('storm', 160);
  const [, B] = M.fighters;
  assert.ok(!B.scMag);
  collect(M, 20, i => (i === 0 ? S.IN.LIGHT : 0));
  assert.equal(B.scMag, 1, 'o leve magnetizou');
  B.scMag = 3; B.scMagT = 300;
  M.fighters[0].mvAt = -1;
  collect(M, 30, i => (i === 0 ? S.IN.LIGHT : 0));
  assert.equal(B.scMag, 3, 'não passa de 3');
  B.scMagT = 5;
  run(M, 8);
  assert.equal(B.scMag, 0, 'a carga acaba');
});

test('bloqueio não magnetiza', () => {
  const M = fight('storm', 160);
  const [, B] = M.fighters;
  collect(M, 20, i => (i === 0 ? S.IN.LIGHT : 0), S.IN.BLOCK);
  assert.ok(!B.scMag);
});

test('campo: em ATRAI o oponente parado é puxado; em REPELE é empurrado; sem carga nada; o metal sente mais', () => {
  const dist = (pol, q, p2 = 'storm') => {
    const M = fight(p2, 400);
    const [A, B] = M.fighters;
    A.scPol = pol;
    B.scMag = q; B.scMagT = 300;
    const d0 = Math.abs(B.x - A.x);
    run(M, 30);
    return Math.abs(B.x - A.x) - d0;
  };
  assert.ok(dist(1, 3) < -60, `ATRAI puxa (${dist(1, 3)})`);
  assert.ok(dist(-1, 3) > 60, `REPELE empurra (${dist(-1, 3)})`);
  assert.equal(dist(1, 0), 0, 'sem carga, sem campo');
  assert.ok(Math.abs(dist(1, 3)) > Math.abs(dist(1, 1)) * 1.8, 'três cargas puxam bem mais do que uma');
  assert.ok(Math.abs(dist(1, 2, 'ronin')) > Math.abs(dist(1, 2, 'capoeira')), 'quem empunha metal sente mais');
});

test('campo: some além de 600 de distância e não atravessa a parede', () => {
  const M = fight('storm', 700);
  const [A, B] = M.fighters;
  B.scMag = 3; B.scMagT = 300;
  const x0 = B.x;
  run(M, 10);
  assert.equal(B.x, x0, 'longe demais');
  const M2 = fight('storm', 300);
  const [A2, B2] = M2.fighters;
  A2.scPol = -1;
  B2.scMag = 3; B2.scMagT = 300;
  B2.x = 880;
  run(M2, 40);
  assert.ok(Math.abs(B2.x) <= 1000, `${B2.x}`);
  void A;
});

test('inverter: troca o polo, e indo para ATRAI o Puxão traz o alvo, causa dano por carga e abre combo', () => {
  const M = fight('storm', 420);
  const [A, B] = M.fighters;
  A.scPol = -1;
  charge(M, 3);
  const hp0 = B.hp;
  const ev = collect(M, 26, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.equal(A.scPol, 1);
  const hit = ev.find(e => e.type === 'hit');
  assert.ok(hit, 'o puxão acerta');
  assert.equal(hit.dmg, 36);
  assert.equal(hp0 - B.hp, 36);
  assert.equal(B.scMag, 0, 'consumiu as cargas');
  assert.ok(Math.abs(B.x - A.x) < 170, `trouxe para perto (${Math.abs(B.x - A.x)})`);
  assert.ok(ev.some(e => e.type === 'scYankFx'));
});

test('inverter: indo para REPELE o Repelão arremessa com quique na parede', () => {
  const M = fight('storm', 160);
  const [A, B] = M.fighters;
  charge(M, 2);
  const hp0 = B.hp;
  const ev = collect(M, 6, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.equal(A.scPol, -1);
  const hit = ev.find(e => e.type === 'hit');
  assert.ok(hit, 'o repelão acerta');
  assert.equal(hp0 - B.hp, 32);
  assert.ok(B.wb, 'quica na parede');
  run(M, 40);
  assert.ok(Math.abs(B.x - A.x) > 300, `arremessou (${Math.abs(B.x - A.x)})`);
});

test('inverter: bloqueado não causa dano de golpe, mas o deslocamento acontece', () => {
  const M = fight('storm', 420);
  const [A, B] = M.fighters;
  A.scPol = -1;
  charge(M, 3);
  run(M, 20, 0, S.IN.BLOCK);
  const d0 = Math.abs(B.x - A.x);
  const ev = collect(M, 26, i => (i === 0 ? S.IN.SPECIAL : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'));
  assert.ok(!ev.some(e => e.type === 'hit'));
  assert.ok(Math.abs(B.x - A.x) < d0 - 120, `puxou mesmo bloqueando (${d0} → ${Math.abs(B.x - A.x)})`);
  const M2 = fight('storm', 160);
  const [A2, B2] = M2.fighters;
  charge(M2, 3);
  A2.scPol = 1;
  run(M2, 20, 0, S.IN.BLOCK);
  charge(M2, 3);
  const d2 = Math.abs(B2.x - A2.x);
  collect(M2, 26, i => (i === 0 ? S.IN.SPECIAL : 0), S.IN.BLOCK);
  assert.ok(Math.abs(B2.x - A2.x) > d2 + 60, `empurrou mesmo bloqueando (${d2} → ${Math.abs(B2.x - A2.x)})`);
});

test('inverter sem carga só troca o polo, tem recarga curta e emenda de golpe normal que conectou', () => {
  const M = fight('storm', 500);
  const [A, B] = M.fighters;
  const hp0 = B.hp;
  collect(M, 6, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.equal(A.scPol, -1);
  assert.equal(B.hp, hp0);
  run(M, 30);
  // emenda: leve que acertou › inverter
  const M2 = fight('storm', 150);
  const [A2] = M2.fighters;
  const ev = collect(M2, 30, i => (i === 0 ? S.IN.LIGHT : i === 8 ? S.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'move' && e.id === 'SN'), 'o inverter emenda do leve');
  assert.equal(A2.scPol, -1);
});

test('sucata: a Chuva lança 3 peças em arco que assentam no chão, com limite no palco', () => {
  const M = fight('storm', 900);
  const [A] = M.fighters;
  const ev = collect(M, 16, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'scRain'));
  assert.equal(pieces(M).length, 3);
  run(M, 70);
  assert.equal(pieces(M, 'ground').length, 3, 'assentaram');
  for (const P of pieces(M)) assert.ok(P.x > A.x, 'caem à frente dela');
  for (let k = 0; k < 2; k++) { A.mv = null; A.st = 'idle'; run(M, 2, S.IN.SPECIAL | S.IN.DOWN); run(M, 90); }
  assert.ok(pieces(M).length <= 6, `no máximo 6 (${pieces(M).length})`);
});

test('sucata: pesado que acerta solta uma peça no ponto do impacto', () => {
  const M = fight('storm', 200);
  const ev = collect(M, 34, i => (i === 0 ? S.IN.HEAVY | S.IN.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'hit'));
  assert.ok(ev.some(e => e.type === 'scDrop'));
  run(M, 50);
  assert.equal(pieces(M).length, 1);
});

test('sucata: inverter para ATRAI com alvo magnetizado faz o chão voar e acertar pelas costas', () => {
  const M = fight('storm', 300);
  const [A, B] = M.fighters;
  collect(M, 130, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  assert.equal(pieces(M, 'ground').length, 3);
  // a peça mais distante fica atrás do oponente
  const behind = pieces(M).filter(P => Math.sign(P.x - B.x) === Math.sign(B.x - A.x));
  assert.ok(behind.length >= 1, 'há peça atrás do oponente');
  A.scPol = -1; B.scMag = 1; B.scMagT = 300; B.x = A.x + 200;
  const ev = collect(M, 60, i => (i === 0 ? S.IN.SPECIAL : 0));
  const pieceHits = ev.filter(e => e.type === 'hit' && e.proj);
  assert.ok(pieceHits.length >= 1, 'as peças acertam');
  assert.ok(ev.some(e => e.type === 'hit' && e.proj && e.dir === -Math.sign(B.x - A.x)) || pieceHits.length >= 2, 'e pelas costas');
});

test('sucata: inverter para ATRAI sem alvo com carga traz o chão para a órbita (máx. 3); o Trilho gasta a órbita', () => {
  const M = fight('storm', 700);
  const [A, B] = M.fighters;
  collect(M, 90, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  A.scPol = -1;
  const ev = collect(M, 90, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'scCatchPiece'));
  assert.equal(pieces(M, 'orbit').length, 3);
  for (const P of pieces(M, 'orbit')) assert.ok(Math.hypot(P.x - A.x, P.y - (A.y - 110)) < 110, 'gira em volta dela');
  // disparo: com órbita sai o tiro, sem acertar corpo a corpo
  B.x = A.x + 420;
  const hp0 = B.hp;
  const ev2 = collect(M, 40, i => (i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0));
  assert.ok(ev2.some(e => e.type === 'proj' && e.ptype === 'scrapRail'));
  assert.equal(pieces(M, 'orbit').length, 2, 'gastou uma peça');
  assert.ok(ev2.some(e => e.type === 'hit' && e.proj), 'o trilho acerta longe');
  assert.ok(hp0 - B.hp >= 60);
});

test('disparo sem órbita é a arrancada curta com o ímã', () => {
  const M = fight('storm', 240);
  const [, B] = M.fighters;
  const hp0 = B.hp;
  const ev = collect(M, 30, i => (i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0));
  assert.ok(!ev.some(e => e.type === 'proj' && e.ptype === 'scrapRail'));
  assert.ok(ev.some(e => e.type === 'hit' && !e.proj));
  assert.ok(B.hp < hp0);
});

test('sucata: inverter para REPELE dispara a órbita em leque e o chão pula como mina', () => {
  const M = fight('storm', 700);
  const [A, B] = M.fighters;
  collect(M, 90, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  A.scPol = -1;
  collect(M, 80, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.equal(pieces(M, 'orbit').length, 3);
  B.x = A.x + 320;
  run(M, 30);
  const ev = collect(M, 40, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.equal(A.scPol, -1);
  assert.equal(pieces(M, 'orbit').length, 0, 'a órbita saiu');
  assert.ok(ev.some(e => e.type === 'hit' && e.proj), 'o leque acerta');

  // mina: peça no chão, oponente em cima
  const M2 = fight('storm', 500);
  const [A2, B2] = M2.fighters;
  S.spawnProjectile(M2, A2, B2, 'scrapPiece', { x: B2.x, y: -9, st: 'ground' });
  const ev2 = collect(M2, 30, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev2.some(e => e.type === 'scMineJump'));
  const hit = ev2.find(e => e.type === 'hit' && e.proj);
  assert.ok(hit, 'a mina acerta quem está em volta');
  assert.equal(hit.dmg, 18);
});

test('a órbita absorve um projétil inimigo', () => {
  const M = fight('ninja', 420);
  const [A, B] = M.fighters;
  const P = S.spawnProjectile(M, A, B, 'scrapPiece', { x: A.x, y: -110, st: 'home' });
  run(M, 4);
  assert.equal(P.sc, 'orbit');
  const K = S.spawnProjectile(M, B, A, 'kunai', {});
  const hp0 = A.hp;
  const ev = collect(M, 40);
  assert.ok(ev.some(e => e.type === 'scAbsorb'), 'absorveu');
  assert.equal(K.dead, true);
  assert.equal(P.dead, true, 'a peça some junto');
  assert.equal(A.hp, hp0);
});

test('Ponte de Ferro em ATRAI: quem está no ar é puxado para baixo; ela fica no chão', () => {
  const M = fight('storm', 150);
  const [A, B] = M.fighters;
  B.y = -180; B.st = 'air'; B.anim = 'fall'; B.vy = 0;
  const ev = collect(M, 10, i => (i === 0 ? S.IN.SPECIAL | S.IN.UP : 0));
  assert.equal(A.mv, 'SU');
  assert.ok(ev.some(e => e.type === 'hit'));
  assert.ok(B.vy > 300 || B.y > -60, `desce (${B.vy})`);
  assert.equal(A.y, 0);
});

test('Ponte de Ferro em REPELE: ela sobe como foguete e bate no caminho', () => {
  const M = fight('storm', 90);
  const [A, B] = M.fighters;
  A.scPol = -1;
  let top = 0, ev = [];
  for (let i = 0; i < 30; i++) { S.stepMatch(M, [i === 0 ? S.IN.SPECIAL | S.IN.UP : 0, 0]); ev.push(...M.events.map(e => Object.assign({}, e))); top = Math.min(top, A.y); if (i === 3) assert.equal(A.mv, 'SUR'); }
  assert.ok(top < -120, `subiu (${top})`);
  assert.ok(ev.some(e => e.type === 'hit'), 'acerta no caminho');
  run(M, 80);
  assert.equal(A.y, 0, 'pousa');
  void B;
});

test('Escudo em ATRAI absorve o projétil e vira sucata voltando; em REPELE rebate; e tem recarga', () => {
  const M = fight('ninja', 300);
  const [A, B] = M.fighters;
  const K = S.spawnProjectile(M, B, A, 'kunai', {});
  const hp0 = A.hp;
  const ev = collect(M, 22, i => (i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0));
  assert.equal(K.dead, true, 'pegou o kunai');
  assert.ok(ev.some(e => e.type === 'scAbsorb'));
  assert.equal(A.hp, hp0);
  run(M, 30);
  assert.equal(pieces(M, 'orbit').length, 1, 'virou órbita');

  const M2 = fight('ninja', 300);
  const [A2, B2] = M2.fighters;
  A2.scPol = -1;
  const K2 = S.spawnProjectile(M2, B2, A2, 'kunai', {});
  const ev2 = collect(M2, 22, i => (i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0));
  assert.equal(A2.mv === 'SBR' || ev2.some(e => e.type === 'reflect'), true);
  assert.ok(ev2.some(e => e.type === 'reflect'), 'rebateu');
  assert.equal(K2.owner, A2.slot);

  run(M2, 40);
  S.stepMatch(M2, [S.IN.SPECIAL | S.IN.LEFT, 0]);
  assert.notEqual(M2.fighters[0].mv, 'SB', 'em recarga');
});

test('no ar: a Placa gasta órbita; sem órbita sai o parafuso; a Bigorna em ATRAI vai até o alvo e faz a sucata saltar', () => {
  const M = fight('storm', 330);
  const [A, B] = M.fighters;
  A.y = -300; A.st = 'air'; A.anim = 'fall'; A.vy = 0;
  const ev = collect(M, 14, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'scrapBolt'));

  const M2 = fight('storm', 330);
  const [A2, B2] = M2.fighters;
  const P = S.spawnProjectile(M2, A2, B2, 'scrapPiece', { x: A2.x, y: -110, st: 'home' });
  run(M2, 3);
  assert.equal(P.sc, 'orbit');
  A2.y = -300; A2.st = 'air'; A2.anim = 'fall'; A2.vy = 0;
  const ev2 = collect(M2, 14, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev2.some(e => e.type === 'proj' && e.ptype === 'scrapPlate'));
  assert.equal(P.dead, true);

  const M3 = fight('storm', 330);
  const [A3, B3] = M3.fighters;
  const G = S.spawnProjectile(M3, A3, B3, 'scrapPiece', { x: A3.x + 100, y: -9, st: 'ground' });
  A3.y = -320; A3.st = 'air'; A3.anim = 'fall'; A3.vy = 0;
  const x0 = A3.x;
  const ev3 = collect(M3, 40, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  assert.ok(A3.x > x0 + 30, `foi até o alvo (${x0} → ${A3.x})`);
  assert.ok(ev3.some(e => e.type === 'scAnvilLand') || ev3.some(e => e.type === 'hit'), 'pousou ou bateu');
  void G; void B;
});

test('Ferro-Velho: barra cheia, cinemática, dano total ≥ 250, bônus por peça e a sucata some', () => {
  const dmgWith = (n) => {
    const M = fight('storm', 220);
    const [A, B] = M.fighters;
    A.meter = 100;
    for (let i = 0; i < n; i++) S.spawnProjectile(M, A, B, 'scrapPiece', { x: A.x + 60 * i, y: -9, st: 'ground' });
    const hp0 = B.hp;
    const ev = collect(M, 320, i => (i === 0 ? S.IN.SUPER : 0));
    assert.ok(ev.some(e => e.type === 'superFlash'));
    assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'junkyard'));
    assert.ok(ev.some(e => e.type === 'cineFinal'));
    const names = ev.filter(e => e.type === 'cinefx').map(e => e.name);
    for (const k of ['scXCall', 'scXLift', 'scXCrush', 'scXBlast']) assert.ok(names.includes(k), `faltou ${k}`);
    assert.equal(pieces(M).length, 0);
    return hp0 - B.hp;
  };
  const d0 = dmgWith(0), d3 = dmgWith(3);
  assert.ok(d0 >= 250, `dano ${d0}`);
  assert.equal(d3 - d0, 36, 'cada peça soma');
});

test('os 10 combos fluidos conectam todos os acertos contra storm e monk, a 90 e a 110', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const first in FIN) {
        const r = mash(first, p2, dist);
        const fin = r.seq.find(s => s.id === FIN[first]);
        if (!fin) { fails.push(`${p2}@${dist} ${first}: sem ${FIN[first]} (${r.seq.map(s => s.id).join(' › ')})`); continue; }
        if (fin.hits !== C.moves[FIN[first]].hits.length) fails.push(`${p2}@${dist} ${FIN[first]}: ${fin.hits}/${C.moves[FIN[first]].hits.length} acertos`);
        const i2 = r.seq.findIndex(s => s.id === NEXT[first]);
        if (i2 < 0) fails.push(`${p2}@${dist} ${first}: sem etapa 2`);
        if (FIN[first].endsWith('B') && r.finEnd && r.finEnd.side === r.side0) fails.push(`${p2}@${dist} ${FIN[first]}: não passou para o outro lado`);
      }
    }
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: nome próprio, multi, supremo no fim, último golpe forte e dano nas faixas', () => {
  const names = new Set();
  for (const id of Object.values(FIN)) {
    const mv = C.moves[id];
    names.add(mv.name);
    assert.ok(mv.multi, `${id} multi`);
    assert.ok(mv.cancel.includes('X'), `${id} cancela no supremo`);
    const last = mv.hits[mv.hits.length - 1];
    assert.equal(last.big, 2, `${id} último golpe forte`);
    assert.ok(last.stop >= 9, `${id} pausa de impacto`);
    const total = mv.hits.reduce((s, h) => s + h.dmg, 0);
    const [lo, hi] = id.startsWith('L') ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${id}: dano ${total} fora de ${lo}–${hi}`);
  }
  assert.equal(names.size, 10, 'cada combo tem nome próprio');
});

test('o ímã gruda: no Guindaste o oponente fica preso na cabeça e sobe com ela', () => {
  const M = fight('storm', 100);
  const [A, B] = M.fighters;
  let held = 0, maxUp = 0;
  for (let i = 0; i < 90; i++) {
    S.stepMatch(M, [(i % 3 === 0 ? S.IN.LIGHT : 0) | S.IN.UP, 0]);
    if (A.mv === 'LCU' && B.anim === 'scStuck') { held++; maxUp = Math.min(maxUp, B.y); }
  }
  assert.ok(held > 15, `preso por vários quadros (${held})`);
  assert.ok(maxUp < -60, `sobe com o ímã (${maxUp})`);
});

test('determinismo: a mesma partida com a mesma semente dá o mesmo resultado', () => {
  const a = playMatch(S, { p1: 'scrap', p2: 'ronin', seed: 11 });
  const b = playMatch(S, { p1: 'scrap', p2: 'ronin', seed: 11 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.equal(a.M.fighters[0].hp, b.M.fighters[0].hp);
  assert.equal(a.M.fighters[1].hp, b.M.fighters[1].hp);
  assert.ok(a.counts.hit > 0);
});

test('a IA usa a mecânica: inverte, espalha sucata e atira', () => {
  let flips = 0, rains = 0;
  for (const seed of [11, 23, 37]) {
    playMatch(S, { p1: 'scrap', p2: 'storm', s1: 'defensive', s2: 'aggressive', l1: 'normal', l2: 'normal', seed, onFrame: (M) => {
      for (const e of M.events) { if (e.type === 'scFlip' && e.slot === 0) flips++; if (e.type === 'scRain' && e.slot === 0) rains++; }
    } });
  }
  assert.ok(flips >= 3, `inverteu ${flips} vezes`);
  assert.ok(rains >= 1, `espalhou sucata ${rains} vezes`);
});
