// Testes de Koi, a Carpa que Sobe a Cachoeira: a Subida (ganhos, perdas, formas, queima do Dragão, derrubado desce uma
// forma, defender não desce), o que cada forma dá (salto d'água, atravessar projétil, +12%, o corpo d'água no fim do
// combo), Firmar as Nadadeiras e a recarga, cada especial nas três formas, os dez combos fluidos, o supremo Dragão da
// Cachoeira, round novo, espelho, determinismo nos dois lados, a IA, os nomes que ninguém confere, as regras de palco e
// a vista 4.5. Rodar: node --test tests/koi.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadOcean, oceanFiles, OCEAN_IDS, OCEAN_STAGES } from './ocean-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadOcean('koi');
const I = S.IN;
const C = S.CHARS.koi;

function match(p2 = 'storm', dist = 200, p1 = 'koi', o = {}) {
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
// funções e constantes da simulação (o Function do próprio pacote enxerga o escopo global dele)
const sim = name => C.onTick.constructor(`return ${name}`)();
const koiSetRise = sim('koiSetRise');
// põe a Subida num valor pela mesma função da simulação (a forma acompanha a regra, com a histerese do Dragão)
const rise = (M, F, v) => { F.koiRise = 0; F.koiForm = 0; koiSetRise(M, F, v, 'teste'); if (v >= 100) koiSetRise(M, F, 100, 'teste'); };

test('identidade: motor 4.5, kit completo, frases, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Koi, a Carpa que Sobe a Cachoeira');
  assert.equal(C.short, 'KOI');
  assert.equal(C.glyph, '鯉');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 950); assert.equal(C.stats.walkF, 285); assert.equal(C.stats.walkB, 245); assert.equal(C.stats.run, 660);
  assert.equal(C.stats.dashV, 1040); assert.equal(C.stats.jumpV, 1320); assert.equal(C.stats.gravity, 3300); assert.equal(C.stats.weight, 0.95);
  assert.equal(C.look.accent, '#d8402c'); assert.equal(C.look.glowRGB, '242,182,60'); assert.equal(C.look.smearRGB, '95,182,217');
  assert.equal(C.R.weapon, 'sigil');
  // mangas e faixa: três tiras de pano
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.koi).join(' '), 'strip:sleeveB strip:sash strip:sleeveF');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-koi-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /KOI_CARP_N = 2\b/, 'duas carpas');
  assert.match(rig, /new OrbitSwarm\(KOI_CARP_N,/);
  assert.match(rig, /KOI_TAIL_N = 16\b/, 'corpo de dragão: 16 nós');
  assert.match(rig, /new PhysRope\(KOI_HAIR_N,/, 'rabo de cabelo com física');
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-koi-motion.js', import.meta.url), 'utf8'), /defineMotion\('koi', \{/);
  // as carpas não têm hitbox: nenhum golpe nem projétil do Koi usa o enxame
  assert.doesNotMatch(fs.readFileSync(new URL('../src/moves/koi.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../src/moves/koi-special.js', import.meta.url), 'utf8'), /carps|OrbitSwarm/);
  // nenhum golpe usa a palavra do Mestre dos Portais
  for (const id in C.moves) assert.doesNotMatch(C.moves[id].name, /port[ãa]o/i, id);
});

// ---------- a Subida ----------
test('Subida: o round começa na Carpa com 0', () => {
  const M = match(), A = M.fighters[0];
  assert.equal(A.koiRise, 0);
  assert.equal(A.koiForm, 0);
});

test('Subida: +7 por leve ou chute que acerta, +12 por pesado ou especial, +3 por golpe bloqueado', () => {
  const run = (bits, dist, block) => { const M = match('storm', dist), A = M.fighters[0]; if (block) steps(M, 30, 0, I.BLOCK); steps(M, 40, i => (i === 0 ? bits : 0), block ? I.BLOCK : 0); return A.koiRise; };
  assert.ok(near(run(I.LIGHT, 120), 7), `leve ${run(I.LIGHT, 120)}`);
  assert.ok(near(run(I.KICK, 120), 7), 'chute');
  assert.ok(near(run(I.HEAVY, 110), 12), `pesado ${run(I.HEAVY, 110)}`);
  assert.ok(near(run(I.SPECIAL, 300), 12), `especial ${run(I.SPECIAL, 300)}`);
  assert.ok(near(run(I.LIGHT, 120, true), 3), `bloqueado ${run(I.LIGHT, 120, true)}`);
});

test('Subida: +7 por segundo andando ou correndo para a frente a menos de 420; longe, nada', () => {
  const M = match('storm', 400), A = M.fighters[0];
  steps(M, 60, I.RIGHT);
  assert.ok(near(A.koiRise, 7, 0.3), `perto ${A.koiRise}`);
  const M2 = match('storm', 1100), A2 = M2.fighters[0];
  steps(M2, 40, I.RIGHT);
  assert.equal(A2.koiRise, 0, 'longe');
});

test('Subida: −30 por segundo andando para trás; defender não desce', () => {
  const M = match('storm', 300), A = M.fighters[0];
  rise(M, A, 50);
  steps(M, 60, I.LEFT);
  assert.ok(near(A.koiRise, 20, 0.6), `para trás ${A.koiRise}`);
  assert.ok(A.koiBackT > 0, 'RECUOU');
  const M2 = match('storm', 300), A2 = M2.fighters[0];
  rise(M2, A2, 50);
  steps(M2, 60, I.BLOCK);
  assert.equal(A2.koiRise, 50, 'defendendo');
  // defender o golpe de verdade (blockstun) também não desce
  steps(M2, 30, I.BLOCK, i => (i === 0 ? I.HEAVY | I.RIGHT : 0));
  assert.ok(A2.koiRise >= 50 - 0.36 * 6, `bloqueio ${A2.koiRise}`);
});

test('Subida: −18 no recuo rápido (dash para trás)', () => {
  const M = match('storm', 300), A = M.fighters[0];
  rise(M, A, 50);
  const ev = steps(M, 20, i => (i === 0 || i === 3 ? I.LEFT : 0));
  assert.ok(ev.some(e => e.type === 'koiYield'), 'recuou');
  assert.ok(near(A.koiRise, 32, 0.6), `recuo ${A.koiRise}`);
});

test('Subida: −0,35 por ponto de dano levado', () => {
  const M = match('storm', 110), [A, B] = M.fighters;
  rise(M, A, 60);
  const hp0 = A.hp;
  steps(M, 40, 0, i => (i === 0 ? I.HEAVY : 0));
  const taken = hp0 - A.hp;
  assert.ok(taken > 0, 'apanhou');
  assert.ok(near(A.koiRise, 60 - taken * 0.35, 0.05), `${A.koiRise} x ${60 - taken * 0.35}`);
  void B;
});

test('Formas: Carpa até 39, Dourada de 40 a 99, Dragão em 100', () => {
  const M = match(), A = M.fighters[0];
  const ev = [];
  rise(M, A, 39.9); assert.equal(A.koiForm, 0);
  rise(M, A, 40); assert.equal(A.koiForm, 1);
  ev.push(...M.events.map(e => e.type));
  rise(M, A, 99); assert.equal(A.koiForm, 1);
  rise(M, A, 100); assert.equal(A.koiForm, 2);
  assert.ok(ev.includes('koiFormUp'), 'evento de subida de forma');
});

test('Dragão queima 5 por segundo e volta a Dourada abaixo de 70', () => {
  const M = match('storm', 900), A = M.fighters[0];
  rise(M, A, 100);
  steps(M, 60);
  assert.ok(near(A.koiRise, 95, 0.3), `queima ${A.koiRise}`);
  assert.equal(A.koiForm, 2, 'ainda Dragão');
  let down = null;
  for (let i = 0; i < 400 && !down; i++) down = steps(M, 1).find(e => e.type === 'koiFormDown');
  assert.ok(down, 'desceu');
  assert.equal(A.koiForm, 1);
  assert.ok(A.koiRise < 70 && A.koiRise > 69.5, `${A.koiRise}`);
  // na Dourada não queima
  const r = A.koiRise; steps(M, 60); assert.equal(A.koiRise, r);
});

test('Derrubado desce uma forma: Dragão → 40, Dourada → 0', () => {
  const drop = v => {
    const M = match('storm', 600), A = M.fighters[0];
    rise(M, A, v);
    A.st = 'juggle'; A.sf = 0; A.anim = 'airHit'; A.y = -80; A.vy = 0; A.vx = 0; A.stunT = 60;
    let seen = false;
    for (let i = 0; i < 80 && !seen; i++) { steps(M, 1); seen = A.st === 'down'; }
    assert.ok(seen, 'caiu');
    steps(M, 1);
    return A;
  };
  const d = drop(100); assert.equal(d.koiRise, 40); assert.equal(d.koiForm, 1);
  const g = drop(70); assert.equal(g.koiRise, 0); assert.equal(g.koiForm, 0);
  const c = drop(30); assert.ok(near(c.koiRise, 30, 0.01), 'a Carpa não tem forma abaixo');
});

test('Derrubado de verdade (dano e queda): desce UMA forma, contada da forma de antes do golpe', () => {
  // a rasteira do rival tira 0,35 por ponto de dano no quadro do acerto e derruba depois: o tombo leva ao piso da forma
  // de baixo da forma que ele tinha ANTES (ou ao que o dano deixou, se for menos)
  const run = (v, p2) => {
    const M = match(p2, 120), A = M.fighters[0];
    // 75 e 85 no Dragão (a histerese: ele chegou a 100 e queimou até ali)
    if (v > 70 && v < 100) { rise(M, A, 100); koiSetRise(M, A, v, 'teste'); assert.equal(A.koiForm, 2); } else rise(M, A, v);
    const hp0 = A.hp, ev = steps(M, 150, 0, i => (i === 0 ? I.KICK | I.DOWN : 0));
    assert.ok(ev.some(e => e.type === 'knockdown' && e.slot === 0), `${p2} derrubou`);
    return { A, dmg: hp0 - A.hp };
  };
  for (const p2 of ['storm', 'monk']) {
    for (const v of [100, 85, 75]) { const { A } = run(v, p2); assert.equal(A.koiForm, 1, `${p2} Dragão ${v} → Dourada`); assert.equal(A.koiRise, 40, `${p2} ${v}`); }
    { const { A } = run(45, p2); assert.equal(A.koiForm, 0); assert.equal(A.koiRise, 0, `${p2} Dourada → 0`); }
    { const { A, dmg } = run(30, p2); assert.equal(A.koiForm, 0); assert.ok(near(A.koiRise, 30 - dmg * 0.35, 0.05), `${p2} Carpa só perde o dano`); }
  }
});

test('o supremo do rival conta: o dano e o tombo dentro da cinemática dele descem a Subida', () => {
  for (const p2 of ['monk', 'storm', 'tide', 'destiny']) {
    const M = match(p2, 160), [A, B] = M.fighters;
    rise(M, A, 100); A.hp = A.hpMax = 5000; B.meter = 100;
    const hp0 = A.hp; let inCine = false, downInCine = false;
    const ev = steps(M, 700, 0, i => { if (M.cine) inCine = true; if (M.cine && A.st === 'down') downInCine = true; return i === 0 ? I.SUPER : 0; });
    assert.ok(inCine, `${p2}: houve cinemática`);
    const dmg = hp0 - A.hp;
    assert.ok(dmg >= 200, `${p2}: dano ${dmg}`);
    // 0,35 por ponto: nenhum desses supremos deixa o Dragão de pé
    assert.ok(A.koiRise <= Math.max(0, 100 - dmg * 0.35) + 0.01, `${p2}: Subida ${A.koiRise} depois de ${dmg}`);
    assert.ok(A.koiForm <= 1, `${p2}: saiu do Dragão`);
    assert.ok(ev.some(e => e.type === 'koiFormDown' && e.slot === 0), `${p2}: evento de descida`);
    void downInCine;
  }
});

test('o Dragão não se sustenta andando: sem acertar, queima até a Dourada; andar só leva até 99', () => {
  for (const block of [0, I.BLOCK]) {
    const M = match('storm', 300), A = M.fighters[0];
    rise(M, A, 100);
    const ev = steps(M, 60 * 20, I.RIGHT, block);
    assert.equal(hits(ev).length, 0, 'nenhum acerto');
    assert.equal(A.koiForm, 1, `forma ${A.koiForm} (${block ? 'rival defendendo' : 'rival parado'})`);
    assert.ok(A.koiRise <= 99, `Subida ${A.koiRise}`);
    assert.ok(ev.some(e => e.type === 'koiFormDown' && e.why === 'burn'), 'queimou');
  }
  // da Carpa, andando, chega à beira do Dragão e para ali; um acerto basta para virar
  const M = match('storm', 300), A = M.fighters[0];
  steps(M, 60 * 18, I.RIGHT);
  assert.equal(A.koiRise, 99); assert.equal(A.koiForm, 1);
});

// ---------- o que cada forma dá ----------
test('Dourada: LF, KF e HF ganham o salto d\'água (um acerto a mais de 8); a Carpa não', () => {
  for (const [bits, id, dist] of [[I.LIGHT | I.RIGHT, 'LF', 140], [I.KICK | I.RIGHT, 'KF', 140], [I.HEAVY | I.RIGHT, 'HF', 200]]) {
    const run = v => { const M = match('storm', dist), A = M.fighters[0]; rise(M, A, v); return hits(steps(M, 40, i => (i === 0 ? bits : 0))).filter(e => e.mv === id); };
    const carp = run(0), gold = run(60);
    assert.equal(carp.length, 1, `${id} na Carpa`);
    assert.equal(gold.length, 2, `${id} na Dourada`);
    assert.equal(gold[1].dmg, 8, `${id} salto d'água`);
  }
});

test('Dourada: no dash e na Contra a Correnteza atravessa projétil de até 30 de dano (o projétil some)', () => {
  const projHit = sim('projHit');
  const shoot = (v, dmg, how) => {
    const M = match('storm', 340), [A, B] = M.fighters;
    rise(M, A, v);
    const P = S.spawnProjectile(M, B, A, 'koiSquirt', {});
    P.hitOverride = Object.assign({}, projHit(P), { dmg });
    const ev = steps(M, 40, how);
    return { ev, A, P };
  };
  const dash = i => (i === 0 || i === 3 ? I.RIGHT : 0), rush = i => (i === 0 ? I.SPECIAL | I.RIGHT : 0);
  for (const how of [dash, rush]) {
    const g = shoot(60, 24, how);
    assert.ok(g.ev.some(e => e.type === 'koiLeap'), 'atravessou');
    assert.ok(g.P.dead, 'o projétil sumiu');
    assert.ok(!hits(g.ev, 1).length, 'sem acerto nele');
    const c = shoot(0, 24, how);
    assert.ok(!c.ev.some(e => e.type === 'koiLeap'), 'a Carpa não atravessa');
    const strong = shoot(60, 34, how);
    assert.ok(!strong.ev.some(e => e.type === 'koiLeap'), 'projétil forte não atravessa');
  }
});

test('Dragão: 12% a mais de dano em tudo', () => {
  const run = v => { const M = match('storm', 120), A = M.fighters[0]; rise(M, A, v); return hits(steps(M, 30, i => (i === 0 ? I.LIGHT : 0)))[0].dmg; };
  assert.equal(run(100), Math.round(run(0) * 1.12));
});

test('Dragão: o corpo d\'água bate mais uma vez (12) no fim de cada combo fluido', () => {
  const M = match('storm', 100), A = M.fighters[0];
  rise(M, A, 100);
  const ev = steps(M, 160, i => (i % 3 === 0 && i < 60 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'move' && e.id === 'LC'), 'saiu o combo');
  const tail = hits(ev).find(e => e.mv === 'koiTailHit');
  assert.ok(tail, 'o corpo d\'água bateu');
  assert.equal(tail.dmg, 12);
  // na Carpa, não
  const M2 = match('storm', 100);
  const ev2 = steps(M2, 160, i => (i % 3 === 0 && i < 60 ? I.LIGHT : 0));
  assert.ok(!hits(ev2).some(e => e.mv === 'koiTailHit'));
});

// ---------- Firmar as Nadadeiras ----------
test('Firmar as Nadadeiras: aguenta um golpe sem reagir, +20 de Subida; recarga 180 recusa o segundo', () => {
  const M = match('storm', 130), [A, B] = M.fighters;
  rise(M, A, 30);
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), i => (i === 6 ? I.HEAVY : 0));
  assert.ok(ev.some(e => e.type === 'armor' && e.slot === 0), 'armadura');
  assert.ok(ev.some(e => e.type === 'koiBraceHold'), 'aguentou');
  assert.ok(!ev.some(e => e.type === 'hit' && e.target === 0), 'não reagiu');
  const taken = (C.stats.hp - A.hp);
  assert.ok(near(A.koiRise, 30 + KOI_BRACE_GAIN_T() - taken * 0.35, 0.05), `Subida ${A.koiRise}`);
  assert.equal(C.moves.SB.cd, 180);
  assert.equal(C.moves.SB.armor.join(','), '3,42');
  // a recarga: o segundo não sai
  const again = steps(M, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!again.some(e => e.type === 'move' && e.id === 'SB'), 'recarga');
  void B;
});
const KOI_BRACE_GAIN_T = () => sim('KOI_BRACE_GAIN');

// ---------- especiais ----------
test('Esguicho: alcance centro a centro 380 na Carpa e 560 na Dourada (contra storm), jato de três no Dragão', () => {
  const run = (v, dist) => { const M = match('storm', dist), A = M.fighters[0]; rise(M, A, v); return steps(M, 60, i => (i === 0 ? I.SPECIAL : 0)); };
  const sq = (v, dist) => hits(run(v, dist)).some(e => e.mv === 'koiSquirt');
  assert.ok(hits(run(0, 360)).some(e => e.mv === 'koiSquirt' && e.dmg === 34), 'Carpa a 360');
  // o número da ficha, com tolerância de 12 para baixo e nada para cima
  assert.ok(sq(0, 370), 'Carpa a 370');
  const far = run(0, 390);
  assert.ok(!hits(far).some(e => e.mv === 'koiSquirt') && far.some(e => e.type === 'koiSquirtEnd'), 'Carpa não chega a 390');
  assert.ok(sq(60, 550), 'Dourada a 550');
  assert.ok(!sq(60, 570), 'Dourada não chega a 570');
  assert.equal(hits(run(100, 300)).filter(e => e.mv === 'koiJet').length, 3, 'jato do Dragão');
});

test('Contra a Correnteza: acerta; no Dragão o corpo d\'água bate atrás (segundo acerto)', () => {
  const run = v => { const M = match('storm', 220), A = M.fighters[0]; rise(M, A, v); return hits(steps(M, 50, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0))).filter(e => e.mv === 'SF'); };
  assert.equal(run(0).length, 1);
  assert.equal(run(100).length, 2);
});

test('Rabanada: baixa e derruba; no Dragão varre os dois lados', () => {
  const M = match('storm', 160), A = M.fighters[0];
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const h = hits(ev).find(e => e.mv === 'SD');
  assert.ok(h && h.h === 'low', 'baixo');
  assert.ok(ev.some(e => e.type === 'knockdown'), 'derrubou');
  assert.ok(C.moves.SD.hits[1].koiForm === 2 && C.moves.SD.hits[1].boxes[0][0][0] < 0, 'a caixa de trás é do Dragão');
  // a de trás fica mascarada fora do Dragão
  const M2 = match('storm', 160), A2 = M2.fighters[0];
  S.startMoveForTest(M2, A2, 'SD'); assert.ok(A2.hitMask & 2);
  const M3 = match('storm', 160), A3 = M3.fighters[0]; rise(M3, A3, 100);
  S.startMoveForTest(M3, A3, 'SD'); assert.ok(!(A3.hitMask & 2));
  void A;
});

test('Subir a Cachoeira: invulnerável de 1 a 6; um acerto na Carpa, dois na Dourada, quatro no Dragão', () => {
  assert.equal(C.moves.SU.inv.join(','), '1,6');
  const run = v => {
    const M = match('storm', 70), [A, B] = M.fighters;
    rise(M, A, v);
    B.y = -60; B.vy = 0; B.st = 'air'; B.anim = 'fall';
    return hits(steps(M, 50, i => (i === 0 ? I.SPECIAL | I.UP : 0))).filter(e => e.mv === 'SU').length;
  };
  assert.equal(run(0), 1, 'Carpa');
  assert.equal(run(60), 2, 'Dourada');
  assert.equal(run(100), 4, 'Dragão');
});

test('Cabeçada de Fundo levanta; Volta do Cardume traz para 90', () => {
  const M = match('storm', 130), B = M.fighters[1];
  const ev = steps(M, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(hits(ev).some(e => e.mv === 'HD' && e.launch), 'lançou');
  void B;
  const M2 = match('storm', 220), [A2, B2] = M2.fighters;
  const ev2 = steps(M2, 42, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(hits(ev2).some(e => e.mv === 'HB'));
  assert.ok(near(Math.abs(B2.x - A2.x), 90, 12), `distância ${Math.abs(B2.x - A2.x)}`);
});

test('no ar: Salto do Peixe cai com o corpo; Mergulho Reto quica no chão', () => {
  const M = match('storm', 260);
  steps(M, 1, I.UP | I.RIGHT); steps(M, 8);
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(hits(ev).some(e => e.mv === 'JS'), 'Salto do Peixe');
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  steps(M2, 1, I.UP); steps(M2, 12);
  let bounced = false;
  steps(M2, 40, i => { if (A2.st === 'air' && A2.vy < -300 && A2.y > -60 && i > 3) bounced = true; return i === 0 ? I.SPECIAL | I.DOWN : 0; });
  assert.ok(bounced, 'quicou');
  // Dragão: o corpo d'água fica no arco
  const M3 = match('storm', 260), A3 = M3.fighters[0]; rise(M3, A3, 100);
  steps(M3, 1, I.UP | I.RIGHT); steps(M3, 8);
  assert.ok(steps(M3, 10, i => (i === 0 ? I.SPECIAL : 0)).some(e => e.type === 'proj' && e.ptype === 'koiArcBody'));
});

// ---------- combos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first, v = 0) {
  const M = S.createMatch({ p1: 'koi', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  if (v) rise(M, A, v);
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
test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; LCB e KCB terminam do outro lado', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = fluid(p2, dist, first);
    if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
    else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]}: o último golpe pesa`);
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: dano total nas faixas da referência (leve 110–135, chute 125–150)', () => {
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.filter(h => !h.koiForm).reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
  }
});

test('combos fluidos: também conectam na Dourada e no Dragão (as formas não quebram a coreografia)', () => {
  const fails = [];
  for (const v of [60, 100]) for (const first in FIN) { const r = fluid('storm', 100, first, v); if (!r.seen || r.n < 3) fails.push(`${v} ${FIN[first]} ${r.n}`); }
  assert.deepEqual(fails, []);
});

// ---------- supremo ----------
test('supremo: barra cheia, cinemática completa, 250 ou mais de dano e termina na Dourada com 60', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 600; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  assert.ok(cine, 'houve cinemática');
  // total da ficha: 282 (abertura 12 + trancos 20, 24, 28 + voltas 30, 30 + final 138)
  assert.equal(3000 - B.hp, 282, `dano ${3000 - B.hp}`);
  assert.equal(A.koiForm, 1); assert.equal(A.koiRise, 60);
  const cineDmg = ev.filter(e => e.type === 'cineHit').map(e => e.dmg);
  assert.equal(cineDmg.join(','), '20,24,28,30,30');
  // no Dragão, os 12% valem também na cinemática: 316 (282 × 1,12, arredondado por acerto)
  const MD = match('storm', 220), [AD, BD] = MD.fighters;
  BD.hp = BD.hpMax = 3000; AD.meter = 100; rise(MD, AD, 100);
  let cd = false;
  for (let i = 0; i < 600; i++) { S.stepMatch(MD, [i === 0 ? I.SUPER : 0, 0]); if (MD.cine) cd = true; if (cd && !MD.cine) break; }
  assert.ok(cd, 'cinemática no Dragão');
  assert.equal(3000 - BD.hp, 316, `dano no Dragão ${3000 - BD.hp}`);
  assert.equal(AD.koiForm, 1); assert.equal(AD.koiRise, 60);
  assert.equal(C.moves.X.cine || C.moves.X.hits[0].cine, 'koiDragon');
  const M2 = match('storm', 220);
  steps(M2, 40, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M2.cine, 'sem barra, nada');
});

// ---------- rounds, espelho, determinismo ----------
test('round novo: Carpa com 0 (a forma não passa de um round para o outro)', () => {
  const M = S.createMatch({ p1: 'koi', p2: 'storm', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, maxRise = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    maxRise = Math.max(maxRise, A.koiRise || 0);
    if (M.round !== round && M.phase === 'fight') { round = M.round; assert.equal(A.koiRise, 0); assert.equal(A.koiForm, 0); checked++; }
  }
  assert.equal(checked, 1, 'não houve segundo round');
  assert.ok(maxRise > 0, 'a Subida andou no primeiro round');
});

test('espelho: koi contra koi, cada um com a sua Subida (o golpe de um sobe só ele e desce só o outro)', () => {
  const r = playMatch(S, { p1: 'koi', p2: 'koi', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.koiRise >= 0 && F.koiRise <= 100);
  // roteirizado: P1 acerta um pesado; P1 sobe 12, P2 perde 0,35 por ponto
  const M = match('koi', 110, 'koi'), [A, B] = M.fighters;
  rise(M, A, 50); rise(M, B, 50);
  const hp0 = B.hp;
  steps(M, 40, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(hp0 > B.hp, 'acertou');
  assert.ok(near(A.koiRise, 62, 0.01), `quem acertou: ${A.koiRise}`);
  assert.ok(near(B.koiRise, 50 - (hp0 - B.hp) * 0.35, 0.05), `quem apanhou: ${B.koiRise}`);
});

// a curva da Subida quadro a quadro, numa partida inteira de IA contra IA
function riseTrace(p1, p2, seed) {
  const out = [];
  const r = playMatch(S, { p1, p2, seed, onFrame: M => { for (const F of M.fighters) if (F.koiRise !== undefined) out.push(Math.round(F.koiRise * 1000), F.koiForm); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma luta e a mesma curva da Subida, com ele no slot 0 e no slot 1', () => {
  const a = riseTrace('koi', 'tide', 21), b = riseTrace('koi', 'tide', 21);
  assert.equal(a.r.frames, b.r.frames); assert.deepEqual(a.r.wins, b.r.wins);
  assert.ok(a.out.length > 100 && a.out.some((v, i) => i % 2 === 0 && v > 0), 'a Subida andou');
  assert.deepEqual(a.out, b.out);
  const c = riseTrace('monk', 'koi', 22), d = riseTrace('monk', 'koi', 22);
  assert.equal(c.r.frames, d.r.frames); assert.deepEqual(c.r.wins, d.r.wins);
  assert.deepEqual(c.out, d.out);
});

test('a Subida é igual com ele no slot 0 ou no slot 1', () => {
  const run = slot => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'koi', p2: slot ? 'koi' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? 200 : -200; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    const out = [];
    for (let i = 0; i < 120; i++) {
      const fwd = slot ? I.LEFT : I.RIGHT, back = slot ? I.RIGHT : I.LEFT;
      const bits = i < 50 ? fwd : i < 70 ? back : i === 80 ? I.LIGHT : 0;
      S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
      out.push(Math.round(A.koiRise * 1000) / 1000);
    }
    return out;
  };
  assert.deepEqual(run(0), run(1));
});

test('a IA usa a mecânica: sobe de forma, firma as nadadeiras ou sobe a cachoeira, e usa os especiais', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'koi', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type === 'proj' ? e.ptype : e.type; if (/^(koi|mv:)/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.koiFormUp > 0, 'subiu de forma');
  assert.ok(seen['mv:SB'] > 0 || seen['mv:SU'] > 0, 'firma ou sobe a cachoeira');
  assert.ok(seen.koiSquirt > 0 || seen['mv:SF'] > 0 || seen['mv:SD'] > 0, 'usa os especiais');
});

// ---------- regras de palco (Palco Vivo) ----------
for (const [stage, rule] of Object.entries(OCEAN_STAGES)) {
  test(`uma partida inteira com a regra ${rule} (${stage}) termina sem erro e sem valor não finito`, () => {
    const M = S.createMatch({ p1: 'koi', p2: 'monk', seed: 31, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 11), S.createAI(1, 'chaotic', 13)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const F of M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.koiRise === undefined ? 0 : F.koiRise), `quadro ${f}`);
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
  });
}

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['koi', 'koi-special', 'koi-plus', 'koi-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['koi', 'koi-combo', 'koi-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['koi-rig', 'koi', 'koi-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-koi.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(koi\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of ['koiSlap', 'koiTail', 'koiHeavy', 'koiSquirt', 'koiRush', 'koiSweep', 'koiClimb', 'koiBrace', 'koiFormUp', 'koiFormDown', 'koiDragon', 'koiXFall', 'koiXClimb', 'koiXArch', 'koiXCoil', 'koiXDive']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(koi\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(koi\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(koi\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(koi\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.koiDragon = {')), /'(koiX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(koi\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['koiSquirt', 'koiJet', 'koiTailHit', 'koiArcBody']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  assert.ok(/Kairos\.defineKind\('koiScale'/.test(FX_SRC), 'forma própria do Kairos');
  const anims = uniq(read('src/fighters/draw-koi-motion.js'), /anim: '([\w.]+)'/g).concat(['koiRise', 'koiApex', 'koiFall', 'koiBrake', 'koiAlert', 'koiGold', 'koiDragon', 'koiShrink', 'koiReady']);
  for (const n of anims) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/koi.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('koi'));
  assert.ok(names.length >= 19, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${OCEAN_IDS.filter(x => x !== 'koi').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...oceanFiles('koi'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'koi-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex && ex.hair && ex.hair.ready) for (const q of ex.hair.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: rabo de cabelo`);
  if (ex && ex.tail) for (const q of ex.tail) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corpo de dragão`);
  if (ex && ex.carps.ready) for (const q of ex.carps.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: carpas`);
  // mangas e faixa: o pano fica finito e perto do corpo, sem a rede de segurança precisar agir
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 600 && Math.abs(cl.y[i] - cl.ay) < 600, `${label}: pano ${cl.cfg.koi}`);
  if (ex) assert.equal(ex.clothResets, 0, `${label}: o pano disparou`);
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira (com as três formas)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.koi, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'koi', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  const forms = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    // a metade da luta passa no Dragão, para o corpo d'água andar de verdade
    if (f === 600) { const A = M.fighters[0]; A.koiRise = 100; A.koiForm = 2; }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    forms.add(M.fighters[0].koiForm);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(forms.has(2), 'passou pelo Dragão');
});

// as lutas da captura koiLutas (barra cheia, IA agressiva × caótica): mangas e faixa nunca disparam
test('vista 4.5: mangas e faixa ficam finitas em lutas contra tide, monk, destiny e storm', () => {
  const K = viewCtx();
  for (const b of ['tide', 'monk', 'destiny', 'storm']) {
    const M = K.createMatch({ p1: 'koi', p2: b, seed: b.length * 7 + 3, skipIntro: true });
    M.fighters[0].meter = 100;
    const v = K.makeFighterView(M.fighters[0], 0), ai = [K.createAI(0, 'aggressive', 5), K.createAI(1, 'chaotic', 7)];
    for (let f = 0; f < 1500 && M.phase !== 'matchEnd'; f++) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) if (e.type === 'hit' && e.target === 0) v.impulse(e, e.dmg);
      v.step(M.fighters[0], M.hitstop > 0);
      if (f === 400) { M.fighters[0].koiRise = 100; M.fighters[0].koiForm = 2; }
      finite(v, `${b} ${f}`);
    }
  }
});

for (const id of ['H', 'HF', 'SN', 'LCF']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'koi', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.koi.moves[id], A = K.CHARS.koi.anims[mv.animId], ref = new Float32Array(K.NP);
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

test('vista 4.5: na Dourada e no Dragão a guarda muda de postura, e andando para trás ele encolhe', () => {
  const K = viewCtx();
  const pose = (setup, n = 40, bits = 0) => {
    const M = K.createMatch({ p1: 'koi', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -200; B.x = 200;
    K.stepMatch(M, [0, 0]);
    setup(F);
    const view = K.makeFighterView(F, 0);
    for (let i = 0; i < n; i++) { K.stepMatch(M, [bits, 0]); view.step(F, M.hitstop > 0); }
    return Array.from(view.tgt);
  };
  const carp = pose(() => {}), gold = pose(F => { F.koiRise = 60; F.koiForm = 1; }), dragon = pose(F => { F.koiRise = 100; F.koiForm = 2; });
  const back = pose(() => {}, 30, K.IN.LEFT), fwd = pose(() => {}, 30, K.IN.RIGHT);
  const diff = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0);
  assert.ok(diff(carp, gold) > 20, `dourada ${diff(carp, gold)}`);
  assert.ok(diff(carp, dragon) > 20, `dragão ${diff(carp, dragon)}`);
  assert.ok(diff(back, fwd) > 20, `encolhido ${diff(back, fwd)}`);
});
