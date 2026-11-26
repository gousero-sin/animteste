// Testes completos de Vitra, a Sopradora de Vidro (motor 4.5): identidade, mecânica Sopro & Estilhaço (ciclo Rubi →
// Cobalto → Âmbar, Defesa Frágil fora de cine, estilhaço nos 4 golpes por cor, Rosa de Catedral escalando e refletindo),
// alcance corpo a corpo, os 10 combos fluidos contra storm e monk a 90 e 110, supremo Vitral da Catedral (≥ 260 + 12/amp),
// reset de round, espelho, determinismo e simetria slot 0/1, IA, regras de palco (pvvList, pvvTide, pvvBreak), sons,
// pureza da simulação e vista 4.5 + vitrine Puppet.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCrucible, crucibleFiles, CRUCIBLE_IDS } from './crucible-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCrucible('vitra');
const I = S.IN;
const C = S.CHARS.vitra;

function match(p2 = 'storm', dist = 200, p1 = 'vitra', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 7, skipIntro: true }, o));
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
const ampsOf = F => Array.from(F.vtrAmp);
const sim = name => C.onTick.constructor(`return ${name}`)();
const vtrBlow = sim('vtrBlow');

test('identidade: motor 4.5, 49 golpes nomeados, descrições, arma spear 132 e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Vitra, a Sopradora de Vidro');
  assert.equal(C.short, 'VITRA');
  assert.equal(C.glyph, '琉');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem name`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc`);
  }
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 920);
  assert.equal(C.stats.walkF, 275);
  assert.equal(C.stats.run, 635);
  assert.equal(C.stats.weight, 0.78);
  assert.equal(C.R.weapon, 'spear');
  assert.equal(C.R.spearLen, 132);
  assert.equal(C.look.accent, '#4da6ff');
  assert.equal(C.look.glowRGB, '140,210,255');
  assert.equal(C.look.smearRGB, '90,185,255');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.vtr).join(' '), 'strip:ruby strip:cobalt strip:amber');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-vitra-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /new PhysRope\(VTR_CORD_N,/);
  assert.match(rig, /new OrbitSwarm\(VTR_AMP_N,/);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-vitra-motion.js', import.meta.url), 'utf8'), /defineMotion\('vitra', \{/);
});

test('Sopro: ciclo determinístico Rubi (1) → Cobalto (2) → Âmbar (3), máximo de 3 substituindo a mais antiga', () => {
  const M = match(), A = M.fighters[0];
  assert.deepEqual(ampsOf(A), []);
  assert.equal(A.vtrSeq, 0);
  vtrBlow(M, A, 't'); assert.deepEqual(ampsOf(A), [1]);
  vtrBlow(M, A, 't'); assert.deepEqual(ampsOf(A), [1, 2]);
  vtrBlow(M, A, 't'); assert.deepEqual(ampsOf(A), [1, 2, 3]);
  vtrBlow(M, A, 't'); assert.deepEqual(ampsOf(A), [2, 3, 1]);
  vtrBlow(M, A, 't'); assert.deepEqual(ampsOf(A), [3, 1, 2]);
});

test('Sopro: SD sopra no lugar, SN sopra ao acertar (não no bloqueio/erro) e fim de combo fluido sopra', () => {
  // 1) SD no vazio sopra 1 ampola e entra em recarga 75
  const M1 = match('storm', 500), A1 = M1.fighters[0];
  steps(M1, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.deepEqual(ampsOf(A1), [1]);
  assert.ok(A1.cd.SD > 0 && C.moves.SD.cd === 75);

  // 2) SN acertando sopra; bloqueado não sopra
  const M2 = match('storm', 280), A2 = M2.fighters[0];
  steps(M2, 45, i => (i === 0 ? I.SPECIAL : 0));
  assert.deepEqual(ampsOf(A2), [1], 'SN acertou');
  const M3 = match('storm', 280), A3 = M3.fighters[0];
  steps(M3, 10, 0, I.BLOCK);
  steps(M3, 45, i => (i === 0 ? I.SPECIAL : 0), I.BLOCK);
  assert.deepEqual(ampsOf(A3), [], 'SN bloqueado não sopra');

  // 3) Último acerto de combo fluido sopra
  const M4 = match('storm', 100), A4 = M4.fighters[0];
  steps(M4, 100, i => (i % 3 === 0 && i < 50 ? I.LIGHT : 0));
  assert.deepEqual(ampsOf(A4), [1], 'fim do LC soprou');
});

test('Defesa Frágil: devolve 18% de golpe pesado (lost >= 28), trava na mesma sequência, ignora golpe leve, KO e M.cine', () => {
  // Golpe pesado recebido devolve 18% e consome a 1ª ampola
  const M = match('storm', 110), [A] = M.fighters;
  vtrBlow(M, A, 't'); vtrBlow(M, A, 't'); // [1, 2]
  const Mref = match('storm', 110);
  steps(Mref, 35, 0, i => (i === 0 ? I.HEAVY : 0));
  const rawLost = C.stats.hp - Mref.fighters[0].hp;
  assert.ok(rawLost >= 28);

  const ev = steps(M, 35, 0, i => (i === 0 ? I.HEAVY : 0));
  const sh = ev.find(e => e.type === 'vtrShatterDef');
  assert.ok(sh && sh.color === 1, 'quebrou a ampola Rubi');
  assert.equal(A.hp, C.stats.hp - rawLost + Math.round(rawLost * 0.18));
  assert.deepEqual(ampsOf(A), [2], 'sobrou a 2ª ampola');

  // Na mesma sequência (ainda em hitstun/juggle), um 2º golpe pesado NÃO quebra outra ampola
  const Mseq = match('storm', 110), [As] = Mseq.fighters;
  vtrBlow(Mseq, As, 't'); vtrBlow(Mseq, As, 't');
  As.st = 'juggle'; As.y = -40; As.stunT = 60; As.vtrDefLock = 1;
  const evSeq = steps(Mseq, 30, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(!evSeq.some(e => e.type === 'vtrShatterDef'), 'travada até voltar a estado livre');
  assert.equal(As.vtrAmp.length, 2);

  // Golpe leve (< 28) não quebra ampola (L1 escalado ou golpe fraco)
  const Mlow = match('storm', 100), [Al] = Mlow.fighters;
  vtrBlow(Mlow, Al, 't');
  Al.comboHits = 4; // garante dano < 28
  steps(Mlow, 25, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.equal(Al.vtrAmp.length, 1, 'dano < 28 não consome ampola');

  // Golpe letal (hp <= 0) não salva do KO
  const Mko = match('storm', 110), [Ako] = Mko.fighters;
  vtrBlow(Mko, Ako, 't');
  Ako.hp = Ako.vtrHp = 20;
  steps(Mko, 35, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.equal(Ako.hp, 0);
  assert.equal(Ako.vtrAmp.length, 1);

  // Supremo do rival (M.cine) nunca ativa Defesa Frágil (nem durante nem ao sair de cine)
  const Mcine = match('storm', 150), [Ac, Bc] = Mcine.fighters;
  vtrBlow(Mcine, Ac, 't');
  Ac.hp = Ac.hpMax = Ac.vtrHp = 2000;
  Bc.meter = 100;
  const evCine = steps(Mcine, 520, 0, i => (i === 0 ? I.SUPER : 0));
  assert.ok(evCine.some(e => e.type === 'cineStart'), 'entrou em cine');
  assert.ok(!evCine.some(e => e.type === 'vtrShatterDef'), 'nenhuma Defesa Frágil no supremo');
  assert.equal(Ac.vtrAmp.length, 1);
});

test('Estilhaçar no Ataque (SF, SU, HD, JS): Rubi (+16 dano), Cobalto (+6 stun / +5 bstun), Âmbar (+14 barra + vtrShard 12)', () => {
  // SF sem ampola vs Rubi (1)
  const runSF = (amps) => {
    const M = match('storm', 200), A = M.fighters[0];
    A.vtrAmp = amps.slice();
    const ev = steps(M, 35, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
    return { A, ev, h: hits(ev).find(e => e.mv === 'SF') };
  };
  const sf0 = runSF([]), sf1 = runSF([1]);
  assert.equal(sf0.h.dmg, 44);
  assert.equal(sf1.h.dmg, 60, 'Rubi soma +16 de dano');
  assert.deepEqual(ampsOf(sf1.A), []);

  // Cobalto (2): +6 quadros de stun no acerto e +5 de bstun no bloqueio
  const runStun = (amps, block) => {
    const M = match('storm', 200), [A, B] = M.fighters;
    A.vtrAmp = amps.slice();
    if (block) steps(M, 6, 0, I.BLOCK);
    let stunSeen = 0;
    for (let i = 0; i < 30; i++) {
      S.stepMatch(M, [i === 0 ? I.SPECIAL | I.RIGHT : 0, block ? I.BLOCK : 0]);
      if ((B.st === 'hitstun' || B.st === 'blockstun') && B.stunT > stunSeen) stunSeen = B.stunT;
    }
    return stunSeen;
  };
  assert.equal(runStun([2], false) - runStun([], false), 6, 'Cobalto +6 stun');
  assert.equal(runStun([2], true) - runStun([], true), 5, 'Cobalto +5 bstun');

  // Âmbar (3): +14 de barra imediata + projétil vtrShard de 12 de dano
  const M3 = match('storm', 230), [A3] = M3.fighters;
  A3.vtrAmp = [3]; A3.meter = 10;
  const ev3 = steps(M3, 45, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  const shardHit = hits(ev3).find(e => e.mv === 'vtrShard');
  assert.ok(shardHit && shardHit.dmg === 12, 'vtrShard causou 12 de dano');
  assert.ok(A3.meter >= 24, `barra ganhou +14 (atual ${A3.meter})`);

  // HD, SU e JS também consomem ampola e aplicam bônus Rubi (+16)
  {
    const Mhd = match('storm', 150), Ahd = Mhd.fighters[0]; Ahd.vtrAmp = [1];
    const h = hits(steps(Mhd, 35, i => (i === 0 ? I.HEAVY | I.DOWN : 0))).find(e => e.mv === 'HD');
    assert.equal(h.dmg, 58 + 16, 'HD Rubi');
    assert.equal(Ahd.vtrAmp.length, 0);
  }
  {
    const Msu = match('storm', 90), [Asu, Bsu] = Msu.fighters; Asu.vtrAmp = [1]; Bsu.y = -60; Bsu.st = 'air';
    const h = hits(steps(Msu, 35, i => (i === 0 ? I.SPECIAL | I.UP : 0))).find(e => e.mv === 'SU');
    assert.equal(h.dmg, 52 + 16, 'SU Rubi');
    assert.equal(Asu.vtrAmp.length, 0);
  }
  {
    const Mjs = match('storm', 250), Ajs = Mjs.fighters[0]; Ajs.vtrAmp = [1];
    steps(Mjs, 1, I.UP); steps(Mjs, 10);
    const h = hits(steps(Mjs, 40, i => (i === 0 ? I.SPECIAL : 0))).find(e => e.mv === 'vtrRain');
    assert.equal(h.dmg, 36 + 16, 'JS Rubi');
    assert.equal(Ajs.vtrAmp.length, 0);
  }
});

test('Rosa de Catedral (SB): recusa sem ampola, consome todas (42 / 60 / 78 de dano), recarga 180 e rebate projétil', () => {
  // Recusa com 0 ampolas
  const M0 = match('storm', 150), A0 = M0.fighters[0];
  const ev0 = steps(M0, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!ev0.some(e => e.type === 'move' && e.id === 'SB'), 'recusou SB sem ampola');
  assert.ok(ev0.some(e => e.type === 'vtrDry'), 'emitiu vtrDry');

  // Escala de dano com 1, 2 e 3 ampolas
  for (const [n, expected] of [[1, 42], [2, 60], [3, 78]]) {
    const M = match('storm', 150), A = M.fighters[0];
    for (let k = 0; k < n; k++) vtrBlow(M, A, 't');
    const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
    const h = hits(ev).find(e => e.mv === 'SB');
    assert.ok(h, `SB acertou com ${n}`);
    assert.equal(h.dmg, expected, `SB com ${n} ampolas = ${expected}`);
    assert.equal(A.vtrAmp.length, 0, 'limpou todas as ampolas');
    assert.ok(A.cd.SB > 0 && C.moves.SB.cd === 180);
  }

  // Rebate projétil nos quadros ativos
  const Mr = match('vitra', 300), [Ar, Br] = Mr.fighters;
  vtrBlow(Mr, Ar, 't');
  S.spawnProjectile(Mr, Br, Ar, 'vtrBubble', {});
  let reflected = false;
  for (let i = 0; i < 40; i++) {
    const near = Mr.projectiles.some(P => !P.dead && P.owner === 1 && Math.abs(P.x - Ar.x) < 130);
    S.stepMatch(Mr, [near && Ar.st === 'idle' ? I.SPECIAL | I.LEFT : 0, 0]);
    if (Mr.events.some(e => e.type === 'reflect')) reflected = true;
  }
  assert.ok(reflected, 'Rosa de Catedral rebateu projétil');
});

test('corpo a corpo (L1, H, HF, HU, K, KD a 60 e 110), HB puxa para 92 e JSD quica no contato', () => {
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [60, 110]) {
      for (const [id, bits] of [['L1', I.LIGHT], ['H', I.HEAVY], ['HF', I.HEAVY | I.RIGHT], ['HU', I.HEAVY | I.UP], ['K', I.KICK], ['KD', I.KICK | I.DOWN]]) {
        const M = match(p2, dist);
        const ev = steps(M, 35, i => (i === 0 ? bits : 0));
        assert.ok(hits(ev).some(e => e.mv === id), `${id} errou ${p2} a ${dist}`);
      }
    }
  }
  // HB puxa para ~92
  const Mhb = match('storm', 220), [Ahb, Bhb] = Mhb.fighters;
  const evHb = steps(Mhb, 40, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(hits(evHb).some(e => e.mv === 'HB'));
  assert.ok(Math.abs(Math.abs(Bhb.x - Ahb.x) - 92) <= 12, `distância HB ${Math.abs(Bhb.x - Ahb.x)}`);

  // JSD quica no contato
  const Mjsd = match('storm', 180), [Ajsd] = Mjsd.fighters;
  steps(Mjsd, 1, I.UP); steps(Mjsd, 11);
  let bounced = false;
  steps(Mjsd, 35, i => {
    if (i > 4 && Ajsd.st === 'air' && Ajsd.anim === 'jump2b') bounced = true;
    return i === 0 ? I.SPECIAL | I.DOWN : 0;
  });
  assert.ok(bounced, 'Gota Rupert quicou no contato');
});

const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first) {
  const M = S.createMatch({ p1: 'vitra', p2, seed: 3, skipIntro: true });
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

test('os 10 combos fluidos conectam 3+ acertos contra storm e monk a 90 e 110; LCB e KCB trocam de lado; danos nas faixas', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const first in FIN) {
        const r = fluid(p2, dist, first);
        if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
        else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
      }
    }
  }
  assert.deepEqual(fails, []);
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
    assert.ok(mv.multi && mv.cancel.includes('X') && mv.hits[mv.hits.length - 1].big >= 2, FIN[first]);
  }
});

test('golpes carregados (chargeLv === 2): H, HF e HD quebram guarda, sopram +1 Ampola e têm wb/gb; SN sopra Orbe Real (2 acertos)', () => {
  for (const id of ['H', 'HF', 'HD']) {
    const mv = C.moves[id], h0 = mv.hits[0];
    assert.ok(mv.charge && mv.charge.min === 15 && mv.charge.max === 40 && mv.charge.btn === I.HEAVY, `${id} charge`);
    assert.ok(h0.ch && h0.ch.g === 68 && h0.ch.big === 2 && h0.ch.stop === 10, `${id} ch`);
    if (id === 'HD') assert.equal(h0.ch.gb, true, 'HD ch gb');
    else assert.equal(h0.ch.wb, true, `${id} ch wb`);
  }
  assert.deepEqual(Object.assign({}, C.moves.SN.charge), { at: 7, min: 14, max: 34, btn: I.SPECIAL });

  // H, HF e HD carregados no máximo (chargeLv === 2): quebram a guarda e sopram +1 Ampola automaticamente
  for (const [id, bits, dist] of [['H', I.HEAVY, 120], ['HF', I.HEAVY | I.RIGHT, 170], ['HD', I.HEAVY | I.DOWN, 120]]) {
    const Mg = match('storm', dist), [Ag, Bg] = Mg.fighters;
    steps(Mg, 6, 0, I.BLOCK);
    const evG = steps(Mg, 75, i => (i < 52 ? bits : 0), I.BLOCK);
    assert.ok(evG.some(e => e.type === 'guardBreak'), `${id} chargeLv 2 quebrou a guarda`);
    assert.equal(Bg.st, 'gbreak');
    assert.deepEqual(ampsOf(Ag), [1], `${id} chargeLv 2 soprou +1 Ampola`);
  }

  // H e HF carregados dão wallBounce; HD carregado dá groundBounce
  const Mwb = match('storm', 150), [Awb, Bwb] = Mwb.fighters;
  Awb.x = 700; Bwb.x = 850;
  const evWb = steps(Mwb, 90, i => (i < 52 ? I.HEAVY | I.RIGHT : 0));
  assert.ok(evWb.some(e => e.type === 'wallBounce'), 'HF chargeLv 2 deu wallBounce');
  assert.deepEqual(ampsOf(Awb), [1]);

  const Mgb = match('storm', 115), [Agb] = Mgb.fighters;
  const evGb = steps(Mgb, 95, i => (i < 50 ? I.HEAVY | I.DOWN : 0));
  assert.ok(evGb.some(e => e.type === 'groundBounce'), 'HD chargeLv 2 deu groundBounce');
  assert.deepEqual(ampsOf(Agb), [1]);

  // SN carregado (chargeLv === 2): dispara PROJ.vtrGrandOrb (2 acertos), sopra +1 Ampola e explode em coroa
  const Msn = match('storm', 300), [Asn, Bsn] = Msn.fighters;
  const hp0 = Bsn.hp;
  const evSn = steps(Msn, 110, i => (i < 44 ? I.SPECIAL : 0));
  assert.ok(evSn.some(e => e.type === 'proj' && e.ptype === 'vtrGrandOrb'), 'disparou vtrGrandOrb');
  const orbHits = hits(evSn).filter(e => e.mv === 'vtrGrandOrb');
  assert.equal(orbHits.length, 2, 'vtrGrandOrb acertou 2 vezes');
  assert.equal(hp0 - Bsn.hp, 64, 'vtrGrandOrb causou 2 × 32 de dano');
  assert.deepEqual(ampsOf(Asn), [1], 'vtrGrandOrb soprou +1 Ampola');
  assert.ok(evSn.some(e => e.type === 'vtrGrandOrbCrown'), 'explodiu em coroa de vitral');
});

test('supremo Vitral da Catedral em 3 atos: ≥ 260 de dano base (272) + 12 por Ampola em estoque (até 308)', () => {
  for (const amps of [0, 1, 2, 3]) {
    const M = match('storm', 200), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    for (let k = 0; k < amps; k++) vtrBlow(M, A, 't');
    let cine = false;
    const cineEvs = [];
    for (let i = 0; i < 500; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) cine = true;
      for (const e of M.events) if (e.type === 'cinefx') cineEvs.push(e.name);
      if (cine && !M.cine) break;
    }
    assert.ok(cine, `entrou em cine com ${amps} ampolas`);
    assert.equal(3000 - B.hp, 272 + 12 * amps, `dano com ${amps} ampolas`);
    for (const actEv of ['vtrXDome', 'vtrXArchRuby', 'vtrXArchCobalt', 'vtrXArchAmber', 'vtrXLight', 'vtrXApproach', 'vtrXCrack', 'vtrXShatter']) {
      assert.ok(cineEvs.includes(actEv), `evento de ato ${actEv}`);
    }
  }
});

test('reset por round, espelho vitra×vitra, determinismo e simetria exata entre slot 0 e slot 1', () => {
  // Reset por round
  const M = S.createMatch({ p1: 'vitra', p2: 'storm', seed: 5 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 7)];
  let round = M.round, checked = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.phase === 'fight' && M.round === 1 && A.vtrAmp && A.vtrAmp.length === 0 && f === 200) vtrBlow(M, A, 't');
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.deepEqual(ampsOf(A), []);
      assert.equal(A.vtrSeq, 0);
      checked++;
    }
  }
  assert.equal(checked, 1);

  // Espelho
  const mir = playMatch(S, { p1: 'vitra', p2: 'vitra', seed: 17 });
  assert.equal(mir.M.phase, 'matchEnd');

  // Determinismo
  const trace = (p1, p2, seed) => {
    const out = [];
    const r = playMatch(S, { p1, p2, seed, onFrame: m => { for (const F of m.fighters) if (F.vtrAmp) out.push(F.vtrAmp.length, F.vtrSeq); } });
    return { frames: r.frames, wins: r.wins, out };
  };
  assert.deepEqual(trace('vitra', 'tide', 23), trace('vitra', 'tide', 23));
  assert.deepEqual(trace('monk', 'vitra', 29), trace('monk', 'vitra', 29));

  // Simetria slot 0 vs slot 1
  const simSlot = slot => {
    const Ms = S.createMatch({ p1: slot ? 'storm' : 'vitra', p2: slot ? 'vitra' : 'storm', seed: 3, skipIntro: true });
    const F = Ms.fighters[slot], O = Ms.fighters[1 - slot];
    F.x = slot ? 150 : -150; O.x = -F.x; F.face = slot ? -1 : 1; O.face = -F.face;
    S.stepMatch(Ms, [0, 0]);
    const log = [];
    for (let i = 0; i < 90; i++) {
      const fwd = slot ? I.LEFT : I.RIGHT;
      const bits = i === 0 ? (I.SPECIAL | I.DOWN) : i === 36 ? (I.SPECIAL | fwd) : 0;
      S.stepMatch(Ms, slot ? [0, bits] : [bits, 0]);
      log.push(`${F.vtrAmp.join('')}:${F.vtrSeq}:${O.hp}`);
    }
    return log;
  };
  assert.deepEqual(simSlot(0), simSlot(1));
});

test('IA usa a mecânica Sopro & Estilhaço e partidas completas nos 3 cenários com regra terminam sem NaN', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'vitra', p2: ['storm', 'ronin', 'monk'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 9 + k * 7,
      onFrame: (M) => {
        for (const e of M.events) {
          const n = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type === 'proj' ? e.ptype : e.type;
          if (/^(vtr|mv:)/.test(n)) seen[n] = (seen[n] || 0) + 1;
        }
      },
    });
  }
  assert.ok(seen.vtrBlow > 0, 'IA soprou ampolas');
  assert.ok((seen.vtrShatterAtk || 0) + (seen.vtrRose || 0) + (seen.vtrShatterDef || 0) > 0, 'IA estilhaçou ampolas');
  assert.ok((seen.vtrBubble || 0) + (seen['mv:SF'] || 0) + (seen['mv:SD'] || 0) > 0, 'IA usou especiais');

  for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
    const M = S.createMatch({ p1: 'vitra', p2: 'monk', seed: 37, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 8), S.createAI(1, 'chaotic', 8)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const F of M.fighters) {
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp), `${rule} q${f}`);
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
  }
});

// ---------- integridade de referências, pureza da simulação, sons e vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const MOVE_SRC = ['vitra', 'vitra-special', 'vitra-plus', 'vitra-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['vitra', 'vitra-spells', 'vitra-combo', 'vitra-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['vitra-rig', 'vitra', 'vitra-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-vitra.js');

test('todos os sons, impactos, efeitos, 10 FXD de combos, 3 atos do supremo e desenhos existem e a simulação é pura', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(vtr\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  }
  for (const n of ['vtrBlow', 'vtrTing', 'vtrShatter', 'vtrRuby', 'vtrCobalt', 'vtrAmber', 'vtrRose', 'vtrBubble', 'vtrCharge', 'vtrChargeImpact', 'vtrGrandOrb', 'vtrXDome', 'vtrXLight', 'vtrXCrack', 'vtrXBreak']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(vtr\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(vtr\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(vtr\w+)', o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `mvfx ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(vtr\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(vtr\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `FXD.${n}`);
  for (const id of ['vtrBubble', 'vtrGrandOrb', 'vtrRain', 'vtrShard']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `PROJ.${id}.draw`);
  const comboFxSrc = read('src/fx/vitra-combo.js');
  for (const fxd of ['vtrComboSpheres', 'vtrComboMirrors', 'vtrComboHourglass', 'vtrComboChandelier', 'vtrComboPrism', 'vtrComboGoblet', 'vtrRunwayStep', 'vtrComboRupert', 'vtrComboOculus', 'vtrComboInfinity']) {
    assert.ok(comboFxSrc.includes(`FXD.${fxd} =`), `combo FXD.${fxd}`);
  }
  const cineFxSrc = read('src/fx/vitra-cine.js');
  assert.ok(cineFxSrc.includes('ctx.getTransform()') && cineFxSrc.includes('FXD.vtrXCathedralShatter ='), 'catedral 100% câmera + estilhaço');
  assert.ok(/Kairos\.defineKind\('vtrPane'/.test(FX_SRC), 'Kairos.defineKind vtrPane');

  const pureSrc = (MOVE_SRC + read('src/fighters/vitra.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) {
    assert.ok(!pureSrc.includes(bad), `proibido na simulação: ${bad}`);
  }

  // Todos os sons tocam sem exceção
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('vtr'));
  assert.ok(names.length >= 11);
  for (const k of names) SFX[k](X, 0, 1);
});

function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${CRUCIBLE_IDS.filter(x => x !== 'vitra').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } },
    location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...crucibleFiles('vitra'), ...views].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, vtrAmpsOf,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'vitra-view.js' });
  K.buildRoster();
  return K;
}

function assertFiniteView(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex && ex.cord && ex.cord.ready) for (const q of ex.cord.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: cordão`);
  if (ex && ex.amps && ex.amps.ready) for (const q of ex.amps.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: ampolas`);
  for (const cl of view.cloths || []) {
    if (cl.ready) {
      for (let i = 0; i < cl.x.length; i++) {
        assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]) && Math.abs(cl.x[i] - cl.ax) < 600 && Math.abs(cl.y[i] - cl.ay) < 600, `${label}: pano ${cl.cfg.vtr}`);
      }
    }
  }
  if (ex) assert.equal(ex.clothResets, 0, `${label}: pano disparou`);
}

test('vista 4.5: sem warnings, esqueleto/cana/capa/ampolas finitos na luta inteira, pose exata nos ativos e vitrine no Puppet', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.vitra, 'perfil MOTION45.vitra');

  // Puppet na seleção (env.M === null): exibe as 3 ampolas de vitrine
  const puppetF = { char: 'vitra', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pv = K.makeFighterView(puppetF, 0);
  for (let i = 0; i < 20; i++) pv.step(puppetF, false);
  assertFiniteView(pv, 'Puppet');
  assert.deepEqual(Array.from(K.vtrAmpsOf(puppetF, { M: null }).list), [1, 2, 3]);

  // Partida inteira IA × IA com vista 4.5
  const M = K.createMatch({ p1: 'vitra', p2: 'storm', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45);
  const ai = [K.createAI(0, 'aggressive', 8), K.createAI(1, 'chaotic', 8)];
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
    if (f % 3 === 0) assertFiniteView(vs[0], `q${f}`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');

  // Quadros ativos coincidem com a pose compilada
  for (const id of ['H', 'HF', 'SF', 'LCF']) {
    const M2 = K.createMatch({ p1: 'vitra', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M2.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.vitra.moves[id], A = K.CHARS.vitra.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 16; i++) { K.stepMatch(M2, [0, 0]); view.step(F, false); }
    K.startMove(M2, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 20; i++) {
      K.stepMatch(M2, [0, 0]); view.step(F, M2.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf}: canal ${k}`);
      }
      assertFiniteView(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos ${actives}`);
  }
});
