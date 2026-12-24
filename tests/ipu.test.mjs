// Testes do Ipupiara, o Afogador da Costa: o Afogamento (Ar do rival, bolha de 240/150/90 que renova sem acumular,
// 14 por segundo com bolha e 28 com o Fôlego Fundo, estouro por tempo, por golpe nele e pelo supremo do rival, volta de
// 9 por segundo depois de 60 quadros, estamina 40% mais lenta com Ar até 40, afogado tonto 100 quadros, Ar em 60 e 180
// quadros sem bolha, nunca tira vida), a recusa, cada especial e agarrão, os dez combos fluidos, o supremo Fundo do Mar,
// round novo, espelho, determinismo nos dois lados, IA, partidas nos três cenários novos com a regra ligada, os nomes de
// som/efeito/evento que ninguém confere e a vista 4.5.
// Rodar: node --test tests/ipu.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadOcean, oceanFiles, OCEAN_IDS, OCEAN_RULES } from './ocean-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadOcean('ipu');
const I = S.IN;
const C = S.CHARS.ipu;

function match(p2 = 'storm', dist = 200, p1 = 'ipu', opts = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 3, skipIntro: true }, opts));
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
const press = bits => i => (i === 0 ? bits : 0);
// o Abraço completo (agarra parado, a 160): devolve o fim da cinemática
function hug(p2 = 'storm') {
  const M = match(p2, 160), [A, B] = M.fighters;
  const ev = steps(M, 130, press(I.SPECIAL | I.RIGHT));
  return { M, A, B, ev };
}

test('identidade: motor 4.5, kit completo, frases nos especiais, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Ipupiara, o Afogador da Costa');
  assert.equal(C.short, 'IPUPIARA');
  assert.equal(C.glyph, '溺');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 1180); // ficha: 1100; +80 no ajuste fino do equilíbrio
  assert.equal(C.stats.weight, 1.35);
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(C.look.accent, '#7fc4d6');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-ipu-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /IPU_MANE_N = 7\b/, 'crina: 7 cordas');
  assert.match(rig, /new PhysRope\(IPU_MANE_NODES,/);
  assert.match(rig, /IPU_WHISKER_N = 6\b/, 'bigodes: 6 fios com mola');
  assert.match(rig, /ipuBellyStep/, 'papo e barriga: mola de gordura');
  assert.ok(C.look.cloth && C.look.cloth.some(c => c.type === 'strip'), 'rede de pesca: pano pequeno');
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-ipu-motion.js', import.meta.url), 'utf8'), /defineMotion\('ipu', \{/);
});

// ---------- o Afogamento ----------
test('Ar: começa em 100, sem bolha; guardado no Ipupiara', () => {
  const M = match(), [A] = M.fighters;
  assert.equal(A.ipuAir, 100);
  assert.equal(A.ipuBubT, 0);
  assert.equal(A.ipuLock, 0);
});

test('bolha: agarrão põe 240, Golfada 150, golpe marcado 90', () => {
  const h = hug();
  const on = h.ev.find(e => e.type === 'ipuBubbleOn');
  assert.ok(on, 'abraço pôs a bolha');
  assert.equal(on.t, 240);
  assert.equal(on.slot, 1, 'o evento sai na cabeça do rival');
  const M = match('storm', 420);
  const ev = steps(M, 80, press(I.SPECIAL));
  assert.equal(ev.find(e => e.type === 'ipuBubbleOn').t, 150);
  const M2 = match('storm', 150);
  const ev2 = steps(M2, 40, press(I.HEAVY));
  assert.ok(hits(ev2).some(e => e.mv === 'H'));
  assert.equal(ev2.find(e => e.type === 'ipuBubbleOn').t, 90);
});

test('bolha nova renova o tempo e não acumula', () => {
  const M = match('storm', 150), [A, B] = M.fighters;
  steps(M, 40, press(I.HEAVY));
  assert.ok(A.ipuBubT > 0);
  steps(M, 30);
  const left = A.ipuBubT;
  assert.ok(left < 90 && left > 0);
  B.x = A.x + 150; B.st = 'idle'; B.y = 0;
  steps(M, 40, press(I.HEAVY));
  assert.ok(A.ipuBubT <= 90, `não acumula: ${A.ipuBubT}`);
  assert.ok(A.ipuBubT > left - 40, 'renovou');
});

test('com bolha o Ar desce 14 por segundo; com o Fôlego Fundo, 28', () => {
  const M = match('storm', 600), [A] = M.fighters;
  A.ipuBubT = 200; A.ipuAir = 100;
  steps(M, 60);
  assert.ok(near(100 - A.ipuAir, 14, 0.3), `normal ${100 - A.ipuAir}`);
  const M2 = match('storm', 600), [A2] = M2.fighters;
  A2.ipuBubT = 200; A2.ipuBubDeep = 1; A2.ipuAir = 100;
  steps(M2, 60);
  assert.ok(near(100 - A2.ipuAir, 28, 0.5), `fundo ${100 - A2.ipuAir}`);
  // uma bolha só não afoga: de cheio a zero são cerca de 7 segundos de bolha
  assert.ok(240 / 60 * 14 < 100);
});

test('a bolha estoura quando o tempo acaba', () => {
  const M = match('storm', 600), [A] = M.fighters;
  A.ipuBubT = 30;
  const ev = steps(M, 40);
  const pop = ev.find(e => e.type === 'ipuBubblePop');
  assert.ok(pop && pop.why === 'time');
  assert.equal(A.ipuBubT, 0);
});

test('a bolha estoura quando o rival acerta o Ipupiara', () => {
  const M = match('storm', 120), [A] = M.fighters;
  A.ipuBubT = 200;
  const ev = steps(M, 30, 0, press(I.LIGHT));
  assert.ok(hits(ev, 1).length > 0, 'o rival acertou');
  const pop = ev.find(e => e.type === 'ipuBubblePop');
  assert.ok(pop && pop.why === 'hit');
  // bloqueado não estoura
  const M2 = match('storm', 120), [A2] = M2.fighters;
  A2.ipuBubT = 200;
  const ev2 = steps(M2, 30, I.BLOCK, press(I.LIGHT));
  assert.ok(!ev2.some(e => e.type === 'ipuBubblePop'));
});

test('a bolha estoura quando o rival usa o supremo', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  A.ipuBubT = 300; B.meter = 100;
  const ev = steps(M, 60, 0, press(I.SUPER));
  const pop = ev.find(e => e.type === 'ipuBubblePop');
  assert.ok(pop && pop.why === 'super', JSON.stringify(pop));
});

test('a bolha estoura com o desgaste da defesa (chip): o golpe defendido que tira vida dele também conta', () => {
  const M = match('ipu', 120), [A] = M.fighters;
  A.ipuBubT = 200;
  const ev = steps(M, 40, I.BLOCK | I.LEFT, press(I.HEAVY | I.DOWN));
  assert.ok(ev.some(e => e.type === 'block' || (e.type === 'hit' && e.slot === 1)) || A.hp < A.hpMax, 'o rival bateu');
  assert.ok(A.hp < A.hpMax, 'tirou vida pela defesa');
  const pop = ev.find(e => e.type === 'ipuBubblePop' && e.by === 0);
  assert.ok(pop && pop.why === 'chip', JSON.stringify(pop));
});

test('troca (os dois acertam no mesmo quadro): a bolha tem o mesmo destino com ele no slot 0 e no slot 1', () => {
  // o atraso do rival sai dos dados: os dois golpes ficam ativos no mesmo quadro mesmo se a partida de um deles mudar
  // (o leve da Tempestade refeita sai no 6, saía no 7)
  const trade = (slot, foe = 'storm', fb = I.LIGHT, dist = 120) => {
    const d = C.moves.HD.hits[0].f - S.CHARS[foe].moves[fb === I.KICK ? 'K' : 'L1'].hits[0].f;
    const M = S.createMatch({ p1: slot ? foe : 'ipu', p2: slot ? 'ipu' : foe, seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? dist / 2 : -dist / 2; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face; S.stepMatch(M, [0, 0]);
    // com o Fôlego Fundo guardado e o Ar pela metade: a troca não pode gastar o fôlego nem zerar a espera do Ar
    A.ipuDeep = 1; A.ipuAir = 50; A.ipuDryT = 0;
    const out = { hitF: {}, ev: [] };
    for (let i = 0; i < 140; i++) {
      const a = i === 0 ? I.HEAVY | I.DOWN : 0, b = i === d ? fb : 0;
      S.stepMatch(M, slot ? [b, a] : [a, b]);
      for (const e of M.events) {
        if (e.type === 'hit') out.hitF[e.slot === slot ? 'ipu' : 'foe'] ??= i;
        if (e.type.startsWith('ipuBubble') || e.type === 'ipuNoBubble') out.ev.push(i + ':' + e.type);
      }
      if (i === 29) out.bub = A.ipuBubT;
    }
    Object.assign(out, { deep: A.ipuDeep, air: A.ipuAir.toFixed(3), dry: A.ipuDryT });
    return out;
  };
  const r0 = trade(0), r1 = trade(1);
  assert.ok(Number.isInteger(r0.hitF.ipu), 'o Caldo acertou');
  assert.equal(r0.hitF.ipu, r0.hitF.foe, 'é troca de verdade');
  assert.equal(r0.bub, 0, 'o golpe nele vence a bolha');
  assert.deepEqual(r0, r1, 'slot 0 e slot 1 terminam iguais (bolha, fôlego, Ar, espera e eventos)');
  assert.equal(r0.deep, 1, 'o Fôlego Fundo guardado não se gasta numa bolha que não entrou');
  assert.ok(!r0.ev.some(e => e.endsWith('ipuBubbleOn') || e.endsWith('ipuBubblePop')), r0.ev.join(' '));
  // a mesma troca contra outros rivais e alcances (Caldo × leve do monk a 160, Caldo × chute do ninja a 100)
  for (const [foe, fb, dist] of [['monk', I.LIGHT, 160], ['ninja', I.KICK, 100]]) {
    const q0 = trade(0, foe, fb, dist), q1 = trade(1, foe, fb, dist);
    assert.equal(q0.hitF.ipu, q0.hitF.foe, `${foe}: é troca de verdade`);
    assert.deepEqual(q0, q1, `${foe}: slot 0 e slot 1 terminam iguais`);
    assert.equal(q0.deep, 1, `${foe}: o Fôlego Fundo fica guardado`);
    assert.equal(q0.air, r0.air, `${foe}: o Ar do rival segue igual ao da troca com a storm`);
  }
  // espelho: os dois dão o Caldo no mesmo quadro — nenhum dos dois fica com a bolha
  const M = match('ipu', 120), [A, B] = M.fighters;
  steps(M, 30, press(I.HEAVY | I.DOWN), press(I.HEAVY | I.DOWN));
  assert.equal(A.ipuBubT, B.ipuBubT);
});

test('sem bolha: o Ar espera 60 quadros e volta 9 por segundo', () => {
  const M = match('storm', 600), [A] = M.fighters;
  A.ipuAir = 50; A.ipuDryT = 0;
  steps(M, 58);
  assert.ok(near(A.ipuAir, 50, 0.01), `esperou ${A.ipuAir}`);
  steps(M, 62);
  assert.ok(near(A.ipuAir - 50, 9, 0.4), `voltou ${A.ipuAir - 50}`);
});

test('Ar em 40 ou menos: a estamina de defesa do rival volta 40% mais devagar (FALTA DE AR)', () => {
  const regen = (air) => {
    const M = match('storm', 600), [A, B] = M.fighters;
    A.ipuAir = air; A.ipuDryT = -9999; B.stamina = 40; B.stamT = 99;
    const ev = steps(M, 100);
    return { d: B.stamina - 40, ev };
  };
  const full = regen(100), low = regen(30);
  assert.ok(near(low.d / full.d, 0.6, 0.03), `${low.d} x ${full.d}`);
  assert.ok(low.ev.some(e => e.type === 'ipuAirLow'));
});

test('Ar em zero: AFOGADO — tonto 100 quadros, a bolha estoura, Ar volta a 60 e 180 quadros sem bolha', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
  A.ipuBubT = 200; A.ipuAir = 1;
  const hp0 = B.hp;
  const ev = steps(M, 12);
  assert.ok(ev.some(e => e.type === 'ipuBubblePop' && e.why === 'drown'));
  const dr = ev.find(e => e.type === 'ipuDrown');
  assert.ok(dr, 'afogou');
  assert.equal(B.st, 'gbreak');
  assert.equal(B.anim, 'ipuDrowned');
  assert.equal(B.stunT, 100);
  assert.equal(A.ipuAir, 60);
  assert.ok(A.ipuLock > 160);
  assert.equal(B.hp, hp0, 'o Afogamento não tira vida');
  // tonto: o abraço entra de graça
  steps(M, 1, I.RIGHT);
  const ev2 = steps(M, 130, press(I.SPECIAL | I.RIGHT));
  assert.ok(ev2.some(e => e.type === 'cineStart' && e.id === 'ipuHug'), 'abraçou o afogado');
  // nos 180 quadros, nenhuma bolha nova
  assert.ok(ev2.some(e => e.type === 'ipuNoBubble'), 'recusou a bolha');
  assert.equal(A.ipuBubT, 0);
});

test('afogar espera o rival estar de pé (não entra no meio de um combo nem no ar)', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
  B.y = -200; B.vy = 0; B.st = 'air'; B.anim = 'fall';
  A.ipuBubT = 100; A.ipuAir = 0.1;
  const ev = steps(M, 2);
  assert.ok(!ev.some(e => e.type === 'ipuDrown'));
  assert.ok(A.ipuDrownP);
  const ev2 = steps(M, 60);
  assert.ok(ev2.some(e => e.type === 'ipuDrown'), 'afogou ao pousar');
});

test('recusa: Fôlego Fundo já guardado não inspira de novo, avisa e não vira Golfada', () => {
  const M = match('storm', 500), [A] = M.fighters;
  A.ipuDeep = 1;
  const ev = steps(M, 20, i => (i < 3 ? I.LEFT : 0) | (i === 1 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'ipuDeepFull'));
  assert.notEqual(A.mv, 'SB');
  assert.ok(!ev.some(e => e.type === 'proj'), 'não cuspiu');
});

// ---------- especiais ----------
test('Golfada: globo lento, 20 de dano, vira bolha de 150', () => {
  const M = match('storm', 420);
  const ev = steps(M, 90, press(I.SPECIAL));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'ipuGlob'));
  const h = hits(ev).find(e => e.mv === 'ipuGlob');
  assert.ok(h);
  assert.equal(h.dmg, 20);
  assert.equal(C.moves.SN.proj[0][1], 'ipuGlob');
  assert.ok(S.PROJ.ipuGlob.init && Math.abs(420) > 0);
});

test('Abraço: dois passos e pega (não se defende), três apertos de 18 e solta com bolha de 240', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  const ev = steps(M, 140, press(I.SPECIAL | I.RIGHT), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'ipuHug'), 'pegou mesmo bloqueando');
  const sq = ev.filter(e => e.type === 'cineHit' && e.dmg === 18).length + ev.filter(e => e.type === 'cineFinal').length;
  assert.equal(sq, 3, 'três apertos');
  assert.equal(ev.find(e => e.type === 'ipuBubbleOn').t, 240);
  void A; void B;
  // não pega quem está no ar
  const M2 = match('storm', 200);
  const ev2 = steps(M2, 40, i => (i === 4 ? I.SPECIAL | I.RIGHT : 0), i => (i === 0 ? I.UP : 0));
  assert.ok(!ev2.some(e => e.type === 'cineStart'), 'pulou e escapou');
});

test('Puxar para o Raso: pega pelos tornozelos, derruba e deixa a bolha de 240', () => {
  const M = match('storm', 150);
  const ev = steps(M, 130, press(I.SPECIAL | I.DOWN));
  assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'ipuAnkle'));
  assert.equal(ev.find(e => e.type === 'ipuBubbleOn').t, 240);
});

test('Arrancar do Ar: acerto normal no ar, leva o rival até o chão e põe a bolha de 150', () => {
  const M = match('storm', 190), [A, B] = M.fighters;
  steps(M, 8, 0, I.UP | I.LEFT); steps(M, 3);
  const ev = steps(M, 40, press(I.SPECIAL | I.UP));
  const h = hits(ev).filter(e => e.mv === 'SU');
  assert.ok(h.length >= 1, 'anti-aéreo');
  assert.ok(!C.moves.SU.hits.some(x => x.grab), 'não é grab');
  assert.equal(ev.find(e => e.type === 'ipuBubbleOn').t, 150);
  assert.ok(h.length >= 2 || B.y > -60, 'trouxe para o chão');
  void A;
});

test('Fôlego Fundo: completo, a próxima bolha drena o dobro; interrompido, nada', () => {
  const M = match('storm', 600), [A] = M.fighters;
  const ev = steps(M, 70, press(I.SPECIAL | I.LEFT));
  assert.ok(ev.some(e => e.type === 'ipuDeepReady'));
  assert.equal(A.ipuDeep, 1);
  const M2 = match('storm', 130), [A2] = M2.fighters;
  steps(M2, 70, press(I.SPECIAL | I.LEFT), i => (i === 20 ? I.HEAVY : 0));
  assert.equal(A2.ipuDeep, 0, 'apanhou no meio');
  // a bolha seguinte drena o dobro até estourar
  const M3 = match('storm', 150), [A3] = M3.fighters;
  A3.ipuDeep = 1;
  steps(M3, 40, press(I.HEAVY));
  assert.equal(A3.ipuBubDeep, 1);
  assert.equal(A3.ipuDeep, 0);
});

test('Caldo (↓ pesado): golpe alto de 70, quica e deixa a bolha; Mão na Nuca (← pesado) troca de lado', () => {
  const M = match('storm', 160);
  const ev = steps(M, 60, press(I.HEAVY | I.DOWN));
  const h = hits(ev).find(e => e.mv === 'HD');
  assert.ok(h && h.dmg === 70 && h.h === 'high');
  assert.ok(ev.some(e => e.type === 'groundBounce'));
  assert.ok(ev.some(e => e.type === 'ipuBubbleOn'));
  const M2 = match('storm', 110), [A2, B2] = M2.fighters;
  const s0 = Math.sign(B2.x - A2.x);
  const ev2 = steps(M2, 90, press(I.HEAVY | I.LEFT));
  assert.ok(ev2.some(e => e.type === 'cineStart' && e.id === 'ipuNape'));
  assert.equal(Math.sign(B2.x - A2.x), -s0, 'trocou de lado');
  const nb = ev2.find(e => e.type === 'ipuBubbleOn');
  assert.ok(nb && nb.t === 240 && nb.why === 'grab', 'a Mão na Nuca é agarrão: bolha de 240');
});

test('no ar: Mergulho de Foca desliza de barriga; Peso Morto cai sentado e a onda acerta dos dois lados', () => {
  const M = match('storm', 170);
  steps(M, 6, I.UP | I.RIGHT); steps(M, 5);
  const ev = steps(M, 40, press(I.SPECIAL));
  assert.ok(hits(ev).some(e => e.mv === 'JS'));
  for (const side of [1, -1]) {
    const M2 = match('storm', 200), [A2, B2] = M2.fighters;
    steps(M2, 1, I.UP); steps(M2, 14);
    B2.x = A2.x + side * 110;
    const ev2 = steps(M2, 40, press(I.SPECIAL | I.DOWN));
    assert.ok(ev2.some(e => e.type === 'proj' && e.ptype === 'ipuSeatWave'));
    assert.ok(hits(ev2).some(e => e.mv === 'ipuSeatWave' || e.mv === 'JSD'), `lado ${side}`);
  }
});

// ---------- combos ----------
test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'ipu', p2, seed: 3, skipIntro: true });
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

test('supremo cancelado de um golpe que acertou pega (o rival apanhando): a barra não se perde à toa', () => {
  for (const [mv, bits] of [['L1', I.LIGHT], ['K', I.KICK], ['H', I.HEAVY], ['HF', I.HEAVY | I.RIGHT]]) {
    const M = match('storm', 110), [A, B] = M.fighters;
    A.meter = 100;
    let hit = false, sent = false, cine = false, st = null;
    for (let i = 0; i < 160 && !cine; i++) {
      let inp = i === 0 ? bits : 0;
      if (hit && !sent) { inp = I.SUPER; sent = true; st = B.st; }
      S.stepMatch(M, [inp, 0]);
      for (const e of M.events) { if (e.type === 'hit' && e.slot === 0 && e.mv === mv) hit = true; if (e.type === 'cineStart' && e.id === 'ipuDeep') cine = true; }
    }
    assert.ok(cine, `${mv} > X (rival em ${st})`);
  }
  // e no fim de um combo fluido
  const M = match('storm', 110), [A] = M.fighters;
  A.meter = 100;
  let cine = false, lc = 0, sent = false;
  for (let i = 0; i < 260 && !cine; i++) {
    let inp = i % 3 === 0 && lc === 0 ? I.LIGHT : 0;
    if (A.mv === 'LC' && A.mf >= 36 && !sent) { inp = I.SUPER; sent = true; }
    S.stepMatch(M, [inp, 0]);
    for (const e of M.events) { if (e.type === 'hit' && e.slot === 0 && e.mv === 'LC') lc++; if (e.type === 'cineStart' && e.id === 'ipuDeep') cine = true; }
  }
  assert.ok(lc >= 3 && cine, `Três Caldos > Fundo do Mar (${lc} acertos)`);
  // de longe continua agarrão: não se defende
  const M2 = match('storm', 200), [A2] = M2.fighters;
  A2.meter = 100;
  const ev2 = steps(M2, 60, press(I.SUPER), I.BLOCK);
  assert.ok(ev2.some(e => e.type === 'cineStart' && e.id === 'ipuDeep'), 'pegou quem defendia');
});

test('combos: o rival sempre termina perto; só o Arrasto arremessa contra a parede', () => {
  const FIN = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
  for (const id of FIN) {
    const last = C.moves[id].hits[C.moves[id].hits.length - 1];
    if (id === 'LCF') assert.ok(last.wb, 'LCF arremessa');
    else { assert.ok(!last.wb, `${id} não arremessa`); assert.ok(Math.abs(last.kb[0]) <= 620, `${id} empurra pouco`); }
  }
  // com bolha: LC, KCU e LCB
  for (const id of ['LC', 'KCU', 'LCB']) assert.ok(C.moves[id].hits.at(-1).bub, `${id} põe a bolha`);
  for (const id of ['H', 'HD']) assert.ok(C.moves[id].hits[0].bub, `${id} põe a bolha`);
});

// ---------- supremo ----------
function superRun(air) {
  const M = match('storm', 220), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100; A.ipuAir = air;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 560; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  return { M, A, B, cine, ev, dmg: 3000 - B.hp };
}
test('supremo Fundo do Mar: barra cheia, cinemática completa, 270 de dano e mais 0,5 por ponto de Ar que faltava', () => {
  const full = superRun(100), half = superRun(40), empty = superRun(0);
  assert.ok(full.cine, 'houve cinemática');
  assert.ok(full.dmg >= 250, `dano ${full.dmg}`);
  assert.equal(full.dmg, 270);
  assert.equal(half.dmg, 270 + 30);
  assert.equal(empty.dmg, 270 + 50, 'até 50');
  // depois: Ar do rival em 30, sem bolha
  assert.equal(full.A.ipuAir, 30);
  assert.equal(full.A.ipuBubT, 0);
  assert.ok(full.ev.some(e => e.type === 'cineFinal'));
  const M2 = match('storm', 220);
  steps(M2, 40, press(I.SUPER));
  assert.ok(!M2.cine, 'sem barra, nada');
});

// ---------- rounds, espelho, determinismo, IA ----------
test('round novo: Ar cheio, sem bolha, sem fôlego guardado', () => {
  const M = S.createMatch({ p1: 'ipu', p2: 'storm', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(A.ipuAir, 100);
      assert.equal(A.ipuBubT, 0);
      assert.equal(A.ipuDeep, 0);
      assert.equal(A.ipuLock, 0);
      checked++;
    }
  }
  assert.equal(checked, 1, 'não houve segundo round');
});

test('espelho: ipu contra ipu termina, cada um guarda o Ar do outro', () => {
  const r = playMatch(S, { p1: 'ipu', p2: 'ipu', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.ipuAir >= 0 && F.ipuAir <= 100);
  const M = match('ipu', 160), [A, B] = M.fighters;
  A.ipuBubT = 200; B.ipuAir = 70; B.ipuDryT = -999;
  steps(M, 60);
  assert.ok(A.ipuAir < 100 && near(B.ipuAir, 70, 0.01), 'cada um no seu');
});

test('determinismo: a mesma semente dá a mesma luta, com ele no slot 0 e no slot 1', () => {
  const a = playMatch(S, { p1: 'ipu', p2: 'tide', seed: 21 }), b = playMatch(S, { p1: 'ipu', p2: 'tide', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  const c = playMatch(S, { p1: 'monk', p2: 'ipu', seed: 22 }), d = playMatch(S, { p1: 'monk', p2: 'ipu', seed: 22 });
  assert.equal(c.frames, d.frames);
  assert.deepEqual(c.wins, d.wins);
});

test('o Afogamento é igual com ele no slot 0 ou no slot 1', () => {
  const run = (slot) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'ipu', p2: slot ? 'ipu' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? 80 : -80; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    const out = [];
    for (let i = 0; i < 520; i++) {
      const bits = i === 0 ? I.SPECIAL | (slot ? I.LEFT : I.RIGHT) : 0;
      S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
      out.push([Math.round(A.ipuAir * 100) / 100, A.ipuBubT, B.st, Math.round(B.stamina * 100) / 100]);
    }
    return out;
  };
  assert.deepEqual(run(0), run(1));
});

// o AFOGADO em si é cobrado no teste seguinte, em 30 partidas
test('a IA usa a mecânica: põe bolha, agarra e usa a Golfada ou deixa o rival sem ar', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'ipu', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'cineStart' ? 'cine:' + e.id : e.type === 'proj' ? e.ptype : e.type; if (/^(ipu|cine:ipu)/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.ipuBubbleOn > 0, 'põe bolha');
  assert.ok((seen['cine:ipuHug'] || 0) + (seen['cine:ipuAnkle'] || 0) + (seen['cine:ipuNape'] || 0) > 0, 'agarra');
  assert.ok(seen.ipuGlob > 0 || seen.ipuAirLow > 0, 'usa a Golfada ou deixa o rival sem ar');
});

test('a IA chega ao AFOGADO de verdade e cobra com um agarrão, com ele nos dois slots', () => {
  // 30 partidas: dez rivais, ele no slot 0 e no slot 1, os três estilos dele contra um rival agressivo
  const foes = ['storm', 'monk', 'ronin', 'hood', 'tide', 'destiny', 'lava', 'ninja', 'reaper', 'wind'];
  let drown = 0, payoff = 0, games = 0;
  for (let k = 0; k < 30; k++) {
    const foe = foes[k % foes.length], slot = k % 2, st = ['aggressive', 'defensive', 'chaotic'][k % 3];
    let last = -1, f = 0, got = 0;
    playMatch(S, {
      ...(slot ? { p1: foe, p2: 'ipu', s1: 'aggressive', s2: st } : { p1: 'ipu', p2: foe, s1: st, s2: 'aggressive' }), seed: 100 + k,
      onFrame: (M) => {
        f++;
        for (const e of M.events) {
          if (e.type === 'ipuDrown') { drown++; last = f; got = 1; }
          if (e.type === 'cineStart' && /^ipu(Hug|Ankle|Nape|Deep)$/.test(e.id) && last >= 0 && f - last < 110) { payoff++; last = -1; }
        }
      },
    });
    games += got;
  }
  assert.ok(games >= 8, `afogou em ${games} de 30 partidas (${drown} vezes)`);
  assert.ok(payoff >= 3, `cobrou ${payoff} afogamentos com agarrão`);
});

test('afogado não mexe na estamina de defesa do rival (a quebra de guarda do motor daria 60)', () => {
  for (const st0 of [100, 90]) {
    const M = match('storm', 260), [A, B] = M.fighters;
    A.ipuBubT = 200; A.ipuAir = 0.5; B.stamina = st0; B.stamT = 999;
    steps(M, 4);
    assert.equal(B.anim, 'ipuDrowned');
    steps(M, 110);
    assert.notEqual(B.st, 'gbreak');
    assert.ok(B.stamina >= Math.min(100, st0) - 0.5, `${st0} virou ${B.stamina}`);
  }
});

test('uma partida inteira em cada cenário novo com a regra ligada, sem erro e sem valor não finito', () => {
  for (const rule of OCEAN_RULES) {
    const M = S.createMatch({ p1: 'ipu', p2: 'monk', seed: 31, rule });
    assert.equal(M.ruleId, rule);
    const a = S.createAI(0, 'aggressive', 41), b = S.createAI(1, 'chaotic', 43);
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      for (const F of M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.ipuAir === undefined ? 0 : F.ipuAir), `${rule} q${f}`);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', rule);
  }
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['ipu', 'ipu-special', 'ipu-plus', 'ipu-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['ipu', 'ipu-combo', 'ipu-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['ipu-rig', 'ipu', 'ipu-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-ipu.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(ipu\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of ['ipuSlap', 'ipuHeavy', 'ipuGrab', 'ipuSqueeze', 'ipuGlob', 'ipuBubbleOn', 'ipuBubblePop', 'ipuAirLow', 'ipuDrown', 'ipuInhale', 'ipuDunk', 'ipuBelly', 'ipuXHug', 'ipuXSink', 'ipuXGulp', 'ipuXSilence', 'ipuXSurface']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(ipu\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(ipu\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(ipu\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(ipu\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC) || new RegExp(`\\b${n}\\(\\)`).test(FX_SRC), `evento ${n}`);
  // eventos de cinemática (os nomes soltos nas listas `events` dos CINE.ipu*)
  for (const id of ['ipuHug', 'ipuAnkle', 'ipuNape', 'ipuDeep']) {
    const src = MOVE_SRC.slice(MOVE_SRC.indexOf(`CINE.${id} = {`));
    const evs = src.slice(src.indexOf('events:'), src.indexOf('final:'));
    for (const n of uniq(evs, /, '(ipu\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\((e, G|\\))`).test(FX_SRC), `cinemática ${id}: ${n}`);
  }
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(ipu\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['ipuGlob', 'ipuSeatWave']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  assert.ok(/Kairos\.defineKind\('ipuDrop'/.test(FX_SRC), 'gota própria do Kairos');
  const anims = uniq(read('src/fighters/draw-ipu-motion.js'), /anim: '([\w.]+)'/g).concat(['ipuRise', 'ipuApex', 'ipuFall', 'ipuBrake', 'ipuAlert', 'ipuReady', 'ipuOpen', 'ipuHug', 'ipuInhale']);
  for (const n of anims) assert.ok(C.anims[n] || C.poses[n], `animação/pose ${n}`);
  for (const n of ['ipuHeld', 'ipuDrowned']) assert.ok(C.anims[n], `reação ${n} em GENERIC_ANIMS`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/ipu.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('ipu'));
  assert.ok(names.length >= 17, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${OCEAN_IDS.filter(x => x !== 'ipu').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...oceanFiles('ipu'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'ipu-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex) {
    for (const r of ex.mane) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: crina`);
    assert.ok(Number.isFinite(ex.belly.x) && Number.isFinite(ex.belly.y), `${label}: barriga`);
    for (const w of ex.whiskers) assert.ok(Number.isFinite(w.a), `${label}: bigode`);
    assert.ok(ex.drops.length <= 26, `${label}: gotas ${ex.drops.length}`);
  }
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira (com agarrões)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.ipu, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'ipu', p2: 'storm', seed: 9 });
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
    const M = K.createMatch({ p1: 'ipu', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.ipu.moves[id], A = K.CHARS.ipu.anims[mv.animId], ref = new Float32Array(K.NP);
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

test('HUD: rótulo AR n, BOLHA, FALTA DE AR, AFOGADO; a barra de Ar desenha sem erro desde o primeiro quadro', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'storm', p2: 'ipu', seed: 3, skipIntro: true });
  const F = M.fighters[1], O = M.fighters[0], L = K.CHARS.ipu.look;
  K.stepMatch(M, [0, 0]);
  assert.equal(L.hudLabel(M, F, O).text, 'AR 100');
  F.ipuBubT = 50; assert.equal(L.hudLabel(M, F, O).text, 'BOLHA');
  F.ipuAir = 30; assert.equal(L.hudLabel(M, F, O).text, 'FALTA DE AR');
  F.ipuDrownP = 1; assert.equal(L.hudLabel(M, F, O).text, 'AFOGADO');
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } });
  for (const side of [0, 1]) L.hudDraw(ctx, M, F, { x: 10, y: 600, w: 300, h: 18, K: 1, side });
});

test('primeiro quadro de um round novo: a HUD não mostra o que sobrou do round anterior', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'ipu', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters, L = K.CHARS.ipu.look;
  K.stepMatch(M, [0, 0]);
  // o startRound do motor copia o lutador novo por cima e não apaga os campos ipu*: até o primeiro onTick, eles sobram
  Object.assign(A, { ipuAir: 2.5, ipuBubT: 149, ipuBubMax: 240, ipuDeep: 1, ipuLock: 89, ipuDrownP: 1, ipuRound: M.round - 1 });
  assert.equal(L.hudLabel(M, A, B).text, 'AR 100');
  A.ipuRound = M.round;
  assert.equal(L.hudLabel(M, A, B).text, 'AFOGADO');
});
