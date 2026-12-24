// Testes de Sibila, o Oráculo dos Hábitos (motor 5.0, Fenômenos) — parte 1: o CADERNO. Contagens e recuo de ordem à mão,
// esquecimento, empate, robô previsível e sorteio, leitura das ações do rival (nunca dos botões), o selo (Previsto,
// Contradição, 70 quadros, ação no quadro do selo), a guarda automática, os 12%, a metade entre rounds, a partida nova em
// branco, o espelho nos dois slots, o replay clonado com o selo aberto e a IA do rival que não muda com o gerente.
// O kit está em tests/sibila-kit.test.mjs; a vista e os efeitos em tests/sibila-vista.test.mjs.
// Rodar: node --test tests/sibila.test.mjs tests/sibila-kit.test.mjs tests/sibila-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.sibila;
const sim = name => (C && C.onTick ? C.onTick.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)() : undefined);
function need() { assert.ok(C, 'CHARS.sibila não existe (o kit ainda não está cadastrado)'); }
const [LEVE, PESADO, CHUTE, ESPECIAL, PULO, GUARDA, AVANCO, RECUO] = [0, 1, 2, 3, 4, 5, 6, 7];

function match(p2 = 'tide', dist = 300, p1 = 'sibila', o = {}) {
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
const of = (ev, type, slot = 0) => ev.filter(e => e.type === type && e.slot === slot);
// ensina o caderno direto (as mesmas funções do gerente)
function teach(F, list) { for (const s of list) sim('sblNote')(F, s); sim('sblPredict')(F); }
// sela a carta na hora, sem o golpe (o mesmo pedido que o quadro 10 do ↓ especial faz)
function seal(M, F) { F.sblAsk = 1; steps(M, 1); assert.ok(F.sblSealT > 0, 'selo aberto'); }

test('contagens de ordem 1, 2 e 3 conferidas à mão, com o esquecimento de 0,92 nas linhas usadas', () => {
  need();
  const M = match(), F = M.fighters[0], N = () => F.sblN;
  sim('sblNote')(F, LEVE);
  assert.equal(N()[LEVE], 1);
  sim('sblNote')(F, CHUTE);
  assert.ok(Math.abs(N()[LEVE] - 0.92) < 1e-12); assert.equal(N()[CHUTE], 1);
  assert.equal(N()[8 + LEVE * 8 + CHUTE], 1, 'ordem 2: leve → chute');
  sim('sblNote')(F, LEVE);
  assert.ok(Math.abs(N()[LEVE] - (0.92 * 0.92 + 1)) < 1e-12);
  assert.equal(N()[72 + (LEVE * 8 + CHUTE) * 8 + LEVE], 1, 'ordem 3: leve, chute → leve');
  assert.equal(N()[8 + LEVE * 8 + CHUTE], 1, 'linha não usada não esquece');
  assert.equal(N()[8 + CHUTE * 8 + LEVE], 1);
  assert.equal(N().length, 8 + 64 + 512);
});

test('previsão: sem 3 observações não há carta; a ordem mais alta com 3 observações manda; senão recua', () => {
  need();
  const F = match().fighters[0];
  teach(F, [LEVE, LEVE]);
  assert.equal(F.sblP, -1);
  teach(F, [LEVE]);
  assert.equal(F.sblP, LEVE); assert.equal(F.sblO, 1, 'só a ordem 1 tem 3 observações');
  const G = match().fighters[0];
  // leve → chute sempre; chute → leve sempre: a ordem 1 quase empata, a 3 não tem dúvida
  teach(G, [LEVE, CHUTE, LEVE, CHUTE, LEVE, CHUTE, LEVE, CHUTE]);
  assert.equal(G.sblO, 3); assert.equal(G.sblP, LEVE); assert.ok(G.sblQ > 0.999);
  teach(G, [LEVE]);
  assert.equal(G.sblP, CHUTE);
  // contexto novo (depois de um pulo): recua até a ordem 1
  teach(G, [PULO]);
  assert.equal(G.sblO, 1);
});

test('empate escolhe o símbolo mais recente; depois, a ordem fixa', () => {
  need();
  const F = match().fighters[0];
  F.sblN[PESADO] = 2; F.sblN[CHUTE] = 2; F.sblK[0] = 5;
  F.sblSeq[PESADO] = 9; F.sblSeq[CHUTE] = 4;
  sim('sblPredict')(F);
  assert.equal(F.sblP, PESADO);
  F.sblSeq[CHUTE] = 12; sim('sblPredict')(F);
  assert.equal(F.sblP, CHUTE);
  F.sblSeq[CHUTE] = F.sblSeq[PESADO]; sim('sblPredict')(F);
  assert.equal(F.sblP, PESADO, 'ordem fixa');
  assert.ok(Math.abs(F.sblQ - 0.5) < 1e-12);
});

// acerto do modelo puro sobre uma fonte de símbolos
function accuracy(next, n = 600, skip = 20) {
  const F = match().fighters[0];
  let ok = 0, tot = 0;
  for (let i = 0; i < n; i++) {
    const s = next(i);
    if (i >= skip && F.sblP >= 0) { tot++; if (F.sblP === s) ok++; }
    teach(F, [s]);
  }
  return ok / tot;
}
test('robô que alterna duas ações passa de 80%; sorteio uniforme fica perto de 1/8', () => {
  need();
  const alt = accuracy(i => (i % 2 ? CHUTE : LEVE));
  assert.ok(alt > 0.95, `alternado ${alt}`);
  let s = 12345;
  const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 16) % 8; };
  const u = accuracy(rnd, 6000);
  assert.ok(u > 0.09 && u < 0.17, `sorteio ${u}`);
});

test('lê as ações que o rival começa, um quadro depois, e nunca os botões', () => {
  need();
  const seen = (bits, frames = 24, hold = 2) => {
    const M = match('kane', 700), F = M.fighters[0];
    const ev = steps(M, frames, 0, i => (i < hold ? bits : 0));
    return of(ev, 'sblNote').map(e => e.sym);
  };
  assert.deepEqual(seen(I.LIGHT), [LEVE]);
  assert.deepEqual(seen(I.HEAVY), [PESADO]);
  assert.deepEqual(seen(I.KICK), [CHUTE]);
  assert.deepEqual(seen(I.SPECIAL), [ESPECIAL]);
  assert.deepEqual(seen(I.UP), [PULO]);
  assert.deepEqual(seen(I.BLOCK), [GUARDA]);
  assert.deepEqual(seen(I.DASH), [AVANCO]);
  assert.deepEqual(seen(I.DASH | I.RIGHT), [RECUO]);
  assert.deepEqual(seen(I.RIGHT, 60, 60), [], 'andar para trás não é ação');
  // botão apertado sem poder agir (caído): nada
  const M = match('kane', 700), [F, O] = M.fighters;
  O.st = 'down'; O.sf = 0; O.anim = 'knockdown';
  assert.equal(of(steps(M, 6, 0, I.LIGHT), 'sblNote').length, 0);
  // atraso de um quadro
  const M2 = match('kane', 700);
  let at = -1, note = -1;
  for (let i = 0; i < 12 && note < 0; i++) { const ev = steps(M2, 1, 0, I.LIGHT); if (at < 0 && ev.some(e => e.type === 'move' && e.slot === 1)) at = i; if (of(ev, 'sblNote').length) note = i; }
  assert.equal(note, at + 1);
  void F;
});

test('guarda mantida conta uma vez a cada 40 quadros; dash que vira corrida é um avanço só', () => {
  need();
  const M = match('kane', 700);
  assert.equal(of(steps(M, 85, 0, I.BLOCK), 'sblNote').length, 3);
  const M2 = match('kane', 900);
  const ev = steps(M2, 45, 0, i => (i === 0 ? I.DASH | I.LEFT : I.LEFT));
  assert.deepEqual(of(ev, 'sblNote').map(e => e.sym), [AVANCO]);
});

test('Previsto: a ação prevista dá uma Leitura e 10 quadros de guarda automática que seguram um golpe', () => {
  need();
  const M = match('kane', 90), [F, O] = M.fighters;
  teach(F, [LEVE, LEVE, LEVE, LEVE]);
  seal(M, F);
  assert.equal(F.sblSealS, LEVE);
  const ev = steps(M, 16, 0, i => (i < 1 ? I.LIGHT : 0));
  assert.equal(of(ev, 'sblPrev').length, 1);
  assert.equal(F.sblReads, 1);
  assert.equal(ev.filter(e => e.type === 'block' && e.slot === 0).length, 1, 'bloqueou sozinha');
  assert.equal(ev.filter(e => e.type === 'hit' && e.slot === 1).length, 0);
  assert.equal(F.sblSealT, 0);
  // teto de 3
  for (let i = 0; i < 4; i++) { F.sblGuardT = 0; steps(M, 50); O.x = 400; F.sblP = LEVE; seal(M, F); steps(M, 10, 0, i2 => (i2 < 1 ? I.LIGHT : 0)); }
  assert.equal(F.sblReads, 3);
});

test('Previsto não protege quem está no meio de outro golpe', () => {
  need();
  const M = match('kane', 90), [F] = M.fighters;
  teach(F, [LEVE, LEVE, LEVE, LEVE]);
  seal(M, F);
  S.startMoveForTest(M, F, 'H');
  steps(M, 3, 0, I.LIGHT);
  assert.equal(F.sblReads, 1); assert.equal(F.sblGuardT, 0);
});

test('Contradição: outra ação rasga a carta, tira uma Leitura (mínimo 0) e ela leva 12% a mais por 60 quadros', () => {
  need();
  for (const reads of [0, 2]) {
    const M = match('kane', 600), [F, O] = M.fighters;
    teach(F, [LEVE, LEVE, LEVE, LEVE]); F.sblReads = reads;
    seal(M, F);
    const ev = steps(M, 4, 0, i => (i < 1 ? I.UP : 0));
    assert.equal(of(ev, 'sblContra').length, 1);
    assert.equal(F.sblReads, Math.max(0, reads - 1));
    assert.ok(F.sblTornT > 50 && F.sblTornT <= 60);
    assert.equal(F.sblSealT, 0);
    void O;
  }
  const dmg = torn => {
    const M = match('kane', 90), [F, O] = M.fighters;
    if (torn) F.sblTornT = 60;
    const hp = F.hp; S.startMoveForTest(M, O, 'H'); steps(M, 40);
    return hp - F.hp;
  };
  const a = dmg(false), b = dmg(true);
  assert.ok(a > 0); assert.equal(b, a + Math.round(a * 0.12));
  const M = match('kane', 600), F = M.fighters[0]; F.sblTornT = 60; steps(M, 60); assert.equal(F.sblTornT, 0);
});

test('o selo dura 70 quadros: nada acontece se o rival não age; a ação no quadro do selo não o resolve', () => {
  need();
  const M = match('kane', 700), [F] = M.fighters;
  teach(F, [LEVE, LEVE, LEVE, LEVE]); seal(M, F);
  const ev = steps(M, 75);
  assert.equal(of(ev, 'sblFall').length, 1); assert.equal(F.sblReads, 0); assert.equal(F.sblTornT, 0);
  // começa no 70º quadro: ainda vale; no 71º: já caiu
  for (const [w, ok] of [[69, 1], [70, 0]]) {
    const M2 = match('kane', 700), F2 = M2.fighters[0];
    teach(F2, [LEVE, LEVE, LEVE, LEVE]); seal(M2, F2);
    steps(M2, w); steps(M2, 3, 0, i => (i < 1 ? I.LIGHT : 0));
    assert.equal(F2.sblReads, ok, `ação depois de ${w} quadros`);
  }
  // no mesmo quadro do selo
  const M3 = match('kane', 700), F3 = M3.fighters[0];
  teach(F3, [LEVE, LEVE, LEVE, LEVE]);
  F3.sblAsk = 1; steps(M3, 1, 0, I.HEAVY);
  const e3 = steps(M3, 6);
  assert.equal(of(e3, 'sblNote').length, 1); assert.equal(of(e3, 'sblContra').length, 0); assert.ok(F3.sblSealT > 0);
});

test('↓ especial de verdade: sela no quadro 10 e recarrega em 120; sem previsão a carta em branco cai e a recarga é 40', () => {
  need();
  const M = match('kane', 700), F = M.fighters[0];
  teach(F, [PULO, PULO, PULO, PULO]);
  const ev = steps(M, 14, i => (i < 2 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(of(ev, 'sblSeal').length, 1); assert.equal(F.sblSealS, PULO); assert.ok(F.cd.SD > 100);
  const M2 = match('kane', 700), F2 = M2.fighters[0];
  const e2 = steps(M2, 14, i => (i < 2 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(of(e2, 'sblBlank').length, 1); assert.equal(F2.sblSealT, 0); assert.ok(F2.cd.SD <= 40);
});

test('Riscar do Caderno apaga as contagens da última ação em todas as ordens', () => {
  need();
  const M = match('kane', 700), F = M.fighters[0];
  teach(F, [PULO, PULO, PULO, LEVE, LEVE, LEVE, LEVE, LEVE]);
  assert.equal(F.sblP, LEVE);
  steps(M, 30, i => (i < 2 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(F.sblN[LEVE], 0);
  for (let r = 0; r < 73; r++) assert.equal(F.sblN[r * 8 + LEVE], 0);
  assert.equal(F.sblP, PULO, 'a carta muda');
});

test('entre rounds as contagens caem pela metade e as Leituras zeram; partida nova começa em branco', () => {
  need();
  const M = match('kane', 700), [F, O] = M.fighters;
  teach(F, [LEVE, CHUTE, LEVE, CHUTE, LEVE, CHUTE]); F.sblReads = 2; F.sblTornT = 30; F.sblTally[LEVE] = 9;
  const before = Float64Array.from(F.sblN), obs = Float64Array.from(F.sblK);
  O.hp = 0; O.st = 'ko'; O.koed = true;
  let g = 0; while (M.round === 1 && g++ < 600) steps(M, 1);
  steps(M, 1);
  for (let i = 0; i < before.length; i++) assert.equal(F.sblN[i], before[i] / 2);
  for (let i = 0; i < obs.length; i++) assert.equal(F.sblK[i], Math.floor(obs[i] / 2));
  assert.equal(F.sblReads, 0); assert.equal(F.sblTornT, 0); assert.equal(F.sblTally[LEVE], 9, 'o supremo conta a partida inteira');
  const N = match('kane', 700).fighters[0];
  assert.ok(N.sblN.every(v => v === 0) && N.sblTally.every(v => v === 0) && N.sblP === -1);
});

// a assinatura do estado de um caderno
const sig = F => JSON.stringify([F.x * (F.slot ? -1 : 1), F.y, F.hp, F.st, F.mv, F.sblP, F.sblQ, F.sblO, F.sblReads, F.sblSealT, F.sblGuardT, F.sblTornT, [...F.sblN], [...F.sblK]]);
test('espelho: Sibila contra Sibila com entradas espelhadas dá o mesmo caderno nos dois slots, quadro a quadro', () => {
  need();
  const flip = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0);
  const M = match('sibila', 260), [A, B] = M.fighters;
  const plan = [I.LIGHT, 0, I.KICK, 0, I.SPECIAL | I.DOWN, 0, I.LIGHT, I.UP, 0, I.SPECIAL, 0, I.BLOCK, I.BLOCK, I.DASH, 0, I.HEAVY | I.RIGHT, 0, I.SPECIAL | I.LEFT, 0, 0];
  for (let i = 0; i < 1400; i++) {
    const b = i % 9 < 3 ? plan[Math.floor(i / 9) % plan.length] : 0;
    steps(M, 1, b, flip(b));
    assert.equal(sig(A), sig(B), `quadro ${i}`);
    if (M.phase !== 'fight') break;
  }
  assert.ok(A.sblN.some(v => v > 0));
});

test('os mesmos comandos contra o mesmo rival dão o mesmo resultado nos dois slots', () => {
  need();
  const flip = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0);
  const M1 = match('kane', 200), M2 = match('sibila', 200, 'kane');
  const a = [I.SPECIAL | I.DOWN, 0, I.SPECIAL, 0, I.LIGHT, I.LIGHT, I.LIGHT, 0, I.SPECIAL | I.UP, 0], b = [I.LIGHT, 0, I.LIGHT, 0, I.UP, 0, I.KICK, 0, I.LIGHT, 0];
  for (let i = 0; i < 900; i++) {
    const p = i % 10 < 2 ? a[Math.floor(i / 10) % 10] : 0, q = i % 13 < 2 ? b[Math.floor(i / 13) % 10] : 0;
    steps(M1, 1, p, q); steps(M2, 1, flip(q), flip(p));
    assert.equal(sig(M1.fighters[0]), sig(M2.fighters[1]), `quadro ${i}`);
    if (M1.phase !== 'fight') break;
  }
});

test('replay: a partida clonada com o selo aberto segue igual', () => {
  need();
  const M = match('kane', 240), F = M.fighters[0];
  teach(F, [LEVE, LEVE, LEVE, LEVE]); seal(M, F); steps(M, 5);
  const K = structuredClone(M);
  for (let i = 0; i < 200; i++) { const p = i % 40 < 2 ? I.SPECIAL : 0, q = i % 23 < 2 ? I.LIGHT : 0; steps(M, 1, p, q); steps(K, 1, p, q); }
  assert.equal(sig(M.fighters[0]), sig(K.fighters[0]));
  assert.equal(JSON.stringify(M.fighters[1].x), JSON.stringify(K.fighters[1].x));
});

test('o gerente é um só por partida e a IA do rival decide o mesmo com e sem ele', () => {
  need();
  const M = match('sibila', 260); steps(M, 5);
  assert.equal(M.projectiles.filter(P => P.type === 'sblCaderno').length, 1);
  for (const lvl of ['mestre', 'normal']) for (const seed of [3, 8]) {
    const M1 = match('kane', 320), ai = S.createAI(1, 'aggressive', seed, lvl), ai2 = S.createAI(1, 'aggressive', seed, lvl);
    for (let i = 0; i < 700; i++) {
      const no = structuredClone(M1); no.projectiles = no.projectiles.filter(P => P.type !== 'sblCaderno');
      const x = S.aiInput(ai, M1), y = S.aiInput(ai2, no);
      assert.equal(x, y, `quadro ${i}`);
      steps(M1, 1, i % 50 < 2 ? I.SPECIAL : 0, x);
      if (M1.phase !== 'fight') break;
    }
  }
});

test('assinatura: golpe com Leitura até 90 quadros depois de um Previsto', () => {
  need();
  const M = match('kane', 330), F = M.fighters[0];
  teach(F, [LEVE, LEVE, LEVE, LEVE]); seal(M, F);
  steps(M, 8, 0, i => (i < 1 ? I.LIGHT : 0));
  const ev = steps(M, 6, i => (i < 2 ? I.SPECIAL : 0));
  assert.equal(F.mv, 'SN~L'); assert.equal(F.sblReads, 0);
  assert.equal(of(ev, 'sblSpend').length, 1); assert.equal(of(ev, 'sblSign').length, 1);
});
