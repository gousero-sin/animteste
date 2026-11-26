// Testes do Telecinético (motor 3.0): os 49 golpes do guia, a mão espectral como junta do rig, PEGAR E
// DEVOLVER (pinça, devolução ×1,5, puxão sem projétil), o DESARME (arma de empunhar, trava sem arma, recarga),
// a PEGADA dos combos (o oponente vai para onde a mão vai), Peso Invisível, Mão Fantasma, Queda Telecinética,
// o supremo Três Mãos (≥ 250), os 10 combos fluidos contra storm e monk a 90 e 110 (todos os acertos conectam,
// faixas de dano, último golpe forte, ← termina do outro lado) e o determinismo.
// Rodar: node --test tests/telekinetic.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.telekinetic;
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X',
  'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };

function fight(p2 = 'storm', dist = 260) {
  const M = S.createMatch({ p1: 'telekinetic', p2, seed: 7, skipIntro: true });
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

// aperta a mesma entrada a cada 3 quadros e conta os acertos de cada golpe (como tests/sim.test.mjs)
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

test('identidade: motor 3.0, a mão espectral é a arma do rig, sem pedras nem arma física', () => {
  assert.equal(C.engine, 3);
  assert.equal(C.name, 'Telecinético');
  assert.equal(C.short, 'PSÍQUICO');
  assert.equal(C.glyph, '力');
  assert.equal(C.rig.weapon, 'puppet');
  assert.equal(C.stats.hp, 980);
  assert.equal(C.stats.weight, 1);
});

test('leves e pesados são da mão espectral, a distância; os chutes são do corpo', () => {
  for (const id of ['L1', 'L2', 'LF', 'H', 'HF', 'HU', 'HD', 'HB']) {
    const h = C.moves[id].hits[0], lines = typeof h.seg[0] === 'string' ? [h.seg] : h.seg;
    assert.ok(lines.some(l => l.includes('puppet')), `${id} devia acertar pela mão espectral`);
  }
  for (const id of ['K', 'KF', 'KU']) {
    const h = C.moves[id].hits[0], lines = typeof h.seg[0] === 'string' ? [h.seg] : h.seg;
    assert.ok(!lines.some(l => l.includes('puppet')), `${id} é do corpo`);
  }
  assert.ok(S.moveReach(C, 'L1') > 130, `o leve alcança longe (${S.moveReach(C, 'L1')})`);
  assert.ok(S.moveReach(C, 'HF') > 300, `o soco de longe atravessa o palco (${S.moveReach(C, 'HF')})`);
});

test('pinça: prende o kunai do oponente, não leva o golpe e o projétil fica com ele até o prazo', () => {
  const M = fight('ninja', 330);
  const [A, B] = M.fighters;
  const P = S.spawnProjectile(M, B, A, 'kunai', {});
  const ev = collect(M, 16, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(P.hold, 'a pinça devia prender o kunai');
  assert.equal(P.hold.by, A.slot);
  assert.equal(A.hp, A.hpMax);
  assert.ok(ev.some(e => e.type === 'tkCatch'));
  run(M, 80);
  assert.equal(P.dead, true, 'sem devolver, o projétil cai quando o prazo acaba');
});

test('devolução: o próximo leve solta o projétil contra o oponente com dano ×1,5; um toque, um projétil', () => {
  const M2 = fight('ninja', 400);
  const [A2, B2] = M2.fighters;
  const K = S.spawnProjectile(M2, B2, A2, 'kunai', {});
  collect(M2, 14, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(K.hold);
  run(M2, 30);
  const hp0 = B2.hp;
  const ev = collect(M2, 40, i => (i === 0 ? S.IN.LIGHT : 0));
  assert.equal(K.owner, A2.slot, 'solto, o projétil passa a ser do telecinético');
  const hit = ev.find(e => e.type === 'hit' && e.proj);
  assert.ok(hit, 'o projétil devolvido devia acertar');
  assert.equal(hit.dmg, Math.round(S.PROJ.kunai.hit.dmg * 1.5));
  assert.ok(B2.hp < hp0);
});

test('pinça sem projétil: agarra quem está ao alcance e o traz para perto', () => {
  const M = fight('storm', 240);
  const [A, B] = M.fighters;
  const ev = collect(M, 40, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'hit'), 'devia agarrar a 240');
  assert.ok(Math.abs(B.x - A.x) < 170, `o oponente devia vir para perto (${Math.abs(B.x - A.x)})`);
});

test('desarme: arranca a arma de empunhar, o oponente fica sem as mãos e a arma sai pelo próximo golpe com o dano dela', () => {
  const M = fight('ronin', 250);
  const [A, B] = M.fighters;
  const ev = collect(M, 18, i => (i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0));
  const dis = ev.find(e => e.type === 'tkDisarm');
  assert.ok(dis, 'devia desarmar o rōnin');
  assert.equal(dis.wpn, 'odachi');
  const blade = M.projectiles.find(P => P.type === 'telekineticBlade');
  assert.ok(blade && blade.hold, 'a arma fica presa na mão');
  assert.ok(B.lockHandT > 90, 'o oponente fica 2 s sem as mãos');
  // sem as mãos: golpe leve não sai; chute sai
  run(M, 40);
  S.stepMatch(M, [0, S.IN.LIGHT]);
  assert.equal(B.mv, null, 'golpe de mão não sai');
  run(M, 3);
  S.stepMatch(M, [0, S.IN.KICK]);
  assert.notEqual(B.mv, null, 'chute sai');
  run(M, 40);
  const fresh = fight('ronin', 300);
  const [A3, B3] = fresh.fighters;
  collect(fresh, 18, i => (i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0));
  run(fresh, 30);
  const ev2 = collect(fresh, 50, i => (i === 0 ? S.IN.HEAVY : 0));
  const hit = ev2.find(e => e.type === 'hit' && e.proj);
  assert.ok(hit, 'a arma arremessada devia acertar');
  assert.equal(hit.dmg, 70);
  void A; void A3; void B3;
});

test('desarme: manopla, marionete e correntes não saem; sem arma de empunhar a trava é de 1 s', () => {
  for (const foe of ['lava', 'puppeteer', 'infernal', 'capoeira', 'rune']) {
    const M = fight(foe, 250);
    const [, B] = M.fighters;
    const ev = collect(M, 18, i => (i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0));
    assert.ok(!ev.some(e => e.type === 'tkDisarm'), `${foe} não devia ser desarmado`);
    assert.ok(ev.some(e => e.type === 'tkLock'), `${foe} devia ter o braço travado`);
    assert.ok(!M.projectiles.some(P => P.type === 'telekineticBlade'));
    assert.ok(B.lockHandT > 30 && B.lockHandT <= 60, `${foe}: trava ${B.lockHandT}`);
  }
});

test('desarme tem recarga: não dá para travar o oponente sem parar', () => {
  const M = fight('capoeira', 250);
  const [A] = M.fighters;
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.LEFT, 0]);
  assert.equal(A.mv, 'SB');
  run(M, 45);
  assert.equal(A.mv, null);
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.LEFT, 0]);
  assert.notEqual(A.mv, 'SB', 'em recarga');
  run(M, 240);
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.LEFT, 0]);
  assert.equal(A.mv, 'SB');
});

test('a pegada: no combo fluido o oponente fica preso na mão espectral e acompanha a pose', () => {
  const M = fight('storm', 100);
  const [A, B] = M.fighters;
  let held = 0, maxUp = 0;
  for (let i = 0; i < 90; i++) {
    const back = S.IN.LEFT;
    S.stepMatch(M, [(i % 3 === 0 ? S.IN.LIGHT : 0) | S.IN.DOWN, 0]);
    if (A.mv === 'LCD' && B.anim === 'tkHeld') { held++; maxUp = Math.min(maxUp, B.y); }
    void back;
  }
  assert.ok(held > 15, `devia ficar preso por vários quadros (${held})`);
  assert.ok(maxUp < -60, `o martelo devia erguer o oponente (${maxUp})`);
});

test('Peso Invisível: a mão cai do alto, em cima do oponente; bloqueável e crava quem está no ar', () => {
  const M = fight('storm', 300);
  const [, B] = M.fighters;
  const ev = collect(M, 45, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  const hit = ev.find(e => e.type === 'hit');
  assert.ok(hit && hit.proj, 'devia acertar o oponente parado a 300');
  assert.ok(['juggle', 'down', 'getup'].includes(B.st) || B.y < 0);
  const M2 = fight('storm', 300);
  const [, B2] = M2.fighters;
  const ev2 = collect(M2, 45, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0), S.IN.BLOCK);
  assert.ok(ev2.some(e => e.type === 'block'), 'bloqueável');
  assert.ok(!ev2.some(e => e.type === 'hit'));
  void B2;
  // no ar: desce de vez
  const M3 = fight('storm', 300);
  const [, B3] = M3.fighters;
  S.stepMatch(M3, [S.IN.SPECIAL | S.IN.DOWN, 0]);
  run(M3, 8);
  B3.y = -260; B3.vy = 0; B3.st = 'air'; B3.anim = 'fall';
  let vy = 0;
  for (let i = 0; i < 20; i++) { S.stepMatch(M3, [0, 0]); if (M3.events.some(e => e.type === 'hit')) { vy = B3.vy; break; } }
  assert.ok(vy > 300, `no ar a mão devia cravar para baixo (vy ${vy})`);
});

test('Mão que Levanta: pega quem pula, sobe com ele preso e lança', () => {
  const M = fight('storm', 130);
  const [A, B] = M.fighters;
  S.stepMatch(M, [0, S.IN.UP]);
  run(M, 6);
  const ev = collect(M, 40, i => (i === 0 ? S.IN.SPECIAL | S.IN.UP : 0));
  assert.equal(ev.filter(e => e.type === 'hit').length, 2, 'dois acertos');
  assert.ok(B.y < -100, `devia estar lá no alto (${B.y})`);
  assert.equal(A.y, 0, 'ele fica no chão');
});

test('no ar: a Mão Fantasma voa em diagonal e acerta quem está no chão; a Queda mergulha e quica', () => {
  const M = fight('storm', 330);
  const [A] = M.fighters;
  A.y = -300; A.st = 'air'; A.anim = 'fall'; A.vy = 0;
  const ev = collect(M, 40, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'tkPhantom'));
  assert.ok(ev.some(e => e.type === 'hit' && e.proj), 'a mão fantasma devia acertar');

  const M2 = fight('storm', 130);
  const [A2] = M2.fighters;
  A2.y = -300; A2.st = 'air'; A2.anim = 'fall'; A2.vy = 0;
  const ev2 = collect(M2, 40, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  assert.ok(ev2.some(e => e.type === 'hit'), 'a queda devia acertar');
});

test('Três Mãos: barra cheia, cinemática e dano total ≥ 250', () => {
  const M = fight('storm', 220);
  const [A, B] = M.fighters;
  A.meter = 100;
  const hp0 = B.hp;
  const ev = collect(M, 300, i => (i === 0 ? S.IN.SUPER : 0));
  assert.ok(ev.some(e => e.type === 'superFlash'));
  assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'threeHands'));
  assert.ok(ev.some(e => e.type === 'cineFinal'));
  assert.ok(hp0 - B.hp >= 250, `dano ${hp0 - B.hp}`);
  const names = ev.filter(e => e.type === 'cinefx').map(e => e.name);
  for (const n of ['tkThreeSummon', 'tkThreeSqueeze', 'tkThreeRaise', 'tkThreeCrater']) assert.ok(names.includes(n), `faltou ${n}`);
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
        // os combos de ← terminam com o oponente do outro lado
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

test('determinismo: a mesma partida com a mesma semente dá o mesmo resultado', () => {
  const a = playMatch(S, { p1: 'telekinetic', p2: 'ronin', seed: 11 });
  const b = playMatch(S, { p1: 'telekinetic', p2: 'ronin', seed: 11 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.equal(a.M.fighters[0].hp, b.M.fighters[0].hp);
  assert.equal(a.M.fighters[1].hp, b.M.fighters[1].hp);
  assert.ok(a.counts.moves['telekinetic.SN'] !== undefined || a.counts.hit > 0);
});

test('a IA usa a Pinça contra projéteis que ela pode pegar', () => {
  let presos = 0;
  for (const seed of [11, 23, 37, 41]) {
    playMatch(S, { p1: 'telekinetic', p2: 'ninja', s1: 'defensive', s2: 'aggressive', l1: 'normal', l2: 'normal', seed, onFrame: (M) => {
      for (const e of M.events) if (e.type === 'projHold' && e.slot === 0) presos++;
    } });
  }
  assert.ok(presos >= 2, `a IA prendeu só ${presos} projéteis em 4 partidas contra o Ninja`);
});
