// Testes da Ann, a Deusa do Gelo Verdadeiro (motor 5.0, MoveGo): identidade e kit; cada golpe sai e acerta; a GARRA
// ERRANTE que anda, vira Fragmento ou é reativada (Emergir); o GRILHÃO que prende os pés; os FRAGMENTOS como corpos
// físicos de verdade (nascem, caem, assentam, esfarelam, o quarto troca o mais velho, o aríete, a Agulha que estoura em
// cone, a mina da Meia-Volta); o MAUSOLÉU invulnerável que detona tudo; determinismo, replay (o Float64Array do mundo
// copiado por structuredClone) e simetria nos dois slots, também Ann contra Ann; os dez combos contra tide, koi e kane;
// supremo; IA; o gerente invisível para a IA rival; auditoria de efeitos e sons; a vista 5.0 numa partida inteira; os
// panos (trança, mangas e a saia fendida) e o boneco da seleção.
// Rodar: node --test tests/ann.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.ann;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const MoveGoWorld = sim('MoveGoWorld'), mgHash = sim('mgHash');
const anvFragSpawn = sim('anvFragSpawn'), anvFragAt = sim('anvFragAt'), anvFragVel = sim('anvFragVel');
const ANV_FRAG_LIFE = sim('ANV_FRAG_LIFE'), ANV_GARRA_V = sim('ANV_GARRA_V'), ANV_GARRA_LIFE = sim('ANV_GARRA_LIFE');
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

function match(p2 = 'tide', dist = 200, p1 = 'ann', o = {}) {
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
const world = F => MoveGoWorld.adopt(F.anvW, 3, 0);
const fragXY = (F, i) => anvFragAt(world(F), i, [0, 0]);
const live = (M, type, slot = 0) => M.projectiles.filter(P => !P.dead && P.type === type && P.owner === slot);
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status, aparelho e perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Ann, a Deusa do Gelo Verdadeiro');
  assert.equal(C.short, 'ANN');
  assert.equal(C.glyph, '霜');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.weight], [990, 235, 205, 560, 2, 1.02]);
  assert.equal(C.R.s, 1.04);
  assert.ok(C.moves['SF~E'] && C.moves['SF~E'].hidden, 'Emergir na Garra é golpe oculto');
  for (const fin of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) assert.ok(C.moves[fin], `combo ${fin}`);
  assert.match(read('src/fighters/draw-ann-motion.js'), /defineMotion\('ann', \{/);
  assert.match(read('src/moves/ann-extra.js'), /new MoveGoWorld\(ANV_NB, ANV_NJ/);
  assert.equal(C.look.bloodless, '#4cc9ff');
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais, Mausoléu e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [4, 6, 10, 16, 20, 26, 30, 36, 38, 40, 42] : [0]) {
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

// ---------- a Garra Errante ----------
test('Garra Errante: anda devagar atravessando tudo e, sem reativar, vira Fragmento no fim do caminho', () => {
  const M = match('kane', 900), [A] = M.fighters;
  const ev = run(M, A, 'SF', 14);
  const G = live(M, 'anvGarra')[0];
  assert.ok(G, 'a Garra saiu');
  const x0 = G.x;
  ev.push(...steps(M, 10));
  assert.ok(Math.abs((G.x - x0) - ANV_GARRA_V / 60 * 10) < 1, `anda ${(G.x - x0).toFixed(1)} u em 10 q`);
  ev.push(...steps(M, ANV_GARRA_LIFE));
  assert.equal(live(M, 'anvGarra').length, 0, 'a Garra acabou');
  const fr = ev.find(e => e.type === 'anvFrag' && e.why === 'garra');
  assert.ok(fr, 'virou Fragmento');
  assert.ok(Math.abs(fr.px - G.x) < ANV_GARRA_V / 60 + 1, 'no lugar dela');
  assert.equal(A.anvFs.reduce((n, v) => n + v, 0), 1);
});

test('Emergir na Garra: o SF seguinte com a Garra viva leva a Ann até ela; com o Grilhão logo depois conta a assinatura', () => {
  const M = match('kane', 420), [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL | I.RIGHT);
  steps(M, 33);
  assert.equal(A.st === 'attack', false, 'o SF terminou');
  const G = live(M, 'anvGarra')[0];
  assert.ok(G, 'a Garra ainda anda');
  const ev = steps(M, 1, I.SPECIAL | I.RIGHT).concat(steps(M, 4));
  assert.equal(A.mv, 'SF~E', 'virou Emergir');
  const em = ev.find(e => e.type === 'anvEmerge');
  assert.ok(em, 'emergiu');
  assert.ok(Math.abs(A.x - G.x) < 8, `na Garra (${A.x.toFixed(0)} × ${G.x.toFixed(0)})`);
  assert.equal(live(M, 'anvGarra').length, 0, 'a Garra foi consumida');
  assert.equal(A.face, Math.sign(B.x - A.x) || A.face, 'de frente para o rival');
  // a jogada assinatura: Grilhão em até 45 q depois de emergir
  let k = 0;
  while (A.st === 'attack' && k++ < 60) steps(M, 1);
  steps(M, 1, I.SPECIAL | I.DOWN);
  assert.equal(A.anvSig, 1, 'assinatura contada');
  // sem Garra viva, o SF é só o SF
  const M2 = match('kane', 420), [A2] = M2.fighters;
  steps(M2, 1, I.SPECIAL | I.RIGHT); steps(M2, 3);
  assert.equal(A2.mv, 'SF');
});

// ---------- o Grilhão ----------
test('Grilhão de Geada: prende os pés por 50 q (quase não anda, não pula, a corrida é segurada) e solta um Fragmento', () => {
  const M = match('kane', 140), [A, B] = M.fighters;
  const ev = run(M, A, 'SD', 30);
  assert.ok(ev.some(e => e.type === 'anvRoot' && e.slot === 1), 'prendeu');
  assert.ok(B.anvRootT > 0 && B.noJump > 0);
  assert.ok(ev.some(e => e.type === 'anvFrag' && e.why === 'sd'), 'o Fragmento nasceu');
  // espera o atordoamento passar e tenta fugir andando e pulando
  let k = 0;
  while (B.st !== 'idle' && B.st !== 'walk' && k++ < 60) steps(M, 1);
  assert.ok(B.anvRootT > 0, 'ainda preso quando volta a agir');
  const x0 = B.x;
  steps(M, 8, 0, I.RIGHT | I.UP);
  assert.ok(B.y > -2, 'não pulou');
  assert.ok(Math.abs(B.x - x0) < 12, `andou ${Math.abs(B.x - x0).toFixed(1)} u preso`);
  steps(M, 60);
  assert.ok(!(B.anvRootT > 0), 'soltou');
  const x1 = B.x;
  steps(M, 8, 0, I.RIGHT);
  assert.ok(Math.abs(B.x - x1) > 20, 'solto, anda normal');
});

// ---------- os Fragmentos ----------
test('Fragmentos: corpos físicos que caem, assentam, esfarelam em 480 q; o quarto substitui o mais velho', () => {
  const M = match('kane', 700), [A] = M.fighters;
  const ev = [];
  anvFragSpawn(M, A, A.x + 120, -120, 220, -300, 6, 'teste');
  ev.push(...steps(M, 90));
  const q = fragXY(A, 0), v = anvFragVel(world(A), 0);
  assert.ok(q[0] > A.x + 140, `voou para a frente (${q[0].toFixed(0)})`);
  assert.ok(q[1] > -26 && q[1] < -5, `assentou no chão (y ${q[1].toFixed(1)})`);
  assert.ok(v[2] < 5, `parado (${v[2].toFixed(1)} u/s)`);
  const n0 = A.anvFn[0];
  for (let i = 0; i < 3; i++) anvFragSpawn(M, A, A.x + 200 + i * 60, -60, 0, 0, 0, 'teste');
  ev.push(...steps(M, 2));
  assert.equal(A.anvFs.join(''), '111');
  assert.ok(A.anvFn[0] > n0 && A.anvFn[0] === Math.max(...A.anvFn), 'o quarto entrou no lugar do mais velho');
  assert.equal(A.anvFrags, 4);
  ev.push(...steps(M, ANV_FRAG_LIFE));
  assert.equal(ev.filter(e => e.type === 'anvFragGone' && e.why === 'crumble').length, 3, 'esfarelaram');
  assert.equal(A.anvFs.join(''), '000');
});

test('aríete: o chute (golpe anvRam) arremessa o Fragmento, que acerta o rival e quica', () => {
  const M = match('kane', 520), [A, B] = M.fighters;
  anvFragSpawn(M, A, A.x + 110, -40, 0, 0, 0, 'teste');
  steps(M, 40);
  const hp0 = B.hp, ev = run(M, A, 'KF', 60);
  assert.ok(ev.some(e => e.type === 'anvRam'), 'chutou');
  const hit = ev.find(e => e.type === 'anvRamHit');
  assert.ok(hit && hit.r === 'hit', 'acertou o rival longe');
  assert.ok(B.hp < hp0);
  assert.ok(A.anvRams >= 1);
});

test('Agulha do Abismo: no Fragmento estoura em cone e o cone acerta o rival atrás; no rival também abre o cone', () => {
  {
    const M = match('kane', 560), [A, B] = M.fighters;
    anvFragSpawn(M, A, B.x - 140, -40, 0, 0, 0, 'teste');
    steps(M, 40);
    const hp0 = B.hp, ev = run(M, A, 'SN', 50);
    assert.ok(ev.some(e => e.type === 'anvBurst' && e.why === 'needle'), 'estourou o Fragmento');
    assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'anvCone'), 'abriu o cone');
    assert.ok(B.hp < hp0, 'o rival atrás levou');
    assert.equal(A.anvFs.join(''), '000');
  }
  {
    const M = match('kane', 400), [A, B] = M.fighters, hp0 = B.hp;
    const ev = run(M, A, 'SN', 40);
    assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'anvCone'), 'cone no impacto');
    assert.ok(B.hp < hp0);
  }
});

test('Mausoléu de Gelo: invulnerável do 6 ao 34, nevasca que desacelera e o estouro que detona todos os Fragmentos', () => {
  const M = match('kane', 120), [A, B] = M.fighters;
  anvFragSpawn(M, A, A.x - 120, -40, 0, 0, 0, 'teste');
  anvFragSpawn(M, A, A.x + 300, -40, 0, 0, 0, 'teste');
  steps(M, 40);
  const hp0 = A.hp;
  S.startMoveForTest(M, A, 'HD');
  const ev = [];
  let slowed = false;
  for (let i = 0; i < 60; i++) {
    if (A.mf === 8) S.startMoveForTest(M, B, 'H');
    ev.push(...steps(M, 1));
    if (A.mv === 'HD' && A.mf > 8 && A.mf < 34 && B.moveK <= 0.5 && B.moveT > 0) slowed = true;
  }
  assert.equal(A.hp, hp0, 'nada acertou a Ann dentro do monólito');
  assert.ok(slowed, 'a nevasca desacelerou o rival');
  assert.equal(ev.filter(e => e.type === 'anvBurst' && e.why === 'tomb').length, 2, 'os dois Fragmentos detonaram');
  assert.ok(hitsOf(ev).length > 0, 'o estouro acertou');
  assert.ok(A.cd.HD > 0, 'recarga');
});

test('pinv e reflexo do rival: o aríete não acerta quem está invulnerável a projétil e o giro de reflexo o rebate', () => {
  {
    const M = match('kane', 520), [A, B] = M.fighters;
    anvFragSpawn(M, A, A.x + 110, -40, 0, 0, 0, 'teste');
    steps(M, 40);
    const hp0 = B.hp;
    S.startMoveForTest(M, A, 'KF');
    const ev = [];
    for (let i = 0; i < 50; i++) { B.pinv = 1; ev.push(...steps(M, 1)); }
    assert.ok(ev.some(e => e.type === 'anvRam'), 'chutou');
    assert.ok(!ev.some(e => e.type === 'anvRamHit'), 'atravessou o invulnerável');
    assert.equal(B.hp, hp0);
  }
  {
    const M = match('storm', 520), [A, B] = M.fighters;
    anvFragSpawn(M, A, A.x + 110, -40, 0, 0, 0, 'teste');
    steps(M, 40);
    const hp0 = B.hp;
    S.startMoveForTest(M, A, 'KF');
    const ev = [];
    let started = false;
    for (let i = 0; i < 60; i++) {
      const q = fragXY(A, A.anvFs.indexOf(1) < 0 ? 0 : A.anvFs.indexOf(1));
      if (!started && A.anvFk.includes(1) && Math.abs(B.x - q[0]) < 200) { S.startMoveForTest(M, B, 'SN'); started = true; }
      ev.push(...steps(M, 1));
    }
    assert.ok(started, 'o giro começou');
    assert.ok(ev.some(e => e.type === 'reflect' && e.slot === 1), 'rebateu');
    assert.ok(!ev.some(e => e.type === 'anvRamHit'), 'o rebatido não acerta');
    assert.equal(B.hp, hp0);
  }
});

test('câmera: os Fragmentos vivos viram pontos para enquadrar (cameraPoints)', () => {
  const M = match('kane', 300), [A] = M.fighters;
  assert.equal(C.cameraPoints(A), null);
  anvFragSpawn(M, A, A.x + 300, -40, 0, 0, 0, 'teste');
  steps(M, 20);
  const pts = C.cameraPoints(A), q = fragXY(A, 0);
  assert.ok(pts && pts.length === 1);
  assert.ok(Math.abs(pts[0][0] - q[0]) < 1e-9 && Math.abs(pts[0][1] - q[1]) < 1e-9);
});

// ---------- determinismo, replay, simetria ----------
const frags = (F, k) => { const q = [0, 0]; return [0, 1, 2].map(i => (F.anvFs && F.anvFs[i] ? `${F.anvFk[i]}:${Math.round((anvFragAt(world(F), i, q)[0]) * k * 100)}:${Math.round(q[1] * 100)}` : '0')).join('|'); };
// a Garra, o Emergir e o Grilhão (a assinatura), a Agulha, outro Grilhão, o chute, o Trono, o Mausoléu, a Vigia, a Garra de
// novo, o Quebra-Gelo e jabs no fim
const PLAN = (i, f, b) => (i === 2 ? I.SPECIAL | f : i === 40 ? I.SPECIAL | f : i === 70 ? I.SPECIAL | I.DOWN : i === 130 ? I.SPECIAL : i === 180 ? I.SPECIAL | I.DOWN
  : i === 240 ? I.KICK | f : i === 290 ? I.SPECIAL | I.UP : i === 350 ? I.HEAVY | I.DOWN : i === 430 ? I.SPECIAL | b : i === 490 ? I.SPECIAL | f : i === 540 ? I.HEAVY | b : i > 560 && i % 9 === 0 ? I.LIGHT : 0);
function mechScript(slot, foe, k, foePlan = () => 0, p1 = 'ann') {
  const M = S.createMatch({ p1: slot ? foe : p1, p2: slot ? p1 : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -170 * k; B.x = 170 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  for (let i = 0; i < 600 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    const a = PLAN(i, fa, ba), b = foePlan(i, fb, bb);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([Math.round(A.x * k * 100), Math.round(A.y * 100), A.hp, A.st, A.mv, A.mf, frags(A, k), Math.round(B.x * k * 100), Math.round(B.y * 100), B.hp, B.st, B.mv, B.mf, B.anvRootT || 0, frags(B, k)].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    assert.equal(a.length, b.length, `${foe}: duração`);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.ok(a.some(r => r.includes('SF~E')), `${foe}: emergiu no roteiro`);
  }
});
test('Ann contra Ann: o mesmo resultado com as duas em qualquer slot, quadro a quadro (um gerente, dois mundos)', () => {
  const guarda = (i, f, b) => (i % 90 === 45 ? I.SPECIAL | I.DOWN : i % 90 === 70 ? I.KICK | f : i % 120 === 100 ? I.HEAVY | I.DOWN : b);
  const a = mechScript(0, 'ann', 1, guarda), b = mechScript(1, 'ann', -1, guarda);
  assert.equal(a.length, b.length);
  const i = a.findIndex((r, k) => r !== b[k]);
  assert.equal(i, -1, `difere no quadro ${i}\n${a[i]}\n${b[i]}`);
  assert.ok(a.some(r => r.split(',')[14] !== '0|0|0'), 'a outra Ann também teve Fragmentos');
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'ann', p2: slot ? 'ann' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [], evs = new Set();
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) {
      if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
      if (seen && /^anv/.test(e.type)) evs.add(e.type + (e.why ? ':' + e.why : ''));
    }
    rows.push({ key: [A.mv, A.mf, frags(A, k), B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, evs, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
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
      if (fin === 'LCD') assert.ok(a.evs.has('anvRoot'), `${fin} x ${foe}: prendeu os pés`);
      if (fin === 'LCB' || fin === 'LCF') assert.ok(a.evs.has('anvBlink'), `${fin} x ${foe}: atravessou em estilhaços`);
      if (fin === 'KC') assert.ok(a.evs.has('anvRam'), `${fin} x ${foe}: aríete`);
      if (fin === 'KCB' && foe === 'kane') assert.ok(a.evs.has('anvBurst:mine'), `${fin} x ${foe}: a mina estourou`);
    }
  }
});

test('determinismo e replay: a cópia por structuredClone (com o Float64Array do mundo) segue bit a bit igual', () => {
  const M = match('tide', 300), [A] = M.fighters;
  run(M, A, 'SD', 20);
  anvFragSpawn(M, A, A.x + 200, -80, 300, -500, 8, 'teste');
  steps(M, 4);
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].anvW), '[object Float64Array]');
  const plan = i => (i === 20 ? I.SPECIAL | I.RIGHT : i === 60 ? I.KICK | I.RIGHT : i === 100 ? I.HEAVY | I.DOWN : i % 7 === 0 ? I.LIGHT : 0);
  const hashes = MM => { const out = []; for (let i = 0; i < 200; i++) { S.stepMatch(MM, [plan(i), i % 11 === 0 ? I.KICK : 0]); out.push(mgHash(MM.fighters[0].anvW) + ':' + MM.fighters[1].hp + ':' + MM.fighters[0].anvFs.join('')); } return out; };
  assert.deepEqual(hashes(copy), hashes(M));
  const r1 = playMatch(S, { p1: 'ann', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'ann', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  assert.equal(mgHash(r1.M.fighters[0].anvW), mgHash(r2.M.fighters[0].anvW));
});

// ---------- supremo ----------
test('supremo Catedral do Gelo Eterno: 260 ou mais, com a cinemática própria', () => {
  const M = match('kane', 220), [A, B] = M.fighters;
  A.meter = 100;
  const hp0 = B.hp;
  const ev = steps(M, 1, I.SUPER).concat(steps(M, 420));
  assert.ok(ev.some(e => e.type === 'cineStart'), 'cinemática');
  assert.ok(ev.some(e => e.type === 'anvXSetup'), 'a cena da catedral');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  for (const n of ['anvXFloor', 'anvXRise', 'anvXClaw', 'anvXVeladas', 'anvXGlide', 'anvXTouch', 'anvXSettle']) assert.ok(ev.some(e => e.type === 'cinefx' && e.name === n), `cinefx ${n}`);
  assert.equal(ev.filter(e => e.type === 'cinefx' && e.name === 'anvXClaw').length, 4, 'quatro garras');
});

// ---------- IA ----------
const MECH = e => (e.slot === 0 && /^(anvEmerge|anvFrag|anvBurst|anvRam|anvBlink)$/.test(e.type)) || (e.type === 'anvRoot' && e.by === 0) || (e.type === 'proj' && e.slot === 0 && /^anv(Garra|Agulha|Vigia|Lanca)$/.test(e.ptype));
test('IA usa a mecânica em partidas reais e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, { p1: 'ann', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (MECH(e)) mech++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used >= 3, `mecânica em ${used} de ${n} partidas`);
});
test('o gerente (projétil sólido longe do palco) não muda a decisão da IA rival', () => {
  const runAI = hide => {
    const M = match('kane', 300), out = [];
    const ai = S.createAI(1, 'aggressive', 31, 'mestre');
    for (let i = 0; i < 600; i++) {
      let saved = null;
      if (hide) { saved = M.projectiles; M.projectiles = saved.filter(P => P.type !== 'anvMestre'); }
      const b = S.aiInput(ai, M);
      if (hide) M.projectiles = saved;
      out.push(b);
      S.stepMatch(M, [0, b]);
    }
    return out;
  };
  assert.deepEqual(runAI(true), runAI(false));
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['ann', 'ann-special', 'ann-plus', 'ann-combos', 'ann-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['ann', 'ann-combo', 'ann-cine', 'ann-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-ann.js') + read('src/fighters/draw-ann-extra.js');
const SFX_SRC = read('src/audio/sfx-ann.js');
test('todos os sons, impactos, mvfx, eventos e cinefx referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  const tables = [...FX_SRC.matchAll(/Object\.assign\((MVFX_SFX|ELEMENT_SFX|PROJ_SFX), \{([\s\S]*?)\}\);/g)];
  const tabled = tables.flatMap(m => uniq(m[2], m[1] === 'MVFX_SFX' ? /\['(anv\w+)', [\d.]+\]/g : /: '(anv\w+)'/g));
  assert.ok(tabled.length > 20, 'as tabelas de som foram lidas');
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(anv\w+)'/g).concat(tabled)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(anv\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(anv\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(anv\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(anv\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const ev of ['anvXFloor', 'anvXRise', 'anvXClaw', 'anvXVeladas', 'anvXGlide', 'anvXTouch', 'anvXSettle']) assert.ok(new RegExp(`\\b${ev}\\(e`).test(FX_SRC), `cinefx ausente: ${ev}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(anv\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} = \\{`).test(FX_SRC), `efeito ausente: FXD.${n}`);
  for (const t of uniq(MOVE_SRC, /^PROJ\.(anv\w+) = \{/gm)) assert.ok(new RegExp(`PROJ\\.${t}\\.draw = `).test(FX_SRC), `projétil sem desenho: ${t}`);
  for (const n of ['fid.anvClaw', 'fid.anvPalm', 'fid.anvListen', 'cine.anvCatedral', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, trigonometria do JS no mundo, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/ann.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const wsrc = read('src/moves/ann-extra.js').replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**']) assert.ok(!wsrc.includes(bad), `mundo dos Fragmentos: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(anv|ANV)/, `global sem prefixo: ${n}`);
  // nenhum global com o prefixo `ann` (HUD.ann é o locutor do jogo)
  const all = MOVE_SRC + FX_SRC + SFX_SRC + read('src/fighters/draw-ann-rig.js') + read('src/fighters/draw-ann-motion.js');
  assert.ok(!/^(?:function|const|let|class) ann/m.test(all), 'prefixo ann proibido');
});
test('todos os sons SFX.anv* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('anv'));
  assert.ok(names.length >= 25, `${names.length} sons`);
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
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null, ANV_SK_ROWS, ANV_SK_COLS, ANV_SK_FLOOR })`, ctx, { filename: 'ann-view.js' });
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
  for (const ch of [ex.braid, ...ex.sleeve]) for (let i = 0; i <= ch.n; i++) assert.ok(Number.isFinite(ch.x[i]) && Number.isFinite(ch.y[i]), `${label}: corrente`);
  for (const g of ex.gown) for (let i = 0; i < g.n; i++) assert.ok(Number.isFinite(g.x[i]) && Number.isFinite(g.y[i]), `${label}: saia`);
}
// os panos: a trança e as mangas de comprimento travado (elo ≤ 1,01), a trança nunca abaixo do chão, o vestido no cone
// de 38°, sem fileira cruzada, sem segmento esticado (≤ 1,01) nem amassado (≥ 0,6: a barra assenta girando, não encolhe)
function clothMeter() {
  const acc = { n: 0, ang: 0, cross: 0, chain: 0, gown: 0, shrink: 9, braidY: -99 };
  acc.measure = view => {
    const ex = view.extra;
    acc.n++;
    acc.chain = Math.max(acc.chain, ex.braid.stretch(), ex.sleeve[0].stretch(), ex.sleeve[1].stretch());
    for (let i = 0; i <= ex.braid.n; i++) acc.braidY = Math.max(acc.braidY, ex.braid.y[i]);
    for (const g of ex.gown) {
      acc.ang = Math.max(acc.ang, g.maxAngle());
      acc.gown = Math.max(acc.gown, g.stretch());
      acc.shrink = Math.min(acc.shrink, g.shrink());
      if (g.crossed(view.S)) acc.cross++;
    }
  };
  acc.check = (label, view) => {
    assert.ok(acc.ang <= 38.01, `${label}: vestido a ${acc.ang.toFixed(1)}° do "para baixo" (cone de 38°)`);
    assert.ok(acc.shrink >= 0.6, `${label}: vestido amassou a ${acc.shrink.toFixed(2)} do segmento`);
    assert.ok(acc.braidY <= 0.01, `${label}: trança ${acc.braidY.toFixed(1)} u abaixo do chão`);
    assert.equal(acc.cross, 0, `${label}: fileiras cruzadas em ${acc.cross} quadros`);
    assert.ok(acc.chain <= 1.01, `${label}: trança/mangas esticaram ${acc.chain.toFixed(3)}`);
    assert.ok(acc.gown <= 1.01, `${label}: saia esticou ${acc.gown.toFixed(3)}`);
    assert.equal(view.extra.resets, 0, `${label}: pano disparou`);
  };
  return acc;
}

test('panos: trança, mangas e saia fendida presas no comprimento e no cone (andar 1500 q, parado, pulo, golpes)', () => {
  const K = viewCtx(), I2 = K.IN;
  const M = K.createMatch({ p1: 'ann', p2: 'kane', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -500; B.x = 700;
  const v = K.makeFighterView(A, 0), acc = clothMeter();
  const go = (n, inp) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [typeof inp === 'function' ? inp(i) : inp, 0]); v.step(A, M.hitstop > 0); acc.measure(v); } };
  const plan = i => { const k = i % 300; return k < 90 ? I2.RIGHT : k < 120 ? 0 : k < 210 ? I2.LEFT : k < 230 ? 0 : k < 232 ? I2.RIGHT : k < 236 ? 0 : I2.RIGHT; };
  for (let i = 0; i < 1500; i++) { go(1, plan(i)); if (A.x > 400) A.x = -500; }
  A.x = -300; go(240, 0);
  for (const dir of [0, I2.RIGHT, I2.LEFT, I2.RIGHT]) { go(1, I2.UP | dir); go(70, dir); A.x = Math.max(-500, Math.min(300, A.x)); }
  B.x = A.x + 180; B.face = -1;
  for (const inp of [I2.HEAVY, I2.KICK, I2.KICK | I2.LEFT, I2.KICK | I2.DOWN, I2.KICK | I2.UP, I2.HEAVY | I2.RIGHT, I2.KICK | I2.RIGHT, I2.LIGHT, I2.HEAVY | I2.UP, I2.SPECIAL | I2.LEFT, I2.HEAVY | I2.DOWN]) {
    go(1, inp); go(60, 0); B.x = A.x + 180; B.hp = B.hpMax;
  }
  go(1, I2.UP | I2.RIGHT); go(8, 0); go(1, I2.KICK); go(60, 0);
  acc.check('andar, parar, pular e golpear', v);
  assert.ok(acc.n > 2400);
});

test('vista 5.0: partida inteira contra a IA com esqueleto, panos e HUD finitos', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.ann, 'perfil registrado');
  const M = K.createMatch({ p1: 'ann', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.ann.look, meter = clothMeter();
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    meter.measure(vs[0]);
    const F = M.fighters[0];
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(L.hudLabel(M, F));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  meter.check('partida contra a IA', vs[0]);
});

// os ganchos do jogo que mexem no pano (src/main.js stepPresented → Present.handle): o golpe recebido chama
// view.impulse → ex.hit, e o pouso chama land.ann (src/fx/ann.js) → ex.land → g.flare() quando e.v > 500
function gameHooks(M, v, slot) {
  for (const e of M.events) {
    if (e.type === 'hit' && e.target === slot) v.impulse(e, e.dmg);
    if (e.type === 'land' && e.slot === slot && (e.v || 0) > 500) v.extra.land(e.v);
  }
}
// a corda de cada segmento do vestido (menor e maior, sobre o natural) e a barra no chão que troca de lado (mesma face,
// os dois últimos nós no chão em dois quadros seguidos, fora do corte de rodada): o último segmento deitado não pode
// virar de sentido, e a barra não pode trocar de lado em relação à cintura andando mais de 45 u (a medida da 2ª revisão)
function gownMeter(K) {
  const acc = { n: 0, lo: 9, hi: 0, loAt: '', hiAt: '', dir: 0, dirAt: '', jumps: 0, move: 0, flipAt: '', prev: [null, null] };
  const L = K.ANV_SK_ROWS - 1, FL = K.ANV_SK_FLOOR - 0.01;
  acc.measure = (v, F) => {
    acc.n++;
    const at = `${F.st}:${F.mv || ''}:${F.mf | 0}`;
    v.extra.gown.forEach((g, gi) => {
      const lo = g.shrink(), hi = g.stretch();
      if (lo < acc.lo) { acc.lo = lo; acc.loAt = `${at} aba ${gi}`; }
      if (hi > acc.hi) { acc.hi = hi; acc.hiAt = `${at} aba ${gi}`; }
      const cur = { face: F.face, hx: v.S.hip[0], hy: v.S.hip[1], c: [] }, p = acc.prev[gi];
      for (let c = 0; c < K.ANV_SK_COLS; c++) {
        const h = g.at(c, L), h2 = g.at(c, L - 1), w = g.at(c, 0);
        cur.c.push({ floor: h[1] >= FL && h2[1] >= FL, x: h[0] - w[0], dir: Math.sign(h[0] - h2[0]) });
      }
      acc.prev[gi] = cur;
      if (!p || p.face !== cur.face || Math.hypot(cur.hx - p.hx, cur.hy - p.hy) > 60) return;
      for (let c = 0; c < cur.c.length; c++) {
        const a = p.c[c], b = cur.c[c];
        if (!(a.floor && b.floor)) continue;
        if (a.dir && b.dir && a.dir !== b.dir) { acc.dir++; acc.dirAt = `${at} aba ${gi} coluna ${c}`; }
        const m = Math.abs(b.x - a.x);
        if (Math.sign(a.x) * Math.sign(b.x) < 0 && m > acc.move) { acc.move = m; acc.flipAt = `${at} aba ${gi} coluna ${c}`; }
        if (Math.sign(a.x) * Math.sign(b.x) < 0 && m > 45) acc.jumps++;
      }
    });
  };
  acc.check = label => {
    assert.ok(acc.lo >= 0.95, `${label}: segmento do vestido encolheu a ${acc.lo.toFixed(3)}× (${acc.loAt})`);
    assert.ok(acc.hi <= 1.01, `${label}: segmento do vestido esticou a ${acc.hi.toFixed(3)}× (${acc.hiAt})`);
    assert.equal(acc.dir, 0, `${label}: o segmento deitado virou de sentido no chão ${acc.dir} vezes (${acc.dirAt})`);
    assert.equal(acc.jumps, 0, `${label}: a barra trocou de lado andando mais de 45 u ${acc.jumps} vezes (máx ${acc.move.toFixed(0)} u em ${acc.flipAt})`);
  };
  return acc;
}

test('vestido como no jogo: pouso e golpe recebido, o KCF em corrente (KF → KF2 → KCF) e partidas de IA', () => {
  const K = viewCtx(), I2 = K.IN, meter = gownMeter(K);
  // a Avalanche Negra em corrente, três vezes, colada no rival
  {
    const M = K.createMatch({ p1: 'ann', p2: 'kane', seed: 5, skipIntro: true }), [A, B] = M.fighters, v = K.makeFighterView(A, 0);
    const mvs = new Set();
    for (let rep = 0; rep < 3; rep++) {
      A.x = -200; B.x = -80; A.face = 1; B.face = -1; B.hp = B.hpMax;
      for (let i = 0; i < 30; i++) { K.stepMatch(M, [0, 0]); gameHooks(M, v, 0); v.step(A, M.hitstop > 0); meter.measure(v, A); }
      for (let i = 0; i < 140; i++) {
        K.stepMatch(M, [i < 36 ? (i % 12 === 0 ? I2.KICK | I2.RIGHT : I2.RIGHT) : 0, 0]);
        if (A.mv) mvs.add(A.mv);
        gameHooks(M, v, 0); v.step(A, M.hitstop > 0); meter.measure(v, A);
      }
    }
    assert.ok(['KF', 'KF2', 'KCF'].every(m => mvs.has(m)), `corrente incompleta: ${[...mvs].join(' ')}`);
  }
  // partidas de IA nível mestre, a Ann nos dois slots (pousos, quedas, nocaute, golpes recebidos)
  for (const [foe, seed, slot] of [['tide', 12, 1], ['tide', 13, 0], ['kane', 11, 0]]) {
    const p = slot ? [foe, 'ann'] : ['ann', foe];
    const M = K.createMatch({ p1: p[0], p2: p[1], seed }), F = M.fighters[slot], v = K.makeFighterView(F, slot);
    const ai = [K.createAI(0, 'aggressive', seed + 7, 'mestre'), K.createAI(1, 'chaotic', seed + 9, 'mestre')];
    for (let f = 0; M.phase !== 'matchEnd' && f < 60 * 60 * 4; f++) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      gameHooks(M, v, slot); v.step(F, M.hitstop > 0); meter.measure(v, F);
    }
  }
  assert.ok(meter.n > 8000);
  meter.check('vestido no jogo');
});

// a trança e as faixas paradas assentam depois de um tranco: com a dobra como mola na velocidade, os elos em cascata
// ressoavam e a ponta da trança açoitava de um lado ao outro, parada em guarda, e deitava sobre o braço de trás (2ª
// revisão, D6: com a dobra antiga cada elo varria 1,86 rad nesta cena; agora 0,06)
test('trança e faixas paradas assentam depois de um tranco (sem ressonância em cascata)', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'ann', p2: 'koi', seed: 3, skipIntro: true }), [A, B] = M.fighters, v = K.makeFighterView(A, 0);
  A.x = -250; B.x = 250;
  const run = n => { for (let i = 0; i < n; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); } };
  run(20); A.x += 12; run(1); v.extra.hit({ dir: 1 }, 40); run(60);
  const ch = [v.extra.braid, ...v.extra.sleeve], lo = ch.map(c => new Float32Array(c.n).fill(9)), hi = ch.map(c => new Float32Array(c.n).fill(-9));
  for (let f = 0; f < 120; f++) {
    run(1);
    ch.forEach((c, k) => { for (let i = 0; i < c.n; i++) { lo[k][i] = Math.min(lo[k][i], c.a[i]); hi[k][i] = Math.max(hi[k][i], c.a[i]); } });
  }
  assert.equal(A.st, 'idle');
  ch.forEach((c, k) => {
    const span = Math.max(...Array.from(hi[k], (h, i) => h - lo[k][i]));
    assert.ok(span < 0.2, `${k ? 'faixa' : 'trança'} ainda balança ${span.toFixed(2)} rad parada, 60 quadros depois do tranco`);
  });
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha a Ann em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'ann', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.anvClaw', 'fid.anvPalm', 'fid.anvListen']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});
