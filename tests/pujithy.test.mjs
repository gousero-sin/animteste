// Testes de Pujithy, o Eremita (motor 5.0, MoveGo, Travessia 2/5): identidade e kit; cada golpe sai e acerta; a
// VIGÍLIA (lanterna na mão com raio 90, fixa no chão com raio 185 por 240 quadros vivos; a janela de resposta 5–12 com
// os dois na faixa e 5–7 fora, congelada no início do ← especial pelo último histórico completo dos dois); raios na
// borda (89/90/91 e 184/185/186), colocação e recolhimento nos quadros 13/14, tempo 239/240, expiração durante o
// recolhimento, a lentidão de 88% fora da faixa fixa; os quadros 4/5, 7/8 e 12/13 da janela; uma resposta por ação;
// supremo bloqueável de perto respondido antes da cinemática, projétil e agarrão que passam; a Disparada do Zé Bunda
// na borda da luz (se o Zé estiver carregado); espelho contra si com lanternas sobrepostas; replay clonado antes de
// assentar a lanterna e antes do contato; reinício de round; hitstop, clarão e cinemática congelam a lanterna;
// regras de palco; os dez combos espelhados; supremo; IA; efeitos, sons e a vista 5.0 (partida inteira, corrente,
// barba e bainha que não esticam, o boneco da seleção, as duas lanternas distintas no espelho).
// A auditoria de efeitos e sons e a vista 5.0 estão em tests/pujithy-vista.test.mjs.
// Rodar: node --test tests/pujithy.test.mjs tests/pujithy-vista.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.pujithy;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => (C && C.onTick ? C.onTick.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)() : undefined);
const VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];

function need() { assert.ok(C, 'CHARS.pujithy não existe (o kit ainda não está cadastrado)'); }
function match(p2 = 'tide', dist = 200, p1 = 'pujithy', o = {}) {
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
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const backBit = F => (F.face > 0 ? I.LEFT : I.RIGHT);
const fwdBit = F => (F.face > 0 ? I.RIGHT : I.LEFT);
// a lanterna fixa num ponto (o mesmo estado que o quadro 14 do ← especial deixa)
function fixAt(M, F, x, age = 0) { sim('pjtPlaceAt')(M, F, x); F.pjtAge = age; }
// o ← especial de verdade (entrada no quadro): a decisão da janela sai do histórico do quadro anterior
const pressSB = (M, F) => (F.slot === 0 ? steps(M, 1, I.SPECIAL | backBit(F), 0) : steps(M, 1, 0, I.SPECIAL | backBit(F)));
const pressSD = (M, F) => (F.slot === 0 ? steps(M, 1, I.SPECIAL | I.DOWN, 0) : steps(M, 1, 0, I.SPECIAL | I.DOWN));

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases dos especiais, status da ficha, versões ocultas e perfil', () => {
  need();
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Pujithy, o Eremita');
  assert.equal(C.short, 'PUJITHY');
  assert.equal(C.glyph, '灯');
  assert.equal(VISIBLE.length, 49, `visíveis: ${VISIBLE.length}`);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity, s.weight], [960, 220, 185, 510, 1280, 2, 3400, 0.97]);
  assert.equal(C.R.s, 1.01);
  for (const id of ['SB~L', 'SB~R', 'SD~R']) { assert.ok(C.moves[id], `versão ${id}`); assert.ok(C.moves[id].hidden, `${id} escondida`); }
  assert.deepEqual([...C.moves.SB.counter], [5, 7]);
  assert.deepEqual([...C.moves['SB~L'].counter], [5, 12]);
  for (const id of ['SB', 'SB~L']) { assert.equal(C.moves[id].counterMove, 'SB~R'); assert.ok(C.moves[id].counterStay); }
  assert.equal(C.moves['SB~R'].hits[0].dmg, 55);
  // erro deixa 20 quadros de recuperação depois do fechamento
  assert.equal(C.moves.SB.total - 1 - C.moves.SB.counter[1], 20);
  assert.equal(C.moves['SB~L'].total - 1 - C.moves['SB~L'].counter[1], 20);
  assert.equal(C.moves.SD.total, C.moves['SD~R'].total);
  assert.equal(sim('PJT_R_HAND'), 90); assert.equal(sim('PJT_R_FIXED'), 185); assert.equal(sim('PJT_LIFE'), 240); assert.equal(sim('PJT_SET_F'), 14);
  assert.match(read('src/fighters/draw-pujithy-motion.js'), /defineMotion\('pujithy', \{/);
});

// ---------- cada golpe ----------
test('pulo duplo (pedido do usuário, 15/12/2026): o segundo pulo tem animação própria e os aéreos saem dele', () => {
  need();
  for (const [dir, anim] of [[0, 'jump2'], [-1, 'jump2b']]) for (const air of ['JL', 'JK', 'JH', 'JS', 'JSD']) {
    const M = S.createMatch({ p1: 'pujithy', p2: 'tide', seed: 4, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -60; B.x = 80; A.face = 1; B.face = -1;
    S.stepMatch(M, [0, 0]);
    let f = 0;
    S.stepMatch(M, [S.IN.UP, 0]);
    while (A.st !== 'air' && f++ < 12) S.stepMatch(M, [0, 0]);
    for (let i = 0; i < 12; i++) S.stepMatch(M, [0, 0]);
    const vy0 = A.vy;
    S.stepMatch(M, [S.IN.UP | (dir < 0 ? S.IN.LEFT : 0), 0]);
    assert.equal(A.jumps, 2, `${anim}: segundo pulo`);
    assert.equal(A.anim, anim, `${anim}: animação própria`);
    assert.ok(A.vy < -0.9 * S.CHARS.pujithy.stats.jump2V && A.vy < vy0, `${anim}: o segundo impulso renova a subida (${vy0} → ${A.vy})`);
    S.stepMatch(M, [S.IN.UP, 0]);
    assert.equal(A.jumps, 2, 'não há terceiro pulo');
    for (let i = 0; i < 4; i++) S.stepMatch(M, [0, 0]);
    const bits = { JL: S.IN.LIGHT, JK: S.IN.KICK, JH: S.IN.HEAVY, JS: S.IN.SPECIAL, JSD: S.IN.SPECIAL | S.IN.DOWN }[air];
    S.stepMatch(M, [bits, 0]);
    assert.equal(A.mv, air, `${anim}: ${air} sai do segundo pulo`);
    let k = 0;
    while (A.y < 0 && k++ < 120) S.stepMatch(M, [0, 0]);
    assert.ok(A.y >= 0 && Number.isFinite(A.x), `${anim} ${air}: volta ao chão`);
  }
});

test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  need();
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X' || id === 'SD' || id === 'SB') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 330]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 110)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// a revisão achou o JKD com hitBounce: true (o motor espera [vx, vy]) e o Pujithy virando NaN: cada golpe, no acerto e
// na defesa, contra o rival de pé, deixa os dois com posição e velocidade finitas (e o JKD quica com o par da ficha)
test('nada vira NaN: cada golpe no acerto e na defesa deixa posição e velocidade finitas', () => {
  need();
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const bad = [];
  for (const id of Object.keys(C.moves)) {
    const mv = C.moves[id];
    if (mv.hitBounce !== undefined) assert.ok(Array.isArray(mv.hitBounce) && mv.hitBounce.length === 2 && mv.hitBounce.every(Number.isFinite), `${id}: hitBounce é [vx, vy]`);
    if (id === 'X' || id === 'SB~R') continue;
    for (const guard of [0, 1]) for (const dist of [90, 160, 260]) {
      const M = match('kane', dist), [A, B] = M.fighters;
      B.hp = B.hpMax = 3000;
      const b = guard ? I.BLOCK : 0;
      if (AIR[id]) { steps(M, 1, I.UP, b); steps(M, 10, 0, b); steps(M, 1, AIR[id], b); } else S.startMoveForTest(M, A, id);
      steps(M, 90, 0, b);
      for (const F of [A, B]) if (![F.x, F.y, F.vx, F.vy].every(Number.isFinite)) bad.push(`${id} ${guard ? 'defesa' : 'acerto'} ${dist}: ${F.char} ${F.x} ${F.y} ${F.vx} ${F.vy}`);
    }
  }
  assert.deepEqual(bad, []);
  // o caso da revisão: o JKD acerta o Kane parado de cima e o Pujithy quica
  for (const guard of [0]) {
    const M = match('kane', 80), [A] = M.fighters, b = guard ? I.RIGHT : 0;
    const ev = steps(M, 1, I.UP, b).concat(steps(M, 14, 0, b), steps(M, 1, I.KICK | I.DOWN, b), steps(M, 60, 0, b));
    assert.ok(ev.some(e => (e.type === 'hit' && e.slot === 0) || (e.type === 'block' && e.attacker === 0)), `o JKD conectou (${guard ? 'defesa' : 'acerto'})`);
    assert.ok([A.x, A.y, A.vx, A.vy].every(Number.isFinite), `JKD: ${A.x} ${A.y}`);
  }
});

// ---------- a lanterna: mão, chão, prazo ----------
test('cada round começa com a lanterna na mão (raio 90, acompanha o Pujithy); o ↓ especial a pousa no quadro 14', () => {
  need();
  const M = match('tide', 400), [A] = M.fighters;
  assert.equal(A.pjtMode, 0, 'na mão');
  assert.deepEqual([...sim('pjtZone')(A)], [A.x, 90]);
  pressSD(M, A);
  assert.equal(A.mv, 'SD');
  let placedAt = -1;
  for (let i = 1; i <= 16; i++) { steps(M, 1); if (A.pjtMode === 1 && placedAt < 0) placedAt = i; if (i === 13) assert.equal(A.pjtMode, 0, 'quadro 13: ainda na mão'); }
  assert.equal(placedAt, 14, 'pousou no quadro 14');
  assert.equal(A.pjtAge, 2);
  const z = sim('pjtZone')(A);
  assert.equal(z[1], 185);
  assert.equal(A.pjtPlaces, 1);
});

test('interromper o ↓ especial antes do quadro 14 mantém a situação anterior (pousar e recolher)', () => {
  need();
  for (const recall of [false, true]) {
    const M = match('kane', 140), [A, B] = M.fighters;
    if (recall) fixAt(M, A, -300);
    const before = [A.pjtMode, A.pjtCx];
    pressSD(M, A);
    assert.equal(A.mv, recall ? 'SD~R' : 'SD', 'a versão certa saiu (intenção no onStart, troca no afterState)');
    // um golpe do rival encosta exatamente no quadro 13
    const hf = S.CHARS.kane.moves.L1.hits[0].f;
    steps(M, 13 - hf);
    assert.equal(A.mf, 13 - hf);
    B.x = A.x + 70; S.startMoveForTest(M, B, 'L1');
    let hitMf = -1;
    for (let i = 0; i < 20 && hitMf < 0; i++) { const mf0 = A.mf; const ev = steps(M, 1); if (hitsOf(ev, 1).length) hitMf = mf0 + 1; }
    assert.equal(hitMf, 13, 'o rival acertou no quadro 13');
    steps(M, 30);
    assert.deepEqual([A.pjtMode, A.pjtCx], before, `${recall ? 'recolher' : 'pousar'} interrompido não mudou nada`);
  }
});

test('o ↓ especial com a luz no chão recolhe no quadro 14, sem custo à distância', () => {
  need();
  const M = match('tide', 400), [A] = M.fighters;
  fixAt(M, A, 700);
  pressSD(M, A);
  assert.equal(A.mv, 'SD~R');
  steps(M, 13); assert.equal(A.mf, 13); assert.equal(A.pjtMode, 1, 'quadro 13: ainda no chão');
  const ev = steps(M, 1); assert.equal(A.mf, 14); assert.equal(A.pjtMode, 0, 'quadro 14: na mão');
  assert.ok(ev.some(e => e.type === 'pjtRecall'));
  assert.equal(A.meter, 0, 'sem custo');
});

test('prazo: fixa na idade 239, de volta à mão na 240; aviso nos últimos 30; nunca duas lanternas', () => {
  need();
  const M = match('tide', 600), [A] = M.fighters;
  fixAt(M, A, A.x);
  let warn = -1, expire = -1;
  for (let i = 1; i <= 241; i++) {
    const ev = steps(M, 1);
    if (ev.some(e => e.type === 'pjtWarn' && e.slot === 0)) warn = A.pjtAge;
    if (ev.some(e => e.type === 'pjtExpire' && e.slot === 0)) expire = i;
    if (i === 239) { assert.equal(A.pjtMode, 1, 'idade 239: fixa'); assert.equal(A.pjtAge, 239); }
  }
  assert.equal(expire, 240, 'expirou na idade 240');
  assert.equal(A.pjtMode, 0);
  assert.equal(warn, 210, 'o aviso sai na idade 210 (últimos 30)');
  // pousar de novo com uma no chão é recolher: nunca coexistem duas
  fixAt(M, A, A.x);
  pressSD(M, A); steps(M, 14);
  assert.equal(A.pjtMode, 0);
});

test('expiração durante o recolhimento: a ação termina sem plantar de novo', () => {
  need();
  const M = match('tide', 600), [A] = M.fighters;
  fixAt(M, A, A.x + 40, 230);
  pressSD(M, A);
  assert.equal(A.mv, 'SD~R');
  const ev = steps(M, 13);
  assert.ok(ev.some(e => e.type === 'pjtExpire'), 'expirou no meio');
  assert.equal(A.pjtMode, 0);
  const ev2 = steps(M, 2);
  assert.ok(ev2.some(e => e.type === 'pjtRecallVoid'), 'recolher vazio');
  assert.equal(A.pjtMode, 0, 'não plantou de novo');
  assert.notEqual(A.mv, 'SD~R', 'a ação terminou');
});

// ---------- lentidão ----------
test('fora da própria faixa fixa anda a 88%; dentro (borda inclusiva) a 100%; ao sair volta no quadro seguinte', () => {
  need();
  // contra o kane (a Iara escreve a lentidão de água do rival no passo dela e esconderia a leitura de moveK)
  const speed = (setup, n = 40) => {
    const M = match('kane', 700), [A] = M.fighters;
    setup(M, A);
    steps(M, n, I.RIGHT);
    return { v: Math.abs(A.vx), A, M };
  };
  const base = speed(() => {}).v;
  assert.ok(Math.abs(base - 220) < 1, `andar normal ${base}`);
  const out = speed((M, A) => fixAt(M, A, A.x + 400));
  assert.ok(Math.abs(out.v - 220 * 0.88) < 1, `fora: ${out.v}`);
  const inside = speed((M, A) => fixAt(M, A, A.x + 100));
  assert.ok(Math.abs(inside.v - 220) < 1, `dentro: ${inside.v}`);
  // saindo pela borda: o quadro em que |x − c| passa de 185 renova, o seguinte já anda normal
  const M = match('kane', 700), [A] = M.fighters;
  fixAt(M, A, A.x - 400);
  steps(M, 30, I.RIGHT);
  assert.ok(A.moveK < 1);
  A.pjtCx = A.x; steps(M, 2, I.RIGHT);
  assert.equal(A.moveK, 1, 'de volta à faixa, o andar volta');
  // a lentidão mais forte de outro efeito não é apagada
  const M2 = match('kane', 700), [A2] = M2.fighters;
  fixAt(M2, A2, A2.x + 600); A2.moveK = 0.5; A2.moveT = 60;
  steps(M2, 10, I.RIGHT);
  assert.equal(A2.moveK, 0.5); assert.ok(A2.moveT > 40);
  // a mais fraca desce para 0,88, e o prazo dela fica
  const M3 = match('kane', 700), [A3] = M3.fighters;
  fixAt(M3, A3, A3.x + 600); A3.moveK = 0.95; A3.moveT = 60;
  steps(M3, 10, I.RIGHT);
  assert.equal(A3.moveK, 0.88); assert.ok(A3.moveT > 40);
  // a luz na mão nunca deixa lento
  const M4 = match('kane', 700), [A4] = M4.fighters;
  steps(M4, 20, I.RIGHT); assert.equal(A4.moveK, 1);
});

// ---------- raios e a decisão da janela ----------
function decide(dist, setup) {
  const M = S.createMatch({ p1: 'pujithy', p2: 'tide', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -300; B.x = -300 + dist; A.face = 1; B.face = -1;
  if (setup) setup(M, A, B);
  steps(M, 2);
  pressSB(M, A);
  return A.mv;
}
test('raios: na mão 89/90/91 u (longa, longa, curta); fixa 184/185/186 u da luz (longa, longa, curta)', () => {
  need();
  assert.deepEqual([89, 90, 91].map(d => decide(d)), ['SB~L', 'SB~L', 'SB']);
  for (const [r, want] of [[184, 'SB~L'], [185, 'SB~L'], [186, 'SB']]) {
    const got = decide(300, (M, A, B) => fixAt(M, A, B.x - r));
    assert.equal(got, want, `fixa a ${r}`);
  }
  // o rival dentro e o Pujithy fora da própria faixa: curta
  assert.equal(decide(120, (M, A, B) => fixAt(M, A, B.x + 100)), 'SB');
  // a borda do lado de trás (rival do outro lado da luz) também é inclusiva
  assert.equal(decide(300, (M, A, B) => fixAt(M, A, A.x + 115)), 'SB~L');
  // sem histórico: curta
  const M = S.createMatch({ p1: 'pujithy', p2: 'tide', seed: 5, skipIntro: true }), [A, B] = M.fighters;
  A.x = -40; B.x = 40; A.hist.length = 0; B.hist.length = 0;
  assert.equal(sim('pjtWindowFor')(M, A, B), 0);
});

test('a janela fica congelada: sair da luz ou a luz expirar durante a defesa não muda a janela anunciada', () => {
  need();
  const M = match('tide', 80), [A, B] = M.fighters;
  fixAt(M, A, 0, 236);
  steps(M, 1);
  const ev = pressSB(M, A);
  assert.equal(A.mv, 'SB~L');
  assert.ok(ev.some(e => e.type === 'pjtWatch' && e.long), 'anunciou a longa');
  B.x = A.x + 400;
  steps(M, 6);
  assert.equal(A.pjtMode, 0, 'a luz expirou');
  assert.equal(A.mv, 'SB~L', 'a janela não mudou');
  assert.equal(A.pjtLongs, 1);
});

// os quadros da janela com um golpe de verdade: varre o início do ← especial e olha o quadro do contato
function windowSweep(long, foe = 'kane', mv = 'H') {
  const rows = [];
  for (let j0 = 0; j0 <= 40; j0++) {
    const M = match(foe, 80), [A, B] = M.fighters;
    if (!long) fixAt(M, A, -900);
    let sbAt = -1, res = null;
    for (let t = 0; t < 90 && !res; t++) {
      if (t === 20) S.startMoveForTest(M, B, mv);
      const press = t === j0 ? I.SPECIAL | backBit(A) : 0;
      const ev = steps(M, 1, press, 0);
      if (t === j0) sbAt = t;
      for (const e of ev) {
        if (e.type === 'counterStay' && e.slot === 0) res = ['counter', t - sbAt];
        else if (e.type === 'hit' && e.slot === 1 && sbAt >= 0) res = ['hit', t - sbAt];
      }
    }
    if (res) rows.push(res);
  }
  return rows;
}
test('quadros da janela: 4 apanha, 5 responde; curta 7 responde e 8 apanha; longa 12 responde e 13 apanha', () => {
  need();
  for (const long of [false, true]) {
    const close = long ? 12 : 7;
    const rows = windowSweep(long);
    const seen = new Map(rows.map(([r, mf]) => [mf, r]));
    for (const [r, mf] of rows) assert.equal(r, mf >= 5 && mf <= close ? 'counter' : 'hit', `${long ? 'longa' : 'curta'}: contato no quadro ${mf} deu ${r}`);
    for (const mf of [4, 5, close, close + 1]) assert.ok(seen.has(mf), `${long ? 'longa' : 'curta'}: o quadro ${mf} foi exercitado (${[...seen.keys()].join(',')})`);
  }
});

test('a janela pelo motor: applyContact no quadro exato (4/5, 7/8, 12/13)', () => {
  need();
  const applyContact = sim('applyContact');
  for (const [mv, mf, want] of [['SB', 4, 'hit'], ['SB', 5, 'counter'], ['SB', 7, 'counter'], ['SB', 8, 'hit'], ['SB~L', 5, 'counter'], ['SB~L', 12, 'counter'], ['SB~L', 13, 'hit']]) {
    const M = match('kane', 80), [A, B] = M.fighters;
    S.startMoveForTest(M, A, mv); A.mf = mf; A.sf = mf;
    const h = S.CHARS.kane.moves.L1.hits[0];
    S.startMoveForTest(M, B, 'L1'); B.mf = B.sf = h.f;
    const r = applyContact(M, B, A, h, [A.x, -100], null);
    assert.equal(r, want, `${mv} no quadro ${mf}`);
  }
});

test('uma resposta por ação: varrida de 55 no lugar, sem teleporte, mesmo diante de vários contatos', () => {
  need();
  // um golpe de vários acertos (o combo neutro do Yǒng), e o rival emendando outro golpe
  const M = match('yong', 80), [A, B] = M.fighters;
  const x0 = A.x;
  pressSB(M, A);
  steps(M, 4);
  S.startMoveForTest(M, B, 'LC');
  const ev = [];
  let xAt = null;
  for (let i = 0; i < 90; i++) {
    const e1 = steps(M, 1, 0, i % 5 === 0 ? I.LIGHT : 0);
    ev.push(...e1);
    if (xAt === null && e1.some(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SB~R')) xAt = A.x;
  }
  const counters = ev.filter(e => e.type === 'counterStay' && e.slot === 0);
  assert.equal(counters.length, 1, `respostas: ${counters.length}`);
  const answers = hitsOf(ev, 0).filter(e => e.mv === 'SB~R');
  assert.equal(answers.length, 1, 'uma varrida');
  assert.equal(answers[0].dmg, 55, `dano base ${answers[0].dmg}`);
  assert.ok(xAt !== null && Math.abs(xAt - x0) < 60, `no lugar, sem teleporte (${xAt} contra ${x0})`);
  assert.ok(ev.some(e => e.type === 'pjtAnswer'), 'resposta confirmada');
  assert.equal(A.pjtCounters, 1); assert.equal(A.pjtAnswers, 1);
});

test('supremo bloqueável de perto é respondido antes da cinemática; projétil e agarrão não bloqueável passam', () => {
  need();
  // o Exército Enterrado do Yǒng abre com um golpe bloqueável de perto com cinemática
  let answered = 0;
  for (let j0 = 0; j0 <= 70 && !answered; j0++) {
    const M = match('yong', 80), [A, B] = M.fighters;
    B.meter = 100;
    const ev = [];
    for (let t = 0; t < 120; t++) ev.push(...steps(M, 1, t === j0 ? I.SPECIAL | backBit(A) : 0, t === 12 ? I.SUPER : 0));
    const c = ev.findIndex(e => e.type === 'counterStay' && e.slot === 0);
    if (c >= 0) {
      assert.ok(!ev.some(e => e.type === 'cineStart' && e.slot === 1), 'a cinemática do rival não começou');
      assert.ok(hitsOf(ev, 0).some(e => e.mv === 'SB~R'), 'a varrida pegou o rival');
      answered++;
    }
  }
  assert.ok(answered, 'algum início do ← especial respondeu o supremo');
  // projétil (o esguicho do Koi) passa pela Vigília
  {
    const M = match('koi', 260), [A, B] = M.fighters;
    S.startMoveForTest(M, B, 'SN');
    let ev = [];
    for (let t = 0; t < 60; t++) ev.push(...steps(M, 1, t === 6 ? I.SPECIAL | backBit(A) : 0, 0));
    assert.ok(!ev.some(e => e.type === 'counterStay' && e.slot === 0), 'sem resposta a projétil');
    assert.ok(hitsOf(ev, 1).some(e => e.proj), 'o esguicho acertou');
  }
  // agarrão marcado unblock (o Abraço de Magma dos Punhos de Lava) passa e leva à cinemática dele
  {
    let grabbed = false;
    for (let j0 = 0; j0 < 10 && !grabbed; j0++) {
      const M = match('lava', 80), [A, B] = M.fighters;
      S.startMoveForTest(M, B, 'SN');
      const ev = [];
      for (let t = 0; t < 40; t++) ev.push(...steps(M, 1, t === j0 ? I.SPECIAL | backBit(A) : 0, 0));
      assert.ok(!ev.some(e => e.type === 'counterStay' && e.slot === 0), 'agarrão não é respondido');
      if (ev.some(e => e.type === 'cineStart' && e.slot === 1)) grabbed = true;
    }
    assert.ok(grabbed, 'o agarrão pegou o Pujithy em Vigília');
  }
});

// ---------- a primeira prova da etapa 2: a Disparada do Zé Bunda contra a Vigília na borda da luz ----------
test('Zé Bunda: a Disparada contra a Vigília na borda da luz (185 responde, 186 apanha); o agarrão dele passa', t => {
  if (!S.CHARS.zebunda || !S.CHARS.zebunda.moves || !S.CHARS.zebunda.moves.SF) {
    t.skip('CHARS.zebunda ainda não está carregado (o construtor da etapa 1 trabalha em paralelo)');
    return;
  }
  need();
  const Z = S.CHARS.zebunda;
  // a 360 u: a corrida passa dos 120 u (a Disparada longa) e encosta dentro dos 20 quadros ativos
  const zeMatch = () => { const M = S.createMatch({ p1: 'pujithy', p2: 'zebunda', seed: 5, skipIntro: true }); const [A, B] = M.fighters; A.x = -200; B.x = 160; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]); return M; };
  // ensaio: onde o Zé está a cada quadro e quando a Disparada encosta (Pujithy parado em guarda solta)
  const dry = zeMatch(), path0 = [];
  let contact = -1;
  S.startMoveForTest(dry, dry.fighters[1], 'SF');
  for (let t = 0; t < 80 && contact < 0; t++) {
    const ev = steps(dry, 1);
    path0.push(dry.fighters[1].hist[dry.fighters[1].hist.length - 1].x);
    if (hitsOf(ev, 1).length || ev.some(e => e.slot === 1 && (e.type === 'block' || e.type === 'armor'))) contact = t;
  }
  assert.ok(contact > 12, `a Disparada encostou no quadro ${contact}`);
  const run = (edge, k) => {
    const M = zeMatch(), [A, B] = M.fighters, j0 = contact - k;
    S.startMoveForTest(M, B, 'SF');
    const zx = j0 > 0 ? path0[j0 - 1] : B.x;
    // o centro exatamente na borda (a menos de um ulp por dentro; 186 fica claramente fora)
    let c = zx - edge;
    for (let i = 0; i < 64 && Math.abs(zx - c) > edge; i++) c += Math.max(Math.abs(c) * Number.EPSILON, Number.MIN_VALUE);
    assert.ok(Math.abs(zx - c) <= edge && Math.abs(zx - c) > edge - 1e-6, `centro na borda ${edge}`);
    fixAt(M, A, c);
    const ev = [];
    for (let t = 0; t < 90; t++) ev.push(...steps(M, 1, t === j0 ? I.SPECIAL | backBit(A) : 0, 0));
    return { M, A, B, ev, mv: A.lastMv };
  };
  let both = 0;
  for (let k = 8; k <= 12; k++) {
    const r185 = run(185, k), r186 = run(186, k);
    const c185 = r185.ev.filter(e => e.type === 'counterStay' && e.slot === 0).length, c186 = r186.ev.filter(e => e.type === 'counterStay' && e.slot === 0).length;
    if (r185.ev.some(e => e.type === 'pjtWatch' && e.long) && !r186.ev.some(e => e.type === 'pjtWatch' && e.long)) both++;
    assert.ok(c185 <= 1 && c186 === 0, `k ${k}: 185 → ${c185} respostas, 186 → ${c186}`);
    if (c185) {
      assert.ok(hitsOf(r185.ev, 0).some(e => e.mv === 'SB~R'), `k ${k}: a varrida pegou o Zé`);
      assert.ok(!hitsOf(r185.ev, 1).some(e => !e.proj && e.mv === 'SF'), `k ${k}: a Disparada não acertou`);
    }
  }
  assert.ok(both >= 3, `a borda decidiu a janela (${both} de 5)`);
  // o agarrão do Zé (golpe marcado unblock) passa pela Vigília
  const grabs = Object.keys(Z.moves).filter(id => !Z.moves[id].hidden && (Z.moves[id].hits || []).some(h => h.unblock && h.grab));
  for (const id of grabs) {
    let passed = false;
    for (let j0 = 0; j0 < 12 && !passed; j0++) {
      const M = S.createMatch({ p1: 'pujithy', p2: 'zebunda', seed: 5, skipIntro: true }), [A, B] = M.fighters;
      A.x = -40; B.x = 40; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
      S.startMoveForTest(M, B, id);
      const ev = [];
      for (let t = 0; t < 50; t++) ev.push(...steps(M, 1, t === j0 ? I.SPECIAL | backBit(A) : 0, 0));
      assert.ok(!ev.some(e => e.type === 'counterStay' && e.slot === 0), `${id}: agarrão não é respondido`);
      if (hitsOf(ev, 1).length) passed = true;
    }
    assert.ok(passed, `${id}: o agarrão pegou`);
  }
});

// ---------- tempo congelado ----------
test('pausa de impacto, clarão do supremo e cinemática congelam a lanterna', () => {
  need();
  // hitstop: a idade não anda
  const M = match('kane', 90), [A, B] = M.fighters;
  fixAt(M, A, A.x, 100);
  S.startMoveForTest(M, B, 'H');
  let stopped = 0;
  for (let i = 0; i < 40; i++) { const a0 = A.pjtAge; S.stepMatch(M, [0, 0]); if (M.hitstop > 0 && A.pjtAge === a0) stopped++; }
  assert.ok(stopped > 3, `quadros de hitstop congelados: ${stopped}`);
  // clarão do rival: o Pujithy não anda
  const M2 = match('kane', 300), [A2, B2] = M2.fighters;
  fixAt(M2, A2, A2.x, 50); B2.meter = 100;
  steps(M2, 1, 0, I.SUPER);
  const ages = [];
  while (M2.freeze) { ages.push(A2.pjtAge); S.stepMatch(M2, [0, 0]); }
  assert.ok(ages.length > 5 && ages.every(a => a === ages[0]), 'congelada no clarão');
  // a cinemática do próprio supremo: a idade fica e a peça real não sai do ponto
  const M3 = match('kane', 200), [A3] = M3.fighters;
  fixAt(M3, A3, -420, 30); A3.meter = 100;
  steps(M3, 1, I.SUPER);
  let k = 0; while (!M3.cine && k++ < 90) S.stepMatch(M3, [0, 0]);
  assert.ok(M3.cine, 'entrou na cinemática');
  const a0 = A3.pjtAge;
  while (M3.cine) { S.stepMatch(M3, [0, 0]); assert.equal(A3.pjtCx, -420, 'a peça real ficou no ponto'); assert.equal(A3.pjtMode, 1); }
  assert.equal(A3.pjtAge, a0, 'idade congelada na cena');
});

// ---------- reinício ----------
test('reinício do round: sem marca fixa, lentidão ou resposta pendente (também pulando a introdução)', () => {
  need();
  for (const skipIntro of [true, false]) {
    const M = S.createMatch({ p1: 'pujithy', p2: 'kane', seed: 5, skipIntro });
    const [A, B] = M.fighters;
    while (M.phase !== 'fight') S.stepMatch(M, [0, 0]);
    fixAt(M, A, A.x + 500);
    steps(M, 5, I.RIGHT);
    assert.ok(A.moveK < 1);
    pressSB(M, A);
    B.hp = 1; B.x = A.x + 70; S.startMoveForTest(M, A, 'HF');
    let k = 0; while (M.round === 1 && k++ < 600) S.stepMatch(M, [0, 0]);
    assert.equal(M.round, 2);
    S.stepMatch(M, [0, 0]);
    assert.equal(A.pjtMode, 0, 'na mão');
    assert.equal(A.moveK, 1, 'sem lentidão');
    assert.equal(A.mv, null);
    assert.equal(A.pjtIntent, 0);
    assert.equal(A.pjtRound, 2);
  }
});

// ---------- simetria, espelho, replay ----------
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'pujithy', p2: slot ? 'pujithy' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -150 * k; B.x = 150 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  const fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.SPECIAL | I.DOWN : i > 30 && i < 90 ? back : i > 100 && i < 140 ? fwd : i === 150 ? I.SPECIAL | back : i === 190 ? I.HEAVY | fwd : i === 240 ? I.SPECIAL | I.DOWN : i === 280 ? I.SPECIAL | back : i === 330 ? I.SPECIAL : i > 360 && i < 400 ? fwd : 0);
  const foePlan = i => (i > 120 && i < 150 ? (k > 0 ? I.LEFT : I.RIGHT) : i % 37 === 5 ? I.LIGHT : i % 53 === 9 ? I.KICK : 0);
  for (let i = 0; i < 440; i++) {
    const a = plan(i), b = foePlan(i);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([A.mv, A.mf, A.pjtMode, Math.round((A.pjtCx || 0) * k * 100), A.pjtAge, A.moveK, B.st, B.mv, B.hp, A.hp, Math.round((B.x - A.x) * k * 100), Math.round(A.x * k * 100), Math.round(B.y * 100)].join(','));
  }
  return rows;
}
test('simetria: a Vigília no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  need();
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, n) => r !== b[n]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  }
});

function ppScript(slot, k) {
  const M = S.createMatch({ p1: 'pujithy', p2: 'pujithy', seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -90 * k; B.x = 90 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  const pa = (i, f, b) => (i === 1 ? I.SPECIAL | I.DOWN : i > 20 && i < 40 ? b : i === 60 ? I.SPECIAL | b : i === 110 ? I.KICK : i === 150 ? I.SPECIAL | b : i > 200 && i < 260 ? b : i === 300 ? I.SPECIAL | I.DOWN : i === 360 ? I.SPECIAL | b : i > 0 && i % 41 === 0 ? I.LIGHT : 0);
  const pb = (i, f, b) => (i === 3 ? I.SPECIAL | I.DOWN : i === 58 ? I.HEAVY | f : i === 112 ? I.SPECIAL | b : i === 152 ? I.LIGHT : i > 260 && i < 300 ? f : i === 330 ? I.SPECIAL | b : i === 362 ? I.HEAVY : i > 0 && i % 47 === 0 ? I.KICK : 0);
  const st = F => [Math.round(F.x * k * 100), Math.round(F.y * 100), F.hp, F.st, F.mv, F.mf, F.pjtMode, Math.round((F.pjtCx || 0) * k * 100), F.pjtAge, F.moveK, F.pjtCounters].join(',');
  for (let i = 0; i < 440 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    const a = pa(i, fa, ba), b = pb(i, fb, bb);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push(st(A) + '|' + st(B));
  }
  return { rows, M };
}
test('espelho contra si com as lanternas sobrepostas: o mesmo resultado com os dois em qualquer slot', () => {
  need();
  const a = ppScript(0, 1), b = ppScript(1, -1);
  const i = a.rows.findIndex((r, n) => r !== b.rows[n]);
  assert.equal(i, -1, `difere no quadro ${i}\n${a.rows[i]}\n${b.rows[i]}`);
  assert.equal(a.rows.length, b.rows.length);
  // as duas lanternas ficaram fixas ao mesmo tempo, com as faixas sobrepostas
  const both = a.rows.filter(r => { const [x, y] = r.split('|').map(s => s.split(',')); return x[6] === '1' && y[6] === '1' && Math.abs(+x[7] - +y[7]) < 2 * 18500; });
  assert.ok(both.length > 20, `sobrepostas em ${both.length} quadros`);
});

test('replay: clone antes de assentar a lanterna e antes do contato segue igual', () => {
  need();
  const key = MM => JSON.stringify(MM.fighters.map(F => [F.x, F.y, F.hp, F.st, F.mv, F.mf, F.pjtMode, F.pjtCx, F.pjtAge, F.moveK, F.pjtCounters]));
  const cont = (MM, plan, n) => { const out = []; for (let i = 0; i < n; i++) { S.stepMatch(MM, plan(i)); out.push(key(MM)); } return out; };
  // antes de assentar: no meio do ↓ especial (quadro 8)
  const M = match('kane', 200), [A] = M.fighters;
  pressSD(M, A); steps(M, 8);
  assert.equal(A.mf, 8); assert.equal(A.pjtMode, 0);
  const copy = structuredClone(M);
  const plan = i => [i === 30 ? I.SPECIAL | I.LEFT : i % 9 === 0 ? I.LIGHT : 0, i % 13 === 0 ? I.KICK : 0];
  assert.deepEqual(cont(copy, plan, 160), cont(M, plan, 160));
  assert.equal(M.fighters[0].pjtPlaces, 1);
  // antes do contato: a Vigília armada e o golpe do rival a caminho
  const M2 = match('kane', 80), [A2, B2] = M2.fighters;
  pressSB(M2, A2); S.startMoveForTest(M2, B2, 'L1'); steps(M2, 2);
  const copy2 = structuredClone(M2);
  const plan2 = i => [i % 11 === 0 ? I.KICK : 0, i % 17 === 0 ? I.LIGHT : 0];
  const a = cont(M2, plan2, 120), b = cont(copy2, plan2, 120);
  assert.deepEqual(b, a);
  assert.ok(M2.fighters[0].pjtCounters >= 1, 'respondeu nas duas cópias');
  // a mesma semente dá a mesma partida inteira
  const r1 = playMatch(S, { p1: 'pujithy', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'pujithy', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins); assert.equal(r1.M.fighters[0].hp, r2.M.fighters[0].hp);
});

test('regras de palco ligadas e desligadas: a Vigília segue determinística e simétrica', () => {
  need();
  for (const rule of [null, 'pvvTide', 'pvvList', 'pvvBreak']) {
    // as regras de palco agem no mundo (o convés inclina para +x): só troca o slot, sem espelhar a cena
    const run = slot => {
      const M = S.createMatch({ p1: slot ? 'kane' : 'pujithy', p2: slot ? 'pujithy' : 'kane', seed: 4, skipIntro: true, rule: rule || undefined });
      const A = M.fighters[slot], B = M.fighters[1 - slot];
      A.x = -120; B.x = 120; A.face = 1; B.face = -1;
      const out = [];
      for (let i = 0; i < 300; i++) {
        const a = i === 2 ? I.SPECIAL | I.DOWN : i % 45 === 20 ? I.SPECIAL | (A.face > 0 ? I.LEFT : I.RIGHT) : i % 31 === 0 ? I.HEAVY : 0, b = i % 23 === 0 ? I.LIGHT : 0;
        S.stepMatch(M, slot ? [b, a] : [a, b]);
        out.push([A.mv, A.mf, A.pjtMode, A.pjtAge, B.hp, A.hp, Math.round((B.x - A.x) * 10), Math.round(A.x * 10)].join(','));
      }
      return out;
    };
    const a = run(0), b = run(1);
    const i = a.findIndex((r, n) => r !== b[n]);
    assert.equal(i, -1, `regra ${rule}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  }
  // itens do cenário ligados no bambuzal: a partida termina
  const M = S.createMatch({ p1: 'pujithy', p2: 'tide', seed: 3, stage: 'bambuzal', items: true });
  const ai = [S.createAI(0, 'aggressive', 5, 'normal'), S.createAI(1, 'defensive', 7, 'normal')];
  let f = 0; while (M.phase !== 'matchEnd' && f++ < 60 * 60 * 8) S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
  assert.equal(M.phase, 'matchEnd');
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'pujithy', p2: slot ? 'pujithy' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  need();
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 2, `${fin} x ${foe}: ${a.hits} acertos`);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, n) => r.key !== b.rows[n].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, n) => Math.max(Math.abs(r.dx - b.rows[n].dx), Math.abs(r.y - b.rows[n].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição do rival difere ${dpos.toFixed(2)} u`);
    }
  }
});

// ---------- supremo ----------
test('supremo Sexta Luz: 260 ou mais (meta 268), seis degraus e a luz volta ao lugar', () => {
  need();
  const M = match('kane', 230), [A, B] = M.fighters;
  A.meter = 100;
  const hp0 = B.hp;
  const ev = steps(M, 1, I.SUPER).concat(steps(M, 460));
  assert.ok(ev.some(e => e.type === 'cineStart' && e.slot === 0), 'cinemática');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  assert.equal(ev.filter(e => e.type === 'cinefx' && e.name === 'pjtXStep').length, 6, 'seis degraus');
  assert.ok(ev.some(e => e.type === 'cinefx' && e.name === 'pjtXHome'), 'a luz volta ao lugar');
});

// ---------- IA ----------
// o uso da mecânica é medido de dois jeitos (revisão de 15/12/2026): Vigília longa iniciada e Vigília longa respondida
// (acertou ou aparou na luz). A IA não é obrigada a iniciar leituras que perdem; a amostra grande está em equilibrio.mjs
test('IA: termina nos níveis 4 e 8, usa a Vigília (iniciada e respondida), pousa a luz e pula duas vezes', t => {
  need();
  // os níveis do aceite (4 e 8), os dois lados e duas sementes: 24 partidas
  let started = 0, answered = 0, watched = 0, n = 0, placed = 0, hops = 0;
  for (const level of ['4', '8']) for (const foe of ['tide', 'kane', 'koi']) for (const side of [0, 1]) for (const seed of [9, 31]) {
    let longs = 0, ans = 0, any = 0;
    const r = playMatch(S, { p1: side ? foe : 'pujithy', p2: side ? 'pujithy' : foe, seed: seed + n, l1: level, l2: level, onFrame: M => {
      for (const e of M.events) {
        if (e.slot !== side) continue;
        if (e.type === 'pjtWatch') { any++; if (e.long) longs++; }
        if (e.type === 'pjtAnswer' && e.long) ans++;
        if (e.type === 'pjtPlace') placed++;
        if (e.type === 'jump' && e.n >= 2) hops++;
      }
    } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    for (const F of r.M.fighters) assert.ok([F.x, F.y].every(Number.isFinite), 'posições finitas no fim');
    if (longs) started++;
    if (ans) answered++;
    if (any) watched++;
    n++;
  }
  t.diagnostic(`Vigília: alguma em ${watched}/${n}, longa iniciada em ${started}/${n}, longa respondida em ${answered}/${n}; pousos ${placed}; pulos duplos ${hops}`);
  assert.ok(watched > n / 2, `a IA usa a Vigília em ${watched} de ${n} partidas`);
  assert.ok(answered > 0, 'alguma Vigília longa respondida');
  assert.ok(placed > 0, 'a IA pousou a lanterna');
  assert.ok(hops > 0, 'a IA usa o pulo duplo');
});
