// Testes do Yǒng, o Soldado de Terracota (motor 5.0, MoveGo): identidade e kit; cada golpe sai e acerta; as PEÇAS como
// corpos físicos de verdade (lançar, cair, quicar, rolar, ser chutada, ser pega do chão, voltar sozinha, o Chamado que
// volta pelo caminho e acerta pelas costas); rachaduras, peça arrancada e Moldar; toco, cabeça fora, peso e andar;
// determinismo, replay (estado com o Float64Array copiado por structuredClone) e simetria espelhada da mecânica e dos dez
// combos contra tide, koi e kane nos dois slots; supremo; IA; auditoria de efeitos e sons; a vista 5.0 numa partida
// inteira (desmonta na queda e remonta), o pano que não estica e o boneco da seleção.
// Rodar: node --test tests/yong.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.yong;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const MoveGoWorld = sim('MoveGoWorld'), mgHash = sim('mgHash');
const yngLaunch = sim('yngLaunch'), yngCallAll = sim('yngCallAll'), yngPieceAt = sim('yngPieceAt');
const ON = 0, FLY = 1, GROUND = 2, CALL = 3, HOME = 4;
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

function match(p2 = 'tide', dist = 200, p1 = 'yong', o = {}) {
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
const world = F => MoveGoWorld.adopt(F.yngW, 7, 4);
const at = (F, pc) => yngPieceAt(world(F), pc, [0, 0]);
const speed = (F, pc) => { const W = world(F), b = pc === 2 ? 6 : pc * 3 + 1; return Math.hypot(W.bget(b, 4), W.bget(b, 5)); };
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Yǒng, o Soldado de Terracota');
  assert.equal(C.short, 'YONG');
  assert.equal(C.glyph, '俑');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.weight], [980, 220, 190, 520, 1, 1.25]);
  assert.equal(C.R.s, 1.05);
  // as versões de toco e as dos especiais de lançar existem, escondidas
  for (const id of ['L1~F', 'L2~B', 'H~F', 'H~B', 'H~FB', 'HU~F', 'LF~F', 'LB~B', 'SN~F', 'SN~FB', 'SU~B', 'SU~FB', 'SD~H', 'JS~F', 'JSD~H']) {
    assert.ok(C.moves[id], `versão ${id}`); assert.ok(C.moves[id].hidden, `${id} escondida`);
  }
  assert.match(read('src/fighters/draw-yong-motion.js'), /defineMotion\('yong', \{/);
  assert.match(read('src/moves/yong-extra.js'), /new MoveGoWorld\(YNG_NB, YNG_NJ/);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais que lançam e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X' || id === 'HD') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36, 40] : [0]) {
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

// ---------- as peças ----------
test('Punho do Exército: o braço sai voando, acerta, quica, cai e assenta no chão; o corpo fica sem ele', () => {
  const M = match('tide', 320), [A, B] = M.fighters;
  const ev = run(M, A, 'SN', 14);
  assert.equal(A.yngS[0], FLY);
  assert.ok(ev.some(e => e.type === 'yngLaunch' && e.pc === 0));
  const ev2 = steps(M, 30);
  const hit = hitsOf(ev2)[0];
  assert.ok(hit && hit.mv === 'yngPeca' && hit.dmg >= 50, 'a peça acertou com o dano da velocidade');
  const ev3 = steps(M, 120);
  assert.ok(ev3.some(e => e.type === 'yngRest' && e.pc === 0) || A.yngS[0] === GROUND, 'assentou');
  assert.equal(A.yngS[0], GROUND);
  assert.ok(speed(A, 0) < 30, 'parada');
  assert.ok(at(A, 0)[1] > -30, `no chão (y ${at(A, 0)[1].toFixed(1)})`);
  void B;
});

test('Cabeça Rolante: a cabeça rola de verdade no chão (giro ≈ velocidade / raio) e derruba acima de 9 u/q', () => {
  const M = match('tide', 520), [A] = M.fighters;
  run(M, A, 'SD', 14);
  assert.equal(A.yngS[2], FLY);
  // depois de quicar, o atrito leva a cabeça a rolar sem deslizar (giro × raio = velocidade)
  let best = Infinity, vmax = 0;
  for (let i = 0; i < 40; i++) {
    steps(M, 1);
    const W = world(A), vx = W.bget(6, 4), w = W.bget(6, 6), r = W.bget(6, 13), y = W.bget(6, 1);
    if (Math.abs(vx) > 150 && y > -r - 2) { best = Math.min(best, Math.abs(w * r - vx) / Math.abs(vx)); vmax = Math.max(vmax, Math.abs(vx)); }
  }
  assert.ok(vmax > 200, `rolando no chão (${vmax.toFixed(0)})`);
  assert.ok(best < 0.12, `rola sem deslizar (diferença ${best.toFixed(3)})`);
  // perto, ela derruba
  const M2 = match('tide', 300), [A2, B2] = M2.fighters;
  const ev = run(M2, A2, 'SD', 40);
  assert.ok(hitsOf(ev).length, 'acertou');
  assert.ok(B2.st === 'juggle' || B2.st === 'down', `derrubou (${B2.st})`);
});

test('o rival chuta a peça caída para longe; o golpe do Yǒng a chuta de volta para a luta', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  run(M, A, 'SN', 100);
  assert.equal(A.yngS[0], GROUND);
  const p = at(A, 0);
  B.x = p[0] + 50; B.face = -1; A.x = -700;
  steps(M, 2);
  const ev = run(M, B, 'KD', 16);
  assert.ok(ev.some(e => e.type === 'yngKicked'), 'chutada pelo rival');
  assert.equal(A.yngS[0], FLY);
  assert.ok(speed(A, 0) > 250, 'voou');
  assert.ok(!hitsOf(ev, 0).length, 'chutada pelo rival não acerta ninguém');
  // o próprio chute do Yǒng
  const M2 = match('tide', 300), [A2] = M2.fighters;
  run(M2, A2, 'SN', 100);
  const q = at(A2, 0);
  A2.x = q[0] - 70; A2.face = 1; M2.fighters[1].x = 500;
  steps(M2, 2);
  const ev2 = run(M2, A2, 'KD', 16);
  assert.ok(ev2.some(e => e.type === 'yngKickOwn'), 'o Yǒng chutou a própria peça');
});

test('passando por cima da peça caída (sem golpear) ele a pega e encaixa; esquecida por 600 quadros, volta sozinha', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  run(M, A, 'SN', 100);
  const p = at(A, 0);
  B.x = 900;
  A.x = p[0] - 150; A.face = 1;
  let picked = false;
  for (let i = 0; i < 120 && !picked; i++) { const ev = steps(M, 1, I.RIGHT); picked = ev.some(e => e.type === 'yngHome' && e.why === 'pick'); }
  assert.ok(picked, 'pegou');
  steps(M, 30);
  assert.equal(A.yngS[0], ON, 'encaixou');
  // esquecida
  const M2 = match('tide', 300), [A2, B2] = M2.fighters;
  run(M2, A2, 'SN', 100);
  B2.x = 900; A2.x = -800;
  const ev = steps(M2, 600);
  assert.ok(ev.some(e => e.type === 'yngHome' && e.why === 'forgot'), 'voltou sozinha');
  steps(M2, 200);
  assert.equal(A2.yngS[0], ON);
});

test('Chamado do Barro: a peça volta pelo caminho, acerta o rival pelas costas (não se defende) e o puxa para perto', () => {
  const M = match('tide', 200), [A, B] = M.fighters;
  // o braço cai atrás do rival
  A.x = -400; B.x = 400; A.face = 1; B.face = -1;
  run(M, A, 'SN', 120);
  assert.equal(A.yngS[0], GROUND);
  const p = at(A, 0);
  B.x = p[0] - 120; B.face = -1; A.x = p[0] - 420;
  steps(M, 2);
  const ev = run(M, A, 'SB', 40, 0);
  // o rival segura a guarda o tempo todo: pelas costas não adianta
  const call = ev.find(e => e.type === 'yngCall');
  assert.ok(call && call.between, 'chamou com o rival entre a peça e ele');
  const st = ev.find(e => e.type === 'yngStrike');
  assert.ok(st && st.behind && st.r === 'hit', `acertou pelas costas (${st && st.r})`);
  assert.ok(Math.abs(B.x - A.x) < 300, `puxado para perto (${Math.abs(B.x - A.x).toFixed(0)})`);
  steps(M, 30);
  assert.equal(A.yngS[0], ON, 'encaixou');
});

test('pelas costas não se defende: o mesmo Chamado com o rival em guarda acerta', () => {
  const M = match('tide', 200), [A, B] = M.fighters;
  A.x = -400; B.x = 400;
  run(M, A, 'SN', 120);
  const p = at(A, 0);
  B.x = p[0] - 120; B.face = -1; A.x = p[0] - 420;
  steps(M, 2, 0, I.BLOCK);
  S.startMoveForTest(M, A, 'SB');
  const ev = steps(M, 40, 0, I.BLOCK);
  const st = ev.find(e => e.type === 'yngStrike');
  assert.ok(st && st.r === 'hit', `acertou apesar da guarda (${st && st.r})`);
});

// ---------- rachaduras, peça arrancada, Moldar ----------
test('golpes racham a peça mais perto; com 3 rachaduras o golpe forte a arranca; Moldar conserta', () => {
  const M = match('kane', 110), [A, B] = M.fighters;
  A.hp = A.hpMax = 5000;
  for (let k = 0; k < 4; k++) { S.startMoveForTest(M, B, 'H'); steps(M, 70); }
  assert.ok(A.yngCrack.some(c => c >= 2), `rachou (${A.yngCrack})`);
  // força a peça da frente no limite e bate de novo
  A.yngCrack = [3, 3, 3];
  const ev = [];
  for (let k = 0; k < 3 && !ev.some(e => e.type === 'yngTear'); k++) { S.startMoveForTest(M, B, 'H'); ev.push(...steps(M, 60)); }
  const tear = ev.find(e => e.type === 'yngTear');
  assert.ok(tear, 'arrancou');
  assert.notEqual(A.yngS[tear.pc], ON, 'a peça saiu do corpo');
  // Moldar: segura o ↓ pesado; a cada 40 quadros −1 rachadura nas presas
  const M2 = match('tide', 600), [A2] = M2.fighters;
  A2.yngCrack = [3, 2, 1];
  S.startMoveForTest(M2, A2, 'HD');
  const ev2 = steps(M2, 130, I.HEAVY | I.DOWN);
  assert.ok(ev2.filter(e => e.type === 'yngMold').length >= 2, 'moldou duas vezes');
  assert.deepEqual(A2.yngCrack, [0, 0, 0]);
});

// ---------- toco, cabeça fora, peso e andar ----------
test('sem o braço da frente, o soco sai com o toco: dano −30%, alcance menor, partida 2 quadros mais curta', () => {
  const full = C.moves.L1, toco = C.moves['L1~F'];
  assert.equal(toco.hits[0].dmg, Math.round(full.hits[0].dmg * 0.7));
  assert.ok(S.moveReach(C, 'L1~F') < S.moveReach(C, 'L1') - 10, 'alcance menor');
  const M = match('tide', 70), [A, B] = M.fighters;
  A.yngS[0] = 1; // braço fora (estado só, para a troca)
  S.startMoveForTest(M, A, 'L1');
  const ev = steps(M, 20);
  assert.equal(A.lastMv, 'L1');
  const h = hitsOf(ev)[0];
  assert.ok(h && h.dmg === toco.hits[0].dmg, 'acertou com o toco');
  // a partida: o acerto sai 2 quadros antes
  const M2 = match('tide', 70), [A2] = M2.fighters;
  S.startMoveForTest(M2, A2, 'L1');
  let f1 = -1, f2 = -1;
  for (let i = 0; i < 20; i++) { if (hitsOf(steps(M2, 1)).length && f1 < 0) f1 = i; }
  const M3 = match('tide', 70), [A3] = M3.fighters;
  A3.yngS[0] = 1;
  S.startMoveForTest(M3, A3, 'L1');
  for (let i = 0; i < 20; i++) { if (hitsOf(steps(M3, 1)).length && f2 < 0) f2 = i; }
  assert.equal(f1 - f2, 2, `partida ${f1} x ${f2}`);
  void B;
});

test('sem a cabeça, o golpe que só pegaria a cabeça passa por cima do pescoço', () => {
  // o rival bate alto: o JL da Iara de cima
  const absorb = sim('yngAbsorbHit');
  const M = match('tide', 100), [A, B] = M.fighters;
  const hb = S.hurtboxes(A)[0];
  const hit = { boxes: [[[0, 0, 10, 10]]], f: 0, dmg: 40 };
  B.mf = 0; B.face = -1; B.x = A.x + 10;
  // uma caixa só na faixa da cabeça
  hit.boxes[0][0] = [-(hb[0] + 10 - B.x), hb[1] + 2, 20, 18];
  A.yngS[2] = 1;
  assert.equal(absorb(M, A, B, hit, [0, 0], null), true, 'passou por cima');
  A.yngS[2] = 0;
  assert.equal(absorb(M, A, B, hit, [0, 0], null), false, 'com a cabeça, acerta');
});

test('cada peça fora: o empurrão leva mais longe (−8% de peso) e o andar fica 6% mais rápido', () => {
  const push = off => {
    const M = match('kane', 120), [A, B] = M.fighters;
    if (off) { A.yngS[0] = 1; A.yngS[1] = 1; }
    S.startMoveForTest(M, B, 'K');
    let v = 0;
    for (let i = 0; i < 20; i++) { steps(M, 1); if (A.st === 'hitstun') v = Math.max(v, Math.abs(A.vx)); }
    return v;
  };
  const v0 = push(false), v2 = push(true);
  assert.ok(Math.abs(v2 / v0 - 1 / (1 - 0.16)) < 0.03, `empurrão ${v0.toFixed(0)} → ${v2.toFixed(0)}`);
  const M = match('tide', 600), [A] = M.fighters;
  A.yngS[2] = 1;
  steps(M, 30, I.RIGHT);
  assert.ok(Math.abs(A.vx - 220 * 1.06) < 2, `andar ${A.vx.toFixed(1)}`);
});

// ---------- determinismo, replay, simetria ----------
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'yong', p2: slot ? 'yong' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -150 * k; B.x = 150 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  const fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.SPECIAL : i === 70 ? I.SPECIAL | I.UP : i === 150 ? I.SPECIAL | I.DOWN : i === 240 ? I.SPECIAL | back : i === 300 ? I.LIGHT : i > 330 && i < 380 ? fwd : 0);
  for (let i = 0; i < 420; i++) {
    const a = plan(i);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    const W = MoveGoWorld.adopt(A.yngW, 7, 4), q = [0, 0];
    const pcs = [0, 1, 2].map(pc => { yngPieceAt(W, pc, q); return A.yngS[pc] ? `${A.yngS[pc]}:${Math.round((q[0] - A.x) * k * 100)}:${Math.round(q[1] * 100)}` : '0'; }).join('|');
    rows.push([A.mv, A.mf, B.st, B.hp, Math.round((B.x - A.x) * k * 100), Math.round(B.y * 100), pcs, A.yngCrack.join('')].join(','));
  }
  return rows;
}
test('simetria: a mecânica das peças no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  }
});

// Yǒng contra Yǒng: um gerente só anda os dois mundos na ordem dos slots e só depois testa os acertos; o roteiro do
// revisor (o Yǒng rachado 3/3/3 levando o Punho do Exército do outro, em guarda, com a peça arrancada) e a mecânica
function yyScript(slot, k, plan, foePlan, cracked) {
  const M = S.createMatch({ p1: 'yong', p2: 'yong', seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -170 * k; B.x = 170 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  if (cracked) A.yngCrack = [3, 3, 3];
  const rows = [], q = [0, 0];
  const pcs = F => { const W = MoveGoWorld.adopt(F.yngW, 7, 4); return [0, 1, 2].map(pc => (F.yngS[pc] ? `${F.yngS[pc]}:${Math.round(yngPieceAt(W, pc, q)[0] * k * 100)}:${Math.round(q[1] * 100)}` : '0')).join('|') + '/' + F.yngCrack.join(''); };
  for (let i = 0; i < 600 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    const a = plan(i, fa, ba), b = foePlan(i, fb, bb);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([Math.round(A.x * k * 100), Math.round(A.y * 100), A.hp, A.st, A.mv, A.mf, pcs(A), Math.round(B.x * k * 100), Math.round(B.y * 100), B.hp, B.st, B.mv, B.mf, pcs(B)].join(','));
  }
  return rows;
}
test('Yǒng contra Yǒng: o mesmo resultado com os dois em qualquer slot, quadro a quadro (um gerente, duas fases)', () => {
  const rachado = (i, f, b) => (i < 200 ? (i % 50 === 0 ? I.LIGHT : 0) : i === 260 ? I.SPECIAL | b : i > 300 && i < 400 ? I.HEAVY | I.DOWN : i === 450 ? I.SPECIAL | b : i % 40 === 0 ? I.KICK : 0);
  const mecanica = (i, f, b) => (i === 2 ? I.SPECIAL : i > 20 && i < 50 ? f : i === 70 ? I.SPECIAL | I.UP : i === 130 ? I.SPECIAL | b : i === 190 ? I.SPECIAL | I.DOWN : i === 250 ? I.SPECIAL | b : i === 300 ? I.SPECIAL : i === 330 ? I.SPECIAL | I.DOWN : i === 420 ? I.SPECIAL | b : 0);
  const guarda = (i, f, b) => (i % 90 === 45 ? I.SPECIAL : i % 90 === 70 ? I.KICK | I.DOWN : b);
  const lanca = (i, f, b) => (i % 60 === 10 ? I.SPECIAL : i % 60 === 40 ? I.SPECIAL | b : 0);
  let tears = 0;
  for (const [name, plan, foe, cracked] of [['rachado × guarda', rachado, guarda, true], ['mecânica × guarda', mecanica, guarda, false], ['mecânica × lança e chama', mecanica, lanca, true]]) {
    const a = yyScript(0, 1, plan, foe, cracked), b = yyScript(1, -1, plan, foe, cracked);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${name}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.equal(a.length, b.length, `${name}: duração`);
    tears += a.filter(r => r.split(',')[6].includes('1:')).length > 0 ? 1 : 0;
  }
  assert.ok(tears > 0, 'alguma peça saiu nos roteiros');
});

test('peças contra o giro de reflexo, a invulnerabilidade a projétil e o radar engolido', () => {
  // o Giro de Guarda da Lança da Tempestade (reflect e pinv) rebate o Punho do Exército: nenhum dano, a peça volta
  {
    const M = match('storm', 420), [A, B] = M.fighters, hp0 = B.hp;
    S.startMoveForTest(M, A, 'SN');
    const ev = [];
    let started = false;
    for (let i = 0; i < 90; i++) {
      const R = M.projectiles.find(P => !P.dead && P.type === 'yngPeca');
      if (!started && R && Math.abs(B.x - R.x) < 180) { S.startMoveForTest(M, B, 'SN'); started = true; }
      ev.push(...steps(M, 1));
    }
    assert.ok(started, 'o giro começou');
    assert.ok(ev.some(e => e.type === 'yngReflected'), 'a peça foi rebatida');
    assert.ok(!ev.some(e => e.type === 'yngStrike' && e.r === 'hit'), 'a peça rebatida não acerta');
    assert.equal(B.hp, hp0, 'nenhum dano');
  }
  // invulnerável a projétil: a peça passa sem acertar; sem a invulnerabilidade, o Chamado acerta
  {
    const M = match('kane', 300), [A, B] = M.fighters;
    S.startMoveForTest(M, A, 'SN');
    let ev = [];
    for (let i = 0; i < 40; i++) { B.pinv = 1; ev.push(...steps(M, 1)); }
    assert.ok(!ev.some(e => e.type === 'yngStrike'), 'atravessou o rival invulnerável');
    assert.equal(A.yngS[0] === ON, false, 'o braço continua fora');
    B.pinv = 0;
    steps(M, 60);
    yngCallAll(M, A);
    ev = steps(M, 40);
    assert.ok(ev.some(e => e.type === 'yngStrike' && e.r === 'hit'), 'sem a invulnerabilidade, a volta acerta');
  }
  // o radar que outro kit come (a órbita do Monolito) leva a força da peça: ela cai sem dano
  {
    const M = match('kane', 360), [A, B] = M.fighters, hp0 = B.hp;
    S.startMoveForTest(M, A, 'SN');
    let R = null;
    for (let i = 0; i < 30 && !R; i++) { steps(M, 1); R = M.projectiles.find(P => !P.dead && P.type === 'yngPeca'); }
    assert.ok(R, 'o radar nasceu');
    sim('killProj')(M, R, 'swallow');
    const ev = steps(M, 60);
    assert.ok(ev.some(e => e.type === 'yngEaten' && e.pc === 0), 'a peça perdeu a força');
    assert.ok(!ev.some(e => e.type === 'yngStrike'), 'e não acertou');
    assert.equal(B.hp, hp0);
  }
});

test('câmera: as peças soltas viram pontos para enquadrar (cameraPoints), as presas não', () => {
  const M = match('kane', 300), [A] = M.fighters;
  assert.equal(C.cameraPoints(A), null, 'tudo preso: nenhum ponto');
  S.startMoveForTest(M, A, 'SN');
  steps(M, 40);
  const pts = C.cameraPoints(A);
  assert.ok(pts && pts.length === 1, 'o braço solto');
  const q = at(A, 0);
  assert.ok(Math.abs(pts[0][0] - q[0]) < 1e-9 && Math.abs(pts[0][1] - q[1]) < 1e-9, 'no lugar da peça');
});

test('combo fluido sem os braços segue a regra do toco: o acerto do braço que já estava fora sai com 70% do dano', () => {
  const bits = sim('yngHitBits');
  const lc = (off) => {
    const M = match('kane', 90), [A] = M.fighters;
    if (off) { A.yngS[0] = 1; A.yngS[1] = 1; }
    S.startMoveForTest(M, A, 'LC');
    return hitsOf(steps(M, 80));
  };
  const on = lc(false), off = lc(true);
  assert.ok(on.length >= 3 && on.length === off.length, `acertos ${on.length} e ${off.length}`);
  const hits = C.moves.LC.hits, arm = hits.map(h => (bits(h) & 3) !== 0);
  assert.ok(arm.some(Boolean), 'o LC tem acertos de braço');
  const sum = a => a.reduce((t, e) => t + e.dmg, 0);
  const expect = on.reduce((t, e, i) => t + (arm[Math.min(i, arm.length - 1)] ? Math.max(1, Math.round(e.dmg * 0.7)) : e.dmg), 0);
  assert.ok(sum(off) < sum(on), `dano ${sum(on)} → ${sum(off)}`);
  assert.ok(Math.abs(sum(off) - expect) <= hits.length, `dano sem os braços ${sum(off)}, esperado ≈ ${expect}`);
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'yong', p2: slot ? 'yong' : foe, seed: 5, skipIntro: true });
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
    rows.push({ key: [A.mv, A.mf, A.yngS.join(''), B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      // o resultado (golpe, quadro, peças, estado e vida do rival) é igual quadro a quadro; a posição do rival seguro no ar
      // também (yngHoldAt desconta a gravidade pela ordem do passo)
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição do rival difere ${dpos.toFixed(2)} u`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: termina com o rival do outro lado`);
    }
  }
});

test('determinismo e replay: a cópia por structuredClone (com o Float64Array das peças) segue bit a bit igual', () => {
  const M = match('tide', 300), [A] = M.fighters;
  run(M, A, 'SN', 8);
  steps(M, 6);
  assert.notEqual(A.yngS[0], 0, 'a peça está voando');
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].yngW), '[object Float64Array]');
  const plan = i => (i === 20 ? I.SPECIAL | I.LEFT : i === 60 ? I.SPECIAL | I.UP : i % 7 === 0 ? I.LIGHT : 0);
  const hashes = (MM) => { const out = []; for (let i = 0; i < 200; i++) { S.stepMatch(MM, [plan(i), i % 11 === 0 ? I.KICK : 0]); out.push(mgHash(MM.fighters[0].yngW) + ':' + MM.fighters[1].hp + ':' + MM.fighters[0].yngS.join('')); } return out; };
  assert.deepEqual(hashes(copy), hashes(M));
  // e a mesma semente dá a mesma partida inteira
  const r1 = playMatch(S, { p1: 'yong', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'yong', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  assert.equal(mgHash(r1.M.fighters[0].yngW), mgHash(r2.M.fighters[0].yngW));
});

// ---------- supremo ----------
test('supremo O Exército Enterrado: 260 ou mais, as peças voltam inteiras para a cena', () => {
  const M = match('kane', 220), [A, B] = M.fighters;
  A.yngS[0] = 0;
  run(M, A, 'SN', 30);
  A.meter = 100;
  const hp0 = B.hp;
  const ev = steps(M, 1, I.SUPER).concat(steps(M, 420));
  assert.ok(ev.some(e => e.type === 'cineStart'), 'cinemática');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  assert.equal(A.yngS.join(''), '000', 'peças encaixadas na cena');
});

// ---------- IA ----------
test('IA usa as peças em partidas reais e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, { p1: 'yong', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && (e.type === 'yngLaunch' || e.type === 'yngCall')) mech++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used >= 3, `mecânica em ${used} de ${n} partidas`);
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['yong', 'yong-special', 'yong-plus', 'yong-combos', 'yong-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['yong', 'yong-combo', 'yong-cine', 'yong-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-yong.js');
const SFX_SRC = read('src/audio/sfx-yong.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(yng\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(yng\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(yng\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(yng\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(yng\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const ev of ['yngXPit', 'yngXRise', 'yngXVolley', 'yngXSpears', 'yngXChariot', 'yngXPieces', 'yngXRejoin', 'yngXSettle']) assert.ok(new RegExp(`\\b${ev}\\(e`).test(FX_SRC), `cinefx ausente: ${ev}`);
  for (const n of ['fid.yngDust', 'fid.yngSocket', 'fid.yngNeck', 'cine.yngExercito', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, trigonometria do JS no mundo das peças, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/yong.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const world = read('src/moves/yong-extra.js').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**']) assert.ok(!world.includes(bad), `mundo das peças: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(yng|YNG)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.yng* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('yng'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- a vista 5.0 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...simFiles(), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'yong-view.js' });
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
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const sk of ex.skirt) for (let i = 0; i < sk.n; i++) assert.ok(Number.isFinite(sk.x[i]) && Number.isFinite(sk.y[i]), `${label}: saia`);
  for (const q of ex.rib.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: fita`);
}

// a saia de placas como lamela de verdade (molde: out/terracota/yong/revisao/saia.mjs): o ângulo de cada coluna (do
// pino ao nó de baixo) com o "para baixo" do corpo, o leque (fileira de baixo ÷ faixa da cintura), fileiras cruzadas
// (a ordem das colunas ao longo do corpo se inverte), coluna virada para cima e o elo. Na Muralha de Placas a aba da
// frente sobe como escudo de propósito: esses quadros ficam de fora da conta da aba da frente.
function skirtMeter() {
  const acc = [0, 1].map(() => ({ n: 0, ang: 0, fan: 0, cross: 0, up: 0, stretch: 0, shield: 0 }));
  const COLS = 3, ROWS = 4;
  acc.measure = view => {
    const S = view.S, f = Math.sign(S.face) || 1;
    let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const nx = -uy * f, ny = ux * f;
    view.extra.skirt.forEach((sk, k) => {
      const a = acc[k];
      if (sk.shieldK > 0) { a.shield++; return; }
      a.n++;
      for (let c = 0; c < COLS; c++) {
        const i1 = (ROWS - 1) * COLS + c, dx = sk.x[i1] - sk.x[c], dy = sk.y[i1] - sk.y[c];
        const cos = -(dx * ux + dy * uy) / (Math.hypot(dx, dy) || 1);
        a.ang = Math.max(a.ang, Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI);
        if (dx * ux + dy * uy > 0) a.up++;
      }
      const b0 = (ROWS - 1) * COLS, w0 = Math.hypot(sk.x[COLS - 1] - sk.x[0], sk.y[COLS - 1] - sk.y[0]) || 1;
      a.fan = Math.max(a.fan, Math.hypot(sk.x[b0 + COLS - 1] - sk.x[b0], sk.y[b0 + COLS - 1] - sk.y[b0]) / w0);
      const top = Math.sign((sk.x[COLS - 1] - sk.x[0]) * nx + (sk.y[COLS - 1] - sk.y[0]) * ny);
      let crossed = 0;
      for (let r = 1; r < ROWS && !crossed; r++) for (let c = 1; c < COLS; c++) {
        const p = r * COLS + c;
        if (Math.sign((sk.x[p] - sk.x[p - 1]) * nx + (sk.y[p] - sk.y[p - 1]) * ny) !== top) { crossed = 1; break; }
      }
      a.cross += crossed;
      a.stretch = Math.max(a.stretch, sk.stretch());
    });
  };
  acc.check = label => acc.forEach((a, k) => {
    const who = `${label}, aba ${k ? 'de trás' : 'da frente'}`;
    assert.ok(a.ang <= 35.5, `${who}: coluna a ${a.ang.toFixed(1)}° do "para baixo" do corpo (cone de 35°)`);
    assert.ok(a.fan <= 1.12, `${who}: leque ${a.fan.toFixed(2)}×`);
    assert.equal(a.cross, 0, `${who}: fileiras cruzadas em ${a.cross} quadros`);
    assert.equal(a.up, 0, `${who}: coluna virada para cima em ${a.up} quadros`);
    assert.ok(a.stretch <= 1.01, `${who}: elo ${a.stretch.toFixed(3)}`);
  });
  return acc;
}

test('saia de placas: presa no cone de 35°, sem leque, sem fileira cruzada nem elo esticado (andar 1500 q, parado, pulo, golpes)', () => {
  const K = viewCtx(), I2 = K.IN;
  const M = K.createMatch({ p1: 'yong', p2: 'kane', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -500; B.x = 700;
  const v = K.makeFighterView(A, 0), acc = skirtMeter();
  const run = (n, inp) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [typeof inp === 'function' ? inp(i) : inp, 0]); v.step(A, M.hitstop > 0); acc.measure(v); } };
  // andar, parar, voltar, frear, correr (o roteiro do revisor)
  const plan = i => { const k = i % 300; return k < 90 ? I2.RIGHT : k < 120 ? 0 : k < 210 ? I2.LEFT : k < 230 ? 0 : k < 232 ? I2.RIGHT : k < 236 ? 0 : I2.RIGHT; };
  for (let i = 0; i < 1500; i++) { run(1, plan(i)); if (A.x > 400) A.x = -500; }
  // parado (respiração e alerta)
  A.x = -300; run(240, 0);
  // pulos no lugar, para a frente e para trás
  for (const dir of [0, I2.RIGHT, I2.LEFT, I2.RIGHT]) { run(1, I2.UP | dir); run(70, dir); A.x = Math.max(-500, Math.min(300, A.x)); }
  // golpes de perna e de corpo (a coxa empurra a aba) e no ar
  B.x = A.x + 180; B.face = -1;
  for (const inp of [I2.HEAVY, I2.KICK, I2.KICK | I2.LEFT, I2.KICK | I2.DOWN, I2.KICK | I2.UP, I2.HEAVY | I2.RIGHT, I2.KICK | I2.RIGHT, I2.LIGHT, I2.HEAVY | I2.UP]) {
    run(1, inp); run(55, 0); B.x = A.x + 180; B.hp = B.hpMax;
  }
  run(1, I2.UP | I2.RIGHT); run(8, 0); run(1, I2.KICK); run(60, 0);
  acc.check('andar, parar, pular e golpear');
  assert.ok(acc[0].n > 2000 && acc[1].n > 2000);
});

test('vista 5.0: partida inteira contra a IA com esqueleto e aparelho finitos; desmonta na queda e remonta; a saia não estica nem sai do cone', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.yong, 'perfil registrado');
  const M = K.createMatch({ p1: 'yong', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.yong.look;
  let f = 0, apart = 0, simFree = 0, maxStretch = 0;
  const meter = skirtMeter();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0], V = vs[0].yngV;
    if (F.st === 'down' && V && V.pc.some(p => p && p.src === 'rig')) apart++;
    if (V && V.pc.some(p => p && p.src === 'sim')) simFree++;
    for (const sk of vs[0].extra.skirt) maxStretch = Math.max(maxStretch, sk.stretch());
    meter.measure(vs[0]);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(L.hudLabel(M, F));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(simFree > 0, 'a peça da simulação foi desenhada solta');
  assert.ok(apart > 0, 'caído, o corpo se desmontou na vista');
  assert.ok(maxStretch <= 1.15, `a saia esticou ${maxStretch.toFixed(3)}`);
  meter.check('partida contra a IA');
  assert.equal(vs[0].extra.skirtResets, 0, 'saia nunca disparou');
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha o Yǒng em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'yong', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.yngDust', 'fid.yngSocket', 'fid.yngNeck']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});
