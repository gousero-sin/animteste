// Testes completos de Pirra, a Ferreira da Têmpera (The Ember Crucible, motor 4.5 — v2 Masterpiece).
// Rodar: node --test tests/pirra.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCrucible, crucibleFiles, CRUCIBLE_IDS } from './crucible-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCrucible('pirra');
const I = S.IN;
const C = S.CHARS.pirra;

function match(p2 = 'storm', dist = 200, p1 = 'pirra', o = {}) {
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
const near = (a, b, eps = 0.05) => Math.abs(a - b) <= eps;
const sim = name => C.onTick.constructor(`return ${name}`)();
const pirSetHeat = sim('pirSetHeat');
const pirInit = sim('pirInit');

function setHeat(M, F, v) {
  pirInit(M, F);
  F.pirTemp = 0; F.pirSlag = 0; F.pirOverArmed = 0; F.pirIdleHeatT = 0;
  pirSetHeat(M, F, v, 'test');
}

test('identidade: motor 4.5, 49 golpes, frases descritivas, atributos (hp 930, desc <= 150) e aparelho físico', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Pirra, a Ferreira da Têmpera');
  assert.equal(C.short, 'PIRRA');
  assert.equal(C.glyph, '鍛');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc`);
  }
  assert.doesNotMatch(C.desc, /motor/i);
  assert.ok(C.desc.length <= 150, `desc longa demais: ${C.desc.length}`);
  assert.equal(C.stats.hp, 930);
  assert.equal(C.stats.walkF, 255);
  assert.equal(C.stats.run, 600);
  assert.equal(C.stats.weight, 1.35);
  assert.equal(C.rig.scale, 1.02);
  assert.equal(C.rig.lw, 15);
  assert.equal(C.rig.tw, 18);
  assert.equal(C.rig.hr, 20);
  assert.equal(C.R.weapon, 'spear');
  assert.equal(C.rig.spearLen, 118);
  assert.equal(C.look.accent, '#ff6e24');
  assert.equal(C.look.glowRGB, '255,140,50');
  assert.equal(C.look.smearRGB, '255,110,36');
  assert.equal(C.look.cloth.length, 2);

  const rig = fs.readFileSync(new URL('../src/fighters/draw-pirra-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /PIR_BRAID_N = 9\b/);
  assert.match(rig, /PIR_SPARK_N = 7\b/);
  assert.match(rig, /new PhysRope\(PIR_BRAID_N,/);
  assert.match(rig, /new OrbitSwarm\(PIR_SPARK_N,/);
});

// ---------- Mecânica: Têmpera ----------
test('Têmpera: começa em Frio com Calor 0, sem Têmpera e sem Escória', () => {
  const M = match(), A = M.fighters[0];
  assert.equal(A.pirHeat, 0);
  assert.equal(A.pirTemp, 0);
  assert.equal(A.pirSlag, 0);
});

test('Têmpera: +9 por leve/chute, +15 por pesado/especial, +5 bloqueado, +24 no Sopro do Fole (SD)', () => {
  const run = (bits, dist, block = false) => {
    const M = match('storm', dist), A = M.fighters[0];
    if (block) steps(M, 10, 0, I.BLOCK);
    steps(M, 42, i => (i === 0 ? bits : 0), block ? I.BLOCK : 0);
    return A.pirHeat;
  };
  assert.equal(run(I.LIGHT, 110), 9);
  assert.equal(run(I.KICK, 110), 9);
  assert.equal(run(I.HEAVY, 110), 15);
  assert.equal(run(I.SPECIAL, 300), 15);
  assert.equal(run(I.LIGHT, 110, true), 5);
  assert.equal(run(I.SPECIAL | I.DOWN, 140), 24);
  assert.equal(run(I.SPECIAL | I.DOWN, 520), 24);
  assert.equal(C.moves.SD.cd, 90);
});

test('Têmpera: após 120 quadros sem ganhar Calor, esfria 4 por segundo', () => {
  const M = match('storm', 500), A = M.fighters[0];
  setHeat(M, A, 50);
  steps(M, 120);
  assert.equal(A.pirHeat, 50, 'não esfria antes de 120 quadros');
  steps(M, 60);
  assert.ok(near(A.pirHeat, 46, 0.15), `esfriou para ${A.pirHeat}`);
});

test('Faixas de Calor: Frio normal, Rubro +8% dano em lâmina, Branco +16% dano e +2 bstun', () => {
  const dmgAt = (heat, bits = I.HEAVY) => {
    const M = match('storm', 110), A = M.fighters[0];
    setHeat(M, A, heat);
    return hits(steps(M, 35, i => (i === 0 ? bits : 0)))[0].dmg;
  };
  const coldH = dmgAt(0, I.HEAVY);
  assert.equal(coldH, 72);
  assert.equal(dmgAt(40, I.HEAVY), Math.round(coldH * 1.08));
  assert.equal(dmgAt(80, I.HEAVY), Math.round(coldH * 1.16));

  const coldK = dmgAt(0, I.KICK);
  assert.equal(dmgAt(90, I.KICK), coldK, 'chute de bota pura não recebe bônus de lâmina');

  const bstunAt = heat => {
    const M = match('storm', 110), [A, B] = M.fighters;
    setHeat(M, A, heat);
    steps(M, 6, 0, I.BLOCK);
    steps(M, 14, i => (i === 0 ? I.HEAVY : 0), I.BLOCK);
    return B.stunT;
  };
  assert.equal(bstunAt(85) - bstunAt(0), 2);
});

test('Superaquecimento → Escória: iniciar pesado/especial já em 100° gera pirSlag = 150, −15% dano e sem Calor', () => {
  for (const id of ['SN', 'SF', 'SU', 'H', 'HF', 'HD', 'HU']) {
    const M = match('storm', 320), [A, B] = M.fighters;
    setHeat(M, A, 100);
    S.startMoveForTest(M, A, id);
    const ev = steps(M, 52);
    assert.ok(ev.some(e => e.type === 'pirOverheat'), `${id} devia superaquecer`);
    assert.equal(A.pirHeat, 0);
    assert.ok(A.pirSlag > 0 && A.pirSlag <= 150);

    if (id === 'H') {
      const slagLeft = A.pirSlag;
      A.x = -55; B.x = 55; A.face = 1; B.face = -1;
      const hEv = steps(M, 35, i => (i === 0 ? I.HEAVY : 0));
      assert.equal(hits(hEv)[0].dmg, Math.round(72 * 0.85));
      assert.equal(A.pirHeat, 0, 'Escória impede ganho de Calor');
      steps(M, slagLeft + 5);
      assert.equal(A.pirSlag, 0);
    }
  }
});

test('Banho de Têmpera (SB): recusa abaixo de 40° ou já Temperada; ativa Aço Temperado (+18% dano, +4 bstun, pirChime)', () => {
  const M0 = match('storm', 200), A0 = M0.fighters[0];
  setHeat(M0, A0, 39);
  steps(M0, 6, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.notEqual(A0.mv, 'SB');
  assert.equal(A0.pirTemp, 0);

  for (const heat of [40, 100]) {
    const M = match('storm', 300), [A, B] = M.fighters;
    setHeat(M, A, heat);
    const expected = Math.round(260 + heat * 2.2);
    const ev = steps(M, 1, I.SPECIAL | I.LEFT);
    assert.equal(A.mv, 'SB');
    assert.equal(A.pirHeat, 0);
    assert.equal(A.pirTemp, expected);
    assert.ok(ev.some(e => e.type === 'pirQuench' && e.dur === expected));

    steps(M, 32);
    steps(M, 36, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
    assert.notEqual(A.mv, 'SB');

    if (heat === 100) {
      A.x = -55; B.x = 55; A.face = 1; B.face = -1;
      const hEv = steps(M, 48, i => (i === 0 ? I.HEAVY : 0));
      assert.equal(hits(hEv)[0].dmg, Math.round(72 * 1.18));
      assert.ok(hEv.some(e => e.type === 'pirChime'));
      assert.equal(A.pirHeat, 0);

      A.x = -55; B.x = 55;
      steps(M, 6, 0, I.BLOCK);
      steps(M, 14, i => (i === 0 ? I.HEAVY : 0), I.BLOCK);
      assert.equal(B.stunT, 17 + 4);

      steps(M, A.pirTemp + 16);
      assert.equal(A.pirTemp, 0);
      assert.equal(A.pirHeat, 0);
    }
  }
});

// ---------- Golpes Carregados (v2): H, HF, HD e SN ----------
test('golpes carregados (H, HF, HD, SN): chargeLv === 2 dá +12 Calor (fora de Temperada/Escória), g: 72, wb/gb e pirGrandSpark de 2 acertos', () => {
  for (const id of ['H', 'HF', 'HD']) {
    const mv = C.moves[id];
    assert.ok(mv.charge && mv.charge.min === 15 && mv.charge.max === 40 && mv.charge.btn === I.HEAVY, `${id} charge config`);
    const ch = mv.hits[0].ch;
    assert.ok(ch && ch.g === 72 && ch.big === 2 && ch.stop === 11, `${id} ch config`);
    if (id === 'HD') assert.equal(ch.gb, true);
    else assert.equal(ch.wb, true);
  }
  const snc = C.moves.SN.charge;
  assert.ok(snc && snc.at === 7 && snc.min === 14 && snc.max === 34 && snc.btn === I.SPECIAL, 'SN charge config');

  // H carregado nível 2 no vazio: soma +12 de Calor exato e emite pirChargeColossus; em Temperada/Escória não soma Calor
  const Mh = match('storm', 520), Ah = Mh.fighters[0];
  const evH = steps(Mh, 80, i => (i < 52 ? I.HEAVY : 0));
  assert.equal(Ah.pirHeat, 12, 'carga nível 2 no vazio soma +12 Calor');
  assert.ok(evH.some(e => e.type === 'pirChargeColossus' && e.lv === 2 && e.mv === 'H'));

  const Mtemp = match('storm', 520), At = Mtemp.fighters[0];
  setHeat(Mtemp, At, 60);
  S.startMoveForTest(Mtemp, At, 'SB');
  steps(Mtemp, 30);
  steps(Mtemp, 80, i => (i < 52 ? I.HEAVY : 0));
  assert.equal(At.pirHeat, 0, 'Temperada não ganha Calor na carga');

  // H carregado nível 2 quebra guarda (g: 72 / gbreak) e HF manda na parede (wallBounce)
  const Mgb = match('storm', 120);
  const evGb = steps(Mgb, 80, i => (i < 52 ? I.HEAVY : 0), I.BLOCK);
  assert.ok(evGb.some(e => e.type === 'guardBreak'), 'H carregado nível 2 quebrou a guarda');

  const lim = sim('pirLim')();
  const Mwb = match('storm', 160), [Awb, Bwb] = Mwb.fighters;
  Awb.x = lim - 240; Bwb.x = lim - 80;
  const evWb = steps(Mwb, 95, i => (i < 54 ? I.HEAVY | I.RIGHT : 0));
  assert.ok(evWb.some(e => e.type === 'wallBounce'), 'HF carregado nível 2 gerou wallBounce');

  // HD carregado nível 2 gera groundBounce
  const Mhd = match('storm', 140);
  const evHd = steps(Mhd, 95, i => (i < 52 ? I.HEAVY | I.DOWN : 0));
  assert.ok(evHd.some(e => e.type === 'groundBounce'), 'HD carregado nível 2 gerou groundBounce');

  // SN carregado nível 2: dispara PROJ.pirGrandSpark e acerta 2 vezes!
  const Msn = match('storm', 300), Asn = Msn.fighters[0];
  const evSn = steps(Msn, 90, i => (i < 44 ? I.SPECIAL : 0));
  assert.ok(evSn.some(e => e.type === 'proj' && e.ptype === 'pirGrandSpark'), 'SN carregado disparou pirGrandSpark');
  const gHits = hits(evSn).filter(e => e.mv === 'pirGrandSpark');
  assert.equal(gHits.length, 2, `pirGrandSpark devia acertar 2 vezes, acertou ${gHits.length}`);
  assert.equal(Asn.pirHeat, 12 + 15, '+12 da carga nível 2 + 15 do projétil especial');
});

// ---------- Especiais, HD, HB e aéreos ----------
test('especiais: SN perfura em Temperada, SF puxa em Branco/Temperada, SU inv 1..6, HD baixo derruba, HB puxa a 90, JS e JSD', () => {
  const M0p = match('storm', 400), [, B0p] = M0p.fighters;
  S.spawnProjectile(M0p, B0p, M0p.fighters[0], 'pirSpark', {});
  const ev0p = steps(M0p, 45, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev0p.some(e => e.type === 'clash'), 'SN normal choca com projétil inimigo');

  const M1 = match('storm', 400), [A1, B1] = M1.fighters;
  setHeat(M1, A1, 80);
  S.startMoveForTest(M1, A1, 'SB');
  steps(M1, 30);
  A1.x = -200; B1.x = 200;
  S.spawnProjectile(M1, B1, A1, 'pirSpark', {});
  const ev1 = steps(M1, 45, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(hits(ev1).some(e => e.mv === 'pirSparkTemp' && e.dmg === Math.round(38 * 1.18)), 'lasca Temperada perfurou o projétil inimigo e acertou');

  const runSF = heat => {
    const M = match('storm', 200), A = M.fighters[0];
    setHeat(M, A, heat);
    return hits(steps(M, 42, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0))).filter(e => e.mv === 'SF').length;
  };
  assert.equal(runSF(0), 1);
  assert.equal(runSF(85), 2);

  assert.equal(C.moves.SU.inv.join(','), '1,6');
  const MSU = match('storm', 80), [, BSU] = MSU.fighters;
  BSU.y = -70; BSU.vy = 0; BSU.st = 'air'; BSU.anim = 'fall';
  assert.ok(hits(steps(MSU, 30, i => (i === 0 ? I.SPECIAL | I.UP : 0))).some(e => e.mv === 'SU'));

  const MHD = match('storm', 140);
  const evHD = steps(MHD, 45, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(hits(evHD).some(e => e.mv === 'HD' && e.h === 'low'));
  assert.ok(evHD.some(e => e.type === 'knockdown'));

  const MHB = match('storm', 210), [AHB, BHB] = MHB.fighters;
  const evHB = steps(MHB, 42, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(hits(evHB).some(e => e.mv === 'HB'));
  assert.ok(Math.abs(Math.abs(BHB.x - AHB.x) - 90) <= 14, `distância HB: ${Math.abs(BHB.x - AHB.x)}`);

  const MJS = match('storm', 280);
  steps(MJS, 1, I.UP); steps(MJS, 10);
  const evJS = steps(MJS, 15, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(evJS.filter(e => e.type === 'proj' && e.ptype === 'pirCinder').length, 2);

  const MJSD = match('storm', 120), AJSD = MJSD.fighters[0];
  steps(MJSD, 1, I.UP); steps(MJSD, 12);
  let bounced = false;
  const evJSD = steps(MJSD, 35, i => {
    if (i > 8 && AJSD.st === 'air' && AJSD.vy < -400) bounced = true;
    return i === 0 ? I.SPECIAL | I.DOWN : 0;
  });
  assert.ok(hits(evJSD).some(e => e.mv === 'JSD'));
  assert.ok(bounced, 'JSD quicou ao acertar');
});

test('corpo a corpo e aberturas: L1 H HF HU K KD acertam a 60 e 110; todas as 10 aberturas acertam a 90 e 110', () => {
  for (const dist of [60, 110]) {
    for (const id of ['L1', 'H', 'HF', 'HU', 'K', 'KD']) {
      const M = match('storm', dist), A = M.fighters[0];
      S.startMoveForTest(M, A, id);
      assert.ok(hits(steps(M, 35)).length >= 1, `${id} falhou a ${dist}`);
    }
  }
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const id of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
        const M = match(p2, dist), A = M.fighters[0];
        S.startMoveForTest(M, A, id);
        assert.ok(hits(steps(M, 30)).length >= 1, `abertura ${id} falhou contra ${p2} a ${dist}`);
      }
    }
  }
});

// ---------- Dez combos fluidos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };

function runFluid(p2, dist, first, heat = 0, tempered = false) {
  const M = S.createMatch({ p1: 'pirra', p2, seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  if (tempered) { setHeat(M, A, 80); S.startMoveForTest(M, A, 'SB'); steps(M, 30); A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; }
  else if (heat) setHeat(M, A, heat);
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

test('os 10 combos fluidos conectam 3+ acertos contra storm e monk a 90 e 110; LCB e KCB trocam de lado', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const first in FIN) {
        const r = runFluid(p2, dist, first);
        if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
        else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
        const mv = C.moves[FIN[first]];
        assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
        assert.ok(mv.hits[mv.hits.length - 1].big >= 2, FIN[first]);
      }
    }
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: dano nas faixas de referência (110–135 leve, 125–150 chute) e íntegros em Branco e Temperada', () => {
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
    assert.ok(runFluid('storm', 100, first, 90, false).n >= 3, `${FIN[first]} em Branco`);
    assert.ok(runFluid('storm', 100, first, 0, true).n >= 3, `${FIN[first]} em Temperada`);
  }
});

// ---------- Supremo em 3 atos: Bigorna Primordial ----------
test('supremo Bigorna Primordial em 3 atos: ≥ 265 de dano base (270) + até +35 pelo Calor/Têmpera (305)', () => {
  const runSuper = (heat, tempered = false) => {
    const M = match('storm', 200), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    if (tempered) { setHeat(M, A, 80); S.startMoveForTest(M, A, 'SB'); steps(M, 30); A.x = -100; B.x = 100; }
    else setHeat(M, A, heat);
    A.meter = 100;
    let cine = false;
    const cineEvs = [];
    for (let i = 0; i < 420; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      for (const e of M.events) if (e.type === 'cinefx' || e.type.startsWith('pirX')) cineEvs.push(e);
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'entrou na cinemática');
    // Valida eventos dos 3 atos: Ato 1 (pirXAnvil), Ato 2 (pirXColossusRise + 3 pirXStrike), Ato 3 (pirXQuench + pirXFinalPre)
    const names = cineEvs.map(e => e.name || e.type);
    for (const req of ['pirXSetup', 'pirXAnvil', 'pirXColossusRise', 'pirXStrike', 'pirXQuench', 'pirXFinalPre', 'pirXSettle']) {
      assert.ok(names.includes(req), `evento dos 3 atos ausente: ${req}`);
    }
    return { dmg: 3000 - B.hp, A };
  };
  const cold = runSuper(0);
  assert.equal(cold.dmg, 270);
  assert.ok(cold.dmg >= 265);
  assert.ok(cold.A.pirTemp > 0, 'sai do supremo em Aço Temperado');

  const hot = runSuper(100);
  assert.equal(hot.dmg, 305);

  const temp = runSuper(0, true);
  assert.equal(temp.dmg, 305);
});

test('round novo: estado de Têmpera zera ao virar o round', () => {
  const M = match('storm', 380), [A, B] = M.fighters;
  setHeat(M, A, 85);
  S.startMoveForTest(M, A, 'SB');
  steps(M, 34);
  assert.ok(A.pirTemp > 0);
  B.hp = 1;
  A.x = -45; B.x = 45; A.face = 1; B.face = -1;
  steps(M, 300, i => (i === 0 ? I.HEAVY : 0));
  assert.equal(M.round, 2);
  assert.equal(A.pirHeat, 0);
  assert.equal(A.pirTemp, 0);
  assert.equal(A.pirSlag, 0);
});

test('espelho, determinismo e simetria slot 0 / slot 1', () => {
  const snap = seed => {
    const r = playMatch(S, { p1: 'pirra', p2: 'pirra', s1: 'aggressive', s2: 'tactical', seed });
    const [A, B] = r.M.fighters;
    return [r.winner, r.frames, A.x, B.x, A.hp, B.hp, A.pirHeat, B.pirHeat, A.pirTemp, B.pirTemp, A.pirSlag, B.pirSlag];
  };
  assert.deepEqual(snap(19), snap(19));

  const M1 = S.createMatch({ p1: 'pirra', p2: 'storm', seed: 23, skipIntro: true });
  const M2 = S.createMatch({ p1: 'storm', p2: 'pirra', seed: 23, skipIntro: true });
  const flip = b => (b & ~(I.LEFT | I.RIGHT)) | ((b & I.LEFT) ? I.RIGHT : 0) | ((b & I.RIGHT) ? I.LEFT : 0);
  const seq = [[I.DOWN | I.SPECIAL, 0], ...Array(34).fill([0, 0]), [I.HEAVY, 0], ...Array(40).fill([0, 0]), [I.LEFT | I.SPECIAL, 0], ...Array(32).fill([0, 0])];
  for (const [a, b] of seq) {
    S.stepMatch(M1, [a, b]);
    S.stepMatch(M2, [flip(b), flip(a)]);
  }
  const P0 = M1.fighters[0], P1 = M2.fighters[1];
  assert.ok(near(P0.x, -P1.x, 0.01));
  assert.equal(P0.pirHeat, P1.pirHeat);
  assert.equal(P0.pirTemp, P1.pirTemp);
  assert.equal(P0.pirSlag, P1.pirSlag);
  assert.equal(M1.fighters[1].hp, M2.fighters[0].hp);
});

test('IA usa a mecânica Têmpera: sopra o fole, ativa Banho de Têmpera e usa especiais', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'pirra', p2: ['ronin', 'storm', 'monk'][k % 3],
      s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 11 + k * 7,
      onFrame: M => {
        for (const e of M.events) {
          if (e.slot === 0 && (e.type.startsWith('pir') || e.type === 'move')) {
            const key = e.type === 'move' ? 'mv:' + e.id : e.type;
            seen[key] = (seen[key] || 0) + 1;
          }
        }
      },
    });
  }
  assert.ok(seen.pirQuench > 0, 'IA ativou Aço Temperado');
  assert.ok(seen['mv:SD'] > 0, 'IA usou Sopro do Fole');
  assert.ok((seen['mv:SN'] || 0) + (seen['mv:SF'] || 0) + (seen['mv:SU'] || 0) > 0, 'IA usou especiais ofensivos');
});

for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
  test(`Palco Vivo: partida inteira com a regra ${rule} termina sem erro e sem NaN`, () => {
    const M = S.createMatch({ p1: 'pirra', p2: 'monk', seed: 37, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'chaotic', 7)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const F of M.fighters) {
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.pirHeat || 0), `quadro ${f}`);
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
  });
}

// ---------- Integridade de sons, 10 FXD de combos, especiais, 3 atos, pureza da simulação, vista 4.5 e Puppet ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const MOVE_SRC = ['pirra', 'pirra-special', 'pirra-plus', 'pirra-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['pirra', 'pirra-spells', 'pirra-combo', 'pirra-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['pirra-rig', 'pirra', 'pirra-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-pirra.js');

const COMBO_FXDS = [
  'pirMasterAnvil', 'pirHotRail', 'pirStampPress', 'pirBlastFurnace', 'pirGrindWheel',
  'pirTwinBellows', 'pirSlagCart', 'pirCastMold', 'pirFoundryHoist', 'pirColossalTongs',
];

test('todos os sons, impactos, mvfx, 10 FXD únicos de combos, projéteis e cinemática em 3 atos existem e tocam sem erro', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(pir\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  }
  for (const req of ['pirClang', 'pirHeavy', 'pirColossusHit', 'pirGrandSpark', 'pirChainClank', 'pirColossusHorn', 'pirBellows', 'pirQuench', 'pirChime', 'pirOverheat', 'pirSpark', 'pirXAnvil', 'pirXStrike', 'pirXQuench']) {
    assert.ok(new RegExp(`\\b${req}\\(X, t, g[,)]`).test(SFX_SRC), `som obrigatório: ${req}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(pir\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  }
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(pir\w+)'/g).concat(uniq(MOVE_SRC, /name: '(pir\w+)', o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `mvfx ausente: ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(pir\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  }
  for (const id of ['pirSpark', 'pirSparkTemp', 'pirGrandSpark', 'pirCinder']) {
    assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `draw ausente: ${id}`);
  }
  const comboSrc = read('src/fx/pirra-combo.js');
  assert.equal(new Set(COMBO_FXDS).size, 10);
  for (const fxd of COMBO_FXDS) {
    assert.ok(comboSrc.includes(`FXD.${fxd} =`), `FXD de combo ausente: ${fxd}`);
  }
  for (const spellFxd of ['pirChargeCrucible', 'pirPhantomAnvil', 'pirGiantTongs', 'pirEmberRip', 'pirBellowsProp', 'pirFurnacePillar', 'pirQuenchBarrel', 'pirMagmaCrack', 'pirXCathedral', 'pirXFront']) {
    assert.ok(FX_SRC.includes(`FXD.${spellFxd} =`), `FXD de arte ausente: ${spellFxd}`);
  }
  assert.ok(/Kairos\.defineKind\('pirIngot'/.test(FX_SRC));

  const srcPure = (MOVE_SRC + read('src/fighters/pirra.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) {
    assert.ok(!srcPure.includes(bad), `simulação impura: ${bad}`);
  }

  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  for (const k of Object.keys(SFX).filter(n => n.startsWith('pir'))) SFX[k](X, 0, 1);
});

function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${CRUCIBLE_IDS.filter(x => x !== 'pirra').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const fxFiles = ['src/fx/effects.js', 'src/fx/pirra.js', 'src/fx/pirra-spells.js', 'src/fx/pirra-combo.js', 'src/fx/pirra-cine.js'].filter(f => fs.existsSync(path.join(root, f)));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } },
    location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {},
    Decals: new Proxy({}, { get: () => () => {} }),
    ScreenFX: { doFlash() {}, darkTarget: 0, barsTarget: 0 },
    Camera: { shake() {}, kick() {} },
    Sound: { sfx() {} },
    FXP: { hitTypes: {}, moves: {}, events: {} },
    Supreme: { extra: {} },
    PROJ_SFX: {}, MVFX_SFX: {}, ELEMENT_SFX: {},
    bloodSpray() {},
  });
  const code = [...crucibleFiles('pirra'), ...views, ...fxFiles].map(f => `// ---- ${f}\n${read(f)}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, PROJ, FXD, createMatch, stepMatch, createAI, aiInput, makeFighterView, drawFighter, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null, setG: g => { globalThis.G = g; } })`, ctx, { filename: 'pirra-view.js' });
  K.buildRoster();
  return K;
}

function mockCanvas2D() {
  const chk = (...nums) => { for (const n of nums) assert.ok(Number.isFinite(n), `número inválido no canvas: ${n}`); };
  const grad = () => ({ addColorStop(o) { chk(o); } });
  return {
    canvas: { width: 1280, height: 720 },
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 560 }),
    setLineDash() {},
    save() {}, restore() {}, beginPath() {}, closePath() {}, fill() {}, stroke() {}, clip() {},
    moveTo(x, y) { chk(x, y); }, lineTo(x, y) { chk(x, y); },
    quadraticCurveTo(a, b, c, d) { chk(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { chk(a, b, c, d, e, f); },
    arc(x, y, r, a, b) { chk(x, y, r, a, b); }, ellipse(x, y, rx, ry, rot, a, b) { chk(x, y, rx, ry, rot, a, b); },
    rect(x, y, w, h) { chk(x, y, w, h); }, fillRect(x, y, w, h) { chk(x, y, w, h); }, strokeRect(x, y, w, h) { chk(x, y, w, h); },
    translate(x, y) { chk(x, y); }, rotate(a) { chk(a); }, scale(x, y) { chk(x, y); },
    createLinearGradient(a, b, c, d) { chk(a, b, c, d); return grad(); },
    createRadialGradient(a, b, c, d, e, f) { chk(a, b, c, d, e, f); return grad(); },
    fillText() {}, strokeText() {},
  };
}

test('vista 4.5, desenho em Canvas dos 10 FXD de combos, cargas, especiais, 3 atos e boneco Puppet', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.pirra, 'perfil MOTION45.pirra registrado sem warnings');

  const puppetF = { slot: 0, char: 'pirra', x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, sf: 0, mv: null, mf: 0 };
  const pv = K.makeFighterView(puppetF, 0);
  const ctx = mockCanvas2D();
  for (let i = 0; i < 40; i++) {
    puppetF.af++; puppetF.sf++;
    pv.step(puppetF, false);
    K.drawFighter(ctx, pv, pv.S, { M: null, time: i / 60, frame: i, alpha: 1 });
  }
  assert.equal(pv.extra.clothResets, 0);

  const M = K.createMatch({ p1: 'pirra', p2: 'storm', seed: 12, skipIntro: true });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  K.setG({ M, views: vs });
  assert.ok(vs[0] instanceof K.V45);

  // Exercita o desenho de cada um dos 10 FXD únicos de combos fluidos, cargas, projéteis e 3 atos do supremo!
  vs[0].step(M.fighters[0], false);
  vs[1].step(M.fighters[1], false);
  const comboIds = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
  COMBO_FXDS.forEach((fxd, idx) => {
    M.fighters[0].st = 'attack';
    M.fighters[0].mv = comboIds[idx];
    for (const mf of [4, 12, 24]) {
      M.fighters[0].mf = mf;
      K.FXD[fxd].draw(ctx, { slot: 0, life: 1.1 }, 0.25, { M, time: 0.4, frame: mf, alpha: 0 });
    }
  });
  M.fighters[0].mv = 'H'; M.fighters[0].chargeT = 32; M.fighters[0].chargeDone = false;
  K.FXD.pirChargeCrucible.draw(ctx, { slot: 0, mv: 'H', life: 1.2 }, 0.4, { M, time: 0.4, frame: 20, alpha: 0 });
  K.FXD.pirPhantomAnvil.draw(ctx, { x: 60, face: 1, temp: false, life: 0.48 }, 0.12, { M, time: 0.2 });
  K.PROJ.pirGrandSpark.draw(ctx, { vx: 860, face: 1, t: 8, heat: 95, tempered: 0 }, 80, -100);
  K.PROJ.pirGrandSpark.draw(ctx, { vx: 1020, face: 1, t: 8, heat: 100, tempered: 1 }, 80, -100);

  // Testa os 3 atos da Catedral Subterrânea + Colosso + Espada de 400u!
  M.cine = { id: 'pirAnvil', a: 0, f: 18 };
  for (const cf of [18, 54, 90, 126, 160, 190, 198, 210]) {
    M.cine.f = cf;
    K.FXD.pirXCathedral.draw(ctx, { cx: 40, side: 1, life: 7 }, cf / 60, { M, time: cf / 60, alpha: 0 });
    K.FXD.pirXFront.draw(ctx, { cx: 40, side: 1, life: 7 }, cf / 60, { M, time: cf / 60, alpha: 0 });
  }
  M.cine = null; M.fighters[0].st = 'idle'; M.fighters[0].mv = null; M.fighters[0].chargeT = 0;

  const ai = [K.createAI(0, 'aggressive', 7), K.createAI(1, 'chaotic', 7)];
  for (let f = 0; f < 900 && M.phase !== 'matchEnd'; f++) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    if (f === 200) M.fighters[0].pirHeat = 90;
    if (f === 350) { M.fighters[0].pirHeat = 0; M.fighters[0].pirTemp = 240; M.fighters[0].pirTempMax = 360; }
    if (f === 620) { M.fighters[0].pirTemp = 0; M.fighters[0].pirSlag = 90; }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { M, time: f / 60, frame: f, alpha: 1 });
      K.CHARS.pirra.look.hudDraw(ctx, M, M.fighters[0], { x: 40, y: 40, w: 300, h: 16, K: 1, side: 0 });
      K.CHARS.pirra.look.hudDraw(ctx, M, M.fighters[0], { x: 940, y: 40, w: 300, h: 16, K: 1, side: 1 });
      const lbl = K.CHARS.pirra.look.hudLabel(M, M.fighters[0]);
      assert.ok(lbl && lbl.text);
    }
    for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip']) {
      const p = vs[0].S[j];
      assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]), `junta inválida ${j} no quadro ${f}`);
    }
    assert.equal(vs[0].extra.clothResets, 0, `pano disparou no quadro ${f}`);
  }
});
