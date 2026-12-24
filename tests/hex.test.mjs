// Testes da Feiticeira do Caos (versão final, motor 4.5): identidade, O Lance (Rubro, Negro, fichas, dupla quente e
// fria, Sete, Avesso, dados fora da mão, Azar, gaiola do Terno), cada golpe sai e acerta, os oito resultados do lance,
// os dez combos fluidos, o supremo Roleta Carmesim, simetria entre os lados, determinismo, round novo, a IA, a vista 4.5
// numa partida inteira e o boneco da seleção. Rodar: node --test tests/hex.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFinal, finalFiles, FINAL_IDS } from './final-harness.mjs';
import { loadSim } from './harness.mjs';

const S = loadFinal('hex');
const I = S.IN;
const C = S.CHARS.hex;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function match(p2 = 'storm', dist = 200, p1 = 'hex', o = {}) {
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
const sim = name => C.onTick.constructor(`return ${name}`)();
const dice = F => F.fcxDie.join(',');
// põe a mesa num estado (dados e fichas)
const table = (F, r, n, bet = 0) => { F.fcxDie = [r, n]; F.fcxBet = bet; };

test('identidade: motor 4.5, 49 golpes com nome, frases dos especiais, ficha técnica e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Feiticeira do Caos');
  assert.equal(C.short, 'CAOS'); assert.equal(C.glyph, '骰');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 30, id);
  assert.equal(C.stats.hp, 980); assert.equal(C.stats.walkF, 270); assert.equal(C.stats.walkB, 235); assert.equal(C.stats.run, 640);
  assert.equal(C.stats.weight, 0.9); assert.equal(C.stats.jumpV, 1320); assert.ok(!C.stats.glide);
  assert.equal(C.look.accent, '#e0174f'); assert.equal(C.look.ghost, '#ffc6cf'); assert.equal(C.look.tint, '#5e0c26');
  assert.equal(C.look.glowRGB, '255,70,120'); assert.equal(C.look.smearRGB, '200,20,63');
  assert.equal(C.R.weapon, 'sigil');
  const skirt = C.look.cloth[0];
  assert.equal(skirt.type, 'waist'); assert.equal(skirt.cols, 8); assert.equal(skirt.rows, 3); assert.equal(skirt.tatter, 0);
  const rig = read('src/fighters/draw-hex-rig.js');
  assert.match(rig, /new OrbitSwarm\(2,/, 'dois dados em órbita');
  assert.match(rig, /new PhysRope\(FCX_BAND_N,/, 'pontas da venda com física');
  assert.match(read('src/fighters/draw-hex-motion.js'), /defineMotion\('hex', \{/);
  // nada do kit antigo
  const all = ['src/fighters/hex.js', 'src/moves/hex.js', 'src/moves/hex-special.js', 'src/moves/hex-plus.js', 'src/moves/hex-combos.js', 'src/moves/hex-extra.js'].map(read).join('\n');
  assert.doesNotMatch(all, /\bHEX_|\bHXC_|\bhxc|hexFit|hexPoses|hexHeld|hexWrung|hexEnt|hexCast/);
  // os dados não têm hitbox no corpo: nenhum golpe usa o enxame
  assert.doesNotMatch(all, /OrbitSwarm|swarm/);
});

// ---------- O Lance ----------
test('Lance: o round começa em [1, 4], sem fichas e sem Azar', () => {
  const M = match(), A = M.fighters[0];
  assert.equal(dice(A), '1,4'); assert.equal(A.fcxBet, 0); assert.equal(A.fcxJinx, 0); assert.equal(A.fcxAway, 0);
});

test('Lance: leve › leve › combo fluido (três golpes que acertam) dão [4, 4] quente', () => {
  const M = match('storm', 100), A = M.fighters[0];
  for (let i = 0; i < 90; i++) S.stepMatch(M, [i % 3 === 0 && i < 40 ? I.LIGHT : 0, 0]);
  assert.equal(dice(A), '4,4');
  assert.equal(A.fcxBet, 2);
  assert.equal(sim('fcxLanceOf')(A), 'block', 'Par de Quadras na mesa');
});

test('Lance: o combo fluido conta UMA vez (por golpe, não por acerto)', () => {
  const M = match('storm', 100), A = M.fighters[0];
  const ev = steps(M, 90, i => (i % 3 === 0 && i < 40 ? I.LIGHT : 0));
  const lc = hits(ev).filter(e => e.mv === 'LC').length;
  assert.ok(lc >= 4, `LC acertou ${lc}`);
  assert.equal(ev.filter(e => e.type === 'fcxTick' && e.slot === 0 && e.die === 0).length, 3);
});

test('Lance: golpe bloqueado não sobe o Rubro; o bloqueio dela sobe o Negro (uma vez por golpe dele)', () => {
  const M = match('storm', 110), [A] = M.fighters;
  steps(M, 30, I.LIGHT, I.BLOCK);
  assert.equal(A.fcxDie[0], 1, 'bloqueado não conta');
  const M2 = match('storm', 110), [A2] = M2.fighters;
  steps(M2, 40, I.BLOCK, i => (i === 2 ? I.LIGHT : 0));
  assert.equal(dice(A2), '1,5', 'bloqueou: Negro +1');
  const M3 = match('storm', 110), [A3] = M3.fighters;
  steps(M3, 40, 0, i => (i === 2 ? I.HEAVY : 0));
  assert.equal(A3.fcxDie[1], 5, 'apanhou: Negro +1');
});

test('Lance: o X do rival e o dela não mudam os dados', () => {
  const M = match('storm', 160), [A, B] = M.fighters;
  B.meter = 100; B.hp = B.hpMax = 5000;
  steps(M, 400, 0, i => (i === 0 ? I.SUPER : 0));
  assert.equal(dice(A), '1,4', 'supremo do rival');
  const M2 = match('storm', 140), [A2, B2] = M2.fighters;
  A2.meter = 100; B2.hp = B2.hpMax = 5000;
  steps(M2, 420, i => (i === 0 ? I.SUPER : 0));
  assert.equal(A2.fcxDie[0], 1, 'supremo dela');
});

test('Lance: três projéteis de uma rajada contam 1 (a marca do disparo)', () => {
  const M = match('storm', 260), [A, B] = M.fighters;
  const spawn = sim('spawnProjectile');
  A.mvAt = 77;
  for (let k = 0; k < 3; k++) { const P = spawn(M, A, B, 'fcxChip', {}); P.x = B.x - 40 - k * 50; P.hitCD = 0; }
  steps(M, 30);
  assert.ok(B.hp < B.hpMax - 60, 'as três acertaram');
  assert.equal(A.fcxDie[0], 2, `rubro ${dice(A)}`);
});

test('Lance: o Avesso vira os dois dados (7 − face); em [1, 6] dá [6, 1] e o Sete continua Sete', () => {
  const M = match('storm', 600), [A] = M.fighters;
  table(A, 1, 6);
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(dice(A), '6,1');
  assert.ok(ev.some(e => e.type === 'fcxFlip' && e.seven));
  assert.ok(A.cd.SB > 200, 'recarga');
  // a conta inverte: faltam 2 vira faltam 4
  const M2 = match('storm', 600), [A2] = M2.fighters; table(A2, 2, 4);
  steps(M2, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(dice(A2), '5,3'); assert.equal(sim('fcxNeed')(A2), 4);
});

test('Lance: dupla com menos de duas fichas é DUPLA FRIA e sai como Lance Simples', () => {
  const M = match('storm', 300), [A] = M.fighters;
  table(A, 4, 4, 1);
  const ev = steps(M, 80, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const l = ev.find(e => e.type === 'fcxLance');
  assert.equal(l.kind, 'simple'); assert.ok(l.cold);
  assert.ok(hits(ev).filter(e => e.mv === 'fcxDie').length >= 1, 'os dados bateram');
});

test('Lance: Jogar os Dados gasta o lance; fora da mão SD e SB recusam; voltam em 90 a [1, 4] sem fichas', () => {
  const M = match('storm', 800), [A] = M.fighters;
  table(A, 2, 3, 2);
  steps(M, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(A.fcxAway > 60, `fora ${A.fcxAway}`);
  steps(M, 40);
  const ev = steps(M, 10, i => (i === 0 ? I.SPECIAL | I.DOWN : i === 4 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!ev.some(e => e.type === 'move' && e.slot === 0 && (e.id === 'SD' || e.id === 'SB')), 'recusou fora da mão');
  steps(M, 40);
  assert.equal(A.fcxAway, 0); assert.equal(dice(A), '1,4'); assert.equal(A.fcxBet, 0);
  // o Sete volta em 20
  const M2 = match('storm', 800), [A2] = M2.fighters; table(A2, 3, 4);
  const ev2 = steps(M2, 16, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(ev2.find(e => e.type === 'fcxLance').kind, 'seven');
  assert.ok(A2.fcxAway <= 20 && A2.fcxAway > 0);
});

const LANCES = [
  // [rubro, negro, tipo, projétil, dano mínimo]
  [3, 4, 'seven', 'fcxSpark', 30], [1, 1, 'snake', 'fcxSnake', 20], [2, 2, 'deuce', 'fcxDeuce', 36], [3, 3, 'cage', 'fcxCage', 40],
  [4, 4, 'block', 'fcxBlock', 30], [5, 5, 'needle', 'fcxNeedles', 40], [6, 6, 'big', 'fcxBigDie', 24], [2, 5, 'seven', 'fcxSpark', 30],
];
for (const [r, n, kind, ptype, min] of LANCES) {
  test(`Lance: [${r}, ${n}] quente sai ${kind} e acerta (${ptype})`, () => {
    const M = match('storm', 330), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    table(A, r, n, 2);
    const meter0 = A.meter;
    const ev = steps(M, 150, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
    assert.equal(ev.find(e => e.type === 'fcxLance').kind, kind);
    assert.ok(ev.some(e => e.type === 'proj' && e.ptype === ptype), 'resultado na mesa');
    const dmg = hits(ev).filter(e => e.mv === ptype).reduce((a, e) => a + e.dmg, 0);
    assert.ok(dmg >= min, `${kind}: ${dmg}`);
    assert.ok(dmg <= 80, `${kind}: ${dmg} passa da faixa`);
    // o resultado não conta no Rubro
    assert.equal(A.fcxAway > 0 ? 'fora' : dice(A), A.fcxAway > 0 ? 'fora' : '1,4');
    if (kind === 'snake') assert.ok(A.fcxJinx > 0, 'Azar');
    if (kind === 'big') assert.ok(A.meter >= meter0 + 20 - 0.01, 'barra');
  });
}

test('Lance Simples: cada dado bate 8 + 4 × a própria face', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; table(A, 1, 5);
  const ev = steps(M, 90, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const d = hits(ev).filter(e => e.mv === 'fcxDie').map(e => e.dmg).sort((a, b) => a - b);
  assert.deepEqual(d, [12, 28]);
});

test('Gaiola do Terno: segura o rival no ar e solta quando ele se recupera, devolvendo a gravidade', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  table(A, 3, 3, 2);
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'fcxCaged'), 'prendeu');
  assert.ok(A.fcxCage, 'gaiola armada');
  assert.equal(B.grav, 0);
  const y0 = B.y, x0 = B.x;
  steps(M, 5);
  if (A.fcxCage) { assert.equal(B.x, x0); assert.equal(B.y, y0); }
  // recuperou no ar: solta
  B.st = 'airRecover';
  steps(M, 2);
  assert.equal(A.fcxCage, null); assert.equal(B.grav, 1);
  // um Terno por queda
  assert.equal(A.fcxCageUsed, 1);
});

test('Gaiola do Terno: solta em 50 quadros e se ela apanhar', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  table(A, 3, 3, 2);
  steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(A.fcxCage);
  steps(M, 60);
  assert.equal(A.fcxCage, null); assert.equal(B.grav, 1);
});

test('Azar: o próximo golpe do rival escorrega inteiro; não age apanhando nem come bloqueio; some no round', () => {
  const M = match('storm', 110), [A, B] = M.fighters;
  A.fcxJinx = 400;
  const hp = A.hp;
  const ev = steps(M, 40, 0, i => (i === 2 ? I.HEAVY : 0));
  assert.equal(A.hp, hp, 'escorregou');
  assert.ok(ev.some(e => e.type === 'fcxSlip'));
  assert.equal(A.fcxJinx, 0);
  assert.ok(B.moveK <= 0.6 + 1e-6 || B.moveT === 0, 'lento');
  assert.equal(A.fcxDie[1], 4, 'não virou o Negro');
  // bloqueando: o Azar não age (o bloqueio continua normal)
  const M2 = match('storm', 110), [A2] = M2.fighters; A2.fcxJinx = 400;
  steps(M2, 40, I.BLOCK, i => (i === 2 ? I.HEAVY : 0));
  assert.equal(A2.fcxJinx > 0, true, 'guardou o Azar');
  // apanhando: não age
  const M3 = match('storm', 110), [A3, B3] = M3.fighters; A3.fcxJinx = 400;
  A3.st = 'hitstun'; A3.stunT = 40; A3.anim = 'hitMid';
  steps(M3, 30, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(A3.fcxJinx > 0 && A3.hp < A3.hpMax, 'em hitstun o golpe entra');
  void B3;
  // não passa de 420
  assert.equal(sim('FCX_JINX_T'), 420);
});

test('round novo: dados em [1, 4], sem fichas, sem Azar e sem gaiola', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  table(A, 5, 5, 2); A.fcxJinx = 300;
  B.hp = 1;
  steps(M, 300, i => (i % 4 === 0 ? I.LIGHT : 0) | I.RIGHT);
  for (let i = 0; i < 600 && M.round === 1; i++) S.stepMatch(M, [0, 0]);
  steps(M, 3);
  assert.equal(M.round, 2);
  assert.equal(dice(A), '1,4'); assert.equal(A.fcxBet, 0); assert.equal(A.fcxJinx, 0); assert.equal(A.fcxCage, null);
});

// ---------- simetria e determinismo ----------
function trace(slot) {
  const M = S.createMatch(slot === 0 ? { p1: 'hex', p2: 'storm', seed: 3, skipIntro: true } : { p1: 'storm', p2: 'hex', seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], side = slot === 0 ? 1 : -1;
  A.x = -150 * side; B.x = 150 * side; A.face = side; B.face = -side;
  S.stepMatch(M, [0, 0]);
  // o mesmo roteiro, espelhado: no slot 1 ela olha para a esquerda, então ← e → trocam
  const script = i => (i === 0 || i === 3 || i === 6 ? I.LIGHT | I.RIGHT : i === 70 ? I.SPECIAL | I.LEFT : i === 120 ? I.SPECIAL | I.DOWN : i < 60 && i % 2 ? I.RIGHT : 0);
  const mirror = b => (b & I.LEFT ? (b & ~I.LEFT) | I.RIGHT : b & I.RIGHT ? (b & ~I.RIGHT) | I.LEFT : b);
  const out = [];
  for (let i = 0; i < 200; i++) {
    const bits = slot === 0 ? script(i) : mirror(script(i));
    S.stepMatch(M, slot === 0 ? [bits, 0] : [0, bits]);
    out.push(`${A.fcxDie.join('')}${A.fcxBet}${A.fcxAway > 0 ? 1 : 0}:${Math.round(Math.abs(A.x - B.x))}:${B.hp}`);
  }
  return out.join(' ');
}
test('simetria: o mesmo roteiro no slot 0 e no slot 1 dá a mesma mesa quadro a quadro', () => {
  const a = trace(0), b = trace(1);
  assert.ok(a.includes('1,') || a.length > 100);
  assert.equal(a, b);
});

test('determinismo: duas partidas IA x IA com a mesma semente são idênticas', () => {
  const run = () => {
    const M = S.createMatch({ p1: 'hex', p2: 'kane', seed: 11 });
    const ai = [S.createAI(0, 'aggressive', 31), S.createAI(1, 'chaotic', 37)];
    const log = [];
    for (let f = 0; f < 60 * 50 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const e of M.events) if (e.type.startsWith('fcx') || e.type === 'hit') log.push(`${f}:${e.type}:${e.slot}:${e.dmg || ''}:${(e.faces || []).join('')}`);
    }
    return log.join('|');
  };
  const a = run(), b = run();
  assert.ok(a.length > 200);
  assert.equal(a, b);
});

test('espelho: Feiticeira contra Feiticeira — o acerto de uma sobe o Rubro dela e o Negro da outra', () => {
  const M = match('hex', 100), [A, B] = M.fighters;
  steps(M, 30, i => (i === 0 ? I.LIGHT : 0));
  assert.equal(dice(A), '2,4'); assert.equal(dice(B), '1,5');
});

// ---------- golpes ----------
const GROUND = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SN', 'SF', 'SU', 'SB', 'X'];
const DIST = { SN: 300, HB: 220, HD: 180, SF: 180, HF: 180, X: 90 };
for (const id of GROUND) {
  test(`golpe ${id} (${C.moves[id].name}) sai e acerta o oponente parado`, () => {
    const M = match('storm', DIST[id] || 110), [A, B] = M.fighters;
    A.meter = 100; B.hp = B.hpMax = 4000;
    S.startMoveForTest(M, A, id);
    const ev = steps(M, 90);
    assert.ok(hits(ev).length + ev.filter(e => e.type === 'cineHit').length > 0, `${id} não acertou`);
  });
}
for (const id of ['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JS', 'JSD']) {
  test(`aéreo ${id} (${C.moves[id].name}) sai e acerta`, () => {
    const M = match('storm', id === 'JS' ? 460 : id === 'JSD' || id === 'JKD' ? 400 : 340), [A, B] = M.fighters;
    B.hp = B.hpMax = 4000;
    const bits = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN }[id];
    // pula para a frente e ataca já descendo (ou no alto, nos que descem em diagonal)
    const at = -210;
    let fired = -1;
    const ev = steps(M, 90, i => {
      if (i < 5) return I.UP | I.RIGHT;
      const diag = { JS: 280, JSD: 230, JKD: 200 }[id];
      const ready = diag ? A.y < -200 && Math.abs(B.x - A.x) < diag : A.vy > 0 && A.y > at;
      if (fired < 0 && A.st === 'air' && ready) { fired = i; return bits; }
      return 0;
    });
    assert.ok(ev.some(e => e.type === 'move' && e.id === id), `${id} não saiu`);
    assert.ok(hits(ev).length > 0, `${id} não acertou`);
  });
}

test('Carta Cravada acerta no voo e crava: a carta no chão corta baixo uma vez; os dois contam 1 no Rubro', () => {
  const M = match('storm', 160), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000;
  steps(M, 1, I.UP); steps(M, 6);
  const ev = steps(M, 70, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'fcxCardStick'), 'cravou');
  assert.ok(A.fcxDie[0] <= 2, `contou ${dice(A)}`);
});

test('Rapa da Mesa traz o rival para a frente dela sem trocar de lado; A Casa Sempre Ganha derruba e quica', () => {
  const M = match('storm', 230), [A, B] = M.fighters;
  const ev = steps(M, 50, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(hits(ev).some(e => e.mv === 'HB'));
  assert.ok(B.x > A.x, 'mesmo lado');
  assert.ok(Math.abs(B.x - A.x) < 140, `distância ${Math.abs(B.x - A.x)}`);
  const M2 = match('storm', 190);
  const ev2 = steps(M2, 80, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(hits(ev2).filter(e => e.mv === 'HD').length, 2);
  assert.ok(ev2.some(e => e.type === 'groundBounce'), 'quicou');
});

test('Roda da Fortuna: invulnerável no começo, quatro acertos no anti-aéreo', () => {
  const M = match('storm', 70), [, B] = M.fighters;
  B.y = -80; B.vy = 0; B.st = 'air'; B.anim = 'fall';
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.equal(hits(ev).filter(e => e.mv === 'SU').length, 4);
  assert.equal(JSON.stringify(C.moves.SU.inv), '[1,6]');
});

// ---------- combos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first) {
  const M = S.createMatch({ p1: 'hex', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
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
test('os dez combos fluidos conectam todos os acertos contra storm e kane, a 90 e 110; só o KCB troca de lado', () => {
  const fails = [];
  for (const p2 of ['storm', 'kane']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = fluid(p2, dist, first), mv = C.moves[FIN[first]];
    if (!r.seen || r.n < mv.hits.length) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + '/' + mv.hits.length + ' acertos' : 'não saiu'}`);
    else if (first === 'KB' && !r.flipped) fails.push(`${p2} ${dist} KCB não trocou de lado`);
    else if (first !== 'KB' && r.flipped) fails.push(`${p2} ${dist} ${FIN[first]} trocou de lado`);
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]}: o último golpe pesa`);
  }
  assert.deepEqual(fails, []);
});

// ↑ + leve repetido, com a Feiticeira no slot 0 ou no 1: os acertos de LU, LU2 e LCU. Monge e gelo estão na obra
// (fora do loadFinal): este teste usa a simulação inteira, como o tools/strings.mjs
let SA = null;
function upString(foe, dist, slot) {
  SA = SA || loadSim();
  const M = SA.createMatch({ p1: slot ? foe : 'hex', p2: slot ? 'hex' : foe, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  const n = { LU: 0, LU2: 0, LCU: 0 };
  for (let i = 0; i < 150; i++) {
    const bits = I.UP | (i % 3 === 0 && i < 120 ? I.LIGHT : 0);
    SA.stepMatch(M, slot ? [0, bits] : [bits, 0]);
    for (const e of M.events) {
      if (e.type !== 'hit' || e.slot !== slot || n[e.mv] === undefined) continue;
      if (e.mv === 'LU2' && !n.LU2) n.y = Math.round(A.y);
      n[e.mv]++;
    }
  }
  return n;
}
test('Carta ao Alto (LU2) conecta contra rivais baixos e pesados (monk, ice) e o resto, nos dois lados, e o LCU fecha', () => {
  const fails = [];
  for (const foe of ['monk', 'ice', 'nevoa', 'storm', 'tide', 'crab', 'kane', 'levi']) for (const dist of [90, 110]) for (const slot of [0, 1]) {
    const n = upString(foe, dist, slot);
    if (!n.LU || !n.LU2 || n.LCU < C.moves.LCU.hits.length) fails.push(`${foe} ${dist} slot ${slot}: ${JSON.stringify(n)}`);
  }
  assert.deepEqual(fails, []);
  // o teto do salto acompanha o rival: contra o monge ela corta mais baixo do que contra a tempestade, e ainda no ar
  const low = upString('monk', 110, 0).y, tall = upString('storm', 110, 0).y;
  assert.ok(low > tall && low < -20, `monk ${low}, storm ${tall}`);
});

test('combos fluidos: dano total da ficha (leve 110–135, chute 125–150) e o número de acertos', () => {
  const want = { LC: [5, 120], LCF: [5, 128], LCD: [4, 118], LCU: [5, 130], LCB: [4, 124], KC: [5, 140], KCF: [4, 136], KCD: [4, 132], KCU: [5, 146], KCB: [5, 138] };
  for (const id in want) {
    const mv = C.moves[id], total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    assert.equal(mv.hits.length, want[id][0], `${id} acertos`);
    assert.equal(total, want[id][1], `${id} dano`);
    const stop = mv.hits[mv.hits.length - 1].stop;
    assert.ok(stop >= 9 && stop <= 10, `${id} stop`);
  }
});

// ---------- supremo ----------
function supreme(setup) {
  const M = match('storm', 140), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  if (setup) setup(A);
  let cine = false;
  const ev = [];
  for (let i = 0; i < 600; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  return { M, A, B, ev, cine };
}
test('supremo Roleta Carmesim: 263 de base (dados fora: o zero), 4 por ponto da soma e mais 30 com dupla quente', () => {
  const away = supreme(A => { A.fcxAway = 500; });
  assert.ok(away.cine, 'cinemática');
  assert.equal(3000 - away.B.hp, 263, `base ${3000 - away.B.hp}`);
  assert.equal(away.ev.filter(e => e.type === 'cineHit' && e.dmg === 13).length, 7, 'sete batidas');
  const plain = supreme();
  assert.equal(3000 - plain.B.hp, 263 + 4 * 5, `[1, 4] soma 5: ${3000 - plain.B.hp}`);
  assert.equal(dice(plain.A), '1,4', 'sem dupla os dados ficam');
  const hot = supreme(A => table(A, 6, 6, 2));
  assert.equal(3000 - hot.B.hp, 263 + 48 + 30, `6·6 quente: ${3000 - hot.B.hp}`);
  assert.equal(dice(hot.A), '1,4', 'com a dupla quente os dados voltam');
  assert.ok(hot.ev.some(e => e.type === 'wallBounce' || e.type === 'cineFinal'));
});

test('supremo: a cinemática tem 300 quadros e os eventos fcxX*', () => {
  const X = sim('CINE').fcxRoulette;
  assert.equal(X.len, 300);
  assert.ok(X.events.filter(e => /^fcxX/.test(e[1])).length >= 8);
  assert.ok(C.anims['cine.fcxRoulette']);
});

// ---------- IA ----------
test('IA nível 4 e 8 jogam uma partida inteira sem travar e jogam os dados', () => {
  for (const lv of ['4', '8']) {
    const M = S.createMatch({ p1: 'hex', p2: 'storm', seed: 5 });
    const ai = [S.createAI(0, 'aggressive', 17, lv), S.createAI(1, 'defensive', 19, lv)];
    let f = 0, lances = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      lances += M.events.filter(e => e.type === 'fcxLance').length;
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `nível ${lv}`);
    assert.ok(lances > 0, `nível ${lv}: jogou os dados`);
  }
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = ['src/fighters/hex.js', 'src/moves/hex.js', 'src/moves/hex-special.js', 'src/moves/hex-plus.js', 'src/moves/hex-combos.js', 'src/moves/hex-extra.js'].map(read).join('\n').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${read('src/audio/sfx-hex.js')}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('fcx'));
  for (const k of ['fcxFlick', 'fcxRiffle', 'fcxHeel', 'fcxDeck', 'fcxChip', 'fcxTick', 'fcxThrow', 'fcxBounce', 'fcxSeven', 'fcxPair', 'fcxCold', 'fcxFlip', 'fcxJinx', 'fcxWheel', 'fcxRake', 'fcxXSpin', 'fcxXClick', 'fcxXDrop', 'fcxXBlast']) assert.ok(names.includes(k), k);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 e o boneco da seleção ----------
function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${FINAL_IDS.filter(x => x !== 'hex').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...finalFiles('hex'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'hex-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex && ex.dice && ex.dice.ready) for (const q of ex.dice.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: dados`);
  if (ex && ex.band) for (const r of ex.band) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: venda`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: saia`);
}
// contexto de desenho que só aceita números finitos (pega NaN no desenho)
function fakeCtx() {
  const bad = [];
  const chk = (name, args) => { for (const a of args) if (typeof a === 'number' && !Number.isFinite(a)) bad.push(name); };
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'bad') return bad;
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return (...a) => { chk(k, a); return grad; };
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getTransform') return () => ({ a: 1, d: 1 });
      return (...a) => chk(k, a);
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  return ctx;
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira contra a IA (desenhando)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.hex, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'hex', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  const ctx = fakeCtx();
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 3 === 0) { finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`); K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M }); }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.deepEqual([...new Set(ctx.bad)], [], 'desenho com valor não finito');
});

test('o boneco da seleção (Puppet: sem F.ib, env.M null, sem dados) desenha sem erro, inclusive intro e vitória', () => {
  const K = viewCtx();
  const F = { char: 'hex', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = fakeCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.fcxRiffle', 'fid.fcxCut', 'fid.fcxTap']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 140; i++) { F.af++; view.step(F, false); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  assert.deepEqual([...new Set(ctx.bad)], []);
  // a HUD também desenha sem os dados (rótulo nulo, sem erro)
  assert.equal(K.CHARS.hex.look.hudLabel({}, F), null);
});

for (const id of ['L1', 'H', 'HF', 'SD', 'LCF']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'hex', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.hex.moves[id], A = K.CHARS.hex.anims[mv.animId], ref = new Float32Array(K.NP);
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

// ---------- correções da revisão ----------
test('Ficha que Gira: o rival gira de pé no chão e a inclinação só cresce (os toques não o endireitam)', () => {
  const M = match('storm', 100);
  const [A, B] = M.fighters;
  let seen = false, last = -1, mono = true, airborne = 0, spun = 0;
  for (let i = 0; i < 200; i++) {
    S.stepMatch(M, [I.DOWN | (!seen && i % 3 === 0 ? I.KICK : 0), 0]);
    if (A.mv !== 'KCD') { if (seen) break; continue; }
    seen = true;
    if (A.mf >= 8 && A.mf <= 25) {
      if (B.y < -1) airborne++;
      if (B.anim === 'fcxSpun') { spun++; if (B.af < last) mono = false; last = B.af; }
      const gap = Math.abs(B.x - A.x);
      assert.ok(gap >= 85 && gap <= 145, `distância ${gap}`);
    }
  }
  assert.ok(seen, 'chegou ao KCD');
  assert.equal(airborne, 0, 'pés no chão');
  assert.ok(spun >= 15, `girando (${spun})`);
  assert.ok(mono, 'inclinação monotônica');
});

test('Par de Quadras: o primeiro bloco acerta uns 35 quadros depois do arremesso', () => {
  const M = match('storm', 330);
  const [A, B] = M.fighters;
  table(A, 4, 4, 2);
  const hp0 = B.hp;
  let thrown = -1, hit = -1;
  for (let f = 0; f < 120 && hit < 0; f++) {
    S.stepMatch(M, [f === 0 ? I.SPECIAL | I.DOWN : 0, 0]);
    if (M.events.some(e => e.type === 'fcxLance')) thrown = f;
    if (B.hp < hp0) hit = f;
  }
  assert.ok(thrown >= 0 && hit > thrown, `arremesso ${thrown}, acerto ${hit}`);
  assert.ok(hit - thrown >= 25 && hit - thrown <= 42, `intervalo ${hit - thrown}`);
});

test('Roleta Carmesim: depois do estalo o rival fica encolhido perto dela, sem voo alto, e começa na borda no 56', () => {
  const M = match('storm', 160);
  const [A, B] = M.fighters;
  A.meter = 100;
  S.stepMatch(M, [I.SUPER, 0]);
  for (let k = 0; k < 80 && !M.cine; k++) S.stepMatch(M, [0, 0]);
  assert.ok(M.cine, 'a cena começou');
  while (M.cine && M.cine.f < 56) {
    S.stepMatch(M, [0, 0]);
    const f = M.cine ? M.cine.f : 999;
    if (f >= 12 && f <= 48) {
      assert.ok(B.y > -80, `quadro ${f}: altura ${B.y}`);
      assert.ok(Math.abs(B.x - A.x) < 160, `quadro ${f}: longe ${Math.abs(B.x - A.x)}`);
      assert.equal(B.anim, 'fcxBall');
    }
  }
  assert.ok(B.y > -20, 'na borda, no chão');
});

test('IA: o Sete não domina o lance (o [3, 4] fica no caminho das Quadras)', () => {
  const lances = {};
  // quatro sementes por rival: com uma só saíam uns 12 lances, e cinco Setes por acaso já passavam do limite (em 48
  // partidas medidas o Sete é 19% dos lances)
  const runs = [0, 8, 16, 24].flatMap(k => [['storm', 5 + k], ['tide', 7 + k], ['koi', 9 + k], ['kane', 11 + k]]);
  for (const [opp, seed] of runs) {
    const M = S.createMatch({ p1: 'hex', p2: opp, seed });
    const ai = [S.createAI(0, 'balanced', seed, '5'), S.createAI(1, 'balanced', seed + 1, '5')];
    for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const e of M.events) if (e.type === 'fcxLance') lances[e.kind] = (lances[e.kind] || 0) + 1;
    }
  }
  const total = Object.values(lances).reduce((a, b) => a + b, 0);
  assert.ok(total >= 24, `lances ${JSON.stringify(lances)}`);
  assert.ok((lances.seven || 0) / total < 0.35, `Sete ${JSON.stringify(lances)}`);
  const pairs = total - (lances.seven || 0) - (lances.simple || 0);
  assert.ok(pairs / total > 0.5, `duplas ${JSON.stringify(lances)}`);
});

// ficha: Quadras e Ternos são os dois caminhos de três acertos a partir de [1, 4] (o Ternos com o Avesso antes) e
// nenhum par vale mais que outro; a IA dividia mal a mesa (Quadras em um terço dos lances). Semente fixa, nível normal,
// a Feiticeira nos dois lados, contra lutadores fora da obra
test('IA: distribuição do Lance com semente fixa — nenhum resultado domina; Quadras e Ternos dividem a mesa nova', () => {
  const L = {};
  const opps = ['storm', 'tide', 'koi', 'kane', 'reaper', 'lava', 'crab', 'jian'];
  [...opps, ...opps].forEach((opp, k) => {
    const seed = 21 + 4 * k, side = k % 2;
    const M = S.createMatch({ p1: side ? opp : 'hex', p2: side ? 'hex' : opp, seed });
    const ai = [S.createAI(0, 'balanced', seed, 'normal'), S.createAI(1, 'balanced', seed + 1, 'normal')];
    for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const e of M.events) if (e.type === 'fcxLance' && e.slot === side) L[e.kind] = (L[e.kind] || 0) + 1;
    }
  });
  const total = Object.values(L).reduce((a, b) => a + b, 0), share = k => (L[k] || 0) / total, txt = JSON.stringify(L);
  assert.ok(total >= 30, `lances ${txt}`);
  for (const k of ['snake', 'deuce', 'cage', 'block', 'needle', 'big']) assert.ok(L[k] > 0, `${k} nunca saiu: ${txt}`);
  for (const k in L) assert.ok(share(k) <= 0.35, `${k} domina: ${txt}`);
  assert.ok(share('block') <= 0.3, `Quadras: ${txt}`);
  assert.ok(share('cage') >= 0.15, `Ternos: ${txt}`);
  assert.ok(share('seven') < 0.35, `Sete: ${txt}`);
});
