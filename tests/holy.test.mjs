// Testes do BlackHoly, o Santo do Vazio: a Massa (início, ganho uma vez por golpe, perda por dano, evaporação), o
// Horizonte (raio, afastar freado, aproximar livre, parado parado, bloqueio sem recuo, nada em cinemática), a recusa
// SEM MASSA, cada especial, os dez combos fluidos, o supremo Ponto Sem Retorno, round novo, espelho, determinismo
// nos dois lados, IA, os nomes de som/efeito/evento que ninguém confere e a vista 4.5.
// Rodar: node --test tests/holy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCosmos, cosmosFiles, COSMOS_IDS } from './cosmos-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCosmos('holy');
const I = S.IN;
const C = S.CHARS.holy;

function match(p2 = 'storm', dist = 110, p1 = 'holy') {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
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

test('identidade: motor 4.5, kit completo, frases nos especiais, pano físico e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'BlackHoly');
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  assert.ok(C.look.cloth.length >= 3);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  for (const id in C.moves) assert.doesNotMatch(C.moves[id].name, /Horizonte de Eventos/i, `${id}: nome do supremo do monge`);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-holy-motion.js', import.meta.url), 'utf8'), /defineMotion\('holy', \{/);
});

test('Massa: o round começa com 30', () => {
  const M = match('storm', 600);
  assert.equal(M.fighters[0].bhMass, 30);
});

test('Massa: leve que acerta dá 6, pesado dá 12, bloqueado dá 3', () => {
  const M = match('storm', 110), A = M.fighters[0];
  const ev = steps(M, 14, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(hits(ev).length, 'o leve acertou');
  assert.ok(near(A.bhMass, 36), `leve ${A.bhMass}`);
  const M2 = match('storm', 130), A2 = M2.fighters[0];
  assert.ok(hits(steps(M2, 30, i => (i === 0 ? I.HEAVY : 0))).length, 'o pesado acertou');
  assert.ok(near(A2.bhMass, 42), `pesado ${A2.bhMass}`);
  const M3 = match('storm', 110), A3 = M3.fighters[0];
  steps(M3, 12, 0, I.BLOCK);   // segurando antes: sem aparar
  const ev3 = steps(M3, 14, i => (i === 0 ? I.LIGHT : 0), I.BLOCK);
  assert.ok(ev3.some(e => e.type === 'block'), 'bloqueou');
  assert.ok(near(A3.bhMass, 33), `bloqueado ${A3.bhMass}`);
});

test('Massa: golpe de vários acertos dá Massa uma vez só', () => {
  const M = match('storm', 100), A = M.fighters[0];
  S.startMoveForTest(M, A, 'LC');
  const ev = steps(M, 40);
  assert.ok(hits(ev).length >= 3, `acertos ${hits(ev).length}`);
  assert.ok(near(A.bhMass, 36), `Massa ${A.bhMass}`);
});

// o golpe dele chega ao oponente mas não acerta: nada de Massa, o relógio da evaporação não zera e o oponente não
// fica marcado como atingido por ele. `setup(M, A, B)` prepara a defesa; `want` é o evento que prova o resultado.
function contactNoGain(foe, setup, want) {
  const M = match(foe, 90), [A, B] = M.fighters;
  A.bhIdle = 100;
  const ev = setup(M, A, B);
  assert.ok(ev.some(e => e.type === want), `houve ${want}: ${[...new Set(ev.map(e => e.type))].join(' ')}`);
  const gains = ev.filter(e => e.type === 'bhGain' && e.slot === 0 && (e.why === 'hit' || e.why === 'block'));
  assert.deepEqual(gains.map(e => e.why + '+' + e.n), [], 'não ganhou Massa');
  assert.ok(A.bhIdle > 100, `o relógio sem acertar continuou (${A.bhIdle})`);
  assert.notEqual(B.bhHitBy, A.slot, 'o oponente não ficou marcado como atingido');
}

test('Massa: golpe contra-atacado (postura de contra-golpe) não é acerto', () => {
  contactNoGain('ninja', (M, A, B) => {
    S.startMoveForTest(M, B, 'SD');
    const ev = steps(M, 2);
    S.startMoveForTest(M, A, 'L1');
    return ev.concat(steps(M, 8));
  }, 'counterTeleport');
});

test('Massa: golpe aparado não é acerto', () => {
  contactNoGain('storm', (M, A) => {
    S.startMoveForTest(M, A, 'L1');
    return steps(M, 10, 0, i => (i === 1 ? I.BLOCK : 0));
  }, 'parry');
});

test('Massa: golpe que bate na armadura não é acerto', () => {
  // versão final: a armadura do HF agora é a dos Punhos de Lava (o Monge da Gravidade refeito não tem)
  contactNoGain('lava', (M, A, B) => {
    S.startMoveForTest(M, B, 'HF');
    const ev = steps(M, 5);
    S.startMoveForTest(M, A, 'L1');
    return ev.concat(steps(M, 6));
  }, 'armor');
});

test('Massa: perde 0,5 por ponto de dano que leva', () => {
  const M = match('storm', 110), [A, B] = M.fighters;
  A.bhMass = 60;
  const hp0 = A.hp;
  const ev = steps(M, 40, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(hits(ev, 1).length, 'apanhou');
  assert.ok(near(A.bhMass, 60 - (hp0 - A.hp) * 0.5), `${A.bhMass} depois de ${hp0 - A.hp} de dano`);
  void B;
});

test('Massa: 3 segundos sem acertar, evapora 3 por segundo', () => {
  const M = match('storm', 700), A = M.fighters[0];
  A.bhMass = 50; A.bhIdle = 0;
  steps(M, 178);
  assert.ok(near(A.bhMass, 50), `antes ${A.bhMass}`);
  steps(M, 62);
  assert.ok(near(A.bhMass, 47, 0.2), `depois de 1 s ${A.bhMass}`);
  steps(M, 60 * 20);
  assert.equal(A.bhMass, 0);
});

// quanto o oponente anda em 12 quadros segurando `bits`, com o holy a `dist` e a Massa `mass`
function walk(dist, mass, bits, p2 = 'storm') {
  const M = match(p2, dist), [A, B] = M.fighters;
  A.bhMass = mass; A.bhIdle = 0;
  const x0 = B.x;
  steps(M, 12, 0, () => { A.bhIdle = 0; return bits; });
  return B.x - x0;
}

test('Horizonte: raio de 110 + 1,6 por ponto de Massa', () => {
  const free = walk(700, 30, I.RIGHT);
  assert.ok(free > 20, `andou ${free}`);
  // Massa 30: raio 158
  assert.ok(walk(140, 30, I.RIGHT) < free * 0.8, 'dentro de 158 freia');
  assert.ok(near(walk(190, 30, I.RIGHT), free, 0.5), 'fora de 158 não freia');
  // Massa 100: raio 270
  assert.ok(walk(240, 100, I.RIGHT) < free * 0.6, 'dentro de 270 freia');
  assert.ok(near(walk(300, 100, I.RIGHT), free, 0.5), 'fora de 270 não freia');
});

test('Horizonte: afastar perde 25% + 0,4% por ponto de Massa; aproximar não perde nada', () => {
  const free = walk(700, 30, I.RIGHT);
  const lo = walk(80, 0, I.RIGHT), hi = walk(80, 100, I.RIGHT);
  assert.ok(near(lo / free, 0.75, 0.06), `Massa 0: ${lo / free}`);
  assert.ok(near(hi / free, 0.35, 0.06), `Massa 100: ${hi / free}`);
  const inFree = walk(700, 30, I.LEFT), inSide = walk(140, 100, I.LEFT);
  assert.ok(near(inSide, inFree, 0.5), `entrar ${inSide} x ${inFree}`);
});

test('Horizonte: parado, ninguém sai do lugar (ele nunca puxa)', () => {
  const M = match('storm', 120), [A, B] = M.fighters;
  A.bhMass = 100;
  const x0 = B.x;
  steps(M, 120, () => { A.bhIdle = 0; return 0; });
  assert.ok(near(B.x, x0), `${x0} → ${B.x}`);
});

test('Horizonte: o mesmo no slot 1 e no espelho', () => {
  const M = S.createMatch({ p1: 'storm', p2: 'holy', seed: 3, skipIntro: true });
  const [B, A] = M.fighters;
  A.x = 40; B.x = -40; A.face = -1; B.face = 1;
  S.stepMatch(M, [0, 0]);
  A.bhMass = 100;
  const x0 = B.x;
  steps(M, 12, I.LEFT, () => { A.bhIdle = 0; return 0; });
  const moved = x0 - B.x, free = walk(700, 30, I.RIGHT);
  assert.ok(near(moved / free, 0.35, 0.06), `slot 1: ${moved / free}`);
  // espelho: os dois prendem o outro
  const hfree = walk(700, 30, I.RIGHT, 'holy');
  const Mm = match('holy', 80), [P, Q] = Mm.fighters;
  P.bhMass = 100; Q.bhMass = 100;
  const p0 = P.x, q0 = Q.x;
  steps(Mm, 12, () => { P.bhIdle = Q.bhIdle = 0; return I.LEFT; }, I.RIGHT);
  assert.ok(near((p0 - P.x) / hfree, 0.35, 0.06) && near((Q.x - q0) / hfree, 0.35, 0.06), `${p0 - P.x} ${Q.x - q0} de ${hfree}`);
});

// a mesma cena com o holy no slot 0 e no slot 1 (mesmas posições, mesmas entradas): x dos dois a cada quadro
function sceneBySlot(slot, foe, setup, inputs, n) {
  const M = S.createMatch(slot === 0 ? { p1: 'holy', p2: foe, seed: 3, skipIntro: true } : { p1: foe, p2: 'holy', seed: 3, skipIntro: true });
  const H = M.fighters[slot], O = M.fighters[1 - slot];
  setup(M, H, O);
  const xs = [];
  for (let i = 0; i < n; i++) {
    const [h, o] = inputs(i);
    S.stepMatch(M, slot === 0 ? [h, o] : [o, h]);
    xs.push([H.x, O.x, O.st, H.bhMass]);
  }
  return xs;
}
function assertSameBySlot(name, foe, setup, inputs, n, minMove) {
  const a = sceneBySlot(0, foe, setup, inputs, n), b = sceneBySlot(1, foe, setup, inputs, n);
  for (let i = 0; i < n; i++) {
    const d = Math.max(Math.abs(a[i][0] - b[i][0]), Math.abs(a[i][1] - b[i][1]));
    assert.ok(d < 1e-6, `${name}, quadro ${i}: slot 0 holy ${a[i][0].toFixed(3)} oponente ${a[i][1].toFixed(3)} (${a[i][2]}) · slot 1 holy ${b[i][0].toFixed(3)} oponente ${b[i][1].toFixed(3)} (${b[i][2]})`);
  }
  assert.ok(Math.abs(a[n - 1][1] - a[0][1]) > minMove, `${name}: a cena mexeu o oponente (${a[0][1].toFixed(1)} → ${a[n - 1][1].toFixed(1)})`);
}
const place = (hx, ox, mass) => (M, H, O) => {
  H.x = hx; O.x = ox; H.face = sgn(ox - hx); O.face = -H.face;
  S.stepMatch(M, [0, 0]);
  H.bhMass = mass; H.bhIdle = -100000;
};
const sgn = v => (v > 0 ? 1 : v < 0 ? -1 : 0);

test('Horizonte: quadro a quadro igual com o holy no slot 0 e no 1 (empurrão do golpe e fuga)', () => {
  for (const foe of ['storm', 'monk']) {
    assertSameBySlot(`${foe}, empurrão e fuga`, foe, place(-65, 65, 60),
      i => [i === 0 ? I.HEAVY | I.RIGHT : 0, i >= 40 && i < 100 ? I.RIGHT : i === 104 ? I.UP | I.RIGHT : i > 104 && i < 150 ? I.RIGHT : 0], 170, 60);
  }
});

test('Horizonte: quadro a quadro igual com o holy no slot 0 e no 1 (andar e correr para longe)', () => {
  assertSameBySlot('andando', 'storm', place(-60, 60, 100), i => [0, I.RIGHT], 90, 40);
  assertSameBySlot('do outro lado', 'storm', place(200, 90, 100), i => [0, i < 70 ? I.LEFT : 0], 90, 40);
});

test('Horizonte: quadro a quadro igual com o holy no slot 0 e no 1 (encostado na parede)', () => {
  const lim = 1000 - 34;
  assertSameBySlot('parede', 'storm', place(lim - 200, lim - 60, 100), i => [0, I.RIGHT], 120, 30);
  assertSameBySlot('parede, Massa 30', 'monk', place(lim - 140, lim - 20, 30), i => [0, I.RIGHT], 120, 10);
});

test('Horizonte: quem bloqueia golpe dele lá dentro não recua', () => {
  const M = match('storm', 120), B = M.fighters[1];
  const x0 = B.x;
  const ev = steps(M, 30, i => (i === 0 ? I.HEAVY : 0), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'), 'bloqueou');
  assert.ok(ev.some(e => e.type === 'bhHold'), 'segurou');
  assert.ok(Math.abs(B.x - x0) < 12, `recuou ${B.x - x0}`);
  // fora do Horizonte, o mesmo bloqueio recua (comparação: storm contra storm)
  const M2 = match('storm', 120, 'storm'), B2 = M2.fighters[1], y0 = B2.x;
  steps(M2, 30, i => (i === 0 ? I.HEAVY : 0), I.BLOCK);
  assert.ok(B2.x - y0 > Math.abs(B.x - x0) + 10, `sem Horizonte recua ${B2.x - y0}`);
});

test('Horizonte: não age em cinemática', () => {
  const run = (off) => {
    const M = match('storm', 160), [A, B] = M.fighters;
    A.bhMass = 100; B.meter = 100;
    const keep = S.CHARS.holy.afterState;
    if (off) S.CHARS.holy.afterState = undefined;
    const xs = [];
    try {
      for (let i = 0; i < 300; i++) { S.stepMatch(M, [0, i === 0 ? I.SUPER : 0]); A.bhIdle = 0; if (M.cine) xs.push(B.x.toFixed(3) + ',' + A.x.toFixed(3)); }
    } finally { S.CHARS.holy.afterState = keep; }
    return xs;
  };
  const on = run(false), off = run(true);
  assert.ok(on.length > 20, 'houve cinemática');
  assert.deepEqual(on, off);
});

test('recusa: especial sem Massa não sai e avisa SEM MASSA', () => {
  const M = match('storm', 600), A = M.fighters[0];
  A.bhMass = 10;
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(!ev.some(e => e.type === 'proj'), 'não saiu');
  assert.ok(ev.some(e => e.type === 'bhDry'), 'avisou');
  assert.equal(A.bhMass > 9, true);
  const M2 = match('storm', 100), A2 = M2.fighters[0];
  A2.bhMass = 30;
  const ev2 = steps(M2, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(ev2.some(e => e.type === 'bhDry'), 'Espaguetificar sem 40');
  assert.ok(!ev2.some(e => e.type === 'proj' && e.ptype === 'bhTide'));
  const M3 = match('storm', 100), A3 = M3.fighters[0];
  A3.bhMass = 20;
  const ev3 = steps(M3, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev3.some(e => e.type === 'bhDry'), 'Radiação com 20');
  assert.ok(!ev3.some(e => e.type === 'proj' && e.ptype === 'bhHawk'));
});

test('Jato Relativístico gasta 15 e atravessa o palco', () => {
  const M = match('storm', 600), A = M.fighters[0];
  const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'bhJet'));
  assert.ok(hits(ev).some(e => e.mv === 'bhJet'), 'acertou a 600');
  assert.ok(near(A.bhMass, 15), `Massa ${A.bhMass}`);
});

test('Jato de Cima gasta 15 e desce em diagonal', () => {
  const M = match('storm', 260), A = M.fighters[0];
  steps(M, 1, I.UP); steps(M, 12);
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'bhJetDown'));
  assert.ok(near(A.bhMass, 15, 0.5), `Massa ${A.bhMass}`);
});

test('Espaguetificar gasta 40, só pega dentro do Horizonte e, com 80, não se bloqueia', () => {
  const Mh = match('storm', 140), Ah = Mh.fighters[0];
  Ah.bhMass = 50;
  const evh = steps(Mh, 60, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(evh.some(e => e.type === 'proj' && e.ptype === 'bhTide'), 'pegou');
  const h = hits(evh).find(e => e.mv === 'bhTide');
  assert.ok(h && h.dmg >= 80, `dano ${h && h.dmg}`);
  // fora do Horizonte (Massa 40: raio 174) a garra fecha no vazio
  const Mo = match('storm', 230), Ao = Mo.fighters[0];
  Ao.bhMass = 40;
  const evo = steps(Mo, 60, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(evo.some(e => e.type === 'bhSpagMiss'));
  assert.ok(!evo.some(e => e.type === 'proj' && e.ptype === 'bhTide'));
  assert.ok(near(Ao.bhMass, 0, 0.5), 'gastou mesmo errando');
  // bloqueio: com 50 ele bloqueia; com 90 não
  const blk = (m) => { const Mb = match('storm', 140), Ab = Mb.fighters[0]; Ab.bhMass = m; const e = steps(Mb, 60, i => (i === 0 ? I.HEAVY | I.DOWN : 0), I.BLOCK); return e.some(x => x.type === 'hit' && x.mv === 'bhTide'); };
  assert.equal(blk(50), false, 'com 50 bloqueia');
  assert.equal(blk(90), true, 'com 90 não bloqueia');
});

test('Radiação Hawking leva tudo acima de 20 e bate 30 + 0,6 por ponto gasto, dos dois lados', () => {
  const run = (m, behind) => {
    const M = match('storm', 100), [A, B] = M.fighters;
    A.bhMass = m; B.hp = B.hpMax = 3000;
    if (behind) B.x = A.x - 80;
    const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | (behind ? I.RIGHT : I.LEFT) : 0));
    return { h: hits(ev).find(e => e.mv === 'bhHawk'), mass: A.bhMass };
  };
  const a = run(80);
  assert.ok(near(a.mass, 20), `ficou com ${a.mass}`);
  assert.ok(a.h, 'acertou');
  const raw = 30 + 0.6 * 60;
  assert.ok(a.h.dmg >= raw * 0.85 && a.h.dmg <= raw * 1.15, `dano ${a.h.dmg} x ${raw}`);
  assert.ok(run(80, true).h, 'acerta atrás');
});

test('Acreção junta Massa segurando', () => {
  const M = match('storm', 700), A = M.fighters[0];
  A.bhMass = 10;
  const ev = steps(M, 90, i => (i < 80 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(A.bhMass > 30, `Massa ${A.bhMass}`);
  assert.ok(ev.some(e => e.type === 'bhGain' && e.why === 'accrete'));
});

test('Erupção do Disco é invulnerável no começo e derruba quem pula', () => {
  assert.equal(JSON.stringify(C.moves.SU.inv), '[1,7]');
  const M = match('storm', 140);
  steps(M, 1, 0, I.UP); steps(M, 8);
  const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.ok(hits(ev).some(e => e.mv === 'SU'), 'anti-aéreo');
});

test('Queda Horizontal: dois acertos, e só tem armadura com 50 de Massa', () => {
  const M = match('storm', 160), A = M.fighters[0];
  A.bhMass = 30;
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(hits(ev).filter(e => e.mv === 'SF').length >= 2, 'dois acertos');
  const armor = (m) => { const Mx = match('storm', 600), Ax = Mx.fighters[0]; Ax.bhMass = m; let seen = false; steps(Mx, 24, i => { if (Ax.armorT > 0) seen = true; return i === 0 ? I.SPECIAL | I.RIGHT : 0; }); steps(Mx, 1); return seen || Ax.bhArmor === 1; };
  assert.equal(armor(30), false);
  assert.equal(armor(60), true);
});

test('Queda Livre: cai reto e a cratera acerta dos dois lados', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  steps(M, 1, I.UP); steps(M, 12);
  B.x = A.x - 90;
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'bhCrater'));
  assert.ok(hits(ev).some(e => e.mv === 'bhCrater' || e.mv === 'JSD'), 'acertou quem estava atrás');
});

test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'holy', p2, seed: 3, skipIntro: true });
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
    if (!seen || n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${seen ? n + ' acertos' : 'não saiu'}`);
    else if (d === 'B' && Math.sign(B.x - A.x) === x0) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'));
    assert.ok(mv.hits[mv.hits.length - 1].big >= 1, `${FIN[first]}: o último golpe pesa`);
  }
  assert.deepEqual(fails, []);
});

test('supremo: cinemática completa, 250 ou mais, a Massa soma até 40 e ele termina com 20', () => {
  const run = (m) => {
    const M = match('storm', 240), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; A.bhMass = m;
    let cine = false;
    const ev = [];
    for (let i = 0; i < 520; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    return { cine, dmg: 3000 - B.hp, mass: A.bhMass, pull: ev.find(e => e.type === 'bhXMass') };
  };
  const full = run(100), mid = run(50), empty = run(0);
  assert.ok(full.cine && empty.cine);
  assert.ok(empty.dmg >= 250, `dano ${empty.dmg}`);
  assert.equal(full.pull.extra, 40);
  assert.equal(mid.pull.extra, 20);
  assert.ok(full.dmg - empty.dmg >= 35, `bônus ${full.dmg - empty.dmg}`);
  assert.ok(near(full.mass, 20, 0.5) && near(empty.mass, 20, 0.5), `terminou com ${full.mass} e ${empty.mass}`);
});

test('round novo: a Massa volta a 30 e o estado do Horizonte zera', () => {
  const M = S.createMatch({ p1: 'holy', p2: 'storm', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(A.bhMass, 30, `round ${round}: Massa ${A.bhMass}`);
      assert.equal(A.bhIdle <= 2, true);
      checked++;
    }
  }
  assert.equal(checked, 1, 'não houve segundo round');
});

test('espelho: holy contra holy termina, sem estado cruzado', () => {
  const r = playMatch(S, { p1: 'holy', p2: 'holy', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.bhMass >= 0 && F.bhMass <= 100);
});

test('determinismo: a mesma semente dá a mesma luta, com ele no slot 0 e no slot 1', () => {
  const a = playMatch(S, { p1: 'holy', p2: 'tide', seed: 21 }), b = playMatch(S, { p1: 'holy', p2: 'tide', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  const c = playMatch(S, { p1: 'monk', p2: 'holy', seed: 22 }), d = playMatch(S, { p1: 'monk', p2: 'holy', seed: 22 });
  assert.equal(c.frames, d.frames);
  assert.deepEqual(c.wins, d.wins);
});

test('a IA usa a mecânica: ganha e gasta Massa, joga o jato e espaguetifica', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'holy', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type; if (/^bh/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.bhGain > 0, 'ganha Massa');
  assert.ok(seen.bhSpend > 0, 'gasta Massa');
  assert.ok(seen.bhJet > 0 || seen.bhJetDown > 0, 'joga o jato');
  assert.ok(seen.bhTide > 0, 'espaguetifica');
  assert.ok(seen.bhHorizonIn > 0, 'prende no Horizonte');
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['holy', 'holy-special', 'holy-plus', 'holy-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['holy', 'holy-combo', 'holy-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['holy-rig', 'holy', 'holy-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-holy.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(bh\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(bh\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(bh\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(bh\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(bh\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.bhNoReturn = {')), /'(bhX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(bh\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['bhJet', 'bhJetDown', 'bhHawk', 'bhCrater', 'bhTide']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  for (const n of uniq(MOVE_SRC, /crossUp\(M, F, O, \d+, '(bh\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento de troca de lado ${n}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/holy.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('bh'));
  assert.ok(names.length >= 14, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${COSMOS_IDS.filter(x => x !== 'holy').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...cosmosFiles('holy'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'holy-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'sigil']) {
    const p = view.S[j];
    if (j === 'sigil' && !p) continue;
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.holy, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'holy', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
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
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

for (const id of ['H', 'HF', 'SN']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'holy', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.holy.moves[id], A = K.CHARS.holy.anims[mv.animId], ref = new Float32Array(K.NP);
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
