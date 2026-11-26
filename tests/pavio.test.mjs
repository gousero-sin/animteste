// Testes de Hanabi, a Artífice da Pólvora (id: 'pavio', prefixo: 'pav', motor 4.5):
// identidade, O Pavio Aceso (acender com SD ou acerto de especial em 150q, contagem 1/q, abanar −18q em normais/combos,
// Crisântemo Real nas 3 cores de Sal Metálico ciclando 0→1→2→0, Falha de Pólvora de 10 de dano com piso 1, SB trocando
// sal apagado e cortando pavio por +15 de barra aceso), aberturas a 90 e 110 com scale 0.97, os 10 combos fluidos contra
// storm e monk a 90 e 110 (LCB e KCB trocando de lado), supremo Grande Festival de Verão >= 265, round novo, espelho,
// determinismo nos dois slots, IA, 3 regras de palco (pvvList, pvvTide, pvvBreak), integridade estática e Vista 4.5.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCrucible, crucibleFiles, CRUCIBLE_IDS } from './crucible-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCrucible('pavio');
const I = S.IN;
const C = S.CHARS.pavio;

function match(p2 = 'storm', dist = 200, p1 = 'pavio', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 3, skipIntro: true }, o));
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
const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;
const sim = name => C.onTick.constructor(`return ${name}`)();
const pavLight = sim('pavLight');

// ---------- Identidade ----------
test('identidade: motor 4.5, 49 golpes, descrições, arma spear 108, corda de 12 nós e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Hanabi, a Artífice da Pólvora');
  assert.equal(C.short, 'HANABI');
  assert.equal(C.glyph, '焔');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc adequada`);
  }
  assert.doesNotMatch(C.desc, /motor/i);
  assert.ok(C.desc.length <= 150, `C.desc <= 150 (${C.desc.length})`);
  assert.equal(C.stats.hp, 930); assert.equal(C.stats.walkF, 305); assert.equal(C.stats.run, 700); assert.equal(C.stats.weight, 0.82);
  assert.equal(C.rig.scale, 0.97); assert.equal(C.rig.lw, 13); assert.equal(C.rig.tw, 15); assert.equal(C.rig.hr, 20);
  assert.equal(C.R.weapon, 'spear'); assert.equal(C.rig.spearLen, 108);
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.pav).join(' '), 'strip:happiB strip:happiF strip:cord');

  const rig = fs.readFileSync(new URL('../src/fighters/draw-pavio-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /PAV_FUSE_N = 12\b/, 'corda de pavio de 12 nós');
  assert.match(rig, /new PhysRope\(PAV_FUSE_N,/, 'PhysRope na corda de pavio');
  assert.match(rig, /new OrbitSwarm\(PAV_SPARK_N,/, 'OrbitSwarm de fagulhas');
  const draw = fs.readFileSync(new URL('../src/fighters/draw-pavio.js', import.meta.url), 'utf8');
  assert.match(draw, /\bdrawSpear:\s*pavDrawSpear\b/, 'drawSpear customizado do morteiro');
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-pavio-motion.js', import.meta.url), 'utf8'), /defineMotion\('pavio', \{/);

  // OrbitSwarm é puramente visual: nada na simulação o usa
  const simMoves = fs.readFileSync(new URL('../src/moves/pavio.js', import.meta.url), 'utf8')
    + fs.readFileSync(new URL('../src/moves/pavio-special.js', import.meta.url), 'utf8');
  assert.doesNotMatch(simMoves, /OrbitSwarm|smokeRings/);
});

// ---------- Mecânica: O Pavio Aceso ----------
test('Pavio Aceso: começa apagado em Estrôncio (pavLit=0, pavFuse=0, pavSalt=0)', () => {
  const M = match(), A = M.fighters[0];
  assert.equal(A.pavLit, 0); assert.equal(A.pavFuse, 0); assert.equal(A.pavSalt, 0);
});

test('Pavio Aceso: SD acende em 150 quadros mesmo errando; se já aceso, adianta 45 quadros', () => {
  const M = match('storm', 600), A = M.fighters[0];
  const ev1 = steps(M, 1, I.SPECIAL | I.DOWN);
  assert.equal(hits(ev1).length, 0);
  assert.equal(A.pavLit, 1); assert.equal(A.pavFuse, 150);
  assert.ok(ev1.some(e => e.type === 'pavLight' && e.slot === 0));
  steps(M, 29);
  assert.equal(A.pavFuse, 121); assert.equal(A.st, 'idle');
  const ev2 = steps(M, 1, I.SPECIAL | I.DOWN);
  assert.equal(A.pavFuse, 75);
  assert.ok(ev2.some(e => e.type === 'pavFan' && e.by === 45));
});

test('Pavio Aceso: acertar especial ofensivo (SN, SF, SU, JS, JSD) acende em 150; defender ou errar não acende', () => {
  // SN acertando acende; bloqueado ou longe não acende
  {
    const M = match('storm', 300), A = M.fighters[0];
    const ev = steps(M, 25, i => (i === 0 ? I.SPECIAL : 0));
    assert.ok(hits(ev).some(e => e.mv === 'pavStar'), 'SN acertou');
    assert.equal(A.pavLit, 1);
    assert.ok(ev.some(e => e.type === 'pavLight'));
  }
  {
    const M = match('storm', 300), A = M.fighters[0];
    steps(M, 10, 0, I.BLOCK);
    const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL : 0), I.BLOCK);
    assert.ok(ev.some(e => e.type === 'block'), 'bloqueou SN');
    assert.equal(A.pavLit, 0, 'bloqueio não acende');
  }
  {
    const M = match('storm', 850), A = M.fighters[0];
    steps(M, 45, i => (i === 0 ? I.SPECIAL : 0));
    assert.equal(A.pavLit, 0, 'errar SN não acende');
  }

  // SF e SU acertando acendem
  for (const [bits, dist, mv] of [[I.SPECIAL | I.RIGHT, 220, 'SF'], [I.SPECIAL | I.UP, 80, 'SU']]) {
    const M = match('storm', dist), A = M.fighters[0];
    const ev = steps(M, 30, i => (i === 0 ? bits : 0));
    assert.ok(hits(ev).some(e => e.mv === mv), `${mv} acertou`);
    assert.equal(A.pavLit, 1, `${mv} acendeu`);
  }

  // JS e JSD no ar acertando acendem
  {
    const M = match('storm', 200), A = M.fighters[0];
    steps(M, 1, I.UP); steps(M, 10);
    const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL : 0));
    assert.ok(hits(ev).some(e => e.mv === 'pavAirStar'), 'JS acertou');
    assert.equal(A.pavLit, 1, 'JS acendeu');
  }
  {
    const M = match('storm', 90), A = M.fighters[0];
    steps(M, 1, I.UP); steps(M, 10);
    const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
    assert.ok(hits(ev).some(e => e.mv === 'JSD'), 'JSD acertou');
    assert.equal(A.pavLit, 1, 'JSD acendeu');
  }
});

test('Pavio Aceso: contagem regressiva 1/quadro e aceleração de −18 quadros por golpe normal ou de combo que acerta', () => {
  const M = match('storm', 95), A = M.fighters[0];
  pavLight(M, A, 'test');
  assert.equal(A.pavFuse, 150);

  // 10 quadros parada → 140
  steps(M, 10);
  assert.equal(A.pavFuse, 140);

  // L1 (s: 5): em 6 quadros passam 6 ticks (−6) + 1 acerto normal (−18) = −24 → 116
  const ev = steps(M, 6, i => (i === 0 ? I.LIGHT : 0));
  assert.equal(hits(ev).length, 1);
  assert.ok(ev.some(e => e.type === 'pavFan' && e.by === 18 && e.mv === 'L1'));
  assert.equal(A.pavFuse, 116);

  // Golpe normal bloqueado não adianta os 18 quadros (só desconta os quadros fora do blockstop de 2q)
  const M2 = match('storm', 95), A2 = M2.fighters[0];
  steps(M2, 10, 0, I.BLOCK);
  pavLight(M2, A2, 'test');
  const evB = steps(M2, 10, i => (i === 0 ? I.LIGHT : 0), I.BLOCK);
  assert.ok(evB.some(e => e.type === 'block'));
  assert.ok(!evB.some(e => e.type === 'pavFan'), 'bloqueado não abana');
  assert.equal(A2.pavFuse, 142);
});

test('Crisântemo Real no zero: explode nas 3 cores de Sal Metálico e cicla 0 → 1 → 2 → 0', () => {
  // 0 = Estrôncio (rubro): 30 de dano + lançamento para cima; cicla para 1
  {
    const M = match('storm', 260), [A, B] = M.fighters;
    A.pavSalt = 0; pavLight(M, A, 'test'); A.pavFuse = 3;
    const hp0 = B.hp;
    const ev = steps(M, 15);
    assert.equal(A.pavLit, 0);
    assert.equal(A.pavSalt, 1, '0 → 1');
    assert.ok(ev.some(e => e.type === 'pavBloomFire' && e.salt === 0 && e.nextSalt === 1));
    const h = hits(ev).filter(e => e.mv === 'pavBloom');
    assert.equal(h.length, 1);
    assert.equal(hp0 - B.hp, 30);
    assert.ok(B.vy < 0 || B.y < 0, 'Estrôncio lançou para o alto');
  }

  // 1 = Cobre (esmeralda): 24 de dano amplo antiaéreo + empurrão horizontal; cicla para 2
  {
    const M = match('storm', 260), [A, B] = M.fighters;
    B.y = -170; B.vy = 0; B.st = 'air'; B.anim = 'fall';
    A.pavSalt = 1; pavLight(M, A, 'test'); A.pavFuse = 2;
    const x0 = B.x, hp0 = B.hp;
    const ev = steps(M, 12);
    assert.equal(A.pavSalt, 2, '1 → 2');
    const h = hits(ev).filter(e => e.mv === 'pavBloom');
    assert.equal(h.length, 1);
    assert.equal(hp0 - B.hp, 24);
    assert.ok(B.x > x0 + 25, 'Cobre pegou no alto e empurrou');
  }

  // 2 = Potássio (violeta): 3 estalos rápidos (9 + 9 + 10 = 28) e pressão extra na guarda (+8 bstun sobre 12 = 20); cicla para 0
  {
    const M = match('storm', 240), [A, B] = M.fighters;
    A.pavSalt = 2; pavLight(M, A, 'test'); A.pavFuse = 2;
    const hp0 = B.hp;
    const ev = steps(M, 25);
    assert.equal(A.pavSalt, 0, '2 → 0');
    const h = hits(ev).filter(e => e.mv === 'pavBloom');
    assert.equal(h.length, 3, '3 estalos de Potássio');
    assert.equal(hp0 - B.hp, 28, '9 + 9 + 10 = 28');
  }
  {
    const M = match('storm', 240), [A, B] = M.fighters;
    steps(M, 10, 0, I.BLOCK);
    A.pavSalt = 2; pavLight(M, A, 'test'); A.pavFuse = 2;
    const ev = steps(M, 25, 0, I.BLOCK);
    const blks = ev.filter(e => e.type === 'block' && e.slot === 1);
    assert.equal(blks.length, 3, 'Potássio estala 3 vezes na guarda');
    assert.ok(B.stunT >= 15, `bstun de Potássio alto (${B.stunT})`);
  }

  // Rival longe (> 380): explode a 220 unidades à frente de Hanabi
  {
    const M = match('storm', 640), A = M.fighters[0];
    pavLight(M, A, 'test'); A.pavFuse = 1;
    steps(M, 1);
    const P = M.projectiles.find(p => p.type === 'pavBloom');
    assert.ok(P, 'criou pavBloom');
    assert.ok(near(P.x, A.x + A.face * 220, 1), `explodiu a 220 à frente (${P.x})`);
  }
});

test('Falha de Pólvora: se pega em hitstun ou juggle quando zera, perde 10 de vida (piso 1) sem ferir o rival', () => {
  // Em hitstun
  {
    const M = match('monk', 90), [A, B] = M.fighters;
    pavLight(M, A, 'test'); A.pavFuse = 10;
    const aHp0 = A.hp, bHp0 = B.hp;
    // Monk acerta golpe leve de bastão e A está em hitstun quando pavFuse zera
    const ev = steps(M, 22, 0, i => (i === 0 ? I.LIGHT : 0));
    const hitTaken = ev.find(e => e.type === 'hit' && e.target === 0);
    assert.ok(hitTaken, 'Monk acertou');
    assert.ok(ev.some(e => e.type === 'pavMisfire' && e.slot === 0), 'falhou em hitstun');
    assert.equal(aHp0 - A.hp, hitTaken.dmg + 10, 'perdeu 10 de vida da falha');
    assert.equal(A.pavLit, 0);
    assert.equal(B.hp, bHp0, 'rival ileso');
    assert.ok(!ev.some(e => e.type === 'proj' && e.ptype === 'pavBloom'), 'sem Crisântemo Real');
  }
  // Em juggle e com pouca vida: piso 1 nunca nocauteia sozinho
  {
    const M = match('storm', 400), A = M.fighters[0];
    pavLight(M, A, 'test'); A.pavFuse = 2;
    A.hp = 6;
    A.st = 'juggle'; A.sf = 0; A.anim = 'airHit'; A.y = -90; A.vy = 0; A.stunT = 30;
    const ev = steps(M, 4);
    assert.ok(ev.some(e => e.type === 'pavMisfire'));
    assert.equal(A.hp, 1, 'piso 1 respeitado');
    assert.notEqual(A.st, 'ko');
  }
});

test('SB (Cortar o Pavio, recarga 90): apagado cicla Sal Metálico (22 dano); aceso apaga por +15 de barra (28 dano)', () => {
  assert.equal(C.moves.SB.cd, 90);
  // Apagado: cicla 0 → 1 e bate 22 de perto; recarga bloqueia repetição imediata
  {
    const M = match('storm', 120), [A, B] = M.fighters;
    const hp0 = B.hp;
    const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
    assert.equal(A.pavSalt, 1);
    assert.ok(ev.some(e => e.type === 'pavSaltSwap' && e.salt === 1));
    assert.equal(hp0 - B.hp, 22);
    const again = steps(M, 15, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
    assert.ok(!again.some(e => e.type === 'move' && e.id === 'SB'), 'recarga de 90 quadros');
  }

  // Aceso: apaga o pavio, soma +15 de barra (além do ganho normal do golpe) e bate 28
  {
    const M = match('storm', 600), A = M.fighters[0];
    pavLight(M, A, 'test');
    A.meter = 20;
    const ev = steps(M, 28, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
    assert.equal(A.pavLit, 0);
    assert.equal(A.pavFuse, 0);
    assert.equal(A.meter, 35, '+15 de barra exatos errando longe');
    assert.ok(ev.some(e => e.type === 'pavSnip'));
  }
  {
    const M = match('storm', 140), [A, B] = M.fighters;
    pavLight(M, A, 'test');
    const hp0 = B.hp;
    steps(M, 28, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
    assert.equal(hp0 - B.hp, 28, 'brasa cortada causa 28 de dano');
  }
});

// ---------- Demais golpes especiais e direcionais ----------
test('SU tem invulnerabilidade 1..6; HD levanta; HB puxa para ~90; JSD quica de volta ao ar', () => {
  assert.equal(C.moves.SU.inv.join(','), '1,6');

  const M1 = match('storm', 120);
  const ev1 = steps(M1, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(hits(ev1).some(e => e.mv === 'HD' && e.launch), 'HD lançou');

  const M2 = match('storm', 210), [A2, B2] = M2.fighters;
  const ev2 = steps(M2, 42, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(hits(ev2).some(e => e.mv === 'HB'));
  assert.ok(near(Math.abs(B2.x - A2.x), 90, 14), `HB puxou para ${Math.abs(B2.x - A2.x)}`);

  const M3 = match('storm', 600), A3 = M3.fighters[0];
  steps(M3, 1, I.UP); steps(M3, 12);
  let bounced = false;
  steps(M3, 40, i => {
    if (A3.st === 'air' && A3.vy < -300 && A3.y > -60 && i > 4) bounced = true;
    return i === 0 ? I.SPECIAL | I.DOWN : 0;
  });
  assert.ok(bounced, 'JSD quicou no chão');
});

// ---------- Aberturas com scale 0.97 e os 10 combos fluidos ----------
const OPENINGS = [
  ['L1', I.LIGHT], ['LF', I.LIGHT | I.RIGHT], ['LD', I.LIGHT | I.DOWN], ['LU', I.LIGHT | I.UP], ['LB', I.LIGHT | I.LEFT],
  ['K', I.KICK], ['KF', I.KICK | I.RIGHT], ['KD', I.KICK | I.DOWN], ['KU', I.KICK | I.UP], ['KB', I.KICK | I.LEFT],
  ['H', I.HEAVY], ['HF', I.HEAVY | I.RIGHT], ['HU', I.HEAVY | I.UP],
];

test('todas as aberturas terrestres (incluindo LB e KB) acertam storm e monk a 90 e 110 mesmo com scale 0.97', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const [id, bits] of OPENINGS) {
    const ev = steps(match(p2, dist), 30, i => (i === 0 ? bits : 0));
    if (!hits(ev).some(e => e.mv === id)) fails.push(`${p2}@${dist} ${id}`);
  }
  assert.deepEqual(fails, []);
});

const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first, lit = false) {
  const M = S.createMatch({ p1: 'pavio', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  if (lit) pavLight(M, A, 'test');
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let seen = false, n = 0, x0 = 0;
  for (let i = 0; i < 220; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
    if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
    if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
  }
  return { seen, n, flipped: Math.sign(B.x - A.x) !== x0, M };
}

test('os 10 combos fluidos conectam 3+ acertos contra storm e monk a 90 e 110; só LCB e KCB trocam de lado', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const first in FIN) {
        const r = fluid(p2, dist, first, false);
        const wantFlip = first === 'LB' || first === 'KB';
        if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
        else if (wantFlip && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
        else if (!wantFlip && r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: trocou de lado indevidamente`);
        const mv = C.moves[FIN[first]];
        assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
        assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]}: golpe final pesa`);
      }
    }
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: dano nas faixas de referência (leve 110–135, chute 125–150) e funcionam também com o pavio aceso', () => {
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
  }
  const fails = [];
  for (const first in FIN) {
    const r = fluid('storm', 100, first, true);
    if (!r.seen || r.n < 3) fails.push(`aceso ${FIN[first]}: ${r.n}`);
  }
  assert.deepEqual(fails, []);
});

// ---------- Golpes Carregados (H, HF, HD, SN) ----------
test('golpes carregados (chargeLv===2): H, HF e HD têm g:68, wb/gb, acendem o pavio apagado ou adiantam −30q aceso; SN dispara pavGrandStar', () => {
  for (const id of ['H', 'HF', 'HD']) {
    const mv = C.moves[id], h = mv.hits[0];
    assert.ok(mv.charge && mv.charge.min === 15 && mv.charge.max === 38 && mv.charge.btn === I.HEAVY, `${id} charge`);
    assert.ok(h.ch && h.ch.g === 68 && h.ch.big === 2 && h.ch.stop === 10, `${id} h.ch`);
    assert.ok(id === 'HD' ? h.ch.gb : h.ch.wb, `${id} wb/gb`);
  }
  assert.ok(C.moves.SN.charge && C.moves.SN.charge.min === 14 && C.moves.SN.charge.max === 34 && C.moves.SN.charge.btn === I.SPECIAL);

  // H em chargeLv === 2: acende o pavio apagado e quebra guarda (g: 68 contra estamina baixa / alto dano)
  {
    const M = match('storm', 120), [A, B] = M.fighters;
    B.stamina = 60;
    const ev = steps(M, 60, I.HEAVY, I.BLOCK);
    assert.ok(ev.some(e => e.type === 'chargeRelease' && e.lv === 2), 'H chegou a chargeLv 2');
    assert.ok(ev.some(e => e.type === 'guardBreak'), 'H carregado quebrou guarda');
    assert.equal(A.pavLit, 1, 'H carregado acendeu o pavio');
  }
  // HF e HD em chargeLv === 2 com pavio já aceso: adiantam −30 quadros (sem descontar −18 extra no mesmo golpe!)
  for (const [bits, id, dist] of [[I.HEAVY | I.RIGHT, 'HF', 220], [I.HEAVY | I.DOWN, 'HD', 125]]) {
    const M = match('storm', dist), A = M.fighters[0];
    pavLight(M, A, 'test');
    const ev = steps(M, 60, bits, 0);
    assert.ok(hits(ev).some(e => e.mv === id), `${id} carregado acertou`);
    assert.ok(ev.some(e => e.type === 'pavFan' && e.by === 30 && e.mv === id), `${id} adiantou −30q`);
    assert.ok(!ev.some(e => e.type === 'pavFan' && e.by === 18 && e.mv === id), `${id} sem −18q duplicado`);
  }
  // SN em chargeLv === 2: dispara Bomba Shakudama Tripla (PROJ.pavGrandStar), acerta 3x, abre crisântemo duplo e acende
  {
    const M = match('storm', 360), [A, B] = M.fighters;
    const hp0 = B.hp;
    const ev = steps(M, 85, i => (i < 44 ? I.SPECIAL : 0), 0);
    assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'pavGrandStar'), 'saiu pavGrandStar');
    assert.equal(hits(ev).filter(e => e.mv === 'pavGrandStar').length, 3, '3 acertos da Shakudama Tripla');
    assert.ok(hp0 - B.hp >= 65, `dano alto da Shakudama (${hp0 - B.hp})`);
    assert.ok(ev.some(e => e.type === 'pavGrandDouble'), 'abriu crisântemo duplo');
    assert.equal(A.pavLit, 1, 'pavGrandStar acendeu o pavio');
  }
});

// ---------- Supremo em 3 Atos: Grande Festival de Verão ----------
test('supremo Grande Festival de Verão (3 atos): cinemática completa, >= 265 de dano (280 base, 300 aceso), sem barra não sai', () => {
  assert.equal(C.moves.X.hits[0].cine, 'pavFestival');

  // Apagado: 280 de dano (15 abertura + 20 rojão-dragão + 45 Peônia + 45 Saturno + 45 Crossette + 110 Coroa Kamuro)
  {
    const M = match('storm', 200), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    let cine = false;
    const ev = [];
    for (let i = 0; i < 450; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'entrou na cinemática');
    const dmg = 3000 - B.hp;
    assert.ok(dmg >= 265, `dano ${dmg} >= 265`);
    assert.equal(dmg, 280);
    assert.equal(ev.filter(e => e.type === 'cineHit').map(e => e.dmg).join(','), '20,45,45,45');
  }

  // Com pavio aceso: +20 de bônus festivo = 300 de dano e pavio consumido limpo
  {
    const M = match('storm', 200), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; pavLight(M, A, 'test');
    let cine = false;
    for (let i = 0; i < 450; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    assert.ok(cine);
    assert.equal(3000 - B.hp, 300);
    assert.equal(A.pavLit, 0);
  }

  // Sem barra: nada
  {
    const M = match('storm', 200);
    steps(M, 40, i => (i === 0 ? I.SUPER : 0));
    assert.ok(!M.cine);
  }
});

// ---------- Round novo, espelho, determinismo, simetria de slot e IA ----------
test('round novo: pavLit, pavFuse e pavSalt voltam a zero', () => {
  const M = S.createMatch({ p1: 'pavio', p2: 'storm', seed: 7 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, litOnce = false;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (A.pavLit === 1) litOnce = true;
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(A.pavLit, 0);
      assert.equal(A.pavFuse, 0);
      assert.equal(A.pavSalt, 0);
      checked++;
    }
  }
  assert.equal(checked, 1, 'houve segundo round');
  assert.ok(litOnce, 'acendeu o pavio no primeiro round');
});

test('espelho: pavio contra pavio mantém estados independentes em cada lutadora', () => {
  const r = playMatch(S, { p1: 'pavio', p2: 'pavio', seed: 17 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) {
    assert.ok(F.pavFuse >= 0 && F.pavFuse <= 150);
    assert.ok([0, 1, 2].includes(F.pavSalt));
  }
  // Roteirizado: P1 usa SD longe → só P1 acende
  const M = match('pavio', 500, 'pavio'), [A, B] = M.fighters;
  steps(M, 10, i => (i === 0 ? I.SPECIAL | I.DOWN : 0), 0);
  assert.equal(A.pavLit, 1);
  assert.equal(B.pavLit, 0);
});

function fuseTrace(p1, p2, seed) {
  const out = [];
  const r = playMatch(S, {
    p1, p2, seed,
    onFrame: M => {
      for (const F of M.fighters) if (F.pavFuse !== undefined) out.push(F.pavLit, F.pavFuse, F.pavSalt);
    },
  });
  return { r, out };
}

test('determinismo e simetria: mesma semente dá a mesma luta nos dois lados, e slot 0 === slot 1', () => {
  const a = fuseTrace('pavio', 'tide', 21), b = fuseTrace('pavio', 'tide', 21);
  assert.equal(a.r.frames, b.r.frames);
  assert.deepEqual(a.r.wins, b.r.wins);
  assert.ok(a.out.some((v, i) => i % 3 === 0 && v === 1), 'o pavio acendeu');
  assert.deepEqual(a.out, b.out);

  const c = fuseTrace('monk', 'pavio', 22), d = fuseTrace('monk', 'pavio', 22);
  assert.equal(c.r.frames, d.r.frames);
  assert.deepEqual(c.r.wins, d.r.wins);
  assert.deepEqual(c.out, d.out);

  // Simetria exata de slot 0 vs slot 1
  const runSlot = slot => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'pavio', p2: slot ? 'pavio' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? 150 : -150; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    const trace = [];
    for (let i = 0; i < 180; i++) {
      const fwd = slot ? I.LEFT : I.RIGHT;
      const bits = i === 0 ? (I.SPECIAL | I.DOWN) : (i >= 35 && i < 65 ? fwd : i === 70 ? I.LIGHT : 0);
      S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
      trace.push(A.pavLit, A.pavFuse, A.pavSalt);
    }
    return trace;
  };
  assert.deepEqual(runSlot(0), runSlot(1));
});

test('IA usa a mecânica: acende o pavio, estoura Crisântemo Real e usa especiais e combos', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'pavio', p2: ['ronin', 'storm', 'hood'][k % 3],
      s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: M => {
        for (const e of M.events) {
          const n = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type === 'proj' ? e.ptype : e.type;
          if (/^(pav|mv:)/.test(n)) seen[n] = (seen[n] || 0) + 1;
        }
      },
    });
  }
  assert.ok(seen.pavLight > 0, 'IA acendeu o pavio');
  assert.ok(seen.pavBloomFire > 0 || seen.pavBloom > 0, 'IA detonou Crisântemo Real');
  assert.ok(seen['mv:SN'] > 0 || seen['mv:SF'] > 0 || seen['mv:SD'] > 0, 'IA usou especiais');
});

// ---------- Regras de palco (Palco Vivo) ----------
for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
  test(`partida completa com a regra ${rule} termina sem erro e sem NaN`, () => {
    const M = S.createMatch({ p1: 'pavio', p2: 'monk', seed: 31, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 11), S.createAI(1, 'chaotic', 13)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const F of M.fighters) {
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y), `quadro ${f}: pos`);
        if (F.pavFuse !== undefined) assert.ok(Number.isFinite(F.pavFuse) && Number.isFinite(F.pavSalt), `quadro ${f}: pav`);
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
  });
}

// ---------- Integridade estática e áudio ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['pavio', 'pavio-special', 'pavio-plus', 'pavio-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const COMBO_FX_SRC = read('src/fx/pavio-combo.js');
const CINE_FX_SRC = read('src/fx/pavio-cine.js');
const FX_SRC = ['pavio', 'pavio-spells', 'pavio-combo', 'pavio-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['pavio-rig', 'pavio', 'pavio-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-pavio.js');

test('todo som, impacto, 10 FXD únicos de combos fluidos, cenas do supremo, projéteis e animações existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx:\s*|Sound\.sfx\()'(pav\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx:\s*'(pav\w+)'(?!\s*\+)/g)) {
    assert.ok(new RegExp(`\\b${n}:\\s*\\(x, y`).test(FX_SRC), `impacto ${n}`);
  }
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev:\s*\[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+,\s*'(pav\w+)'\]/g).concat(uniq(MOVE_SRC, /name:\s*'(pav\w+)',\s*o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M,\s*'(pav\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  }
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(pav\w+)'/g)) {
    assert.ok(new RegExp(`FXD\\.${n}\\s*=`).test(FX_SRC), `FXD.${n}`);
  }
  // Os 10 FXD únicos dos 10 combos fluidos existem e pavio-combo.js não usa pavChrys!
  const tenComboFxd = ['pavTezutsuRack', 'pavPaperDragon', 'pavPanchaoStrip', 'pavTwinRockets', 'pavGiantWheel',
    'pavKamuroCanopy', 'pavImperialTripod', 'pavStarMine', 'pavSkyLadder', 'pavChochinVeil'];
  for (const fxd of tenComboFxd) assert.match(COMBO_FX_SRC, new RegExp(`FXD\\.${fxd}\\s*=`), `FXD único ${fxd}`);
  assert.doesNotMatch(COMBO_FX_SRC.replace(/\/\/.*$/gm, ''), /pavChrys/, 'zero pavChrys em pavio-combo.js');
  assert.match(CINE_FX_SRC, /ctx\.getTransform\(\)/, 'supremo usa getTransform para cobrir 100% da câmera');
  for (const fn of ['pavDrawDoublePeony', 'pavDrawSaturnShell', 'pavDrawCrossetteShell']) {
    assert.match(CINE_FX_SRC, new RegExp(`function ${fn}\\b`), `abertura do Ato 2: ${fn}`);
  }
  for (const id of ['pavStar', 'pavGrandStar', 'pavAirStar', 'pavBloom']) {
    assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  }
  assert.ok(/Kairos\.defineKind\('pavStar'/.test(FX_SRC), 'forma própria no Kairos');
  const anims = uniq(read('src/fighters/draw-pavio-motion.js'), /anim:\s*'([\w.]+)'/g)
    .concat(['pavRise', 'pavApex', 'pavFall', 'pavBrake', 'pavAlert', 'pavLitIdle', 'ready']);
  for (const n of anims) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
});

test('a simulação não lê apresentação nem acaso, e não há leituras desprotegidas de F.ib', () => {
  const src = (MOVE_SRC + read('src/fighters/pavio.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) {
    assert.ok(!src.includes(bad), `proibido na simulação: ${bad}`);
  }
  // Nenhuma leitura de F.ib sem guarda F.ib && na mesma linha
  const allPav = ['src/fighters/pavio.js', 'src/fighters/draw-pavio-rig.js', 'src/fighters/draw-pavio.js', 'src/fighters/draw-pavio-motion.js',
    'src/moves/pavio.js', 'src/moves/pavio-special.js', 'src/moves/pavio-plus.js', 'src/moves/pavio-combos.js'];
  for (const f of allPav) {
    for (const line of read(f).split('\n')) {
      if (line.includes('.ib.') || line.includes('.ib[')) assert.match(line, /\.ib\s*&&/, `${f}: leitura de .ib sem guarda`);
    }
  }
});

test('todos os 16 sons procedurais de Hanabi tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('pav'));
  assert.ok(names.length >= 16, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- Vista 4.5 e Desenho 2D ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let _viewK = null;
function viewCtx() {
  if (_viewK) return _viewK;
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${CRUCIBLE_IDS.filter(x => x !== 'pavio').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } },
    location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...crucibleFiles('pavio'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'pavio-view.js' });
  K.buildRoster();
  _viewK = K;
  return K;
}

function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip', 'butt']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex && ex.fuse && ex.fuse.pts.length === 12, `${label}: corda de 12 nós`);
  if (ex.fuse.ready) for (const q of ex.fuse.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: nó do pavio`);
  for (const b of [ex.bandA, ex.bandB]) {
    if (b && b.ready) for (const q of b.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: hachimaki`);
  }
  if (ex.sparks && ex.sparks.ready) for (const q of ex.sparks.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: fagulhas`);
  for (const cl of view.cloths || []) {
    if (cl.ready) for (let i = 0; i < cl.x.length; i++) {
      assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.hypot(cl.x[i] - cl.ax, cl.y[i] - cl.ay) <= 420, `${label}: pano ${cl.cfg.pav}`);
    }
  }
  assert.equal(ex.clothResets, 0, `${label}: clothResets disparou`);
}

function mockCanvas2D() {
  const grad = () => ({ addColorStop(o, c) { assert.ok(Number.isFinite(o) && c, 'gradiente inválido'); } });
  const checkNums = (name, args) => {
    for (const v of args) if (typeof v === 'number') assert.ok(Number.isFinite(v), `ctx.${name} recebeu NaN/Inf`);
  };
  return new Proxy({
    fillStyle: '#000', strokeStyle: '#000', shadowColor: '#000', font: '10px sans-serif',
    lineCap: 'round', lineJoin: 'round', textAlign: 'left', textBaseline: 'alphabetic',
    lineWidth: 1, globalAlpha: 1, shadowBlur: 0, globalCompositeOperation: 'source-over',
    createLinearGradient(...a) { checkNums('createLinearGradient', a); return grad(); },
    createRadialGradient(...a) { checkNums('createRadialGradient', a); return grad(); },
    measureText() { return { width: 42 }; },
    getLineDash() { return []; },
  }, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return (...args) => { checkNums(String(prop), args); };
    },
    set(target, prop, val) {
      if (typeof val === 'number') assert.ok(Number.isFinite(val), `ctx.${String(prop)} = ${val}`);
      target[prop] = val;
      return true;
    },
  });
}

test('vista 4.5: perfil sem warnings, esqueleto/corda/happi finitos numa luta inteira e desenho 2D (luta + Puppet) sem NaN', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.pavio, 'MOTION45.pavio registrado');
  const M = K.createMatch({ p1: 'pavio', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'FighterViewV45 ativo');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  const ctx2d = mockCanvas2D();
  let f = 0, drewLit = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 4 === 0) {
      finite(vs[0], `quadro ${f}`);
      K.drawFighter(ctx2d, vs[0], vs[0].S, { M, F: M.fighters[0], frame: M.frame, time: M.frame / 60, zoom: 1 });
      if (M.fighters[0].pavLit === 1) drewLit++;
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(drewLit > 5, 'desenhou o pavio aceso caminhando na luta');

  // HUD e Puppet (env.M === null, sem F.ib nem estado de partida) desenham sem erro nem NaN
  assert.equal(typeof K.CHARS.pavio.look.drawSpear, 'function');
  K.CHARS.pavio.look.hudDraw(ctx2d, M, M.fighters[0], { x: 20, y: 20, w: 260, h: 18, K: 1, side: 0 });
  const pupF = { char: 'pavio', x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', sf: 0, anim: 'idle', af: 0, hp: 930, hpMax: 930, hitMask: 0 };
  const pupV = K.makeFighterView(pupF, 0);
  for (let i = 0; i < 12; i++) {
    pupV.step(pupF, false);
    K.drawFighter(ctx2d, pupV, pupV.S, { M: null, F: pupF, frame: i, time: i / 60, zoom: 1 });
  }
});

for (const id of ['H', 'HF', 'SN', 'LCF']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'pavio', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.pavio.moves[id], A = K.CHARS.pavio.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf}: canal ${k}`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos (${actives})`);
  });
}

test('vista 4.5: quando o pavio acende, a postura de guarda fica mais elétrica', () => {
  const K = viewCtx();
  const sample = lit => {
    const M = K.createMatch({ p1: 'pavio', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -220; B.x = 220;
    K.stepMatch(M, [0, 0]);
    if (lit) { F.pavLit = 1; F.pavFuse = 120; }
    const view = K.makeFighterView(F, 0);
    for (let i = 0; i < 40; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    return Array.from(view.tgt);
  };
  const off = sample(false), on = sample(true);
  const diff = off.reduce((s, v, i) => s + Math.abs(v - on[i]), 0);
  assert.ok(diff > 10, `diferença de postura acesa = ${diff}`);
});
