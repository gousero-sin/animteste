// Testes completos de Kane, o Fundidor de Sinos (The Ember Crucible, motor 4.5):
// identidade, 49 golpes, Vibração do Bronze (apanhar, bloquear +12, pesado +8, SD +28, decaimento após 180q,
// Ressonância >=30, Sino Dobrado >=65 nos especiais, recusa de SB <20, cura de SB round(knbVib*0.5) até hpMax),
// 10 combos fluidos contra storm e monk a 90 e 110 (LCB e KCB trocando de lado), supremo Meia-Noite na Fundição >=270,
// reset por round, espelho, determinismo slot 0/1, IA, regras de palco (pvvList, pvvTide, pvvBreak), sons, FX e vista 4.5 + Puppet.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCrucible, crucibleFiles, CRUCIBLE_IDS } from './crucible-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCrucible('kane');
const I = S.IN;
const C = S.CHARS.kane;

function match(p2 = 'storm', dist = 200, p1 = 'kane', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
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
const knbSetVib = sim('knbSetVib');
const setVib = (M, F, v) => { F.knbVib = 0; F.knbIdleT = 0; knbSetVib(M, F, v, 'test'); };

test('identidade: motor 4.5, 49 golpes nomeados, descricoes, rig spear e perfil MOTION45 sem avisos', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Kane, o Fundidor de Sinos');
  assert.equal(C.short, 'KANE');
  assert.equal(C.glyph, '鐘');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20 && C.moves[id].desc.length <= 150, `${id} desc inválida (${C.moves[id].desc && C.moves[id].desc.length})`);
  }
  assert.ok(C.desc.length > 40 && C.desc.length <= 150);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 940);
  assert.equal(C.stats.walkF, 235);
  assert.equal(C.stats.run, 560);
  assert.equal(C.R.weapon, 'spear');
  assert.equal(C.look.accent, '#3ca88e');
  assert.equal(C.look.glowRGB, '90,220,185');
  assert.equal(C.look.smearRGB, '184,122,61');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.knb).join(' '), 'waist:skirt strip:apron');
  const rigSrc = fs.readFileSync(new URL('../src/fighters/draw-kane-rig.js', import.meta.url), 'utf8');
  assert.match(rigSrc, /new PhysRope\(/);
  assert.match(rigSrc, /new OrbitSwarm\(/);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-kane-motion.js', import.meta.url), 'utf8'), /defineMotion\('kane', \{/);
});

// ---------- Vibração do Bronze ----------
test('Vibração do Bronze: começa o round em 0 e ganha ao apanhar (lost * 0.45, teto +28)', () => {
  const M = match('storm', 120), [A, B] = M.fighters;
  assert.equal(A.knbVib, 0);
  const hp0 = A.hp;
  steps(M, 30, 0, i => (i === 0 ? I.LIGHT : 0));
  const lost = hp0 - A.hp;
  assert.ok(lost > 0 && lost * 0.45 < 28, `levou leve (${lost})`);
  assert.ok(near(A.knbVib, lost * 0.45, 0.02), `${A.knbVib} vs ${lost * 0.45}`);

  // Teto +28 num único quadro de perda grande
  const M2 = match('storm', 300), A2 = M2.fighters[0];
  A2.hp -= 120;
  steps(M2, 1);
  assert.equal(A2.knbVib, 28, 'teto de +28 num único quadro');
  void B;
});

test('Vibração do Bronze: bloquear soma +12; acertar pesado soma +8; SD Tocar o Bronze soma +28', () => {
  // Bloquear golpe (+12)
  const M1 = match('storm', 135);
  steps(M1, 10, I.BLOCK, 0);
  steps(M1, 25, I.BLOCK, i => (i === 0 ? I.HEAVY : 0));
  assert.equal(M1.fighters[0].knbVib, 12);

  // Acertar pesado abaixo de 30 (+8)
  for (const [id, dist] of [['H', 130], ['HF', 190], ['HD', 130], ['HB', 190], ['HU', 120]]) {
    const M2 = match('storm', dist), A2 = M2.fighters[0];
    S.startMoveForTest(M2, A2, id);
    steps(M2, 35);
    assert.equal(A2.knbVib, 8, `${id} deve somar +8`);
  }

  // SD Tocar o Bronze (+28 mesmo longe, e 32 de dano de perto, cd 90)
  const M3 = match('storm', 500), A3 = M3.fighters[0];
  steps(M3, 25, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(A3.knbVib, 28, 'SD longe ainda soma +28');
  assert.ok(A3.cd.SD > 0 && C.moves.SD.cd === 90);

  const M4 = match('storm', 140);
  const ev4 = steps(M4, 25, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const h4 = hits(ev4).find(e => e.mv === 'SD');
  assert.ok(h4 && h4.dmg === 32, 'SD acerta de perto por 32');
});

test('Vibração do Bronze: após 180 quadros sem ganhar, decai -4 por segundo', () => {
  const M = match('storm', 600), A = M.fighters[0];
  setVib(M, A, 50);
  steps(M, 180);
  assert.equal(A.knbVib, 50, 'não decai antes de 180 quadros');
  steps(M, 60);
  assert.ok(near(A.knbVib, 46, 0.15), `após +1s decaiu para ${A.knbVib}`);
});

test('Ressonância (>= 30): pesados H, HF, HD e HB transferem 12 de knbVib por +11 dano e +3 stun', () => {
  for (const [id, dist] of [['H', 135], ['HF', 190], ['HD', 135], ['HB', 190]]) {
    const run = vib => {
      const M = match('storm', dist), [A, B] = M.fighters;
      if (vib) setVib(M, A, vib);
      S.startMoveForTest(M, A, id);
      let stun0 = 0;
      const ev = [];
      for (let i = 0; i < 35; i++) {
        S.stepMatch(M, [0, 0]);
        for (const e of M.events) {
          ev.push(e);
          if (e.type === 'hit' && e.slot === 0) stun0 = B.stunT;
        }
      }
      return { dmg: hits(ev)[0].dmg, stun: stun0, endVib: A.knbVib, resEv: ev.some(e => e.type === 'knbResonance') };
    };
    const base = run(0), res = run(45);
    assert.equal(res.dmg, base.dmg + 11, `${id}: +11 de dano`);
    assert.equal(res.stun, base.stun + 3, `${id}: +3 de stun`);
    assert.equal(res.endVib, 33, `${id}: transferiu 12 (45 -> 33)`);
    assert.ok(res.resEv, `${id}: evento knbResonance`);
  }
});

test('Sino Dobrado (>= 65): especiais SN, SF, SU e JS consomem 30 de knbVib e disparam 2º harmônico (18 dano)', () => {
  // SN
  const M1 = match('storm', 320), A1 = M1.fighters[0];
  setVib(M1, A1, 80);
  const ev1 = steps(M1, 55, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(A1.knbVib, 50, 'SN consumiu 30 (80 -> 50)');
  assert.ok(hits(ev1).some(e => e.mv === 'knbRing' && e.dmg === 38), 'SN principal');
  assert.ok(hits(ev1).some(e => e.mv === 'knbEcho' && e.dmg === 18), 'SN 2º harmônico de 18');

  // SF
  const M2 = match('storm', 220), A2 = M2.fighters[0];
  setVib(M2, A2, 70);
  const ev2 = steps(M2, 45, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.equal(A2.knbVib, 40);
  assert.ok(hits(ev2).some(e => e.mv === 'SF' && e.dmg === 50));
  assert.ok(hits(ev2).some(e => e.mv === 'knbEcho' && e.dmg === 18), 'SF 2º harmônico');

  // SU
  const M3 = match('storm', 90), [A3, B3] = M3.fighters;
  B3.y = -55; B3.vy = 0; B3.st = 'air'; B3.anim = 'fall';
  setVib(M3, A3, 75);
  const ev3 = steps(M3, 45, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.equal(A3.knbVib, 45);
  assert.ok(hits(ev3).some(e => e.mv === 'SU'));
  assert.ok(hits(ev3).some(e => e.mv === 'knbEcho' && e.dmg === 18), 'SU 2º harmônico');

  // JS no ar
  const M4 = match('storm', 210), A4 = M4.fighters[0];
  setVib(M4, A4, 65);
  steps(M4, 1, I.UP); steps(M4, 10);
  const ev4 = steps(M4, 45, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(A4.knbVib, 35);
  assert.ok(hits(ev4).some(e => e.mv === 'knbAirRing' && e.dmg === 36));
  assert.ok(hits(ev4).some(e => e.mv === 'knbEcho' && e.dmg === 18), 'JS 2º harmônico');
});

test('Mão no Bronze (SB): recusado com < 20; com >= 20 cura round(knbVib * 0.5) até hpMax, zera knbVib e afasta por 24', () => {
  const M0 = match('storm', 150), A0 = M0.fighters[0];
  setVib(M0, A0, 19);
  const ev0 = steps(M0, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(!ev0.some(e => e.type === 'move' && e.id === 'SB'), 'recusou SB abaixo de 20');

  // Cura exata round(73 * 0.5) = 37 e pulso de 24
  const M1 = match('storm', 135), A1 = M1.fighters[0];
  A1.hp = A1.hpMax - 100; A1.knbHp = A1.hp;
  setVib(M1, A1, 73);
  const hpBefore = A1.hp;
  const ev1 = steps(M1, 35, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev1.some(e => e.type === 'move' && e.id === 'SB'), 'saiu SB');
  assert.equal(A1.hp - hpBefore, 37, 'curou round(73 * 0.5) = 37');
  assert.equal(A1.knbVib, 0, 'zerou knbVib');
  assert.ok(hits(ev1).some(e => e.mv === 'SB' && e.dmg === 24), 'pulso defensivo de 24');
  assert.equal(C.moves.SB.cd, 180);

  // Teto em hpMax
  const M2 = match('storm', 300), A2 = M2.fighters[0];
  A2.hp = A2.hpMax - 12; A2.knbHp = A2.hp;
  setVib(M2, A2, 100);
  steps(M2, 20, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(A2.hp, A2.hpMax, 'limitado a hpMax');
  assert.equal(A2.knbVib, 0);
});

test('Queda do Sino (JSD) quica no impacto e Jugo Ascendente (SU) é invulnerável nos quadros 1 a 6', () => {
  assert.equal(C.moves.SU.inv.join(','), '1,6');
  const M = match('storm', 500), A = M.fighters[0];
  steps(M, 1, I.UP); steps(M, 12);
  let bounced = false;
  steps(M, 42, i => {
    if (A.st === 'air' && A.vy < -300 && A.y > -65 && i > 4) bounced = true;
    return i === 0 ? I.SPECIAL | I.DOWN : 0;
  });
  assert.ok(bounced, 'JSD quicou');
});

test('golpes carregados (chargeLv === 2): H, HF e HD somam +14 knbVib, quebram guarda (g 78, wb/gb, stop 12) e SN dispara Mandala Acústica Real 2x', () => {
  for (const [id, bits, dist, expDmg, prop] of [
    ['H', I.HEAVY, 140, 102, 'wb'],
    ['HF', I.HEAVY | I.RIGHT, 200, 108, 'wb'],
    ['HD', I.HEAVY | I.DOWN, 140, 108, 'gb'],
  ]) {
    const ch = C.moves[id].charge, hCh = C.moves[id].hits[0].ch;
    assert.ok(ch && ch.min === 16 && ch.max === 42 && ch.btn === I.HEAVY, `${id} charge cfg`);
    assert.equal(hCh.g, 78, `${id} g 78`);
    assert.equal(hCh.stop, 12, `${id} stop 12`);
    assert.equal(hCh.big, 2, `${id} big 2`);
    assert.equal(hCh[prop], true, `${id} ${prop}`);

    const M = match('storm', dist), [A] = M.fighters;
    const ev = steps(M, 75, i => (i < 55 ? bits : 0));
    assert.ok(ev.some(e => e.type === 'chargeRelease' && e.lv === 2), `${id} chargeRelease lv 2`);
    assert.ok(ev.some(e => e.type === 'knbChargeMax' && e.mv === id), `${id} knbChargeMax`);
    const hit = hits(ev).find(e => e.mv === id);
    assert.ok(hit && hit.dmg === expDmg, `${id} dano carregado ${hit && hit.dmg} === ${expDmg}`);
    assert.equal(A.knbVib, 22, `${id}: +14 da carga lv 2 + 8 do pesado = 22`);
  }

  // SN carregado até o limite dispara PROJ.knbGrandRing que acerta 2 vezes!
  const snCh = C.moves.SN.charge;
  assert.ok(snCh && snCh.at === 7 && snCh.min === 14 && snCh.max === 36 && snCh.btn === I.SPECIAL);
  const M2 = match('storm', 300), B2 = M2.fighters[1];
  B2.hp = B2.hpMax = 2000;
  const ev2 = steps(M2, 85, i => (i < 46 ? I.SPECIAL : 0));
  assert.ok(ev2.some(e => e.type === 'chargeRelease' && e.lv === 2), 'SN chargeRelease lv 2');
  const gHits = hits(ev2).filter(e => e.mv === 'knbGrandRing');
  assert.equal(gHits.length, 2, 'Mandala Acústica Real acertou 2 vezes');
});

// ---------- Dez combos fluidos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };

function runFluid(p2, dist, first, vib = 0) {
  const M = S.createMatch({ p1: 'kane', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  if (vib) setVib(M, A, vib);
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let seen = false, n = 0, x0 = 0;
  for (let i = 0; i < 230; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
    if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
    if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
  }
  return { seen, n, flipped: Math.sign(B.x - A.x) !== x0 };
}

test('os dez combos fluidos conectam 3+ acertos contra storm e monk a 90 e 110; LCB e KCB trocam de lado', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const first in FIN) {
        const r = runFluid(p2, dist, first);
        if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' hits' : 'não saiu'}`);
        else if ((first === 'LB' || first === 'KB') && !r.flipped) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
        const mv = C.moves[FIN[first]];
        assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
        assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]} big >= 2`);
      }
    }
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: dano nas faixas de referência (leve 110–135, chute 125–150) e íntegros com Vibração alta', () => {
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.reduce((s, h) => s + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
    const r = runFluid('storm', 100, first, 85);
    assert.ok(r.seen && r.n >= 3, `${FIN[first]} com Sino Dobrado`);
  }
});

// ---------- Supremo em 3 Atos ----------
test('supremo Meia-Noite na Fundição em 3 atos: >= 270 base (276), até +30 pela Vibração (306), salto acima das nuvens e zera knbVib', () => {
  const runSuper = vib => {
    const M = match('storm', 200), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    if (vib) setVib(M, A, vib);
    let cine = false, minAy = 0;
    const cineEvs = new Set();
    for (let i = 0; i < 600; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) {
        cine = true;
        minAy = Math.min(minAy, A.y);
        for (const e of M.events) if (e.type === 'cinefx') cineEvs.add(e.name);
      }
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'entrou na cinemática');
    // Confirma os 3 atos: Ato 1 (knbXDrop), Ato 2 (knbXToll1 + knbXToll2), Ato 3 (knbXSkyLeap acima das nuvens + knbXShatter)
    for (const req of ['knbXDrop', 'knbXToll1', 'knbXToll2', 'knbXSkyLeap', 'knbXShatter']) {
      assert.ok(cineEvs.has(req), `evento do supremo ausente: ${req}`);
    }
    assert.ok(minAy < -300, `Ato 3: Kane saltou acima das nuvens sobre o ryūzu (${minAy})`);
    return { dmg: 3000 - B.hp, endVib: A.knbVib };
  };
  const base = runSuper(0);
  assert.equal(base.dmg, 276, `dano base ${base.dmg} >= 270`);
  assert.equal(base.endVib, 0);

  const full = runSuper(100);
  assert.equal(full.dmg, 306, `dano com 100 de Vibração: ${full.dmg}`);
  assert.equal(full.endVib, 0);
});

// ---------- Rounds, espelho, determinismo, IA e Palco Vivo ----------
test('round novo reinicia knbVib em 0', () => {
  const M = S.createMatch({ p1: 'kane', p2: 'storm', seed: 7 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, maxVib = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    maxVib = Math.max(maxVib, A.knbVib || 0);
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(A.knbVib, 0);
      assert.equal(A.knbMuteT, 0);
      checked++;
    }
  }
  assert.equal(checked, 1);
  assert.ok(maxVib > 0, 'acumulou Vibração no round 1');
});

test('espelho kane × kane: estados independentes sem interferência', () => {
  const r = playMatch(S, { p1: 'kane', p2: 'kane', seed: 17 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.knbVib >= 0 && F.knbVib <= 100);

  const M = match('kane', 135, 'kane'), [A, B] = M.fighters;
  const hpB = B.hp;
  steps(M, 35, i => (i === 0 ? I.HEAVY : 0));
  const lost = hpB - B.hp;
  assert.equal(A.knbVib, 8, 'atacante ganhou +8');
  assert.ok(near(B.knbVib, Math.min(28, lost * 0.45), 0.05), 'defensor ganhou lost * 0.45');
});

function vibTrace(p1, p2, seed) {
  const out = [];
  const r = playMatch(S, {
    p1, p2, seed,
    onFrame: M => { for (const F of M.fighters) if (F.knbVib !== undefined) out.push(Math.round(F.knbVib * 1000)); },
  });
  return { r, out };
}

test('determinismo e simetria nos dois slots (0 e 1)', () => {
  const a = vibTrace('kane', 'tide', 23), b = vibTrace('kane', 'tide', 23);
  assert.equal(a.r.frames, b.r.frames);
  assert.deepEqual(a.r.wins, b.r.wins);
  assert.deepEqual(a.out, b.out);

  const c = vibTrace('monk', 'kane', 29), d = vibTrace('monk', 'kane', 29);
  assert.equal(c.r.frames, d.r.frames);
  assert.deepEqual(c.out, d.out);

  // Mesma sequência roteirizada no slot 0 e no slot 1 produz a mesma curva de knbVib
  const simSlot = slot => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'kane', p2: slot ? 'kane' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? 110 : -110; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    const trace = [];
    for (let i = 0; i < 80; i++) {
      const bits = i === 0 ? I.SPECIAL | I.DOWN : i === 40 ? I.HEAVY : 0;
      S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
      trace.push(Math.round(A.knbVib * 1000));
    }
    return trace;
  };
  assert.deepEqual(simSlot(0), simSlot(1));
});

test('IA usa a mecânica da Vibração do Bronze em lutas reais', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'kane', p2: ['ronin', 'storm', 'monk'][k % 3],
      s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 9 + k * 11,
      onFrame: M => {
        for (const e of M.events) {
          const key = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type;
          if (/^(knb|mv:)/.test(key)) seen[key] = (seen[key] || 0) + 1;
        }
      },
    });
  }
  assert.ok(seen.knbResReady > 0 || seen.knbResonance > 0, 'ativou Ressonância');
  assert.ok(seen['mv:SD'] > 0 || seen['mv:SB'] > 0, 'usou Tocar o Bronze ou Mão no Bronze');
  assert.ok(seen['mv:SN'] > 0 || seen['mv:SF'] > 0 || seen['mv:SU'] > 0, 'usou especiais ofensivos');
});

for (const rule of ['pvvList', 'pvvTide', 'pvvBreak']) {
  test(`partida completa com a regra ${rule} termina sem erro e sem NaN`, () => {
    const M = S.createMatch({ p1: 'kane', p2: 'monk', seed: 37, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'chaotic', 7)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const F of M.fighters) {
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp), `quadro ${f}`);
        if (F.knbVib !== undefined) assert.ok(Number.isFinite(F.knbVib), `knbVib quadro ${f}`);
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
  });
}

// ---------- Auditoria de SFX, FX, pureza da simulação, vista 4.5 e Puppet ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['kane', 'kane-special', 'kane-plus', 'kane-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['kane', 'kane-spells', 'kane-combo', 'kane-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['kane-rig', 'kane', 'kane-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-kane.js');

test('todos os sons, impactos, mvfx, eventos, projéteis e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(knb\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  }
  for (const n of ['knbBell', 'knbDeep', 'knbRam', 'knbMute', 'knbEcho', 'knbHeavy', 'knbRope', 'knbXDrop', 'knbXToll', 'knbXCrack']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ausente: ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(knb\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\b`).test(FX_SRC), `impacto ausente: ${n}`);
  }
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(knb\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(knb\w+)', o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `mvfx ausente: ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(knb\w+)'/g)) {
    assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  }
  for (const id of ['knbRing', 'knbGrandRing', 'knbAirRing', 'knbEcho']) {
    assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `draw de projétil ausente: ${id}`);
  }
  const comboFxds = [
    'knbComboShumoku', 'knbComboGates', 'knbComboMold', 'knbComboBelfry', 'knbComboPendulum',
    'knbComboCymatics', 'knbComboRoller', 'knbComboInvertedBell', 'knbComboPulley', 'knbComboCarillon',
  ];
  assert.equal(new Set(comboFxds).size, 10);
  for (const fxd of comboFxds.concat([
    'knbChargePhantomBell', 'knbChargeMandalas', 'knbShumokuStrike',
    'knbRamDragon', 'knbSelfBellWaves', 'knbBelfryPillar', 'knbGoldenPalmSeal', 'knbAirMandalaCast', 'knbDiveBellShell', 'knbBellCrater',
    'knbXScene', 'knbXBellDome', 'knbXGiantShumoku', 'knbXScreenMandala', 'knbXCloudBank', 'knbXBellShards',
  ])) {
    assert.ok(FX_SRC.includes(`FXD.${fxd} =`), `FXD ausente: ${fxd}`);
  }
  assert.ok(/Kairos\.defineKind\('knbBronze'/.test(FX_SRC), 'Kairos.defineKind knbBronze');
  for (const n of ['fid.knbSettle', 'fid.knbHum', 'knbRise', 'knbApex', 'knbFall', 'knbBrake', 'knbAlert']) {
    assert.ok(C.anims[n] || C.lib[n], `animação/pose ausente: ${n}`);
  }
});

test('pureza da simulação: sem Math.random, DOM nem estado de apresentação', () => {
  const src = (MOVE_SRC + read('src/fighters/kane.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) {
    assert.ok(!src.includes(bad), `proibido na simulação: ${bad}`);
  }
});

test('todos os sons SFX.knb* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('knb'));
  assert.ok(names.length >= 10, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- Vista 4.5 e Desenho em Canvas Mock (incluindo Puppet sem env.M) ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const others = CRUCIBLE_IDS.filter(x => x !== 'kane');
  const alien = new RegExp(`fighters/draw-(${others.join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...crucibleFiles('kane'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'kane-view.js' });
  K.buildRoster();
  return K;
}

function mockCanvas2D() {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {},
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); },
    quadraticCurveTo(a, b, c, d) { check(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); },
    ellipse(x, y, rx, ry, rot, a0, a1) { check(x, y, rx, ry, rot, a0, a1); assert.ok(rx >= 0 && ry >= 0); },
    rect(x, y, w, h) { check(x, y, w, h); }, fillRect(x, y, w, h) { check(x, y, w, h); }, strokeRect(x, y, w, h) { check(x, y, w, h); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, transform(a, b, c, d, e, f) { check(a, b, c, d, e, f); }, setTransform(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); },
    createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }; },
    canvas: { width: 1280, height: 720 },
    fillText(t, x, y) { check(x, y); void t; }, strokeText(t, x, y) { check(x, y); void t; },
    measureText() { return { width: 40 }; },
  };
}

function checkFiniteView(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j}`);
  }
  const ex = view.extra;
  assert.ok(ex && Number.isFinite(ex.bellAng) && Number.isFinite(ex.ringAng), `${label}: pêndulos`);
  for (const r of [ex.ropeA, ex.ropeB]) {
    if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  }
  for (const cl of view.cloths || []) {
    if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: cloth`);
  }
  assert.equal(ex.clothResets, 0, `${label}: clothResets`);
}

test('vista 4.5 + Puppet (env.M === null) + partida inteira desenham sem NaN e sem disparar panos', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.kane, 'MOTION45.kane registrado');
  const ctx2d = mockCanvas2D();

  // Puppet de seleção (sem F.ib, env.M === null)
  const puppetF = { char: 'kane', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45);
  for (let i = 0; i < 45; i++) {
    pView.step(puppetF, false);
    K.drawShadow(ctx2d, pView.S);
    K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null });
  }
  checkFiniteView(pView, 'Puppet');

  // Partida inteira com todas as faixas de Vibração e HUD desenhado
  const M = K.createMatch({ p1: 'kane', p2: 'storm', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 7), K.createAI(1, 'chaotic', 7)];
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    if (f === 300) M.fighters[0].knbVib = 45;
    if (f === 600) M.fighters[0].knbVib = 85;
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 15 === 0) {
      checkFiniteView(vs[0], `f${f}`);
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      K.CHARS.kane.look.hudDraw(ctx2d, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(K.CHARS.kane.look.hudLabel(M, M.fighters[0]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

for (const id of ['H', 'HF', 'SN', 'SF', 'LCF']) {
  test(`vista 4.5: ${id} mantém a pose exata das hitboxes nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'kane', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.kane.moves[id], A = K.CHARS.kane.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 25; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf} canal ${k}`);
      }
      checkFiniteView(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a);
  });
}
