// Testes do Zé Bunda, o Javali Lutador (motor 5.0, MoveGo, prefixo zbn): identidade e kit; a Disparada de Cerdas
// (docs/travessia/ficha-zebunda.md §3) nos limites — 119/120 u, os dois sentidos, guarda, aparo, armadura de um impacto,
// segundo impacto, agarrão, barreira que absorve sem avisar, os dois cantos, rival no canto, salto por cima, contato e
// parede no mesmo quadro, separação máxima, último quadro ativo, reinício, KO, erro sem parede e os 36 quadros de
// tontura —; determinismo e replay com structuredClone; espelho contra si e contra tide, koi e kane; regras de palco
// ligadas e desligadas; os 49 golpes e os dez combos; supremo; IA; auditoria de efeitos e sons; a vista 5.0 numa partida
// inteira e o boneco da seleção sem campos de combate.
// Rodar: node --test tests/zebunda.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';
import { viewCtx, mockCtx, finite, ropeStretch, fxCtx, fxSweep } from './zebunda-apoio.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const S = loadSim();
const I = S.IN;
const C = S.CHARS.zebunda;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// globais da simulação (o construtor de função do contexto da vm enxerga o escopo dela)
const sim = name => (C && C.onTick ? C.onTick.constructor(`return ${name}`)() : undefined);
const LIM = 1000 - 34;
const VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];

function match(p2 = 'tide', dist = 200, p1 = 'zebunda', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
// coloca os dois em x fixos (A olhando para B)
function placed(ax, bx, p2 = 'tide', o = {}, p1 = 'zebunda') {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = ax; B.x = bx; A.face = Math.sign(bx - ax) || 1; B.face = -A.face;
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
const of = (ev, type, slot) => ev.filter(e => e.type === type && (slot === undefined || e.slot === slot));
const fwdOf = F => (F.face > 0 ? I.RIGHT : I.LEFT);
// a Disparada pela entrada real: especial com a frente apertada
function disparada(M, F) {
  const b = I.SPECIAL | fwdOf(F);
  return F.slot === 0 ? steps(M, 1, b, 0) : steps(M, 1, 0, b);
}
// roda até o quadro de golpe mf (do Zé), devolvendo os eventos
function until(M, F, cond, max = 120, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < max && !cond(); i++) ev.push(...steps(M, 1, a, b));
  return ev;
}
const SFv = () => sim('ZBN_SF');
// vira o javali para `side` mesmo com o rival atrás dele (o neutro do motor vira para o rival a cada quadro)
function turnTo(F, side) { F.face = side; F.noTurnT = 3; }
// espera a pausa de impacto acabar (os lutadores não andam durante ela) e dá mais n quadros
function afterStop(M, n = 1) { const ev = []; let k = 0; while (M.hitstop > 0 && k++ < 60) ev.push(...steps(M, 1)); ev.push(...steps(M, n)); return ev; }
// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, dez especiais descritos, status da ficha e perfil de movimento', () => {
  assert.ok(C, 'CHAR_DEFS.zebunda registrado');
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Zé Bunda, o Javali Lutador');
  assert.equal(C.short, 'ZÉ BUNDA');
  assert.equal(C.glyph, '豕');
  assert.equal(VISIBLE.length, 49, `golpes visíveis: ${VISIBLE.length}`);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem descrição`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.jumpV, s.jump2V, s.gravity, s.maxJumps, s.weight], [1080, 210, 170, 540, 1280, 980, 3400, 2, 1.18]);
  assert.equal(C.R.s, 1.04);
  const sf = C.moves.SF, k = SFv();
  assert.deepEqual([sf.s, sf.a, sf.r], [10, 20, 22]);
  assert.deepEqual([k.v, k.long, k.tonto], [900, 120, 36]);
  assert.match(read('src/fighters/draw-zebunda-motion.js'), /defineMotion\('zebunda', \{/);
  assert.match(read('src/moves/zebunda-extra.js'), /CHAR_DEFS\.zebunda = ZBN_DEF;/);
  assert.ok(S.CHARS.zebunda.moves.HB.hits[0].grab && S.CHARS.zebunda.moves.HB.hits[0].unblock, 'Abraço de Urso é agarrão');
});
// ---------- Disparada: entrada, direção travada e avanço ----------
test('Disparada pela entrada real: direção travada no início, 15 u por quadro ativo, 300 u no máximo', () => {
  const M = placed(-500, 400), [A] = M.fighters;
  disparada(M, A);
  assert.equal(A.mv, 'SF', 'especial + frente sai a Disparada');
  const x0 = A.x;
  // segurar para trás no preparo não vira o javali
  steps(M, 9, I.LEFT);
  assert.equal(A.face, 1);
  assert.ok(Math.abs(A.x - x0) < 1e-9, 'o preparo raspa o chão sem andar');
  const xs = [];
  for (let i = 0; i < 20; i++) { steps(M, 1, I.LEFT); xs.push(A.x); }
  const d = xs.map((x, i) => x - (i ? xs[i - 1] : x0));
  for (const v of d) assert.ok(Math.abs(v - 15) < 1e-9, `avanço por quadro ${v}`);
  assert.ok(Math.abs(xs[19] - x0 - 300) < 1e-9);
  assert.equal(A.face, 1);
  steps(M, 1);
  assert.equal(A.mf, 30, 'recuperação');
  assert.ok(Math.abs(A.x - xs[19]) < 1e-9, 'freia com os dois pés');
});

// o rival a dist à frente do ponto em que o avanço chega a `target`: ajusta a origem do avanço no quadro anterior
function chargeAt(target, { slot = 0, foe = 'tide', block = false } = {}) {
  const k = slot ? -1 : 1;
  const M = S.createMatch({ p1: slot ? foe : 'zebunda', p2: slot ? 'zebunda' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -700 * k; B.x = 700 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  disparada(M, A);
  // a guarda vem segurada desde antes: apertada na hora seria aparo
  const bb = block ? (B.face > 0 ? I.LEFT : I.RIGHT) | I.BLOCK : 0;
  // até o 7º quadro ativo (avanço 105)
  while (A.mf < 16) S.stepMatch(M, slot ? [bb, 0] : [0, bb]);
  // o próximo quadro leva o avanço para `target` e o rival entra na caixa
  A.zbnX0 = A.x + k * 15 - k * target;
  B.x = A.x + k * (15 + 70);
  B.hp = B.hpMax = 3000;
  const ev = [];
  for (let i = 0; i < 3; i++) { S.stepMatch(M, slot ? [bb, 0] : [0, bb]); ev.push(...M.events.map(e => Object.assign({ i }, e))); }
  return { M, A, B, ev, dmg: B.hpMax - B.hp };
}
test('119 u é curta (48, sem derrubar, sem armadura); 120 u é longa (72, derruba, armadura) nos dois sentidos', () => {
  for (const slot of [0, 1]) {
    const a = chargeAt(119, { slot }), b = chargeAt(120, { slot });
    const ha = hitsOf(a.ev, slot)[0], hb = hitsOf(b.ev, slot)[0];
    assert.ok(ha && hb, `slot ${slot}: as duas acertam`);
    assert.equal(ha.dmg, 48, `slot ${slot}: curta`);
    assert.equal(hb.dmg, 72, `slot ${slot}: longa`);
    assert.notEqual(a.B.st, 'juggle', 'a curta não derruba');
    assert.ok(['juggle', 'knockdown', 'down'].includes(b.B.st), `a longa derruba (${b.B.st})`);
    // primeiro contato encerra o avanço: no quadro seguinte à pausa de impacto, pula para a recuperação
    assert.ok(b.A.mf < 29, 'a pausa de impacto segura o quadro do contato');
    b.ev.push(...afterStop(b.M));
    assert.equal(b.A.mf, 30, `recuperação depois do contato (mf ${b.A.mf})`);
    assert.equal(hitsOf(b.ev, slot).length, 1, 'sem segundo acerto na mesma corrida');
    // o limiar no quadro do contato: a longa a 120 u eriça (FIRME, sem armadura); a curta a 119 u não
    assert.equal(of(a.ev.concat(afterStop(a.M)), 'zbnFirme', slot).length, 0, `slot ${slot}: curta sem FIRME`);
    const fb = of(b.ev, 'zbnFirme', slot);
    assert.equal(fb.length, 1, `slot ${slot}: longa no limiar com FIRME`);
    assert.equal(fb[0].armor, 0, 'FIRME depois do contato não promete armadura');
    // cruzar 120 u no próprio quadro do contato (avanço 120–134): estalo e crina saem junto do acerto, não depois da pausa
    for (const c of [b, chargeAt(127, { slot }), chargeAt(134, { slot })]) assert.equal(of(c.ev, 'zbnFirme', slot)[0]?.i, hitsOf(c.ev, slot)[0].i, `slot ${slot}: FIRME no quadro do acerto`);
  }
  // o limiar da armadura no mesmo quadro: a regra lê o avanço efetivo naquele instante
  const now = sim('zbnArmorNow');
  const M = placed(-700, 700), [A] = M.fighters;
  disparada(M, A);
  while (A.mf < 16) steps(M, 1);
  A.zbnX0 = A.x - 119; assert.equal(now(A, M), false, '119: sem armadura');
  A.zbnX0 = A.x - 120; assert.equal(now(A, M), true, '120: com armadura');
});

test('defesa normal e aparo encerram o avanço no primeiro contato e mantêm a reação do motor', () => {
  // guarda: bloqueio, recuperação, nenhuma trombada mesmo perto da parede depois
  const g = chargeAt(130, { block: true });
  assert.ok(of(g.ev, 'block').length >= 1, 'bloqueou');
  assert.equal(hitsOf(g.ev).length, 0);
  afterStop(g.M);
  assert.ok(g.A.mf >= 30, 'foi para a recuperação');
  const rest = steps(g.M, 40);
  assert.equal(of(rest, 'zbnTromba').length, 0);
  // aparo: o rival aperta a guarda pouco antes do impacto
  const probe = placed(-300, 100), [A0] = probe.fighters;
  disparada(probe, A0);
  let k = 0; while (!A0.connected && k < 40) { steps(probe, 1); k++; }
  for (const lead of [2, 3, 4]) {
    const M = placed(-300, 100), [A, B] = M.fighters;
    disparada(M, A);
    const ev = steps(M, 40, 0, i => (i === k - lead ? I.BLOCK : 0));
    if (!of(ev, 'parry').length) continue;
    assert.equal(A.st === 'parried' || ev.some(e => e.type === 'parry'), true);
    assert.equal(of(ev, 'zbnTromba').length, 0, 'aparo não é trombada');
    assert.equal(hitsOf(ev).length, 0);
    void B;
    return;
  }
  assert.fail('nenhum tempo de aparo funcionou');
});

// o rival chuta o javali já embalado. Corpo a corpo, o chute que alcança o javali estica a perna do rival para dentro da
// caixa da Disparada: é a troca comum, no mesmo quadro — a armadura absorve o chute e a investida longa entra
function armorRun(slot = 0) {
  const k = slot ? -1 : 1;
  const M = S.createMatch({ p1: slot ? 'kane' : 'zebunda', p2: slot ? 'zebunda' : 'kane', seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -220 * k; B.x = 220 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  disparada(M, A);
  B.hp = B.hpMax = 3000;
  const ev = [];
  let started = false;
  for (let i = 0; i < 60; i++) {
    const dist = Math.abs(B.x - A.x);
    const bIn = !started && A.mf >= 17 && dist < 300 ? I.KICK : 0;
    if (bIn) started = true;
    S.stepMatch(M, slot ? [bIn, 0] : [0, bIn]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return { M, A, B, ev };
}
test('armadura longa: absorve um impacto comum uma vez (dano parcial do motor); o segundo impacto interrompe', () => {
  const armor = sim('zbnArmorNow');
  const M = placed(-700, 700, 'kane'), [A, B] = M.fighters;
  disparada(M, A);
  while (A.mf < 20) steps(M, 1);
  assert.ok(armor(A, M), 'embalado: armadura');
  const applyContact = sim('applyContact'), H = sim('HIT_DEFAULTS');
  const hit = Object.assign({}, H, { idx: 0, dmg: 50, g: 20, akb: [200, -380], boxes: [] });
  const hp0 = A.hp;
  const r1 = applyContact(M, B, A, hit, [A.x, -100], null);
  assert.equal(r1, 'armor');
  assert.equal(hp0 - A.hp, 40, 'dano parcial padrão (80%)');
  assert.equal(A.zbnArmorSpent, 1);
  assert.equal(A.armorT, 0, 'proteção retirada na hora');
  // o quadro seguinte não rearma
  steps(M, 1);
  assert.equal(A.st, 'attack'); assert.equal(A.mv, 'SF');
  assert.equal(A.armorT, 0, 'sem rearmar');
  assert.equal(armor(A, M), false);
  const r2 = applyContact(M, B, A, Object.assign({}, hit, { idx: 1 }), [A.x, -100], null);
  assert.equal(r2, 'hit', 'segundo impacto interrompe');
  assert.notEqual(A.st, 'attack');
  afterStop(M, 2);
  assert.equal(A.zbnAt, -1, 'interrupção limpa a corrida');
  // pela entrada real, nos dois slots: o chute do rival vira armadura e o javali segue
  const res = [0, 1].map(slot => {
    const r = armorRun(slot);
    assert.equal(of(r.ev, 'armor', slot).length, 1, `slot ${slot}: armadura pela luta`);
    assert.equal(of(r.ev, 'zbnArmorGasta', slot).length, 1, 'gastou uma vez');
    const h = hitsOf(r.ev, slot);
    assert.equal(h.length, 1, 'a investida entrou na troca');
    assert.equal(h[0].dmg, 72, 'longa');
    return [r.A.hp, r.B.hp, h[0].dmg, of(r.ev, 'armor', slot)[0].dmg].join(',');
  });
  assert.equal(res[0], res[1], 'a troca dá o mesmo resultado nos dois slots');
});

test('agarrão não bloqueável e golpe de cinemática ignoram a proteção', () => {
  const armor = sim('zbnArmorNow');
  const M = placed(-700, 700, 'kane'), [A, B] = M.fighters;
  disparada(M, A);
  while (A.mf < 20) steps(M, 1);
  const applyContact = sim('applyContact'), H = sim('HIT_DEFAULTS');
  const grab = Object.assign({}, H, { idx: 0, dmg: 20, g: 0, grab: true, unblock: true, stun: 40, kb: [0, 0], akb: [0, -380] });
  const r = applyContact(M, B, A, grab, [A.x, -100], null);
  assert.equal(r, 'hit', 'agarrão passa');
  assert.equal(A.zbnArmorSpent, 0, 'não conta como armadura gasta');
  // o Abraço de Urso de verdade (o golpe compilado) de outro Zé no javali embalado
  const N = placed(-700, 700, 'zebunda'), [P, Q] = N.fighters;
  disparada(N, P);
  while (P.mf < 20) steps(N, 1);
  assert.ok(armor(P, N), 'embalado: armadura');
  Q.x = P.x + 100; Q.face = -1;
  const hb = Object.assign({}, S.CHARS.zebunda.moves.HB.hits[0], { boxes: [] });
  const rb = applyContact(N, Q, P, hb, [P.x, -100], null);
  assert.equal(rb, 'hit', 'o abraço passa pela armadura');
  assert.equal(P.zbnArmorSpent, 0);
  assert.ok(N.cine && N.cine.id === 'zbnAbraco', 'a cinemática do abraço começou');
  // pela luta: o outro Zé solta o abraço na hora em que o javali chega
  let got = null;
  for (let t = 0; t < 30 && !got; t++) {
    const W = placed(-380, 0, 'zebunda'), [U, V] = W.fighters;
    disparada(W, U);
    const ev = steps(W, 50, 0, i => (i === t ? I.HEAVY | I.RIGHT : 0));
    const c = ev.find(e => e.type === 'cineStart' && e.slot === 1 && e.id === 'zbnAbraco');
    if (c && !of(ev, 'zbnArmorGasta', 0).length) got = { t, U, V };
  }
  assert.ok(got, 'o abraço agarrou o javali embalado pela luta');
});

test('barreira que absorve: sem acerto nem guarda contados, sem gastar armadura, com ou sem aviso de contato', () => {
  const T = S.CHARS.tide, old = T.absorbHit;
  try {
    for (const loud of [true, false]) {
      T.absorbHit = (M, D, A, h, p, P) => {
        if (P || h.grab) return false;
        if (loud) { A.hitMask |= 1 << h.idx; A.connected = true; A.vx = -Math.sign(D.x - A.x) * 280; }
        D.tideBarrier = (D.tideBarrier || 0) + 1;
        return true;
      };
      const M = placed(-320, 0), [A, B] = M.fighters;
      disparada(M, A);
      const ev = steps(M, 70);
      assert.ok(B.tideBarrier > 0, 'a barreira recebeu o golpe');
      assert.equal(of(ev, 'hit', 0).length + of(ev, 'block').length, 0, 'nada contado');
      assert.equal(A.zbnArmorSpent | 0, 0);
      assert.equal(of(ev, 'zbnTromba').length, 0, 'sem trombada');
      assert.equal(B.hp, B.hpMax);
      assert.ok(Number.isFinite(A.x) && Math.abs(A.x) <= LIM);
      if (loud) assert.equal(of(ev, 'zbnLonga').length, 0, 'a barreira com aviso encerra a corrida sem acerto longo');
    }
  } finally { T.absorbHit = old; }
});
// ---------- parede ----------
function wallRun(side, slot = 0, start = 300, foe = 'tide') {
  // javali andando para a parede `side` a partir de `start` u dela, rival longe atrás dele
  const M = S.createMatch({ p1: slot ? foe : 'zebunda', p2: slot ? 'zebunda' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = side * (LIM - start); B.x = side * (LIM - start - 500); A.face = side; B.face = side;
  S.stepMatch(M, [0, 0]);
  turnTo(A, side);
  const b = I.SPECIAL | (side > 0 ? I.RIGHT : I.LEFT);
  S.stepMatch(M, slot ? [0, b] : [b, 0]);
  return { M, A, B };
}
function tontoFrames(M, A, n = 80) {
  let k = 0, ev = [];
  for (let i = 0; i < n; i++) { ev.push(...steps(M, 1)); if (A.st === 'parried' && A.anim === 'zbnTonto') k++; }
  return { k, ev };
}
test('os dois cantos e os dois slots: erro na parede dá exatamente 36 quadros de tontura, uma vez, sem dano', () => {
  for (const side of [1, -1]) for (const slot of [0, 1]) {
    const { M, A } = wallRun(side, slot, 200);
    const hp = A.hp;
    const { k, ev } = tontoFrames(M, A, 100);
    assert.equal(of(ev, 'zbnTromba').length, 1, `lado ${side} slot ${slot}: uma trombada`);
    assert.equal(k, 36, `lado ${side} slot ${slot}: ${k} quadros de tontura`);
    assert.equal(A.hp, hp, 'sem dano automático');
    assert.ok(Math.abs(Math.abs(of(ev, 'zbnTromba')[0].x) - LIM) < 1, 'na borda real');
  }
});
test('tontura é vulnerável: o rival acerta o javali tonto', () => {
  const { M, A, B } = wallRun(1, 0, 150);
  until(M, A, () => A.st === 'parried', 60);
  B.x = A.x - 90; B.face = 1;
  const ev = steps(M, 20, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(hitsOf(ev, 1).length >= 1, 'apanhou tonto');
});
test('último quadro ativo: chegar à parede no 20º quadro ativo tromba; 1 u antes, erro sem parede', () => {
  const a = wallRun(1, 0, 300);
  const ra = tontoFrames(a.M, a.A, 90);
  assert.equal(of(ra.ev, 'zbnTromba').length, 1, 'a 300 u: trombada no último quadro');
  const b = wallRun(1, 0, 301);
  const rb = tontoFrames(b.M, b.A, 90);
  assert.equal(of(rb.ev, 'zbnTromba').length, 0, 'a 301 u: nenhuma');
  assert.equal(rb.k, 0);
  // erro sem parede: recuperação normal de 22 quadros e volta ao neutro
  const c = placed(-200, 700), [A] = c.M ? c.M.fighters : c.fighters;
  disparada(c, A);
  let n = 1; while (A.st === 'attack') { steps(c, 1); n++; }
  assert.equal(n, 52, 'preparo 10 + ativo 20 + recuperação 22');
});
test('rival no canto: o javali acerta ou é defendido, nunca trombra (o corpo do rival não é parede)', () => {
  for (const block of [false, true]) {
    const M = placed(LIM - 360, LIM), [A, B] = M.fighters;
    disparada(M, A);
    const ev = steps(M, 60, 0, block ? I.LEFT | I.BLOCK : 0);
    assert.equal(of(ev, 'zbnTromba').length, 0, `encurralado${block ? ' defendendo' : ''}`);
    assert.ok(hitsOf(ev).length + of(ev, 'block').length >= 1);
    void B;
  }
  // encurralado por um rival invulnerável (corpo empurra, golpe não pega): sem trombada
  const M = placed(LIM - 300, LIM), [A, B] = M.fighters;
  disparada(M, A);
  const ev = [];
  for (let i = 0; i < 50; i++) { B.inv = 5; ev.push(...steps(M, 1)); }
  assert.equal(of(ev, 'zbnTromba').length, 0, 'empurrando o corpo encurralado');
  assert.ok(Math.abs(A.x) < LIM - 20, 'não chegou à borda');
});
test('salto: o rival pula por cima, o javali segue na direção travada e trombra na parede', () => {
  let found = null;
  // o rival pula no lugar a tempo: o javali corre por baixo dele até a borda (o pulo para a frente, lento, cai na caixa)
  for (let t = 0; t < 26 && !found; t++) {
    const M = placed(LIM - 280, LIM - 80), [A, B] = M.fighters;
    disparada(M, A);
    const ev = steps(M, 70, 0, i => (i === t ? I.UP : 0));
    if (of(ev, 'zbnTromba').length === 1 && !hitsOf(ev).length) found = { t, A, B };
  }
  assert.ok(found, 'algum tempo de pulo faz o javali errar e trombar');
  assert.equal(found.A.face === 1 || found.A.st !== 'attack', true);
});
test('contato e parede no mesmo quadro: vence o contato', () => {
  const M = placed(LIM - 300, LIM - 700), [A, B] = M.fighters;
  turnTo(A, 1);
  disparada(M, A);
  while (A.mf < 27) steps(M, 1);
  // o rival parado junto da parede, sem empurrão de corpo e invulnerável até o quadro em que o javali chega à borda
  B.x = LIM - 18; B.y = 0; B.face = -1; B.inv = 2;
  const ev = [];
  let wallF = -1, hitF = -1;
  for (let i = 0; i < 6; i++) {
    B.noPush = 1;
    ev.push(...steps(M, 1));
    if (wallF < 0 && A.x >= LIM - 1e-6) wallF = M.frame;
    if (hitF < 0 && hitsOf(M.events).length) hitF = M.frame;
  }
  assert.ok(hitF > 0, 'acertou');
  assert.equal(hitF, wallF, 'contato e borda no mesmo quadro');
  ev.push(...steps(M, 40));
  assert.equal(of(ev, 'zbnTromba').length, 0, 'o contato vence');
});
test('separação máxima não é parede: o javali que se afasta segue andando até a borda real', () => {
  const M = placed(-100, -400), [A, B] = M.fighters;
  turnTo(A, 1); B.face = 1;
  // o rival atordoado (fora do VOLUNTARY): ninguém corrige a distância
  disparada(M, A);
  const ev = [];
  let over = 0;
  for (let i = 0; i < 40; i++) {
    B.st = 'hitstun'; B.stunT = 99; B.sf = 0;
    ev.push(...steps(M, 1));
    if (Math.abs(A.x - B.x) > 960) over++;
    if (A.mf > 10 && A.mf < 30 && Math.abs(A.x) < LIM - 1) assert.equal(of(M.events, 'zbnTromba').length, 0, 'sem trombada antes da borda');
  }
  void over;
  // com o rival livre, a separação o puxa (VOLUNTARY) e o javali não para
  const N = placed(LIM - 300, LIM - 1000), [P, Q] = N.fighters;
  turnTo(P, 1);
  disparada(N, P);
  const ev2 = steps(N, 40);
  assert.equal(of(ev2, 'zbnTromba').length, 1, 'chegou à borda real e trombou');
  assert.ok(Math.abs(P.x - Q.x) <= 961, 'a separação puxou o rival');
});
// ---------- limpeza: reinício, KO, nova investida ----------
test('reinício e nova investida começam do zero; KO limpa tudo', () => {
  const M = placed(-700, 700), [A, B] = M.fighters;
  disparada(M, A);
  while (A.mf < 25) steps(M, 1);
  assert.equal(A.zbnLong, 1);
  // termina o round com o rival nocauteado por outro caminho
  B.hp = 1;
  const go = sim('go');
  B.x = A.x + 80;
  steps(M, 3);
  let k = 0; while (M.round === 1 && k++ < 600) steps(M, 1);
  assert.equal(M.round, 2, 'novo round');
  k = 0; while (M.phase !== 'fight' && k++ < 600) steps(M, 1);
  steps(M, 1);
  for (const f of ['zbnLong', 'zbnArmorSpent', 'zbnHit', 'zbnRun']) assert.equal(A[f] | 0, 0, `${f} zerado no round novo`);
  assert.equal(A.zbnAt, -1);
  // nova investida: a origem é a de agora
  M.fighters[0].x = -700; M.fighters[1].x = 700;
  disparada(M, A);
  while (A.mf < 11) steps(M, 1);
  assert.ok(sim('zbnProgress')(A) <= 30, `sem carga guardada (${sim('zbnProgress')(A)})`);
  assert.equal(A.zbnLong | 0, 0);
  void go;
});
test('KO: a Disparada que nocauteia não deixa trombada pendente; o javali nocauteado no meio da corrida também não', () => {
  const r = chargeAt(150);
  r.B.hp = 1;
  const M = placed(-350, 0), [A, B] = M.fighters;
  B.hp = 1;
  disparada(M, A);
  const ev = steps(M, 120);
  assert.ok(of(ev, 'roundKO').length >= 1, 'nocauteou');
  assert.equal(of(ev, 'zbnTromba').length, 0);
  const N = placed(LIM - 300, LIM - 900), [P, Q] = N.fighters;
  turnTo(P, 1); P.hp = 1;
  disparada(N, P);
  steps(N, 12);
  const applyContact = sim('applyContact'), H = sim('HIT_DEFAULTS');
  applyContact(N, Q, P, Object.assign({}, H, { idx: 0, unblock: true, dmg: 40, g: 0, akb: [0, -380] }), [P.x, -100], null);
  const ev2 = steps(N, 60);
  assert.equal(of(ev2, 'zbnTromba').length, 0, 'nocauteado não trombra');
});
// ---------- determinismo, replay, espelho ----------
test('determinismo e replay: a mesma semente repete a partida; a cópia por structuredClone segue igual', () => {
  const r1 = playMatch(S, { p1: 'zebunda', p2: 'tide', seed: 7, l1: 'normal', l2: 'normal' });
  const r2 = playMatch(S, { p1: 'zebunda', p2: 'tide', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  const M = S.createMatch({ p1: 'zebunda', p2: 'kane', seed: 13 });
  const a = S.createAI(0, 'aggressive', 41, 'mestre'), b = S.createAI(1, 'defensive', 43, 'mestre');
  let snap = null; const inputs = [];
  for (let i = 0; i < 2400 && M.phase !== 'matchEnd'; i++) {
    if (i === 600) snap = structuredClone(M);
    const inp = [S.aiInput(a, M), S.aiInput(b, M)];
    if (i >= 600) inputs.push(inp);
    S.stepMatch(M, inp);
  }
  const R = snap;
  for (const inp of inputs) S.stepMatch(R, inp);
  const key = X => JSON.stringify(X.fighters.map(F => [F.x, F.y, F.hp, F.st, F.mv, F.mf, F.zbnAt, F.zbnLong, F.zbnArmorSpent]));
  assert.equal(key(R), key(M), 'o replay divergiu');
});

function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'zebunda', p2: slot ? 'zebunda' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -260 * k; B.x = 260 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  const fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.SPECIAL | fwd : i === 90 ? I.SPECIAL : i === 150 ? I.SPECIAL | I.UP : i === 210 ? I.SPECIAL | back : i > 250 && i < 290 ? back : i === 300 ? I.SPECIAL | fwd : i === 380 ? I.SPECIAL | I.DOWN : i === 440 ? I.HEAVY | back : 0);
  const foePlan = i => (i % 70 === 30 ? I.KICK : i > 300 && i < 340 ? I.BLOCK : 0);
  for (let i = 0; i < 500 && M.phase === 'fight'; i++) {
    const a = plan(i), b = foePlan(i);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([A.mv, A.mf, A.st, A.hp, B.st, B.hp, Math.round((B.x - A.x) * k * 100), Math.round(A.x * k * 100), Math.round(B.y * 100), A.zbnLong | 0, A.zbnArmorSpent | 0].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  }
});
function zzScript(slot, k) {
  const M = S.createMatch({ p1: 'zebunda', p2: 'zebunda', seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -300 * k; B.x = 300 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  for (let i = 0; i < 600 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    // os dois disparam juntos (troca), depois um dispara e o outro pula, depois um defende
    const a = i % 120 === 0 ? I.SPECIAL | fa : i % 120 === 60 ? I.HEAVY | (A.face > 0 ? I.LEFT : I.RIGHT) : 0;
    const b = i % 120 === 0 ? I.SPECIAL | fb : i % 120 === 14 ? I.UP | fb : i % 240 > 160 ? bb | I.BLOCK : 0;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([Math.round(A.x * k * 100), A.hp, A.st, A.mv, A.mf, A.zbnLong | 0, A.zbnArmorSpent | 0, Math.round(B.x * k * 100), B.hp, B.st, B.mv, B.mf, B.zbnLong | 0, B.zbnArmorSpent | 0].join(','));
  }
  return rows;
}
test('Zé contra Zé: o mesmo resultado com os dois em qualquer slot, inclusive na troca de Disparadas', () => {
  const a = zzScript(0, 1), b = zzScript(1, -1);
  const i = a.findIndex((r, k) => r !== b[k]);
  assert.equal(i, -1, `difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  assert.equal(a.length, b.length);
});
// ---------- regras de palco ----------
test('regras de palco ligadas e desligadas: partidas inteiras, deterministas, e a borda do mercado é a mesma 966', () => {
  for (const o of [{}, { stage: 'mercado', fixtures: true, items: true }, { stage: 'mercado', fixtures: false, props: false }, { stage: 'mercado', fixtures: true, rule: 'pvvTide' }]) {
    const run = () => {
      const M = S.createMatch(Object.assign({ p1: 'zebunda', p2: 'tide', seed: 21 }, o));
      const a = S.createAI(0, 'aggressive', 3, 'mestre'), b = S.createAI(1, 'chaotic', 5, 'mestre');
      let f = 0, tries = 0;
      while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) { S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]); for (const e of M.events) if (e.type === 'move' && e.slot === 0 && e.id === 'SF') tries++; f++; }
      return { f, wins: M.wins.join(':'), hp: M.fighters.map(F => F.hp).join(':'), tries, phase: M.phase };
    };
    const r1 = run(), r2 = run();
    assert.equal(r1.phase, 'matchEnd', JSON.stringify(o));
    assert.deepEqual(r1, r2, `determinismo ${JSON.stringify(o)}`);
    const w = wallRun(1, 0, 200);
    void w;
  }
  const M = S.createMatch({ p1: 'zebunda', p2: 'tide', seed: 5, skipIntro: true, stage: 'mercado', fixtures: true, items: true });
  const [A, B] = M.fighters;
  A.x = LIM - 200; B.x = LIM - 700; A.face = 1; B.face = 1;
  S.stepMatch(M, [0, 0]); turnTo(A, 1);
  S.stepMatch(M, [I.SPECIAL | I.RIGHT, 0]);
  const { k, ev } = tontoFrames(M, A, 90);
  assert.equal(of(ev, 'zbnTromba').length, 1, 'trombou no mercado com as regras ligadas');
  assert.equal(k, 36);
});
// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36, 40] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        const ev = steps(M, 130);
        if (hitsOf(ev).length || ev.some(e => e.type === 'cineStart' && e.slot === 0)) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});
test('aberturas acertam de pé a 90 e 110 contra storm e monk; L1 H HF HU K KD a 60 e 110', () => {
  const miss = [];
  for (const foe of ['storm', 'monk']) for (const id of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) for (const dist of [90, 110]) {
    const M = match(foe, dist), [A] = M.fighters;
    S.startMoveForTest(M, A, id);
    if (!hitsOf(steps(M, 40)).length) miss.push(`${id}@${dist}x${foe}`);
  }
  for (const id of ['L1', 'H', 'HF', 'HU', 'K', 'KD']) for (const dist of [60, 110]) {
    const M = match('storm', dist), [A] = M.fighters;
    S.startMoveForTest(M, A, id);
    if (!hitsOf(steps(M, 60)).length) miss.push(`${id}@${dist}`);
  }
  assert.deepEqual(miss, []);
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'zebunda', p2: slot ? 'zebunda' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 280; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane; ← troca de lado', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição do rival difere ${dpos.toFixed(2)} u`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: termina com o rival do outro lado`);
    }
  }
});
test('combos fluidos: multi, cancel X, último golpe forte e dano total na faixa (leve 110–135, chute 125–150)', () => {
  for (const fin in FIRST) {
    const mv = C.moves[fin];
    assert.ok(mv.multi, `${fin} multi`);
    assert.deepEqual([...mv.cancel], ['X'], `${fin} cancela no supremo`);
    assert.equal(mv.hits[mv.hits.length - 1].big, 2, `${fin} fecha forte`);
    const tot = mv.hits.reduce((s, h) => s + h.dmg, 0);
    const [lo, hi] = fin[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(tot >= lo && tot <= hi, `${fin}: ${tot}`);
    for (const h of mv.hits) { assert.ok(!h.armor, 'combo sem armadura'); }
  }
  // as sequências não ganham armadura nem trombada
  const src = read('src/moves/zebunda-combos.js').replace(/\/\/.*$/gm, '');
  assert.ok(!/armor/.test(src), 'nenhuma armadura nos combos');
});
// ---------- supremo e agarrão ----------
test('supremo Estouro da Porteira: barra cheia, cinemática própria, 260 ou mais (meta 272)', () => {
  const M = match('kane', 260), [A, B] = M.fighters;
  A.meter = 100;
  const hp0 = B.hp;
  const ev = steps(M, 1, I.SUPER).concat(steps(M, 460));
  assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'zbnPorteira'), 'cinemática própria');
  const dmg = hp0 - B.hp;
  assert.ok(dmg >= 260, `dano ${dmg}`);
  assert.equal(dmg, 272, 'meta da ficha em alvo neutro');
  assert.equal(M.cine, null);
});
test('Abraço de Urso pune a guarda parada e causa o dano da cinemática', () => {
  const M = match('tide', 90), [A, B] = M.fighters;
  const hp0 = B.hp;
  S.startMoveForTest(M, A, 'HB');
  const ev = steps(M, 140, 0, I.BLOCK | I.RIGHT);
  assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'zbnAbraco'), 'agarrou em guarda');
  assert.equal(hp0 - B.hp, 96);
});

// ---------- IA ----------
test('IA: usa a Disparada (chega a 120 u) e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane', 'koi']) {
    let firm = 0;
    const r = playMatch(S, { p1: 'zebunda', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && (e.type === 'zbnFirme' || e.type === 'zbnLonga')) firm++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (firm) used++;
    n++;
  }
  assert.ok(used >= 4, `mecânica em ${used} de ${n} partidas`);
});

test('pulo duplo (pedido do usuário): segundo pulo com animação própria, aéreos e Disparada intactos, IA usa', () => {
  const up2 = (M, dir = 0) => { steps(M, 1, I.UP | dir); steps(M, 10, dir); return steps(M, 1, I.UP | dir); };
  const land = (M, A) => { let k = 0; while (A.y < -1 && k++ < 200) steps(M, 1); return k < 200; };
  // o segundo ↑ no ar sobe de novo com a cambalhota própria (jump2 para a frente, jump2b para trás); não há terceiro
  for (const [dir, anim] of [[I.RIGHT, 'jump2'], [I.LEFT, 'jump2b']]) {
    const M = placed(-300, 300), [A] = M.fighters, y0 = (steps(M, 1, I.UP | dir), steps(M, 10, dir), A.y), ev = steps(M, 1, I.UP | dir);
    assert.ok(A.anim === anim && C.anims[anim], `segundo pulo com ${anim} próprio do Zé`);
    assert.equal(of(ev, 'jump', 0).filter(e => e.n === 2).length, 1, 'evento do segundo pulo');
    steps(M, 6, dir); assert.ok(A.y < y0 - 40, `subiu de novo (${y0.toFixed(0)} → ${A.y.toFixed(0)})`);
    steps(M, 2, I.UP | dir); steps(M, 3); assert.equal(A.jumps, 2, 'sem terceiro pulo');
  }
  // cada aéreo sai depois do segundo pulo e o javali pousa; a Disparada depois do pulo duplo chega a 120 u
  for (const id of ['JL', 'JK', 'JH', 'JLD', 'JKD', 'JHD', 'JS', 'JSD']) {
    const M = placed(-300, 300), [A] = M.fighters;
    up2(M); steps(M, 6); S.startMoveForTest(M, A, id);
    assert.ok(land(M, A), `${id} pousa depois do segundo pulo`);
  }
  const M = placed(-500, 500), [A] = M.fighters;
  up2(M); land(M, A); steps(M, 20);
  assert.equal(of(disparada(M, A).concat(steps(M, 40)), 'zbnFirme', 0).length, 1, 'Disparada depois do pulo duplo');
  // a IA usa o segundo pulo
  let dj = 0;
  for (const [level, foe, seed] of [['normal', 'tide', 21], ['mestre', 'kane', 22], ['mestre', 'koi', 23]]) {
    playMatch(S, { p1: 'zebunda', p2: foe, seed, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && e.type === 'jump' && e.n === 2) dj++; } });
  }
  assert.ok(dj >= 2, `segundos pulos da IA: ${dj}`);
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['zebunda', 'zebunda-special', 'zebunda-plus', 'zebunda-combos', 'zebunda-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['zebunda', 'zebunda-combo', 'zebunda-cine', 'zebunda-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-zebunda.js') + read('src/fighters/draw-zebunda-extra.js');
const SFX_SRC = read('src/audio/sfx-zebunda.js');
test('todos os sons, impactos, mvfx, eventos e cenas referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(zbn\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(zbn\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(zbn\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /name: '(zbn\w+Fx)'/g)) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx emitido ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(zbn\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  // os eventos das duas cinemáticas (a lista `events` de cada CINE; 'dmg' é do motor)
  const cineBlocks = [...MOVE_SRC.matchAll(/^CINE\.zbn\w+ = \{[\s\S]*?^\};/gm)].map(m => m[0]);
  assert.equal(cineBlocks.length, 2, 'duas cinemáticas');
  const cineEv = uniq(cineBlocks.map(b => b.slice(b.indexOf('events:'), b.indexOf('final:'))).join('\n'), /\[[^'\[\]]*,\s*'(zbn\w+)'/g);
  assert.ok(cineEv.length >= 8, `eventos de cena: ${cineEv.length}`);
  for (const n of cineEv) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinefx ausente: ${n}`);
  for (const n of ['cine.zbnPorteira', 'cine.zbnAbraco', 'zbnTonto', 'intro', 'victory', 'timeLose', 'stagger']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, DOM nem apresentação; tudo com o prefixo zbn', () => {
  const src = (MOVE_SRC + read('src/fighters/zebunda.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const all = src + FX_SRC + SFX_SRC + read('src/fighters/draw-zebunda-rig.js') + read('src/fighters/draw-zebunda-motion.js');
  const tops = [...all.replace(/\/\/.*$/gm, '').matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(zbn|ZBN|Zbn)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.zbn* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const ctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-zebunda.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const { SFX } = new vm.Script('({ SFX })', { filename: 'sfx-api.js' }).runInContext(ctx);
  const names = Object.keys(SFX).filter(k => k.startsWith('zbn'));
  assert.ok(names.length >= 16, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- a vista 5.0 ----------
test('vista 5.0: partida inteira contra a IA com esqueleto e aparelho finitos; crina e faixas não esticam; HUD desenha', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.zebunda, 'perfil registrado');
  const M = K.createMatch({ p1: 'zebunda', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.zebunda.look;
  let f = 0, maxStretch = 0, bristled = 0, tonto = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0];
    maxStretch = Math.max(maxStretch, ropeStretch(vs[0].extra));
    if (vs[0].extra.bristle > 0.5) bristled++;
    if (F.st === 'parried') tonto++;
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0 || (F.mv === 'SF' && f % 2 === 0)) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 60, w: 300, h: 18, K: 1, side: 0 });
      L.hudDraw(ctx, M, F, { x: 900, y: 60, w: 300, h: 18, K: 1, side: 1 });
      assert.ok(L.hudLabel(M, F));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(maxStretch <= 1.15, `corda esticou ${maxStretch.toFixed(3)}`);
  assert.ok(bristled > 0, 'a crina eriçou com a armadura disponível');
  void tonto;
  assert.equal(vs[0].extra.resets, 0, 'cordas nunca dispararam');
});
test('o boneco da seleção (sem campos de combate, env.M null) desenha o Zé em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'zebunda', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx(), L = K.CHARS.zebunda.look;
  const fids = Object.keys(K.CHARS.zebunda.anims).filter(a => a.startsWith('fid.'));
  assert.ok(fids.length >= 3, 'gestos de espera');
  for (const anim of ['idle', 'intro', 'victory', 'timeLose', 'zbnTonto', ...fids]) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  // HUD com o boneco sem campos (a seleção nunca chama, mas não pode quebrar)
  L.hudDraw(ctx, null, F, { x: 20, y: 60, w: 300, h: 18, K: 1, side: 0 });
  assert.ok(L.hudLabel(null, F));
});
for (const K4 of [false, true]) test(`efeitos ${K4 ? 'com' : 'sem'} Kairos: impactos, mvfx, eventos e cinemáticas desenham valores finitos`, () => {
  const { K, calls } = fxCtx(K4);
  const { seen, gone } = fxSweep(K);
  assert.deepEqual([...gone], [4, 4], 'a cena do corredor se apaga sozinha fora da cinemática');
  const zbn = Object.keys(K.FXD).filter(n => n.startsWith('zbn'));
  const missing = zbn.filter(n => !seen.has(n));
  assert.deepEqual(missing, [], `efeitos nunca nascidos: ${missing.join(', ')}`);
  assert.ok(calls.sound > 50, 'os efeitos tocam som');
});
