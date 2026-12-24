// Delírio, o Sonho Febril (motor 5.0, docs/multigods/ficha-delirio.md): identidade; cada golpe e cada versão de forma
// acerta; a MUTAÇÃO FEBRIL (a Roda, os dois lugares, a Febre, o Delírio com o eco e os +10%, o Despertar tonto); o
// tentáculo físico; simetria quadro a quadro (também contra si mesmo); determinismo e replay; os dez combos espelhados;
// supremo; IA; o gerente invisível; auditoria de efeitos e sons; pureza; a vista 5.0, o boneco e os efeitos desenhados.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.delirio;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const mgHash = sim('mgHash'), dlrWorld = sim('dlrWorld'), dlrTipOf = sim('dlrTipOf'), dlrSetForm = sim('dlrSetForm'), dlrFever = sim('dlrFever'), dlrInit = sim('dlrInit');
const [TENT, PINCA, ASAS, CAUDA] = [1, 2, 3, 4];
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);
const FOES = ['tide', 'koi', 'kane'];

function match(p2 = 'tide', dist = 200, p1 = 'delirio', o = {}) {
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
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status, aparelho e perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Delírio, o Sonho Febril');
  assert.equal(C.short, 'DELÍRIO');
  assert.equal(C.glyph, '譫');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.airDashes, s.weight], [1100, 262, 222, 640, 2, 1, 0.94]);
  assert.equal(C.R.s, 1.02);
  // as versões de forma ficam escondidas e trocam no quadro em que o golpe começa
  for (const id of ['L1~T', 'LU~T', 'H~P', 'HF~P', 'KD~C', 'KB~C', 'JS~A', 'SU~A']) { assert.ok(C.moves[id], `versão ${id}`); assert.ok(C.moves[id].hidden, `${id} escondida`); }
  assert.match(read('src/fighters/draw-delirio-motion.js'), /defineMotion\('delirio', \{/);
  assert.match(read('src/fighters/draw-delirio-rig.js'), /class DlrGownFlap/);
  assert.match(read('src/moves/delirio-extra.js'), /MoveGoWorld/);
  for (const n of ['fid.dlrScratch', 'fid.dlrThermo', 'fid.dlrGiggle', 'cine.dlrPesadelo', 'intro', 'victory', 'dlrGlide', 'dlrDizzy']) assert.ok(C.anims[n], `animação ${n}`);
});

// ---------- cada golpe ----------
const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
function hitTrial(id, form, foe = 'kane') {
  for (const dist of [80, 120, 170, 240, 340, 440]) {
    for (const w of AIR[id] ? [6, 10, 16, 22, 28, 36, 40, 44] : [0]) {
      const M = match(foe, dist), [A, B] = M.fighters;
      B.hp = B.hpMax = 3000;
      if (form) dlrSetForm(M, A, form, 'teste');
      let got = null;
      if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); got = A.mv; } else { S.startMoveForTest(M, A, id); steps(M, 1); got = A.mv; }
      if (hitsOf(steps(M, 120)).length) return got || true;
    }
  }
  return null;
}
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const miss = [];
  for (const id of VISIBLE) if (id !== 'X' && id !== 'SB' && id !== 'SD' && !hitTrial(id)) miss.push(id);
  assert.deepEqual(miss, []);
});
test('cada versão de forma troca no início e acerta (tentáculo, pinça, cauda, asas)', () => {
  const FORM = { T: TENT, P: PINCA, C: CAUDA, A: ASAS };
  const miss = [];
  for (const vid of Object.keys(C.moves).filter(k => k.includes('~'))) {
    const [id, f] = vid.split('~'), got = hitTrial(id, FORM[f]);
    if (got !== vid) miss.push(`${vid} (${got})`);
  }
  assert.deepEqual(miss, []);
});

// ---------- a mecânica ----------
test('Febre Alta: a próxima da Roda entra no lugar dela (+25 de Febre), dura 600 quadros; lugar ocupado troca', () => {
  const M = match('tide', 300), [A] = M.fighters;
  dlrInit(M, A);
  const q = A.dlrQ.slice(0, 2);
  assert.ok(q.every(f => f >= 1 && f <= 4) && A.dlrQ.length >= 4, 'a Roda tem as próximas formas');
  const ev = run(M, A, 'SD', 50);
  const mut = ev.find(e => e.type === 'dlrMutate');
  assert.ok(mut && mut.form === q[0], 'mutou a primeira da Roda');
  assert.equal(q[0] <= 2 ? A.dlrArm : A.dlrBack, q[0]);
  assert.ok(A.dlrFv >= 250 - 50 && A.dlrFv <= 250, `Febre ${A.dlrFv}`);
  assert.deepEqual(Array.from(A.dlrQ).slice(0, 1), [q[1]], 'a Roda andou');
  // o tempo: 600 quadros e a forma cai
  const arm = q[0] <= 2;
  if (arm) A.dlrArmT = 3; else A.dlrBackT = 3;
  const ev2 = steps(M, 6);
  assert.ok(ev2.some(e => e.type === 'dlrShed' && e.why === 'time'), 'a forma caiu no fim do tempo');
  assert.equal(arm ? A.dlrArm : A.dlrBack, 0);
  // lugar ocupado: troca (a velha cai)
  dlrSetForm(M, A, TENT, 'teste'); steps(M, 1); dlrSetForm(M, A, PINCA, 'teste');
  assert.equal(A.dlrArm, PINCA); assert.equal(A.dlrArmOld, TENT); assert.equal(A.dlrArmT, 600);
});
test('a Febre: cai 0,1 a cada três quadros, "tic" a cada quarto, e em 100 o Delírio muta os dois lugares por 300 quadros', () => {
  const M = match('tide', 400), [A] = M.fighters;
  dlrInit(M, A);
  dlrFever(M, A, 240); steps(M, 30);
  assert.equal(A.dlrFv, 230);
  let ev = []; dlrFever(M, A, 30); ev = ev.concat(M.events.map(e => Object.assign({}, e)));
  assert.ok(ev.some(e => e.type === 'dlrTic' && e.q === 1), 'tic no primeiro quarto');
  dlrFever(M, A, 1000);
  assert.equal(A.dlrDel, 300); assert.ok(A.dlrArm >= 1 && A.dlrArm <= 2 && A.dlrBack >= 3, `formas ${A.dlrArm}/${A.dlrBack}`);
  assert.ok(M.events.some(e => e.type === 'dlrDelirio'));
  // no Delírio a Febre não sobe e as formas não caem pelo tempo
  A.dlrArmT = 1; steps(M, 5); assert.ok(A.dlrArm > 0, 'a forma do braço não caiu no Delírio');
  // o Despertar: tudo cai, Febre zero, tonto quando estiver livre no chão
  A.dlrDel = 2; const ev2 = steps(M, 4);
  assert.ok(ev2.some(e => e.type === 'dlrWake'));
  assert.equal(A.dlrArm, 0); assert.equal(A.dlrBack, 0); assert.equal(A.dlrFv, 0);
  const ev3 = steps(M, 100);
  assert.ok(ev2.concat(ev3).some(e => e.type === 'dlrDizzy'), 'ficou tonto');
  // tonto: o SD não sai
  A.dlrWake = 20; assert.equal(C.canStart(M, A, 'SD'), false);
});
test('Delírio: o golpe de base ganha o eco (+8 depois de 6 quadros) e ele leva 10% a mais', () => {
  const M = match('kane', 110), [A, B] = M.fighters;
  dlrInit(M, A); dlrFever(M, A, 1000); A.dlrArm = 0; A.dlrBack = 0;
  B.hp = B.hpMax = 3000;
  const hp0 = B.hp, ev = run(M, A, 'K', 40);
  const hits = hitsOf(ev);
  assert.ok(hits.length >= 2, `${hits.length} acertos`);
  assert.ok(hits.some(e => e.dmg === 8 || e.fx === 'dlrEcho'), 'o eco acertou');
  assert.ok(ev.some(e => e.type === 'dlrEcho'));
  assert.ok(hp0 - B.hp > hits[0].dmg, 'o eco somou dano');
  // +10% recebido
  const M2 = match('kane', 110), [P, Q] = M2.fighters;
  dlrInit(M2, P); const base = (() => { const hp = P.hp; run(M2, Q, 'K', 30); return hp - P.hp; })();
  const M3 = match('kane', 110), [P3, Q3] = M3.fighters;
  dlrInit(M3, P3); dlrFever(M3, P3, 1000);
  const hp3 = P3.hp; run(M3, Q3, 'K', 30);
  assert.ok(hp3 - P3.hp > base, `Delírio ${hp3 - P3.hp} contra ${base}`);
});
test('o tentáculo: o acerto é a ponta física (chega mais longe que o soco humano) e as formas mudam os números', () => {
  const reach = form => { let far = 0; for (let d = 100; d <= 420; d += 20) { const M = match('kane', d), [A, B] = M.fighters; B.hp = B.hpMax = 3000; if (form) dlrSetForm(M, A, form, 'teste'); if (hitsOf(run(M, A, 'L1', 60)).length) far = d; } return far; };
  const h = reach(0), t = reach(TENT);
  assert.ok(t >= h * 1.4, `alcance do L1: humano ${h}, tentáculo ${t}`);
  const M = match('kane', 140), [A] = M.fighters;
  dlrSetForm(M, A, TENT, 'teste'); const ev = run(M, A, 'L1', 60);
  assert.ok(ev.some(e => e.type === 'dlrLash'), 'a ponta do tentáculo acertou');
  assert.ok(A.dlrW && A.dlrW.length > 0, 'o mundo do tentáculo existe');
  // pinça: dano ×1,25 no H
  const dm = form => { const M2 = match('kane', 120), [P, Q] = M2.fighters; Q.hp = Q.hpMax = 3000; if (form) dlrSetForm(M2, P, form, 'teste'); run(M2, P, 'H', 60); return 3000 - Q.hp; };
  assert.ok(dm(PINCA) >= dm(0) * 1.15, `H: humano ${dm(0)}, pinça ${dm(PINCA)}`);
  // asas: o pulo a mais e a queda mais lenta
  const M3 = match('tide', 500), [W] = M3.fighters;
  dlrSetForm(M3, W, ASAS, 'teste');
  steps(M3, 1, I.UP); steps(M3, 12); steps(M3, 1, I.UP); steps(M3, 12); const y2 = W.y; steps(M3, 1, I.UP); steps(M3, 6);
  assert.ok(W.y < y2 - 20, 'o terceiro pulo com asas');
  const glide = steps(M3, 30, I.UP);
  assert.ok(glide.some(e => e.type === 'dlrGlide') || W.anim === 'dlrGlide', 'planou segurando ↑');
});
test('combo fluido e Abraço mutam; o Abraço muta o lugar vazio', () => {
  const M = match('kane', 100), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000;
  dlrSetForm(M, A, TENT, 'teste');
  const ev = run(M, A, 'HB', 80);
  const mut = ev.filter(e => e.type === 'dlrMutate' && e.why === 'hug');
  assert.equal(mut.length, 1, 'o Abraço mutou');
  assert.ok(mut[0].form >= 3, 'o braço estava ocupado: mutou as costas');
});

// ---------- simetria, determinismo e replay ----------
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'delirio', p2: slot ? 'delirio' : foe, seed: 7, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -120 * k; B.x = 120 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  for (let i = 0; i < 620 && M.phase === 'fight'; i++) {
    const f = (B.x - A.x) * k >= 0 ? (k > 0 ? I.RIGHT : I.LEFT) : (k > 0 ? I.LEFT : I.RIGHT), b = f === I.RIGHT ? I.LEFT : I.RIGHT;
    // a Mutação: insiste no ↓S algumas vezes em cada janela, só quando está livre (o estado também é espelhado)
    const sd = [2, 90, 200, 340].some(t => i >= t && i < t + 40 && i % 4 === t % 4) && /^(idle|walk|crouch)$/.test(A.st);
    const a = sd ? I.SPECIAL | I.DOWN : i > 40 && i < 60 ? f : i === 62 ? I.LIGHT : i === 150 ? I.HEAVY | f
      : i === 240 ? I.KICK | I.DOWN : i === 290 ? I.HEAVY | I.DOWN : i > 380 && i < 440 ? (i % 4 === 0 ? I.LIGHT : f) : i === 470 ? I.SPECIAL | b : i === 530 ? I.UP : i > 531 && i < 560 ? I.UP : 0;
    const o = i % 70 === 30 ? I.SPECIAL : i % 70 === 55 ? I.KICK : 0;
    S.stepMatch(M, slot ? [o, a] : [a, o]);
    // as pontas físicas em coordenada espelhada (o hash do mundo não é invariante ao espelho)
    const q = [0, 0], W = A.dlrW ? [0, 1].map(ch => (A.dlrChainOn[ch] ? (dlrTipOf(dlrWorld(A), ch, q), `${Math.round(q[0] * k * 100)}:${Math.round(q[1] * 100)}`) : '-')).join('|') : 0;
    rows.push([A.mv, A.mf, A.st, A.dlrArm, A.dlrBack, A.dlrArmT, A.dlrBackT, A.dlrFv, A.dlrDel, A.dlrQ.join(''), Math.round(A.hp), B.st, Math.round(B.hp), Math.round((B.x - A.x) * k * 100), Math.round(B.y * 100), Math.round(A.y * 100), W].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  let arm = 0, back = 0;
  for (const foe of FOES) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, j) => r !== b[j]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.ok(a.some(r => r.split(',')[3] !== '0' || r.split(',')[4] !== '0'), `${foe}: mutou no roteiro`);
    arm += a.some(r => r.split(',')[3] !== '0'); back += a.some(r => r.split(',')[4] !== '0');
  }
  assert.ok(arm >= 2 && back >= 2, `os roteiros mutaram braço (${arm}) e costas (${back})`);
});
function ddScript(slot, k, plan, foePlan) {
  const M = S.createMatch({ p1: 'delirio', p2: 'delirio', seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -150 * k; B.x = 150 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [], st = F => [F.dlrArm, F.dlrBack, F.dlrFv, F.dlrDel, (F.dlrQ || []).join('')].join('/');
  for (let i = 0; i < 700 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    S.stepMatch(M, slot ? [foePlan(i, fb, bb), plan(i, fa, ba)] : [plan(i, fa, ba), foePlan(i, fb, bb)]);
    rows.push([Math.round(A.x * k * 100), Math.round(A.y * 100), A.hp, A.st, A.mv, A.mf, st(A), Math.round(B.x * k * 100), Math.round(B.y * 100), B.hp, B.st, B.mv, B.mf, st(B)].join(','));
  }
  return rows;
}
test('Delírio contra Delírio: o mesmo resultado com os dois em qualquer slot, quadro a quadro (um gerente, dois mundos)', () => {
  const muta = (i, f) => (i < 30 ? f : i % 60 === 30 ? I.SPECIAL | I.DOWN : i % 60 === 45 ? I.LIGHT : i % 60 === 50 ? I.HEAVY | f : 0);
  const chicote = (i, f, b) => (i % 50 === 10 ? I.SPECIAL | I.DOWN : i % 50 === 25 ? I.LIGHT : i % 50 === 35 ? I.KICK | I.DOWN : i % 50 === 40 ? b : 0);
  const bolha = (i, f) => (i % 70 === 10 ? I.SPECIAL : i % 70 === 40 ? I.SPECIAL | f : i % 70 === 55 ? I.KICK : 0);
  for (const [name, plan, foe] of [['muta × chicote', muta, chicote], ['muta × bolha', muta, bolha], ['chicote × chicote', chicote, chicote]]) {
    const a = ddScript(0, 1, plan, foe), b = ddScript(1, -1, plan, foe);
    const i = a.findIndex((r, j) => r !== b[j]);
    assert.equal(i, -1, `${name}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.equal(a.length, b.length, `${name}: duração`);
  }
});
test('determinismo e replay: a cópia por structuredClone (com o Float64Array do tentáculo) segue bit a bit igual', () => {
  const M = match('tide', 140), [A] = M.fighters;
  dlrSetForm(M, A, TENT, 'teste'); dlrSetForm(M, A, CAUDA, 'teste'); run(M, A, 'L1', 10);
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].dlrW), '[object Float64Array]');
  const plan = i => (i === 20 ? I.SPECIAL | I.DOWN : i === 60 ? I.KICK | I.DOWN : i % 7 === 0 ? I.LIGHT : 0);
  const hashes = MM => { const out = []; for (let i = 0; i < 240; i++) { S.stepMatch(MM, [plan(i), i % 11 === 0 ? I.KICK : 0]); const F = MM.fighters[0]; out.push(mgHash(F.dlrW) + ':' + MM.fighters[1].hp + ':' + F.dlrFv + ':' + F.dlrArm + F.dlrBack); } return out; };
  assert.deepEqual(hashes(copy), hashes(M));
  const r1 = playMatch(S, { p1: 'delirio', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'delirio', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  assert.equal(mgHash(r1.M.fighters[0].dlrW), mgHash(r2.M.fighters[0].dlrW));
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'delirio', p2: slot ? 'delirio' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, hits = 0, grew = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) { if (seen && e.type === 'hit' && e.slot === slot) hits++; if (e.type === 'dlrGrow' && e.slot === slot) grew++; }
    rows.push({ key: [A.mv, A.mf, A.dlrArm, A.dlrBack, A.dlrCmb, A.dlrFv, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, hits, grew };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane; quatro mudam de forma no meio', () => {
  const grows = new Set();
  for (const foe of FOES) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      if (a.grew) grows.add(fin);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, j) => r.key !== b.rows[j].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, j) => Math.max(Math.abs(r.dx - b.rows[j].dx), Math.abs(r.y - b.rows[j].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição do rival difere ${dpos.toFixed(2)} u`);
    }
  }
  assert.ok(grows.size >= 3, `combos que mudam de forma: ${[...grows].join(' ')}`);
});

// ---------- supremo ----------
test('supremo Pesadelo de Mil Formas: 260 ou mais (+20 com a Febre acima de 75), todas as formas passam', () => {
  for (const foe of FOES) for (const hot of [0, 1]) {
    const M = match(foe, 200), [A, B] = M.fighters;
    dlrInit(M, A); A.meter = 100; if (hot) A.dlrFv = 800;
    const hp0 = B.hp;
    const ev = steps(M, 1, I.SUPER).concat(steps(M, 460));
    assert.ok(ev.some(e => e.type === 'cineStart'), `${foe}: cinemática`);
    assert.ok(hp0 - B.hp >= 260 + hot * 20, `${foe}${hot ? ' (Febre alta)' : ''}: dano ${hp0 - B.hp}`);
    const forms = ev.filter(e => e.type === 'cinefx' && e.name === 'dlrXForm').map(e => e.o.form);
    assert.deepEqual(forms.filter(Boolean), [TENT, PINCA, ASAS, CAUDA], `${foe}: as quatro formas`);
    for (const n of ['dlrXMelt', 'dlrXSnap2', 'dlrXGlass']) assert.ok(ev.some(e => e.type === 'cinefx' && e.name === n), `${foe}: ${n}`);
    assert.ok(ev.some(e => e.type === 'dlrXSetup'));
  }
});

// ---------- IA ----------
test('IA usa a Mutação em mais da metade das partidas, faz a jogada assinatura e termina nos níveis 4 e 8', () => {
  let used = 0, sig = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane', 'koi']) {
    let mut = 0;
    const r = playMatch(S, { p1: 'delirio', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && e.type === 'dlrMutate') mut++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mut) used++;
    if (r.M.fighters[0].dlrSig > 0) sig++;
    n++;
  }
  assert.ok(used > n / 2, `mutou em ${used} de ${n} partidas`);
  assert.ok(sig > n / 2, `jogada assinatura em ${sig} de ${n} partidas`);
});
test('o gerente (projétil sólido longe do palco) não muda a decisão da IA rival', () => {
  const runAI = hide => {
    const M = match('kane', 300), out = [], [A] = M.fighters;
    dlrSetForm(M, A, TENT, 'teste');
    const ai = S.createAI(1, 'aggressive', 31, 'mestre');
    for (let i = 0; i < 600; i++) {
      let saved = null;
      if (hide) { saved = M.projectiles; M.projectiles = saved.filter(P => P.type !== 'dlrMestre'); }
      const b = S.aiInput(ai, M);
      if (hide) M.projectiles = saved;
      out.push(b);
      S.stepMatch(M, [i % 40 === 5 ? I.LIGHT : 0, b]);
    }
    return out;
  };
  assert.deepEqual(runAI(true), runAI(false));
});

// ---------- revisão de 24/12/2026 ----------
test('o eco do Delírio também sai quando quem acerta é a ponta do tentáculo', () => {
  const M = match('kane', 220), [A, B] = M.fighters;
  dlrSetForm(M, A, TENT, 'teste'); steps(M, 12);
  A.x = -110; B.x = 110; A.dlrDel = 200;
  const ev = run(M, A, 'L1~T');
  assert.ok(ev.some(e => e.type === 'dlrLash' && e.r === 'hit'), 'a ponta acertou');
  assert.ok(ev.some(e => e.type === 'dlrEcho'), 'o eco saiu');
});
test('segurar a defesa não escapa da tontura do Despertar', () => {
  for (const bits of [0, S.IN.BLOCK]) {
    const M = match('kane', 500), [A] = M.fighters;
    steps(M, 10, bits); sim('dlrDespertar')(M, A);
    assert.ok(steps(M, 120, bits).some(e => e.type === 'dlrDizzy'), `tonto com a entrada ${bits}`);
  }
});
test('a parede sólida do rival segura o tentáculo', () => {
  const M = match('ink', 220), [A, B] = M.fighters;
  dlrSetForm(M, A, TENT, 'teste'); steps(M, 12);
  A.x = -110; B.x = 110;
  const P = sim('spawnProjectile')(M, B, A, 'trcMount', {}); P.x = 0; P.y = 0; P.t = 60;
  const hp = B.hp, ev = run(M, A, 'L1~T');
  assert.ok(ev.some(e => e.type === 'wallHit'), 'a parede levou o golpe');
  assert.equal(B.hp, hp, 'o rival atrás da parede não perdeu vida');
});
test('o relógio das formas não depende do slot no clarão do supremo do rival', () => {
  const fv = [0, 1].map(slot => {
    const M = match(slot ? 'delirio' : 'kane', 400, slot ? 'kane' : 'delirio'), F = M.fighters[slot], O = M.fighters[1 - slot];
    dlrSetForm(M, F, TENT, 'teste'); O.meter = 1e4;
    S.startMoveForTest(M, O, 'X'); steps(M, 1); assert.ok(M.freeze || M.cine || O.mv === 'X', 'o supremo começou'); steps(M, 20);
    return F.dlrArmT;
  });
  assert.equal(fv[0], fv[1]);
});
test('no quadro 0 do round novo o HUD não mostra a Febre velha', () => {
  const src = read('src/fighters/draw-delirio-extra.js');
  for (const fn of ['hudLabel(M, F)', 'hudDraw(ctx, M, F, B)']) assert.match(src.slice(src.indexOf(fn), src.indexOf(fn) + 90), /dlrRound !== M\.round/, fn);
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['delirio', 'delirio-special', 'delirio-plus', 'delirio-combos', 'delirio-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['delirio', 'delirio-combo', 'delirio-cine', 'delirio-extra'].map(f => read(`src/fx/${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-delirio.js');
test('todos os sons, impactos, mvfx, eventos e cinefx referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  const tables = [...FX_SRC.matchAll(/Object\.assign\((MVFX_SFX|PROJ_SFX), \{([\s\S]*?)\}\);/g)];
  const tabled = tables.flatMap(m => uniq(m[2], m[1] === 'MVFX_SFX' ? /\['(dlr\w+)', [\d.]+\]/g : /: '(dlr\w+)'/g));
  assert.ok(tabled.length > 20, 'as tabelas de som foram lidas');
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(dlr\w+)'/g).concat(tabled)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(dlr\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC) || FX_SRC.includes(`FXP.hitTypes.${n} = `), `impacto ausente: ${n}`);
  const evNames = new Set();
  for (const id of Object.keys(C.moves)) for (const e of C.moves[id].ev || []) evNames.add(e[1]);
  for (const n of [...evNames].concat(uniq(MOVE_SRC, /name: '(dlr\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(dlr\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const ev of ['dlrXMelt', 'dlrXForm', 'dlrXSnap2', 'dlrXGlass', 'dlrXSettle']) assert.ok(new RegExp(`\\b${ev}\\(e, G`).test(FX_SRC), `cinefx ausente: ${ev}`);
  for (const t of ['dlrBolha', 'dlrEspinho', 'dlrMariposa', 'dlrOnda', 'dlrEstouro']) assert.ok(FX_SRC.includes(`PROJ.${t}.draw`), `desenho do projétil ${t}`);
});
test('pureza da simulação: sem Math.random, DOM nem apresentação; tudo com o prefixo; nunca chama o roteiro alheio', () => {
  const src = (MOVE_SRC + read('src/fighters/delirio.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  for (const bad of ['.script(', '.onHit(', '.onTick(', '.onStart(', '.init(M', 'C.box(', 'd.box(', 'd.step(', 'd.init(']) assert.ok(!src.includes(bad), `chamada alheia: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(dlr|DLR)/, `global sem prefixo: ${n}`);
  const fxTops = [...(FX_SRC + SFX_SRC + ['draw-delirio', 'draw-delirio-rig', 'draw-delirio-extra', 'draw-delirio-motion'].map(f => read(`src/fighters/${f}.js`)).join('\n')).matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of fxTops) assert.match(n, /^(dlr|DLR|Dlr)/, `global sem prefixo na apresentação: ${n}`);
});
test('todos os sons SFX.dlr* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`, { Math });
  const names = Object.keys(SFX).filter(k => k.startsWith('dlr'));
  assert.ok(names.length >= 36, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});
test('tamanho: o Delírio entre 160 e 260 KB, o desenho com 26 KB ou mais, arquivos com no máximo 800 linhas', () => {
  const files = fs.readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter(f => /delirio/.test(f) && f.endsWith('.js')).map(f => 'src/' + f);
  let total = 0, draw = 0;
  for (const f of files) { const s = read(f); total += Buffer.byteLength(s); if (/fighters\/draw-delirio/.test(f)) draw += Buffer.byteLength(s); assert.ok(s.split('\n').length <= 800, `${f} passa de 800 linhas`); }
  assert.ok(total >= 160 * 1024 && total <= 260 * 1024, `total ${(total / 1024).toFixed(1)} KB`);
  assert.ok(draw >= 26 * 1024, `desenho ${(draw / 1024).toFixed(1)} KB`);
});

// ---------- a vista 5.0 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx(fx = false) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const fxFiles = fx ? ['src/fx/effects.js', 'src/fx/delirio.js', 'src/fx/delirio-combo.js', 'src/fx/delirio-cine.js', 'src/fx/delirio-extra.js'] : [];
  const stub = () => new Proxy(function () {}, { get: (o, k) => (k === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
    FXP: { hitTypes: {}, moves: {}, events: {}, dashDust() {}, landDust() {} }, MVFX_SFX: {}, PROJ_SFX: {}, ELEMENT_SFX: {}, Supreme: { extra: {} },
    Sound: { sfx() {} }, Camera: { shake() {}, kick() {} }, ScreenFX: { doFlash() {}, doInvert() {} }, sparks() {}, DUST_RGB: [200, 200, 200], Music: { duck() {} } });
  const code = [...simFiles(), ...views, ...fxFiles].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow, dlrSetForm,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null,
    FX: ${fx ? '{ FXD, Effects, FXP, Supreme, PROJ, dlrGhostAt }' : 'null'}, setG: m => { globalThis.G = m; } })`, ctx, { filename: 'delirio-view.js' });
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
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); }, transform(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const g of ex.gown) for (let i = 0; i < g.n; i++) assert.ok(Number.isFinite(g.x[i]) && Number.isFinite(g.y[i]), `${label}: camisola`);
  for (const P of [ex.tentPts, ex.tailPts]) if (P) for (const q of P) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corrente`);
}

test('vista 5.0: partida inteira contra a IA com esqueleto e aparelho finitos; a camisola não estica nem cruza; as formas desenham', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.delirio, 'perfil registrado');
  const M = K.createMatch({ p1: 'delirio', p2: 'kane', seed: 11 });
  K.setG({ M });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.delirio.look;
  let f = 0, stretch = 0, ang = 0, crossed = 0;
  const forms = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0], ex = vs[0].extra;
    stretch = Math.max(stretch, ex.stretch());
    for (const g of ex.gown) { ang = Math.max(ang, g.maxAngle()); if (g.crossed(vs[0].S)) crossed++; }
    if (ex.arm.form) forms.add(ex.arm.form); if (ex.back.form) forms.add(ex.back.form);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 60, w: 300, h: 18, K: 1, side: f % 30 ? 0 : 1 });
      assert.ok(L.hudLabel(M, F, M.fighters[1]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(forms.size >= 3, `formas desenhadas na partida: ${[...forms].join(' ')}`);
  assert.ok(stretch <= 1.15, `pano esticou ${stretch.toFixed(3)}`);
  assert.ok(ang <= 46, `ângulo da camisola ${ang.toFixed(1)}°`);
  assert.equal(crossed, 0, 'fileira da camisola cruzada');
  assert.equal(vs[0].extra.resets, 0, 'o aparelho nunca disparou');
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha o Delírio em todas as cenas e com as formas', () => {
  const K = viewCtx();
  K.setG({ M: null, views: [] });
  const F = { char: 'delirio', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx(), L = K.CHARS.delirio.look;
  for (const anim of ['idle', 'intro', 'victory', 'timeLose', 'fid.dlrScratch', 'fid.dlrThermo', 'fid.dlrGiggle', 'dlrGlide', 'dlrDizzy']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  for (const [arm, back] of [[1, 3], [2, 4]]) {
    Object.assign(F, { dlrQ: [1, 2, 3, 4], dlrArm: arm, dlrBack: back, dlrArmT: 300, dlrBackT: 300, dlrFv: 900, dlrDel: 0 });
    F.anim = 'idle'; F.af = 0; F.aseq++;
    for (let i = 0; i < 60; i++) { F.af++; view.step(F, false); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); L.hudDraw(ctx, null, F, { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 }); }
    finite(view, `boneco com formas ${arm}/${back}`);
  }
});

test('os efeitos desenham sem valor não finito: cada FXD, cada impacto, os projéteis e a cinemática inteira', () => {
  const K = viewCtx(true), { FXD, FXP, Supreme, PROJ, dlrGhostAt } = K.FX, ctx = mockCtx();
  const M = K.createMatch({ p1: 'delirio', p2: 'tide', seed: 3 });
  K.setG({ M });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  for (let i = 0; i < 3; i++) { K.stepMatch(M, [0, 0]); vs.forEach((v, j) => v.step(M.fighters[j], false)); }
  const G = { M, views: vs }, env = { M, alpha: 0, V: { x: 0, y: 0, w: 1280, h: 720 } };
  const drawAll = e => { for (const age of [0, e.life * 0.3, e.life * 0.7, e.life * 0.99]) FXD[e.type].draw(ctx, e, age, env); };
  const mk = (type, o) => Object.assign({ type, seed: 12345, life: FXD[type].life || 0.5 }, o);
  for (const t of Object.keys(FXD).filter(k => k.startsWith('dlr') && !k.startsWith('dlrX'))) drawAll(mk(t, { p: [10, -100], x: 10, x0: -60, x1: 60, y: 0, dir: -1, S: dlrGhostAt(0, 0), w: 80, grow: 1 }));
  for (const [n, fn] of Object.entries(FXP.hitTypes)) if (n.startsWith('dlr')) { fn(40, -100, 1, 0, 30); fn(-40, -100, -1, 2, 90); }
  for (const [n, fn] of Object.entries(FXP.moves)) if (/dlr|delirio/.test(n)) fn(M.fighters[0], vs[0]);
  for (const [n, fn] of Object.entries(FXP.events)) if (n.startsWith('dlr')) fn({ type: n, slot: 0, x: 0, y: 0, face: 1, px: 10, py: -90, x0: -50, x1: 60, form: 2, old: 1, arm: true, q: 2, r: 'hit', cx: 0, side: 1, target: 1, why: 'teste' }, G);
  for (const t of ['dlrBolha', 'dlrEspinho', 'dlrMariposa', 'dlrOnda', 'dlrEstouro']) for (const tt of [0, 3, 7]) PROJ[t].draw(ctx, { t: tt, x: 0, y: -100, vx: 300, vy: 200, face: 1, o: { ph: 1 }, id: 4 }, 0, -100, G);
  // a cinemática: os três fundos em todos os quadros
  M.cine = { id: 'dlrPesadelo', a: 0, f: 0 };
  for (const ex of ['dlrXMelt', 'dlrXForm', 'dlrXSnap2', 'dlrXGlass', 'dlrXSettle']) Supreme.extra[ex]({ name: ex, o: { form: 3 } }, G, M.fighters[0], M.fighters[1], vs[0], vs[1]);
  const scenes = ['dlrXScreen', 'dlrXBack', 'dlrXVortex'].map(t => mk(t, { life: 6, cx: 0, side: 1, target: 1 }));
  for (let f = 0; f <= 300; f += 2) { M.cine.f = f; for (const e of scenes) FXD[e.type].draw(ctx, e, f / 60, env); }
  FXP.hitTypes.dlrXFinal(0, -100, 1, 2, 60);
});
