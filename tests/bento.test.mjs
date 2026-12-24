// Testes do Bento, o Barqueiro das Duas Margens (motor 5.0, MoveGo; ficha docs/travessia/ficha-bento.md).
// A mecânica Remada e Volta: a ponta do remo (Pá longa e lenta, Cabo curto e rápido) troca uma única vez ao entrar no
// primeiro quadro ativo das quatro remadas (SN SF HD HB), em erro, acerto, guarda, aparo e absorção; interrompida antes
// do primeiro ativo a ponta fica; SD inverte no quadro 12. Os outros comandos (inclusive X e as dez sequências) não
// mexem nela. Alcance da variante na simulação, no desenho e na IA; clone no meio da troca; espelho Bento × Bento;
// Convés com e sem Balanço; round novo em Pá; supremo de 274 nas duas pegadas; a prova cruzada contra a Lina; a vista
// 5.0 numa partida inteira (remo, corda das cabaças), o HUD e o boneco da seleção.
// Rodar: node --test tests/bento.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.bento;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const ROW = ['SN', 'SF', 'HD', 'HB'];
const VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];
const base = id => (id ? id.split('~')[0] : id);
const verOf = id => (id && id.endsWith('~C') ? 1 : 0);
const vid = (id, g) => (g ? id + '~C' : id);

function match(p2 = 'tide', dist = 200, p1 = 'bento', o = {}) {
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
const contactOf = (ev, slot = 0) => ev.filter(e => (e.type === 'hit' && e.slot === slot) || ((e.type === 'block' || e.type === 'parry' || e.type === 'guardBreak') && e.attacker === slot));
// entrada de cada remada com o Bento olhando para a direita
const BITS = { SN: I.SPECIAL, SF: I.SPECIAL | I.RIGHT, SD: I.SPECIAL | I.DOWN, SU: I.SPECIAL | I.UP, SB: I.SPECIAL | I.LEFT, HD: I.HEAVY | I.DOWN, HB: I.HEAVY | I.LEFT };

// roda uma remada na pegada g e devolve a linha do tempo (golpe, quadro, ponta) e os eventos
function rowRun(id, g, o = {}) {
  const foe = o.foe || 'tide', M = match(foe, o.dist || 600, 'bento', o.rule ? { rule: o.rule } : {}), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000;
  A.bntTip = g;
  const rows = [], ev = [];
  const DC = S.CHARS[foe], old = DC.absorbHit;
  if (o.absorb) DC.absorbHit = () => true;
  // na guarda a Iara já está segurando antes do golpe (apertar junto com o golpe rápido do Cabo seria aparo)
  if (o.block) for (let i = 0; i < 20; i++) S.stepMatch(M, [0, I.BLOCK]);
  try {
    for (let i = 0; i < 70; i++) {
      const a = i === 0 ? BITS[id] : 0;
      let b = o.block ? I.BLOCK : 0;
      if (o.parry && A.st === 'attack' && A.mf === C.moves[vid(id, g)].s - 3) b = I.BLOCK;
      S.stepMatch(M, [a, b]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
      rows.push({ st: A.st, mv: A.mv, mf: A.mf, tip: A.bntTip });
    }
  } finally { if (o.absorb) { if (old) DC.absorbHit = old; else delete DC.absorbHit; } }
  return { M, A, B, rows, ev };
}
// confere a regra: na versão de partida até o quadro s − 1, trocada do quadro s em diante, uma única vez
function checkSwap(r, id, g, label) {
  const want = vid(id, g), s = C.moves[want].s;
  const live = r.rows.filter(x => x.st === 'attack' && base(x.mv) === id);
  // aparado, o golpe acaba no próprio primeiro ativo (o lutador sai em 'parried' no mesmo passo): s quadros vivos bastam
  assert.ok(live.length >= s, `${label}: o golpe ficou vivo até o primeiro ativo`);
  for (const x of live) {
    assert.equal(x.mv, want, `${label}: versão ${x.mv} no quadro ${x.mf}`);
    assert.equal(x.tip, x.mf < s ? g : 1 - g, `${label}: ponta ${x.tip} no quadro ${x.mf} (s = ${s})`);
  }
  assert.equal(r.rows[r.rows.length - 1].tip, 1 - g, `${label}: a ponta ficou trocada`);
  const sw = r.ev.filter(e => e.type === 'bntSwap' && e.slot === 0);
  assert.equal(sw.length, 1, `${label}: ${sw.length} trocas`);
  assert.deepEqual([sw[0].from, sw[0].to, sw[0].why], [g, 1 - g, 'row'], `${label}: troca ${JSON.stringify(sw[0])}`);
}

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status da ficha, remo longo e perfil de movimento', () => {
  assert.ok(C, 'CHARS.bento carregado');
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Bento, o Barqueiro das Duas Margens');
  assert.equal(C.short, 'BENTO');
  assert.equal(C.glyph, '舟');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.weight, s.jumpV, s.gravity], [1010, 235, 190, 555, 2, 1.06, 1300, 3400]);
  assert.equal(C.R.s, 1.03);
  assert.equal(C.R.weapon, 'spear');
  assert.match(read('src/fighters/draw-bento-motion.js'), /defineMotion\('bento', \{/);
  const extra = read('src/moves/bento-extra.js').trim().split('\n');
  assert.equal(extra[extra.length - 1], 'CHAR_DEFS.bento = BNT_DEF;');
});

// ---------- variantes ----------
test('variantes ocultas: as quatro remadas e o SD com tempos próprios; as outras 43 iguais ao original; sem X~C', () => {
  const own = { SN: [13, 7], SF: [15, 9], HD: [14, 8], HB: [14, 6] };
  for (const id of ROW) {
    const P = C.moves[id], Q = C.moves[id + '~C'];
    assert.ok(Q && Q.hidden, `${id}~C escondida`);
    assert.deepEqual([P.s, Q.s], own[id], `${id}: preparo Pá/Cabo`);
    assert.ok(P.hits[0].dmg > Q.hits[0].dmg, `${id}: a pá bate mais forte`);
    assert.equal(Q.tier, P.tier, `${id}~C: nível`);
  }
  assert.equal(C.moves.SN.hits[0].dmg, 50); assert.equal(C.moves['SN~C'].hits[0].dmg, 34);
  for (const id of ['SD', 'SD~C']) assert.equal(C.moves[id].total, 22, `${id}: 22 quadros`);
  assert.ok(!C.moves['X~C'], 'X não tem versão de cabo');
  let n = 0;
  for (const id of VISIBLE) {
    if (ROW.includes(id) || id === 'SD' || id === 'X') continue;
    const P = C.moves[id], Q = C.moves[id + '~C'];
    assert.ok(Q && Q.hidden, `${id}~C existe e está escondida`);
    n++;
    assert.deepEqual([Q.s, Q.a, Q.r, Q.total, Q.tier, Q.tierCancel, !!Q.air, !!Q.special], [P.s, P.a, P.r, P.total, P.tier, P.tierCancel, !!P.air, !!P.special], `${id}~C: tempos`);
    assert.deepEqual(Q.chain || null, P.chain || null, `${id}~C: sequência`);
    assert.deepEqual(Q.cancel, P.cancel, `${id}~C: cancelamentos`);
    assert.equal(Q.hits.length, P.hits.length, `${id}~C: acertos`);
    P.hits.forEach((h, k) => {
      const q = Q.hits[k];
      assert.deepEqual([q.f, q.n, q.dmg, q.h, q.kb.join()], [h.f, h.n, h.dmg, h.h, h.kb.join()], `${id}~C acerto ${k}`);
      // a mão de trás sai de hF + u·(sb − sg)·s: girar o remo 180° só muda o arredondamento de float32 (≈1e-5 u)
      h.boxes.forEach((fr, j) => fr.forEach((b, i) => b.forEach((v, c) => assert.ok(Math.abs(v - q.boxes[j][i][c]) < 1e-3, `${id}~C: caixa ${k}/${j}/${i} difere`))));
    });
    // o remo do desenho está invertido (a pá vai para trás): a animação não é a mesma
    assert.notEqual(Q.animId, P.animId);
  }
  assert.equal(n, 43);
  // nunca muda o golpe compartilhado: o original continua sem marca de variante
  for (const id of VISIBLE) assert.ok(!C.moves[id].bntBase && !C.moves[id].hidden, `${id} intacto`);
});

// ---------- alcance ----------
test('alcance: SN de Pá ≈ 180 u e de Cabo ≈ 92 u (moveReach); a IA lê o da variante em curso', () => {
  const rP = S.moveReach(C, 'SN'), rC = S.moveReach(C, 'SN~C');
  assert.ok(rP >= 176 && rP <= 184, `Pá ${rP.toFixed(1)}`);
  assert.ok(rC >= 88 && rC <= 96, `Cabo ${rC.toFixed(1)}`);
  for (const id of ROW) assert.ok(S.moveReach(C, id) > S.moveReach(C, id + '~C') + 50, `${id}: a pá alcança mais`);
  const M = match('tide', 300), [A] = M.fighters, reach = sim('bntAiReach');
  A.bntTip = 0; assert.equal(reach(A, 'SN'), rP);
  A.bntTip = 1; assert.equal(reach(A, 'SN'), rC);
  assert.equal(reach(A, 'K'), S.moveReach(C, 'K~C'));
});

test('cérebro: em Cabo a tabela traz as remadas e o SD `~C` (alcance, tempo e dano da variante); em Pá é a de sempre', () => {
  const table = sim('aiMoveTable'), M = match('tide', 300), [A, B] = M.fighters;
  A.bntTip = 0;
  assert.equal(table(C, A), table(C), 'Pá: a tabela base, a mesma referência');
  A.bntTip = 1;
  const t = table(C, A), base = table(C);
  assert.notEqual(t, base);
  assert.equal(t.length, base.length);
  for (const id of ['SN', 'SF', 'HD', 'HB', 'SD']) {
    const e = t.find(x => x.id === id), v = C.moves[id + '~C'];
    if (!e) continue;
    assert.equal(e.reach, S.moveReach(C, id + '~C'), id);
    assert.equal(e.s, v.hits[0].f, id);
    assert.equal(e.total, v.total, id);
  }
  for (const e of t) if (!['SN', 'SF', 'HD', 'HB', 'SD'].includes(e.id)) assert.equal(e, base.find(x => x.id === e.id), e.id);
  // o rival sem a função: a mesma tabela com ou sem o lutador
  const OC = S.CHARS.tide;
  assert.equal(table(OC, B), table(OC));
  // o golpe em curso pelo id da tabela
  assert.equal(C.aiBaseId('SN~C'), 'SN');
  assert.equal(C.aiBaseId('L1'), 'L1');
});

test('IA: mid e far sem golpes curtos; o gancho não passa na frente da defesa com o rival golpeando ao alcance', () => {
  const D = sim('AI_DATA').bento;
  assert.ok(!D.mid && !D.far, 'sem listas de média e longa distância');
  const threat = sim('bntAiThreat'), M = match('tide', 120), [A, B] = M.fighters;
  assert.equal(threat(B, 120), false, 'rival parado');
  steps(M, 1, 0, I.HEAVY);
  let k = 0;
  while (B.st !== 'attack' && k++ < 4) steps(M, 1);
  assert.equal(B.st, 'attack');
  assert.equal(threat(B, 120), true, 'rival golpeando ao alcance');
  assert.equal(threat(B, 900), false, 'rival golpeando longe');
});

test('pulo duplo: segundo pulo com animação própria (para a frente e para trás), aéreo depois dele, a ponta não muda', () => {
  for (const [g, side, anim] of [[0, I.RIGHT, 'jump2'], [1, I.RIGHT, 'jump2'], [0, I.LEFT, 'jump2b']]) {
    const M = match('tide', 500), [A] = M.fighters;
    A.bntTip = g;
    steps(M, 1, I.UP | side);
    let k = 0;
    while (A.st !== 'air' && k++ < 12) steps(M, 1, side);
    steps(M, 10, side);
    const ev = steps(M, 1, side).concat(steps(M, 1, I.UP | side));
    assert.equal(A.anim, anim, `${g} ${anim}`);
    assert.equal(A.jumps, 2);
    assert.ok(ev.some(e => e.type === 'jump' && e.n === 2), 'evento do segundo pulo');
    assert.ok(A.vy < 0, 'sobe de novo');
    assert.ok(C.anims[anim], 'animação do Bento, não a genérica');
    steps(M, 6, side);
    steps(M, 1, I.KICK);
    assert.equal(A.st, 'attack', 'aéreo depois do pulo duplo');
    assert.ok(C.moves[base(A.mv)].air, `aéreo ${A.mv}`);
    assert.equal(A.bntTip, g, 'a ponta não muda');
    // terceiro pulo não sai
    const M2 = match('tide', 500), [A2] = M2.fighters;
    steps(M2, 1, I.UP); k = 0;
    while (A2.st !== 'air' && k++ < 12) steps(M2, 1);
    steps(M2, 10); steps(M2, 1, I.UP); steps(M2, 6); steps(M2, 1, I.UP);
    assert.equal(A2.jumps, 2, 'só dois pulos');
  }
});

test('IA: o pulo duplo aparece nas partidas da CPU contra a Iara (níveis 4 e 8)', () => {
  let j2 = 0;
  for (const level of [4, 8]) for (const seed of [3, 7]) {
    playMatch(S, { p1: 'bento', p2: 'tide', l1: level, l2: level, seed, maxFrames: 60 * 90, onFrame: M => {
      for (const e of M.events) if (e.type === 'jump' && e.slot === 0 && e.n === 2) j2++;
    } });
  }
  assert.ok(j2 > 0, `segundos pulos ${j2}`);
});

test('alvo colado e a 140 u contra a Iara neutra: Pá alcança nos dois; Cabo alcança colado e erra a 140', () => {
  for (const [g, dist, want] of [[0, 40, true], [1, 40, true], [0, 140, true], [1, 140, false]]) {
    const M = match('tide', dist), [A] = M.fighters;
    A.bntTip = g;
    const ev = steps(M, 1, I.SPECIAL).concat(steps(M, 40));
    assert.equal(hitsOf(ev).length > 0, want, `${g ? 'Cabo' : 'Pá'} a ${dist}: ${hitsOf(ev).length} acertos`);
    assert.equal(A.bntTip, 1 - g, 'trocou mesmo errando');
  }
});

// ---------- a troca no primeiro ativo ----------
test('as quatro remadas trocam a ponta no primeiro ativo, uma vez, nas duas pegadas: erro, acerto, guarda, aparo e absorção', () => {
  const near = { SN: [140, 70], SF: [150, 80], HD: [150, 80], HB: [150, 80] };
  for (const id of ROW) for (const g of [0, 1]) {
    const tag = `${id} ${g ? 'Cabo' : 'Pá'}`, d = near[id][g];
    const miss = rowRun(id, g, { dist: 640 });
    checkSwap(miss, id, g, `${tag} no vazio`);
    assert.equal(contactOf(miss.ev).length, 0, `${tag}: errou de verdade`);
    const hit = rowRun(id, g, { dist: d });
    checkSwap(hit, id, g, `${tag} acertando`);
    assert.ok(hitsOf(hit.ev).length > 0, `${tag}: acertou a ${d}`);
    const blk = rowRun(id, g, { dist: d, block: true });
    checkSwap(blk, id, g, `${tag} na guarda`);
    assert.ok(blk.ev.some(e => (e.type === 'block' || e.type === 'guardBreak') && e.attacker === 0), `${tag}: foi defendido`);
    const par = rowRun(id, g, { dist: d, parry: true });
    checkSwap(par, id, g, `${tag} aparado`);
    assert.ok(par.ev.some(e => e.type === 'parry' && e.attacker === 0), `${tag}: foi aparado`);
    const abs = rowRun(id, g, { dist: d, absorb: true });
    checkSwap(abs, id, g, `${tag} absorvido`);
    assert.equal(contactOf(abs.ev).length, 0, `${tag}: absorvido sem contato`);
  }
});

// interrompe o golpe id (pegada g) com o L1 da Iara chegando no quadro atMf do golpe; os acertos do Bento são absorvidos
function interruptRun(id, g, atMf) {
  const M = match('tide', 70), [A, B] = M.fighters, DC = S.CHARS.tide, old = DC.absorbHit;
  A.bntTip = g;
  const sR = DC.moves.L1.hits[0].f, d = atMf - sR, rows = [];
  DC.absorbHit = () => true;
  try {
    const startA = () => { S.startMoveForTest(M, A, id); };
    const startB = () => { S.startMoveForTest(M, B, 'L1'); };
    if (d >= 0) { startA(); for (let i = 0; i < d; i++) { S.stepMatch(M, [0, 0]); rows.push([A.st, A.mv, A.mf, A.bntTip]); } startB(); }
    else { startB(); for (let i = 0; i < -d; i++) S.stepMatch(M, [0, 0]); startA(); }
    let hitAt = -1;
    for (let i = 0; i < 60; i++) {
      const mf = A.mf, st = A.st;
      S.stepMatch(M, [0, 0]);
      if (hitAt < 0 && M.events.some(e => e.type === 'hit' && e.slot === 1)) hitAt = st === 'attack' ? mf + 1 : -2;
      rows.push([A.st, A.mv, A.mf, A.bntTip]);
    }
    return { A, hitAt, rows };
  } finally { if (old) DC.absorbHit = old; else delete DC.absorbHit; }
}
test('interrompida antes do primeiro ativo a remada mantém a ponta; depois dele, mantém a troca', () => {
  for (const id of ROW) for (const g of [0, 1]) {
    const mv = C.moves[vid(id, g)], tag = `${id} ${g ? 'Cabo' : 'Pá'}`;
    const before = interruptRun(id, g, mv.s - 2);
    assert.equal(before.hitAt, mv.s - 2, `${tag}: o golpe da Iara chegou no quadro ${before.hitAt}`);
    assert.equal(before.A.bntTip, g, `${tag}: interrompida antes, a ponta fica`);
    const after = interruptRun(id, g, mv.s + mv.a + 1);
    assert.equal(after.hitAt, mv.s + mv.a + 1, `${tag}: o golpe da Iara chegou no quadro ${after.hitAt}`);
    assert.equal(after.A.bntTip, 1 - g, `${tag}: interrompida depois, a troca fica`);
  }
});

test('SD: 22 quadros, a ponta muda no quadro 12 com ou sem alvo; interromper até o 11 impede; não empilha a remada', () => {
  for (const g of [0, 1]) {
    const tag = g ? 'Cabo' : 'Pá';
    for (const dist of [640, 90]) {
      const M = match('tide', dist), [A, B] = M.fighters;
      B.hp = B.hpMax = 3000; A.bntTip = g;
      const ev = [];
      for (let i = 0; i < 40; i++) {
        S.stepMatch(M, [i === 0 ? BITS.SD : 0, 0]);
        ev.push(...M.events);
        if (A.st === 'attack' && base(A.mv) === 'SD') {
          assert.equal(A.mv, vid('SD', g), `${tag}: versão`);
          assert.equal(A.bntTip, A.mf < 12 ? g : 1 - g, `${tag} a ${dist}: quadro ${A.mf}`);
        }
      }
      assert.equal(A.bntTip, 1 - g);
      const sw = ev.filter(e => e.type === 'bntSwap' && e.slot === 0);
      assert.equal(sw.length, 1, `${tag}: uma troca`);
      assert.equal(sw[0].why, 'sd');
      if (dist === 90) assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), `${tag}: o giro acerta de perto`);
    }
    const at11 = interruptRun('SD', g, 11), at12 = interruptRun('SD', g, 12);
    assert.equal(at11.hitAt, 11); assert.equal(at11.A.bntTip, g, `${tag}: interrompido no 11 não inverte`);
    assert.equal(at12.hitAt, 12); assert.equal(at12.A.bntTip, 1 - g, `${tag}: no 12 já inverteu`);
  }
  // guardado: o giro é bloqueável
  const M = match('tide', 90), ev = steps(M, 1, BITS.SD, I.BLOCK).concat(steps(M, 30, 0, I.BLOCK));
  assert.ok(ev.some(e => e.type === 'block' && e.attacker === 0), 'SD na guarda');
});

// ---------- os outros comandos não consomem a ponta ----------
const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
test('os outros comandos (base, direcionais, aéreos, especiais e sequências) mantêm a ponta e saem na versão da pegada', () => {
  for (const id of VISIBLE) {
    if (ROW.includes(id) || id === 'SD' || id === 'X') continue;
    for (const g of [0, 1]) for (const dist of [100, 600]) {
      const M = match('kane', dist), [A, B] = M.fighters;
      B.hp = B.hpMax = 3000; A.bntTip = g;
      const ev = [];
      if (AIR[id]) { ev.push(...steps(M, 1, I.UP)); ev.push(...steps(M, 10)); S.startMoveForTest(M, A, id); }
      else S.startMoveForTest(M, A, id);
      let seen = false;
      for (let i = 0; i < 90; i++) {
        S.stepMatch(M, [0, 0]); ev.push(...M.events);
        if (A.st === 'attack' && base(A.mv) === id) { seen = true; assert.equal(A.mv, vid(id, g), `${id} ${g}: versão ${A.mv}`); }
        assert.equal(A.bntTip, g, `${id} na pegada ${g} mudou a ponta (quadro ${A.mf})`);
      }
      assert.ok(seen, `${id}: saiu`);
      assert.ok(!ev.some(e => e.type === 'bntSwap'), `${id}: sem troca`);
    }
  }
});

test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [70, 110, 160, 220]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP | I.RIGHT); steps(M, w); S.startMoveForTest(M, A, id); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 100)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, g = 0, dist = 100, rule) {
  const M = S.createMatch(Object.assign({ p1: slot ? foe : 'bento', p2: slot ? 'bento' : foe, seed: 5, skipIntro: true }, rule ? { rule } : {}));
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  A.bntTip = g;
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = base(A.mv) === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (base(A.mv) === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
    rows.push({ key: [A.mv, A.mf, A.bntTip, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && base(A.mv) !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k, tip: A.bntTip };
}
test('os dez combos fluidos fecham nas duas pegadas, iguais no slot 0 e no slot 1, contra tide, koi e kane, sem mexer na ponta', () => {
  for (const foe of ['tide', 'koi', 'kane']) for (const g of [0, 1]) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin, g), b = comboRun(1, foe, fin, g), tag = `${fin} x ${foe} (${g ? 'Cabo' : 'Pá'})`;
      assert.ok(a.seen, `${tag}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${tag}: ${a.hits} acertos`);
      assert.equal(a.tip, g, `${tag}: a sequência não consome a ponta`);
      assert.equal(a.rows.length, b.rows.length, `${tag}: duração`);
      const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
      assert.equal(i, -1, `${tag}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
      assert.ok(dpos < 0.01, `${tag}: posição do rival difere ${dpos.toFixed(2)} u`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${tag}: termina com o rival do outro lado`);
    }
  }
  // dano dos combos fluidos (a ficha: leve 110–135, chute 125–150)
  for (const fin in FIRST) {
    const mv = C.moves[fin], sum = mv.hits.reduce((t, h) => t + h.dmg, 0);
    if (fin[0] === 'L') assert.ok(sum >= 110 && sum <= 135, `${fin}: ${sum}`); else assert.ok(sum >= 125 && sum <= 150, `${fin}: ${sum}`);
  }
});

// ---------- supremo ----------
test('supremo Última Travessia: 274 nas duas pegadas e a ponta original de volta ao sair da cena', () => {
  // a 140 u (ficha: alcance do toque 130 u, medido do centro do Bento à borda da caixa)
  for (const g of [0, 1]) for (const foe of ['kane', 'tide']) {
    const M = match(foe, 140), [A, B] = M.fighters;
    A.bntTip = g; A.meter = 100;
    const hp0 = B.hp;
    const ev = steps(M, 1, I.SUPER).concat(steps(M, 520));
    assert.ok(ev.some(e => e.type === 'cineStart'), 'cinemática');
    assert.ok(ev.some(e => e.type === 'cineEnd'), 'fim da cena');
    assert.equal(hp0 - B.hp, 274, `${foe} (${g ? 'Cabo' : 'Pá'}): dano ${hp0 - B.hp}`);
    assert.equal(A.bntTip, g, 'a ponta original');
    assert.ok(!ev.some(e => e.type === 'bntSwap'), 'o supremo não consome a ponta');
  }
});

// ---------- clone, espelho, palco, round ----------
test('replay: o clone no meio da troca (antes e depois do primeiro ativo) segue igual ao original', () => {
  for (const g of [0, 1]) for (const cut of [-1, 0, 1]) {
    const M = match('tide', 120), [A] = M.fighters;
    A.bntTip = g;
    steps(M, 1, I.SPECIAL);
    const s = C.moves[vid('SN', g)].s;
    while (A.mf < s + cut) steps(M, 1);
    const copy = structuredClone(M);
    const plan = i => (i === 24 ? I.HEAVY | I.DOWN : i === 60 ? I.SPECIAL | I.DOWN : i % 9 === 0 ? I.LIGHT : 0);
    const trace = MM => { const out = []; for (let i = 0; i < 140; i++) { S.stepMatch(MM, [plan(i), i % 13 === 0 ? I.KICK : 0]); const F = MM.fighters[0], O = MM.fighters[1]; out.push([F.mv, F.mf, F.bntTip, F.bntSwapAt, F.x.toFixed(4), O.hp, O.st].join()); } return out; };
    assert.deepEqual(trace(copy), trace(M), `clone ${g ? 'Cabo' : 'Pá'} em s${cut >= 0 ? '+' : ''}${cut}`);
  }
  const r1 = playMatch(S, { p1: 'bento', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'bento', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
});

function mirrorRun(slot, gA, gB, rule) {
  const M = S.createMatch(Object.assign({ p1: 'bento', p2: 'bento', seed: 5, skipIntro: true }, rule ? { rule } : {}));
  // no convés a inclinação é do mundo (não espelha): lá o slot troca, mas o Bento A fica do mesmo lado
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot && !rule ? -1 : 1;
  A.x = -110 * k; B.x = 110 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  A.bntTip = gA; B.bntTip = gB;
  const rows = [];
  for (let i = 0; i < 360; i++) {
    const fA = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, fB = fA === I.RIGHT ? I.LEFT : I.RIGHT;
    const a = i === 2 ? I.SPECIAL : i === 50 ? I.HEAVY | I.DOWN : i === 100 ? I.SPECIAL | I.DOWN : i === 140 ? I.SPECIAL | fA : i === 200 ? I.HEAVY | fB : i === 250 ? I.LIGHT : i > 260 && i < 300 ? fA : 0;
    const b = i === 8 ? I.SPECIAL : i > 60 && i < 90 ? I.BLOCK : i === 120 ? I.HEAVY | fB : i === 170 ? I.SPECIAL | I.DOWN : i === 230 ? I.KICK : 0;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push({ key: [A.mv, A.mf, A.bntTip, A.st, B.mv, B.mf, B.bntTip, B.st, Math.round(A.hp), Math.round(B.hp)].join(), dx: (B.x - A.x) * k, ax: A.x * k });
  }
  return rows;
}
test('espelho Bento × Bento: pegadas iguais e opostas dão o mesmo resultado nos dois slots, quadro a quadro', () => {
  for (const [gA, gB] of [[0, 0], [1, 1], [0, 1], [1, 0]]) {
    const a = mirrorRun(0, gA, gB), b = mirrorRun(1, gA, gB);
    const i = a.findIndex((r, k) => r.key !== b[k].key || Math.abs(r.dx - b[k].dx) > 0.01 || Math.abs(r.ax - b[k].ax) > 0.01);
    assert.equal(i, -1, `pegadas ${gA}/${gB}: difere no quadro ${i}\n${i >= 0 && a[i].key} ${i >= 0 && a[i].dx}\n${i >= 0 && b[i].key} ${i >= 0 && b[i].dx}`);
  }
});

test('Convés com Balanço, sem Balanço e templo seco: o mesmo alcance, a mesma troca; a inclinação não é passada', () => {
  const timeline = rule => [0, 1].map(g => {
    const r = rowRun('SN', g, { dist: 140, rule });
    checkSwap(r, 'SN', g, `SN ${g} ${rule || 'seco'}`);
    return [hitsOf(r.ev).length > 0, r.rows.map(x => [x.mv, x.mf, x.tip].join()).join(';')];
  });
  const seco = timeline(undefined), conves = timeline('pvvList');
  assert.deepEqual(conves.map(x => x[0]), [true, false], 'a 140: pá acerta, cabo erra');
  assert.deepEqual(conves, seco, 'com e sem Balanço a remada é a mesma');
  // um ciclo inteiro do convés inclinando: Bento escorrega, a ponta não muda
  for (const g of [0, 1]) {
    const M = match('tide', 400, 'bento', { rule: 'pvvList' }), [A] = M.fighters;
    A.bntTip = g;
    const x0 = A.x, ev = steps(M, 560);
    assert.ok(Math.abs(A.x - x0) > 1, 'o convés moveu o Bento');
    assert.equal(A.bntTip, g); assert.ok(!ev.some(e => e.type === 'bntSwap'));
  }
  // os combos e o espelho também no convés
  assert.ok(comboRun(0, 'tide', 'LCF', 1, 100, 'pvvList').seen);
  const a = mirrorRun(0, 0, 1, 'pvvList'), b = mirrorRun(1, 0, 1, 'pvvList');
  assert.equal(a.findIndex((r, k) => r.key !== b[k].key || Math.abs(r.ax - b[k].ax) > 0.01), -1, 'slots trocados no convés');
});

test('cada round começa em Pá, mesmo depois de nocaute no quadro da troca; nenhum campo carrega', () => {
  for (const id of ['SN', 'SD']) {
    const M = match('tide', id === 'SN' ? 140 : 80), [A, B] = M.fighters;
    B.hp = 1;
    const DC = S.CHARS.tide;
    let koAt = null;
    S.stepMatch(M, [BITS[id], 0]);
    for (let i = 0; i < 40 && koAt === null; i++) { S.stepMatch(M, [0, 0]); if (M.events.some(e => e.type === 'roundKO')) koAt = { mf: A.mf, tip: A.bntTip }; }
    assert.ok(koAt, `${id}: nocaute`);
    // SN: o nocaute cai no próprio quadro da troca (primeiro ativo); SD acerta no 8 e inverte no 12, já no nocaute
    if (id === 'SD') { for (let i = 0; i < 60 && A.st === 'attack' && A.mv === 'SD' && A.mf < 12; i++) S.stepMatch(M, [0, 0]); koAt.tip = A.bntTip; }
    assert.equal(koAt.tip, 1, `${id}: a ponta trocou no golpe do nocaute`);
    let n = 0;
    while (!(M.round === 2 && M.phase === 'fight') && n++ < 600) S.stepMatch(M, [0, 0]);
    assert.equal(M.round, 2);
    S.stepMatch(M, [0, 0]);
    assert.equal(A.bntTip, 0, `${id}: o round 2 começa em Pá`);
    assert.equal(A.bntRound, 2);
    assert.ok(A.bntSwapAt < 0 && A.bntVerAt < 0, 'marcas por ação zeradas');
    void DC;
  }
  // a prévia da seleção (sem estado de luta) lê Pá
  assert.equal(sim('bntTipOf')({}), 0);
});

// ---------- HUD ----------
test('HUD: PÁ ou CABO; durante a remada, a próxima ponta aparece até o primeiro ativo', () => {
  const L = C.look, M = match('tide', 600), [A] = M.fighters;
  assert.equal(L.hudLabel(M, A).text, 'PÁ');
  S.stepMatch(M, [I.SPECIAL, 0]);
  assert.equal(L.hudLabel(M, A).text, 'PÁ › CABO');
  while (A.mf < C.moves.SN.s) S.stepMatch(M, [0, 0]);
  assert.equal(L.hudLabel(M, A).text, 'CABO');
  steps(M, 40);
  assert.equal(L.hudLabel(M, A).text, 'CABO');
  S.stepMatch(M, [BITS.SD, 0]);
  assert.equal(L.hudLabel(M, A).text, 'CABO › PÁ');
});

// ---------- IA ----------
test('IA rema nas duas pegadas em partidas reais e termina as partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  // plano §6: uso da mecânica em mais de metade das partidas
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) for (const k of [0, 1]) {
    const ver = [0, 0];
    const r = playMatch(S, { p1: 'bento', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && e.type === 'bntRow') ver[e.ver]++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (ver[0] && ver[1]) used++;
    n++;
  }
  assert.ok(used > n / 2, `remada nas duas pegadas em ${used} de ${n} partidas`);
});

// ---------- auditoria e pureza ----------
const MOVE_SRC = ['bento', 'bento-special', 'bento-plus', 'bento-combos', 'bento-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['bento', 'bento-combo', 'bento-cine', 'bento-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-bento.js') + read('src/fighters/draw-bento-extra.js');
const SFX_SRC = read('src/audio/sfx-bento.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(bnt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(bnt\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\[\d+, '(bnt\w+)'(?:, \{[^\]]*\})?\]/g).filter(n => !/^bntX/.test(n))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(bnt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\[\d+, '(bntX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinefx ausente: ${n}`);
  for (const n of ['cine.bntTravessia', 'intro', 'victory', 'timeLose']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/bento.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const all = src + FX_SRC.replace(/\/\/.*$/gm, '') + SFX_SRC + read('src/fighters/draw-bento-rig.js') + read('src/fighters/draw-bento-motion.js');
  const tops = [...all.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(bnt|BNT|Bnt)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.bnt* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  // cada arquivo como vm.Script próprio, com o caminho real (a cobertura conta por arquivo)
  const sctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-bento.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(sctx);
  const { SFX } = new vm.Script('({ SFX })', { filename: 'bento-sfx-api.js' }).runInContext(sctx);
  const names = Object.keys(SFX).filter(k => k.startsWith('bnt'));
  assert.ok(names.length >= 14, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- a prova cruzada: a aproximação da Lina no Convés ----------
// Lina (lina) é construída em paralelo. Sem ela carregável, o teste fica pulado e diz por quê.
function linaApproach(g, trigger, slot = 0, jump = false) {
  const M = S.createMatch({ p1: slot ? 'lina' : 'bento', p2: slot ? 'bento' : 'lina', seed: 5, skipIntro: true, rule: 'pvvList' });
  // o Convés inclina no mundo (não espelha): nos dois slots o Bento fica à esquerda e a Lina vem da direita
  const A = M.fighters[slot], L = M.fighters[1 - slot];
  A.x = -230; L.x = 230; A.face = 1; L.face = -1;
  S.stepMatch(M, [0, 0]);
  A.bntTip = g;
  let pressed = false, contactD = null;
  const sw = [];
  for (let i = 0; i < 150; i++) {
    const toA = A.x < L.x ? I.LEFT : I.RIGHT;
    const b = jump ? (i === 4 ? I.UP | toA : i === 26 ? I.SPECIAL | toA : toA) : toA;
    const d = Math.abs(L.x - A.x);
    const a = !pressed && A.st !== 'attack' && d <= trigger ? I.SPECIAL : 0;
    if (a) pressed = true;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    for (const e of M.events) {
      if (e.type === 'bntSwap' && e.slot === slot) sw.push(e);
      if (contactD === null && ((e.type === 'hit' && e.slot === slot) || ((e.type === 'block' || e.type === 'parry') && e.attacker === slot))) contactD = Math.abs(L.x - A.x);
    }
    if (pressed && A.st !== 'attack' && i > 40) break;
  }
  return { contactD, sw, tip: A.bntTip, pressed };
}
test('Lina no Convés: variar a pegada contra a aproximação dela (Pá encontra antes, Cabo só de perto; troca uma vez)', t => {
  if (!S.CHARS.lina) { t.skip('lina ainda não carregável (construída em paralelo por outro agente)'); return; }
  const best = [0, 1].map(g => {
    let far = 0;
    for (const trigger of [80, 110, 140, 170, 200, 230]) {
      const r = linaApproach(g, trigger);
      if (!r.pressed) continue;
      assert.equal(r.sw.length, 1, `pegada ${g}, gatilho ${trigger}: ${r.sw.length} trocas`);
      assert.equal(r.tip, 1 - g);
      if (r.contactD !== null) far = Math.max(far, r.contactD);
      // a mesma aproximação no slot 1 dá o mesmo resultado
      const m = linaApproach(g, trigger, 1);
      assert.equal(m.contactD === null ? null : Math.round(m.contactD), r.contactD === null ? null : Math.round(r.contactD), `slot 1, pegada ${g}, gatilho ${trigger}`);
    }
    return far;
  });
  assert.ok(best[0] > 0 && best[1] > 0, `encontros: Pá ${best[0]}, Cabo ${best[1]}`);
  assert.ok(best[0] > best[1] + 40, `a pá encontra a Lina mais longe (${best[0].toFixed(0)} u) que o cabo (${best[1].toFixed(0)} u)`);
  // a rasante da Lina saltando: a remada troca uma vez nas duas pegadas
  for (const g of [0, 1]) { const r = linaApproach(g, 200, 0, true); if (r.pressed) assert.equal(r.sw.length, 1); }
});

// ---------- a vista 5.0 ----------
// cada arquivo roda como vm.Script com o caminho real (cobertura por arquivo); a API sai num script à parte
function viewCtx() {
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, URLSearchParams, Decals: new Proxy({}, { get: () => () => {} }) });
  for (const f of [...simFiles(), ...views]) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null,
    MG_DEV_MAX: typeof MG_DEV_MAX !== 'undefined' ? MG_DEV_MAX : 6, m45Profile: typeof m45Profile !== 'undefined' ? m45Profile : null })`, { filename: 'bento-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  return K;
}
function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip', 'butt']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const R = view.extra.rope;
  for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
}
// a corda das cabaças: cada elo no máximo 1,15× o natural
const ropeStretch = R => { let m = 0; for (let i = 1; i < R.n; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg); return m; };

test('vista 5.0: partida inteira contra a IA com esqueleto, remo e corda finitos; o remo não muda de tamanho; corda ≤ 1,15×', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.bento, 'perfil registrado');
  const M = K.createMatch({ p1: 'bento', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.bento.look, len = K.CHARS.bento.R.spearLen;
  let f = 0, worst = 0, cabo = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0], S0 = vs[0].S;
    if (F.bntTip) cabo++;
    worst = Math.max(worst, ropeStretch(vs[0].extra.rope));
    const l = Math.hypot(S0.tip[0] - S0.butt[0], S0.tip[1] - S0.butt[1]);
    assert.ok(Math.abs(l - len) < 1e-3 * len, `quadro ${f}: remo com ${l.toFixed(2)} (≠ ${len})`);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: f % 30 ? 0 : 1 });
      assert.ok(L.hudLabel(M, F));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(cabo > 60, `a partida passou pelo cabo (${cabo} quadros)`);
  assert.ok(worst <= 1.15, `a corda esticou ${worst.toFixed(3)}×`);
  assert.equal(vs[0].extra.ropeResets, 0, 'a corda nunca disparou');
});

test('o desenho segue a pegada: na guarda em Pá a pá vai à frente; em Cabo o anel vai à frente e a pá atrás', () => {
  const K = viewCtx(), I2 = K.IN;
  for (const g of [0, 1]) {
    const M = K.createMatch({ p1: 'bento', p2: 'tide', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -300; B.x = 300;
    const v = K.makeFighterView(A, 0);
    K.stepMatch(M, [0, 0]); A.bntTip = g;
    for (let i = 0; i < 40; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    const S0 = v.S, f = Math.sign(S0.face) || 1, tip = (S0.tip[0] - S0.hF[0]) * f, ring = (S0.butt[0] - S0.hF[0]) * f;
    if (!g) { assert.ok(tip > 60, `Pá: a pá ${tip.toFixed(0)} u à frente da mão`); assert.ok(ring < -20, `Pá: o anel atrás da mão (${ring.toFixed(0)})`); }
    else { assert.ok(tip < -60, `Cabo: a pá ${tip.toFixed(0)} u atrás da mão`); assert.ok(ring > 5, `Cabo: o anel à frente da mão (${ring.toFixed(0)})`); }
    // a remada vira a pegada no desenho até o fim da recuperação
    K.stepMatch(M, [I2.SPECIAL, 0]); v.step(A, false);
    for (let i = 0; i < 60; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    const T = v.S, t2 = (T.tip[0] - T.hF[0]) * (Math.sign(T.face) || 1);
    assert.ok(g ? t2 > 60 : t2 < -60, `depois da remada a pegada ${g ? 'Pá' : 'Cabo'} aparece (${t2.toFixed(0)})`);
  }
});

test('alcance desenhado: em cada quadro ativo das remadas a ponta do remo desenhada é a da caixa', () => {
  const K = viewCtx(), I2 = K.IN, CH = K.CHARS.bento;
  const bits = { SN: I2.SPECIAL, SF: I2.SPECIAL | I2.RIGHT, HD: I2.HEAVY | I2.DOWN, HB: I2.HEAVY | I2.LEFT };
  for (const id of ROW) for (const g of [0, 1]) {
    const M = K.createMatch({ p1: 'bento', p2: 'tide', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -400; B.x = 400;
    const v = K.makeFighterView(A, 0);
    K.stepMatch(M, [0, 0]); A.bntTip = g;
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    K.stepMatch(M, [bits[id], 0]); v.step(A, false);
    const mv = CH.moves[vid(id, g)], h = mv.hits[0];
    let checked = 0;
    for (let i = 0; i < mv.total; i++) {
      K.stepMatch(M, [0, 0]); v.step(A, false);
      const k = A.mf - h.f;
      if (A.st !== 'attack' || k < 0 || k >= h.n) continue;
      const f = Math.sign(A.face) || 1, front = Math.max(...h.boxes[k].map(b => b[0] + b[2])) - h.pad * CH.R.s;
      const end = g ? v.S.butt : v.S.tip, drawn = (end[0] - A.x) * f;
      assert.ok(Math.abs(drawn - front) <= K.MG_DEV_MAX * CH.R.s + 2, `${id} ${g ? 'Cabo' : 'Pá'} quadro ${A.mf}: desenhado ${drawn.toFixed(1)} × caixa ${front.toFixed(1)}`);
      checked++;
    }
    assert.equal(checked, h.n, `${id} ${g}: ${checked} quadros ativos conferidos`);
  }
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha o Bento em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'bento', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'timeLose', 'fid.bntHat', 'fid.bntRope', 'fid.bntOar']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});

// ---------- os efeitos ----------
// os efeitos (fx) rodam no contexto da vista com os efeitos reais (effects.js) e stubs para som, câmera, partículas,
// decalques, tela e Kairos: cada impacto, mvfx, evento e tempo de cinemática é chamado, e cada efeito nascido é
// desenhado em quatro idades com o canvas que rejeita valor não finito
function fxCtx(K4) {
  const calls = { sound: 0 };
  const noop = new Proxy({}, { get: () => () => {} });
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const deco = mockCtx();
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Camera: { shake() {}, kick() {} }, ScreenFX: noop, Music: { duck() {} },
    Decals: { ctx: deco, begin() { return deco; }, skid() {}, crack() {} },
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 } }, Sound: { sfx() { calls.sound++; } },
    FXP: { moves: {}, hitTypes: {}, events: {}, wallBounce() {} }, Supreme: { extra: {} }, MVFX_SFX: {}, ELEMENT_SFX: {}, URLSearchParams });
  if (K4) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  const files = [...simFiles(), ...views, 'src/fx/effects.js', 'src/fx/bento.js', 'src/fx/bento-combo.js', 'src/fx/bento-cine.js', 'src/fx/bento-extra.js'];
  for (const f of files) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, makeFighterView, startMove, IN, FXD, FXP, Effects, Supreme, MVFX_SFX, ELEMENT_SFX })`, { filename: 'bento-fx-api.js' }).runInContext(ctx);
  K.buildRoster();
  return { K, calls };
}
function drawAll(K, G) {
  const c = mockCtx(), seen = new Set();
  for (const e of K.Effects.list) {
    const d = K.FXD[e.type];
    seen.add(e.type);
    for (const k of [0, 0.3, 0.6, 0.97]) {
      const age = k * e.life;
      if (d.step) d.step(e, age, G);
      d.draw(c, e, age, G);
    }
  }
  K.Effects.clear();
  return seen;
}
for (const K4 of [false, true]) test(`efeitos ${K4 ? 'com' : 'sem'} Kairos: impactos, mvfx, eventos e a travessia desenham valores finitos`, () => {
  const { K, calls } = fxCtx(K4);
  const M = K.createMatch({ p1: 'bento', p2: 'tide', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -100; B.x = 100;
  const views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const tick = () => { K.stepMatch(M, [0, 0]); views.forEach((v, i) => v.step(M.fighters[i], false)); };
  for (let i = 0; i < 4; i++) tick();
  const G = { M, views, frame: M.frame, alpha: 1, cam: { x: 0, y: -200, s: 1 } };
  const seen = new Set();
  const add = s => { for (const t of s) seen.add(t); };
  // impactos: pequeno e grande, para os dois lados
  for (const fn of Object.values(K.FXP.hitTypes)) for (const [dir, big, dmg] of [[1, false, 30], [-1, true, 120]]) { fn(B.x, -110, dir, big, dmg); add(drawAll(K, G)); }
  // mvfx e quadros: parado, correndo e no meio de cada sequência (o rastro de água segue a junta que lidera)
  const mvs = ['SN', 'SN~C', 'SF', 'HD~C', 'LCF', 'LCU', 'KCB', 'LCB', 'KC', 'JSD'];
  for (const [name, fn] of Object.entries(K.FXP.moves)) {
    if (!/bnt|bento/.test(name)) continue;
    for (const st of [{ st: 'idle', mv: null }, { st: 'attack', mf: 10 }, { st: 'run', mv: null, vx: 600 }]) {
      Object.assign(A, st);
      for (const mv of st.st === 'attack' ? mvs : [A.mv]) {
        A.mv = mv;
        if (mv) { const m = K.CHARS.bento.moves[mv]; for (const mf of [m.s - 1, m.s, m.s + m.a - 1]) { A.mf = mf; fn(A, views[0], { o: { x0: -100, x1: 80 }, v: 900 }); } }
        else fn(A, views[0], { o: {}, v: 900 });
      }
      add(drawAll(K, G));
    }
  }
  // as falas de entrada, vitória e gestos (frame.bento, uma vez por quadro de animação)
  const frameFx = K.FXP.moves['frame.bento'];
  Object.assign(A, { st: 'idle', mv: null });
  for (const anim of ['intro', 'victory', 'timeLose', 'fid.bntHat', 'fid.bntRope', 'fid.bntOar']) {
    A.anim = anim;
    for (let f = 0; f < 130; f++) { A.af = f; frameFx(A, views[0]); }
    add(drawAll(K, G));
  }
  // um final de sequência de verdade, quadro a quadro: o rastro de água segue a junta que lidera
  for (const id of ['LCF', 'KCB']) {
    A.x = -60; B.x = 60; K.startMove(M, A, id, 0);
    for (let f = 0; f < 40 && A.st === 'attack'; f++) { tick(); frameFx(A, views[0]); }
    add(drawAll(K, G));
  }
  // eventos da mecânica: as duas pegadas, troca por remada e pelo SD
  for (const [name, fn] of Object.entries(K.FXP.events)) {
    if (!name.startsWith('bnt')) continue;
    for (const e of [{ type: name, slot: 0, from: 0, to: 1, why: 'row', mv: 'SN', ver: 0, id: 'SN', attacker: 1, target: 1, cx: 0, side: 1, ax: -200 },
      { type: name, slot: 0, from: 1, to: 0, why: 'sd', mv: 'SD', ver: 1, id: 'HB', attacker: 1, target: 1, cx: 0, side: -1, ax: 200 }]) { fn(e, G); add(drawAll(K, G)); }
  }
  // os tempos da cinemática (cada remada com o seu k)
  M.cine = { id: 'bntTravessia', f: 0, a: 0, d: 1 };
  for (const [name, fn] of Object.entries(K.Supreme.extra)) {
    if (!name.startsWith('bnt')) continue;
    for (const k of [0, 1, 2]) { fn({ name, o: { k } }, G, A, B, views[0], views[1]); add(drawAll(K, G)); }
  }
  // a cena do rio no tempo inteiro da cinemática, dos dois lados
  for (const side of [1, -1]) {
    K.FXP.events.bntXSetup({ slot: 0, target: 1, cx: 0, side, ax: -200 * side });
    const scene = K.Effects.list.slice(), c = mockCtx();
    for (let f = 0; f < 268; f++) { M.cine.f = f; for (const e of scene) { seen.add(e.type); K.FXD[e.type].draw(c, e, f / 60, G); } }
    K.Effects.clear();
  }
  // fora da cinemática a cena se apaga sozinha
  K.FXP.events.bntXSetup({ slot: 0, target: 1, cx: 0, side: 1, ax: -200 });
  M.cine = null;
  const c = mockCtx();
  for (const e of K.Effects.list) { K.FXD[e.type].draw(c, e, 1, G); assert.equal(e.life, 1, `${e.type} apaga fora da cinemática`); }
  K.Effects.clear();
  const bnt = Object.keys(K.FXD).filter(n => n.startsWith('bnt'));
  const missing = bnt.filter(n => !seen.has(n));
  assert.deepEqual(missing, [], `efeitos nunca nascidos: ${missing.join(', ')}`);
  assert.ok(calls.sound > 40, `os efeitos tocam som (${calls.sound})`);
  // todo mvfx tem som e todo som referenciado existe
  for (const [k, v] of Object.entries(K.MVFX_SFX)) if (k.startsWith('bnt')) assert.ok(v, k);
});

test('perfil de movimento: a versão de Cabo herda o do golpe (a vista pede pelo id corrente); as remadas de Cabo têm o seu', () => {
  const K = viewCtx();
  assert.ok(K.m45Profile, 'm45Profile na vista');
  const keys = ['snap', 'antic', 'lead', 'over', 'follow', 'arc', 'hold', 'squash', 'weight'];
  const pick = P => Object.fromEntries(keys.map(k => [k, P[k]]));
  for (const id of ['L1', 'H', 'K', 'KF', 'LCF', 'KCB', 'SD', 'SU', 'JS']) assert.deepEqual(pick(K.m45Profile('bento', id + '~C')), pick(K.m45Profile('bento', id)), id);
  const gen = pick(K.m45Profile('bento', null));
  for (const id of ['SN~C', 'SF~C', 'HD~C', 'HB~C']) {
    assert.notDeepEqual(pick(K.m45Profile('bento', id)), gen, `${id} não cai no genérico`);
    assert.notDeepEqual(pick(K.m45Profile('bento', id)), pick(K.m45Profile('bento', id.slice(0, 2))), `${id} difere da Pá`);
  }
});
