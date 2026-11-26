// Testes completos de Azougue, o Alquimista Líquido (merc): identidade 4.5, os 49 golpes, todas as regras do Alambique
// Alquímico (3 reagentes, 6 reações pares, Rubedo da Pedra Filosofal, Purgar Alambique), os 10 combos fluidos contra
// storm e monk a 90 e 110, supremo Opus Magnum, reset de round, espelho, determinismo slot 0/1, IA, regras de palco
// (pvvList, pvvTide, pvvBreak), auditoria estática de efeitos/sons, vista 4.5 e desenho seguro no Puppet da seleção.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCrucible, crucibleFiles, CRUCIBLE_IDS } from './crucible-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCrucible('merc');
const I = S.IN;
const C = S.CHARS.merc;

function match(p2 = 'storm', dist = 200, p1 = 'merc', o = {}) {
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
const mrcAddReagent = sim('mrcAddReagent');
const mrcSetAlchemy = sim('mrcSetAlchemy');

test('identidade: motor 4.5, 49 golpes nomeados, desc nos especiais/HD/X, peças físicas e perfil 4.5', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Azougue, o Alquimista Líquido');
  assert.equal(C.short, 'AZOUGUE');
  assert.equal(C.glyph, '汞');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc`);
  }
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 970);
  assert.equal(C.stats.walkF, 280);
  assert.equal(C.stats.run, 650);
  assert.equal(C.stats.weight, 0.88);
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(C.look.accent, '#d6e2f2');
  assert.equal(C.look.glowRGB, '220,235,255');
  assert.equal(C.look.smearRGB, '205,220,240');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.mrc).join(' '), 'cape:coat strip:lapel');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-merc-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /new PhysRope\(MRC_TENT_N, MRC_TENT_A_LEN/);
  assert.match(rig, /new PhysRope\(MRC_TENT_N, MRC_TENT_B_LEN/);
  assert.match(rig, /MRC_ORB_N = 5\b/);
  assert.match(rig, /new OrbitSwarm\(MRC_ORB_N,/);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-merc-motion.js', import.meta.url), 'utf8'), /defineMotion\('merc', \{/);
});

// ---------- O Alambique Alquímico: entrada de reagentes ----------
test('Alambique: round começa vazio e cada fonte pinga o reagente correto (1 Enxofre, 2 Mercúrio, 3 Sal)', () => {
  const M0 = match(), A0 = M0.fighters[0];
  assert.deepEqual(Array.from(A0.mrcFlask), []);
  assert.equal(A0.mrcTrans, 0);
  assert.equal(A0.mrcTransT, 0);
  assert.equal(A0.mrcMask, 0);
  assert.equal(A0.mrcRubedoT, 0);

  // SN pinga 1 (Enxofre)
  { const M = match('storm', 500), A = M.fighters[0]; steps(M, 5, i => (i === 0 ? I.SPECIAL : 0)); assert.deepEqual(Array.from(A.mrcFlask), [1]); }
  // H e HF acertando pingam 1 (Enxofre)
  { const M = match('storm', 110), A = M.fighters[0]; steps(M, 25, i => (i === 0 ? I.HEAVY : 0)); assert.deepEqual(Array.from(A.mrcFlask), [1]); }
  { const M = match('storm', 160), A = M.fighters[0]; steps(M, 25, i => (i === 0 ? I.HEAVY | I.RIGHT : 0)); assert.deepEqual(Array.from(A.mrcFlask), [1]); }
  // SF pinga 2 (Mercúrio)
  { const M = match('storm', 500), A = M.fighters[0]; steps(M, 5, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0)); assert.deepEqual(Array.from(A.mrcFlask), [2]); }
  // SD pinga 3 (Sal)
  { const M = match('storm', 500), A = M.fighters[0]; steps(M, 5, i => (i === 0 ? I.SPECIAL | I.DOWN : 0)); assert.deepEqual(Array.from(A.mrcFlask), [3]); }
  // fechar LC* pinga 2 (Mercúrio); fechar KC* pinga 3 (Sal)
  {
    const M = match('storm', 100), A = M.fighters[0];
    steps(M, 120, i => (i % 3 === 0 && i < 55 ? I.LIGHT : 0));
    assert.deepEqual(Array.from(A.mrcFlask), [2]);
  }
  {
    const M = match('storm', 100), A = M.fighters[0];
    steps(M, 130, i => (i % 3 === 0 && i < 65 ? I.KICK : 0));
    assert.deepEqual(Array.from(A.mrcFlask), [3]);
  }
});

// ---------- As 6 Reações Pares ----------
test('Reação 1 (1+1 Fogo de Cinábrio): +16% de dano nos golpes pesados e especiais por 360 quadros', () => {
  const hitDmg = (bits, dist, trans) => {
    const M = match('storm', dist), A = M.fighters[0];
    if (trans) { mrcAddReagent(M, A, 1); mrcAddReagent(M, A, 1); assert.equal(A.mrcTrans, 1); assert.equal(A.mrcTransT, 360); }
    return hits(steps(M, 45, i => (i === 0 ? bits : 0)))[0].dmg;
  };
  assert.equal(hitDmg(I.HEAVY, 110, true), Math.round(hitDmg(I.HEAVY, 110, false) * 1.16), 'pesado H +16%');
  assert.equal(hitDmg(I.SPECIAL, 300, true), Math.round(hitDmg(I.SPECIAL, 300, false) * 1.16), 'especial SN +16%');
  assert.equal(hitDmg(I.LIGHT, 110, true), hitDmg(I.LIGHT, 110, false), 'leve L1 não muda em 1+1');
});

test('Reação 2 (2+2 Prata Viva): caminhada e corrida +16% mais rápidas (respeita lentidão inimiga) e projétil mais veloz', () => {
  const M = match('storm', 600), A = M.fighters[0];
  mrcAddReagent(M, A, 2); mrcAddReagent(M, A, 2);
  assert.equal(A.mrcTrans, 2);
  steps(M, 20, I.RIGHT);
  assert.ok(near(A.moveK, 1.16), `moveK=${A.moveK}`);
  assert.ok(A.vx > C.stats.walkF * 1.1, `walk vx=${A.vx}`);
  // se o rival aplicou lentidão (moveT >= 3), Prata Viva não sobrescreve
  A.moveK = 0.5; A.moveT = 30;
  steps(M, 2, I.RIGHT);
  assert.equal(A.moveK, 0.5, 'respeita lentidão inimiga');

  // projétil mais veloz em 2+2
  const projSpeed = (fast) => {
    const MP = match('storm', 700), AP = MP.fighters[0];
    if (fast) { mrcAddReagent(MP, AP, 2); mrcAddReagent(MP, AP, 2); }
    steps(MP, 12, i => (i === 0 ? I.SPECIAL : 0));
    const P = MP.projectiles.find(p => p.type === 'mrcGlob');
    return Math.abs(P.vx);
  };
  assert.ok(projSpeed(true) > projSpeed(false) * 1.3, 'mrcGlob mais veloz');
});

test('Reação 3 (3+3 Chumbo Filosófico): reduz dano recebido em 18% (afterState) e dá armadura no início de H e SF', () => {
  const taken = (lead) => {
    const M = match('storm', 110), A = M.fighters[0];
    if (lead) { mrcAddReagent(M, A, 3); mrcAddReagent(M, A, 3); assert.equal(A.mrcTrans, 3); }
    const hp0 = A.hp;
    steps(M, 35, 0, i => (i === 0 ? I.HEAVY : 0));
    return hp0 - A.hp;
  };
  const raw = taken(false), reduced = taken(true);
  assert.equal(reduced, raw - Math.round(raw * 0.18), `esperava ${raw - Math.round(raw * 0.18)}, veio ${reduced}`);

  // armadura no início de H e de SF
  for (const [bits, id] of [[I.HEAVY, 'H'], [I.SPECIAL | I.RIGHT, 'SF']]) {
    const M = match('storm', 120), A = M.fighters[0];
    mrcSetAlchemy(M, A, { trans: 3, transT: 360 });
    const ev = steps(M, 35, i => (i === 2 ? bits : 0), i => (i === 0 ? I.LIGHT : 0));
    assert.ok(ev.some(e => e.type === 'armor' && e.slot === 0), `armadura em ${id}`);
    assert.ok(hits(ev, 0).some(e => e.mv === id), `${id} completou o golpe após absorver`);
  }
});

test('Reação 4 (1+2 Mercúrio Rubro): +12 de dano químico instantâneo em especiais e no fim de combo fluido', () => {
  const specLoss = (chem) => {
    const M = match('storm', 200), [A, B] = M.fighters;
    if (chem) { mrcAddReagent(M, A, 1); mrcAddReagent(M, A, 2); assert.equal(A.mrcTrans, 4); }
    const hp0 = B.hp;
    steps(M, 35, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
    return hp0 - B.hp;
  };
  assert.equal(specLoss(true) - specLoss(false), 12, 'SF causa +12 químico');

  const comboLoss = (chem) => {
    const M = match('storm', 100), [A, B] = M.fighters;
    if (chem) mrcSetAlchemy(M, A, { trans: 4, transT: 360 });
    const hp0 = B.hp;
    steps(M, 120, i => (i % 3 === 0 && i < 55 ? I.LIGHT : 0));
    return hp0 - B.hp;
  };
  assert.equal(comboLoss(true) - comboLoss(false), 12, 'fim de LC causa +12 químico');
});

test('Reação 5 (1+3 Calx Ardente): golpes bloqueados dão +5 de bstun e +6 de chip com piso seguro de 1 de vida', () => {
  const blockRun = (calx, lowHp = false) => {
    const M = match('storm', 110), [A, B] = M.fighters;
    if (calx) { mrcAddReagent(M, A, 3); mrcAddReagent(M, A, 1); assert.equal(A.mrcTrans, 5); }
    if (lowHp) B.hp = 4;
    steps(M, 4, 0, I.BLOCK);
    let maxStun = 0;
    for (let i = 0; i < 25; i++) {
      S.stepMatch(M, [i === 0 ? I.LIGHT : 0, I.BLOCK]);
      if (B.st === 'blockstun') maxStun = Math.max(maxStun, B.stunT);
    }
    return { lost: (lowHp ? 4 : B.hpMax) - B.hp, hp: B.hp, maxStun };
  };
  const base = blockRun(false), calx = blockRun(true);
  assert.equal(calx.maxStun - base.maxStun, 5, '+5 bstun na guarda');
  assert.equal(calx.lost - base.lost, 6, '+6 de raspão');
  const floor = blockRun(true, true);
  assert.equal(floor.hp, 1, 'chip nunca nocauteia (piso 1)');
});

test('Reação 6 (2+3 Espelho Líquido): +10 de barra imediata e SF/SU atravessam projéteis fracos (<= 30)', () => {
  const projHit = sim('projHit');
  const M = match('storm', 340), [A, B] = M.fighters;
  A.meter = 20;
  mrcAddReagent(M, A, 2); mrcAddReagent(M, A, 3);
  assert.equal(A.mrcTrans, 6);
  assert.equal(A.meter, 30, '+10 de barra na entrada');

  for (const [bits, dist, dmg, shouldPass] of [[I.SPECIAL | I.RIGHT, 300, 24, true], [I.SPECIAL | I.UP, 140, 28, true], [I.SPECIAL | I.RIGHT, 300, 36, false]]) {
    const MP = match('storm', dist), [AP, BP] = MP.fighters;
    mrcSetAlchemy(MP, AP, { trans: 6, transT: 360 });
    const P = S.spawnProjectile(MP, BP, AP, 'mrcGlob', {});
    P.hitOverride = Object.assign({}, projHit(P), { dmg });
    const ev = steps(MP, 30, i => (i === 0 ? bits : 0));
    assert.equal(ev.some(e => e.type === 'mrcMirrorPass'), shouldPass, `dmg=${dmg}`);
    if (shouldPass) assert.ok(!hits(ev, 1).length, 'não levou dano do projétil fraco');
  }
});

// ---------- Rubedo & Purgar Alambique ----------
test('Rubedo: repetir a mesma transmutação não ativa; 3 transmutações distintas curam +35 HP e dão +18% dano e +12% passo (uma vez por round)', () => {
  const M = match('storm', 400), A = M.fighters[0];
  A.hp = 800; A.mrcHp = 800;
  // duas vezes a mesma (1+1) conta só 1 obra distinta
  mrcAddReagent(M, A, 1); mrcAddReagent(M, A, 1);
  mrcAddReagent(M, A, 1); mrcAddReagent(M, A, 1);
  assert.equal(A.mrcRubedoT, 0);
  // 2ª distinta (2+2) e 3ª distinta (2+3) -> desperta o Rubedo!
  mrcAddReagent(M, A, 2); mrcAddReagent(M, A, 2);
  assert.equal(A.mrcRubedoT, 0);
  mrcAddReagent(M, A, 2); mrcAddReagent(M, A, 3);
  assert.equal(A.mrcRubedoT, 420);
  assert.equal(A.mrcDidRubedo, 1);
  assert.equal(A.hp, 835, 'curou +35 HP na entrada');

  steps(M, 5, I.RIGHT);
  assert.ok(near(A.moveK, 1.12), `moveK no Rubedo = ${A.moveK}`);

  // +18% de dano em tudo (leve e pesado)
  const dmgOf = (bits, rub) => {
    const MD = match('storm', 110), AD = MD.fighters[0];
    if (rub) mrcSetAlchemy(MD, AD, { rubedo: 420, mask: 7 });
    return hits(steps(MD, 30, i => (i === 0 ? bits : 0)))[0].dmg;
  };
  assert.equal(dmgOf(I.LIGHT, true), Math.round(dmgOf(I.LIGHT, false) * 1.18), 'L1 +18%');
  assert.equal(dmgOf(I.HEAVY, true), Math.round(dmgOf(I.HEAVY, false) * 1.18), 'H +18%');

  // uma 4ª transmutação distinta no mesmo round não reativa o Rubedo nem cura de novo
  A.mrcRubedoT = 0; A.hp = 700; A.mrcHp = 700;
  mrcAddReagent(M, A, 3); mrcAddReagent(M, A, 3);
  assert.equal(A.mrcRubedoT, 0);
  assert.equal(A.hp, 700);
});

test('Purgar Alambique (SB): converte reagentes em +10 barra/cada (30 dano), encerra transmutação (30 dano), ou dá pulso seco (18 dano); recarga 120', () => {
  // 1 reagente no frasco -> +10 barra e 30 de dano
  const M1 = match('storm', 120), [A1, B1] = M1.fighters;
  mrcAddReagent(M1, A1, 2);
  const m0 = A1.meter, ev1 = steps(M1, 25, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  const h1 = hits(ev1).find(e => e.mv === 'SB');
  assert.ok(h1 && h1.dmg === 30, `dano com reagente = ${h1 && h1.dmg}`);
  assert.deepEqual(Array.from(A1.mrcFlask), []);
  assert.ok(A1.meter >= m0 + 10, 'ganhou +10 de barra');
  assert.equal(C.moves.SB.cd, 120);
  // recarga bloqueia uso imediato
  const again = steps(M1, 15, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!again.some(e => e.type === 'move' && e.id === 'SB'));
  void B1;

  // frasco vazio, mas com transmutação ativa -> encerra a transmutação e causa 30 de dano
  const M2 = match('storm', 120), A2 = M2.fighters[0];
  mrcSetAlchemy(M2, A2, { trans: 2, transT: 60 });
  const h2 = hits(steps(M2, 25, i => (i === 0 ? I.SPECIAL | I.LEFT : 0))).find(e => e.mv === 'SB');
  assert.equal(A2.mrcTrans, 0);
  assert.equal(A2.mrcTransT, 0);
  assert.equal(h2.dmg, 30);

  // frasco vazio e sem transmutação -> pulso defensivo de 18 de dano
  const M3 = match('storm', 120);
  const h3 = hits(steps(M3, 25, i => (i === 0 ? I.SPECIAL | I.LEFT : 0))).find(e => e.mv === 'SB');
  assert.ok(h3 && h3.dmg === 18, `pulso seco = ${h3 && h3.dmg}`);
});

// ---------- Normais corpo a corpo, Especiais, Combos Fluidos e Supremo ----------
test('corpo a corpo a 60 e 110, SU invulnerável 1..6, HB puxa para 88, JS dispara 3 gotas e JSD quica no chão', () => {
  for (const slot of ['L1', 'H', 'HF', 'HU', 'K', 'KD']) for (const dist of [60, 110]) {
    const M = match('storm', dist), A = M.fighters[0];
    S.startMoveForTest(M, A, slot);
    const ev = steps(M, 45);
    assert.ok(hits(ev).length > 0, `${slot} a ${dist}`);
  }
  assert.equal(C.moves.SU.inv.join(','), '1,6');
  const MHB = match('storm', 220), [AH, BH] = MHB.fighters;
  const evHB = steps(MHB, 42, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(hits(evHB).some(e => e.mv === 'HB'));
  assert.ok(near(Math.abs(BH.x - AH.x), 88, 12), `distância HB = ${Math.abs(BH.x - AH.x)}`);

  const MJS = match('storm', 300);
  steps(MJS, 1, I.UP); steps(MJS, 10);
  const evJS = steps(MJS, 12, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(evJS.filter(e => e.type === 'proj' && e.ptype === 'mrcDrop').length, 3, '3 gotas em JS');

  const MJSD = match('storm', 500), AJ = MJSD.fighters[0];
  steps(MJSD, 1, I.UP); steps(MJSD, 12);
  let bounced = false;
  steps(MJSD, 40, i => { if (AJ.st === 'air' && AJ.vy < -300 && AJ.y > -60 && i > 3) bounced = true; return i === 0 ? I.SPECIAL | I.DOWN : 0; });
  assert.ok(bounced, 'JSD quicou');
});

const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first) {
  const M = S.createMatch({ p1: 'merc', p2, seed: 3, skipIntro: true });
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
  return { seen, n, flipped: Math.sign(B.x - A.x) !== x0 };
}

test('os 10 combos fluidos conectam 3+ acertos contra storm e monk a 90 e 110; LCB e KCB trocam de lado; danos de referência', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = fluid(p2, dist, first);
    if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
    else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
  }
  assert.deepEqual(fails, []);
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(mv.multi && mv.cancel.includes('X') && mv.hits[mv.hits.length - 1].big >= 2, FIN[first]);
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
  }
});

test('golpes carregados (v2): H, HF e HD quebram guarda em chargeLv === 2 e pingam reagente até na defesa; SN carregado lança mrcGrandGlob (2 hits)', () => {
  for (const [id, wb, gb] of [['H', true, false], ['HF', true, false], ['HD', false, true]]) {
    const mv = C.moves[id], ch = mv.hits[0].ch;
    assert.ok(mv.charge && mv.charge.min === 15 && mv.charge.max === 40 && mv.charge.btn === I.HEAVY, `${id} charge`);
    assert.ok(ch && ch.g === 72 && ch.big === 2 && ch.stop === 11, `${id} ch stats`);
    if (wb) assert.equal(ch.wb, true, `${id} wb`);
    if (gb) assert.equal(ch.gb, true, `${id} gb`);
  }
  assert.ok(C.moves.SN.charge && C.moves.SN.charge.at === 7 && C.moves.SN.charge.min === 14 && C.moves.SN.charge.max === 34);

  // H, HF e HD segurados até chargeLv === 2 contra rival defendendo: quebram guarda E pingam reagente (1, 1, 3)!
  for (const [dir, id, expectedReag] of [[0, 'H', 1], [I.RIGHT, 'HF', 1], [I.DOWN, 'HD', 3]]) {
    const M = match('storm', id === 'HF' ? 175 : 115), [A, B] = M.fighters;
    const ev = steps(M, 75, i => (i < 52 ? (I.HEAVY | dir) : 0), () => I.BLOCK);
    assert.ok(ev.some(e => e.type === 'chargeRelease' && e.slot === 0 && e.lv === 2), `${id} soltou lv 2`);
    assert.ok(ev.some(e => e.type === 'guardBreak' && e.slot === 1), `${id} quebrou a guarda`);
    assert.deepEqual(Array.from(A.mrcFlask), [expectedReag], `${id} lv2 pingou reagente ${expectedReag} mesmo defendido`);
    void B;
  }

  // HD carregado acertando em pé dispara groundBounce real!
  {
    const M = match('storm', 115);
    const ev = steps(M, 95, i => (i < 52 ? (I.HEAVY | I.DOWN) : 0), 0);
    assert.ok(ev.some(e => e.type === 'groundBounce'), 'HD lv2 causou groundBounce');
  }

  // SN carregado até chargeLv === 2 destila PROJ.mrcGrandGlob e acerta 2 vezes!
  {
    const M = match('storm', 280), A = M.fighters[0];
    const ev = steps(M, 95, i => (i < 44 ? I.SPECIAL : 0), 0);
    assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'mrcGrandGlob'), 'lançou mrcGrandGlob');
    const hs = hits(ev, 0).filter(e => e.mv === 'mrcGrandGlob');
    assert.equal(hs.length, 2, `mrcGrandGlob bateu 2 vezes (veio ${hs.length})`);
    assert.deepEqual(Array.from(A.mrcFlask), [1], 'SN carregado pingou Enxofre');
  }
});

test('supremo Opus Magnum em 3 atos: >= 265 base (275), +25 em Transmutação (300) e +40 em Rubedo (315); eventos dos 3 atos; exige barra cheia', () => {
  const cineEv = sim('CINE').mrcMagnum.events.map(e => e[1]);
  for (const req of ['mrcXCircle', 'mrcXRetortLock', 'mrcXNigredo', 'mrcXAlbedo', 'mrcXRebisRise', 'mrcXCitrinitas', 'mrcXStone', 'mrcXRubedo', 'mrcXSettle']) {
    assert.ok(cineEv.includes(req), `evento 3 atos ${req}`);
  }
  const runSuper = (setup) => {
    const M = match('storm', 230), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    if (setup) setup(M, A);
    let cine = false;
    for (let i = 0; i < 420; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'entrou em CINE.mrcMagnum');
    assert.equal(M.cine, null, 'terminou dentro de 420 quadros');
    return 3000 - B.hp;
  };
  assert.equal(runSuper(), 275);
  assert.equal(runSuper((M, A) => mrcSetAlchemy(M, A, { trans: 2, transT: 300 })), 300);
  assert.equal(runSuper((M, A) => mrcSetAlchemy(M, A, { rubedo: 400, mask: 7 })), 315);

  const M0 = match('storm', 200);
  steps(M0, 30, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M0.cine, 'sem barra não sai');
});

// ---------- Round novo, Espelho, Determinismo Slot 0/1, IA e Palco Vivo ----------
test('round novo reinicia todo o estado alquímico; espelho e simetria exata slot 0 / slot 1', () => {
  const M = S.createMatch({ p1: 'merc', p2: 'storm', seed: 7 });
  const A = M.fighters[0], ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 7)];
  let round = M.round, checked = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.deepEqual(Array.from(A.mrcFlask), []);
      assert.equal(A.mrcTrans, 0);
      assert.equal(A.mrcMask, 0);
      assert.equal(A.mrcRubedoT, 0);
      assert.equal(A.mrcDidRubedo, 0);
      checked++;
    }
  }
  assert.equal(checked, 1);

  // espelho
  const mir = playMatch(S, { p1: 'merc', p2: 'merc', seed: 19 });
  assert.equal(mir.M.phase, 'matchEnd');

  // determinismo e simetria slot 0 vs slot 1
  const trace = (p1, p2, seed) => {
    const out = [];
    const r = playMatch(S, { p1, p2, seed, onFrame: M2 => {
      for (const F of M2.fighters) if (F.mrcMask !== undefined) out.push(F.mrcTrans, F.mrcMask, F.mrcRubedoT);
    } });
    return { frames: r.frames, wins: r.wins, out };
  };
  assert.deepEqual(trace('merc', 'tide', 21), trace('merc', 'tide', 21));
  assert.deepEqual(trace('monk', 'merc', 22), trace('monk', 'merc', 22));

  const slotSim = slot => {
    const MS = S.createMatch({ p1: slot ? 'storm' : 'merc', p2: slot ? 'merc' : 'storm', seed: 3, skipIntro: true });
    const F = MS.fighters[slot], O = MS.fighters[1 - slot];
    F.x = slot ? 180 : -180; O.x = -F.x; F.face = slot ? -1 : 1; O.face = -F.face;
    S.stepMatch(MS, [0, 0]);
    const log = [];
    for (let i = 0; i < 90; i++) {
      const fwd = slot ? I.LEFT : I.RIGHT;
      const bits = i === 0 ? I.SPECIAL : i === 40 ? (I.SPECIAL | fwd) : 0;
      S.stepMatch(MS, slot ? [0, bits] : [bits, 0]);
      log.push(F.mrcFlask.length, F.mrcTrans, F.mrcTransT);
    }
    return log;
  };
  assert.deepEqual(slotSim(0), slotSim(1));
});

test('IA usa a mecânica alquímica: pinga reagentes, ativa transmutações e usa os especiais', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'merc', p2: ['ronin', 'storm', 'monk'][k % 3],
      s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 9 + k * 11,
      onFrame: M => {
        for (const e of M.events) {
          const n = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type;
          if (/^(mrc|mv:)/.test(n)) seen[n] = (seen[n] || 0) + 1;
        }
      },
    });
  }
  assert.ok(seen.mrcBrew > 0, 'pingou reagentes');
  assert.ok(seen.mrcReact > 0, 'ativou transmutações');
  assert.ok((seen['mv:SN'] || 0) + (seen['mv:SF'] || 0) + (seen['mv:SD'] || 0) > 2, 'usou especiais alquímicos');
});

for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
  test(`partida completa com a regra de palco ${rule} termina sem erro e sem NaN`, () => {
    const M = S.createMatch({ p1: 'merc', p2: 'monk', seed: 33, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 11), S.createAI(1, 'chaotic', 13)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const F of M.fighters) {
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp), `quadro ${f}`);
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
  });
}

// ---------- Auditoria estática, sons, vista 4.5 e Puppet da seleção ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const MOVE_SRC = ['merc', 'merc-special', 'merc-plus', 'merc-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['merc', 'merc-spells', 'merc-combo', 'merc-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['merc-rig', 'merc', 'merc-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const COMBO_FX_SRC = read('src/fx/merc-combo.js');
const CINE_FX_SRC = read('src/fx/merc-cine.js');
const SFX_SRC = read('src/audio/sfx-merc.js');

test('auditoria: todo sfx, fx, mvfx, evento, 10 FXD únicos de combos fluidos, cinemática 3 atos e projéteis existem; simulação pura; sons tocam', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  // 10 FXD distintos, um para cada combo fluido
  const tenCombos = [
    ['LC', 'mrcLCFx', 'mrcComboScytheMaulLance'],
    ['LCF', 'mrcLCFFx', 'mrcComboTsunami'],
    ['LCD', 'mrcLCDFx', 'mrcComboScales'],
    ['LCU', 'mrcLCUFx', 'mrcComboThermometer'],
    ['LCB', 'mrcLCBFx', 'mrcComboMirror'],
    ['KC', 'mrcKCFx', 'mrcComboOuroboros'],
    ['KCF', 'mrcKCFFx', 'mrcComboCoil'],
    ['KCD', 'mrcKCDFx', 'mrcComboSarcophagus'],
    ['KCU', 'mrcKCUFx', 'mrcComboCaduceus'],
    ['KCB', 'mrcKCBFx', 'mrcComboHomunculus'],
  ];
  assert.equal(new Set(tenCombos.map(x => x[2])).size, 10);
  for (const [mvId, evName, fxdName] of tenCombos) {
    assert.ok(C.moves[mvId].ev.some(e => e[1] === evName), `${mvId} dispara ${evName}`);
    assert.ok(COMBO_FX_SRC.includes(`FXD.${fxdName} =`), `FXD.${fxdName} definido`);
  }
  assert.match(CINE_FX_SRC, /ctx\.getTransform\(\)/, 'mrcView cobre 100% da câmera');
  assert.match(CINE_FX_SRC, /Kairos\.impactFrame\(3,/, '3 quadros de impactFrame no Rubedo');
  for (const id of ['mrcGlob', 'mrcGrandGlob', 'mrcDrop']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `PROJ.${id}.draw`);
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(mrc\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  }
  for (const n of ['mrcDrop', 'mrcWhip', 'mrcHeavy', 'mrcBrew', 'mrcReact', 'mrcRubedo', 'mrcPurge', 'mrcXCircle', 'mrcXBoil', 'mrcXGold']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(mrc\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(mrc\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(mrc\w+)', o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `mvfx ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(mrc\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.mrcMagnum = {')), /\[\d+(?:\s*[+-]\s*\d+)?, '(mrcX\w+)'\]/g)) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  }
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(mrc\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `FXD ${n}`);
  for (const id of ['mrcGlob', 'mrcDrop']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `PROJ.${id}.draw`);
  assert.ok(/Kairos\.defineKind\('mrcBead'/.test(FX_SRC), 'Kairos.defineKind mrcBead');

  const pureSrc = (MOVE_SRC + read('src/fighters/merc.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) {
    assert.ok(!pureSrc.includes(bad), `proibido na simulação: ${bad}`);
  }

  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('mrc'));
  assert.ok(names.length >= 10);
  for (const k of names) SFX[k](X, 0, 1);
});

function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${CRUCIBLE_IDS.filter(x => x !== 'merc').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } },
    location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...crucibleFiles('merc'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'merc-view.js' });
  K.buildRoster();
  return K;
}

function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j}`);
  }
  const ex = view.extra;
  for (const rope of [ex && ex.tentA, ex && ex.tentB]) {
    if (rope && rope.ready) for (const q of rope.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: tentáculo`);
  }
  if (ex && ex.orbs && ex.orbs.ready) for (const q of ex.orbs.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: orb`);
  for (const cl of view.cloths || []) {
    if (cl.ready) for (let i = 0; i < cl.x.length; i++) {
      assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.hypot(cl.x[i] - cl.ax, cl.y[i] - cl.ay) <= 420, `${label}: cloth ${cl.cfg.mrc}`);
    }
  }
  if (ex) assert.equal(ex.clothResets, 0, `${label}: manto disparou`);
}

test('vista 4.5: sem warnings, esqueleto/manto/tentáculos/esferas finitos em partida completa, ativos exatos e desenho no Puppet', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.merc);
  const M = K.createMatch({ p1: 'merc', p2: 'storm', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45);
  const ai = [K.createAI(0, 'aggressive', 8), K.createAI(1, 'chaotic', 7)];
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    if (f === 500) { M.fighters[0].mrcRubedoT = 420; M.fighters[0].mrcMask = 7; }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 3 === 0) finite(vs[0], `q${f}`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');

  // quadros ativos coincidem exatamente com a pose da hitbox
  for (const id of ['H', 'SF', 'SN', 'LC']) {
    const M2 = K.createMatch({ p1: 'merc', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M2.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.merc.moves[id], A = K.CHARS.merc.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 16; i++) { K.stepMatch(M2, [0, 0]); view.step(F, false); }
    K.startMove(M2, F, id, 0);
    let seenAct = 0;
    for (let i = 0; i < mv.total + 10; i++) {
      K.stepMatch(M2, [0, 0]); view.step(F, false);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        seenAct++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf} c${k}`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(seenAct >= mv.a);
  }

  // desenho seguro no boneco Puppet da tela de seleção (env.M === null, sem F.ib)
  const fakeGrad = () => ({ addColorStop() {} });
  const checkNum = (...nums) => { for (const n of nums) assert.ok(Number.isFinite(n), `canvas NaN: ${n}`); };
  const fakeCtx = new Proxy({
    save() {}, restore() {}, beginPath() {}, closePath() {}, fill() {}, stroke() {}, clip() {},
    moveTo(x, y) { checkNum(x, y); }, lineTo(x, y) { checkNum(x, y); },
    quadraticCurveTo(a, b, c, d) { checkNum(a, b, c, d); },
    arc(x, y, r) { checkNum(x, y, r); }, ellipse(x, y, rx, ry) { checkNum(x, y, rx, ry); },
    fillRect(x, y, w, h) { checkNum(x, y, w, h); }, strokeRect(x, y, w, h) { checkNum(x, y, w, h); },
    translate(x, y) { checkNum(x, y); }, rotate(a) { checkNum(a); }, scale(x, y) { checkNum(x, y); },
    createLinearGradient(a, b, c, d) { checkNum(a, b, c, d); return fakeGrad(); },
    createRadialGradient(a, b, c, d, e, g) { checkNum(a, b, c, d, e, g); return fakeGrad(); },
  }, { set(t, k, v) { t[k] = v; return true; } });

  const puppet = { char: 'merc', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', sf: 0, anim: 'idle', af: 0, aseq: 0, hp: 970, hpMax: 970, meter: 0 };
  const pView = K.makeFighterView(puppet, 0);
  for (let i = 0; i < 30; i++) { puppet.af++; pView.step(puppet, false); K.drawFighter(fakeCtx, pView, pView.S, { M: null, time: i / 60, frame: i, alpha: 0 }); }
});
