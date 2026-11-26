// Testes do Monge da Gravidade (versão final, motor 4.5): identidade e kit, cada golpe acerta o rival parado, o PRUMO
// (ganho só em 'hit' e 'block', teto 99 no bloqueio com a sobra na guarda, volta, dash, queda com teto 60 e descanso,
// descida de chumbo e pouso preso iguais nos slots 0 e 1, Vacila e Fora do Prumo na guarda, o Tombo dos dois lados pelo
// embalo do rival e as suas proibições), o Calço, o Quadril que Gira cobrando, os dez combos fluidos, o supremo, round
// novo, espelho, simetria e determinismo, a IA, os nomes e efeitos referenciados, a pureza da simulação e a vista 4.5
// com o Puppet. Rodar: node --test tests/monk.test.mjs
// Oponente fora da obra: storm (e kane/tide onde faz diferença). Substitui o teste do kit antigo (Lastro e Horizonte).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFinal, finalFiles, FINAL_IDS } from './final-harness.mjs';

const S = loadFinal('monk');
const I = S.IN;
const C = S.CHARS.monk;
const sim = name => C.onTick.constructor(`return ${name}`)();

function match(p2 = 'storm', dist = 200, o = {}, slot = 0) {
  const M = S.createMatch(Object.assign({ p1: slot ? p2 : 'monk', p2: slot ? 'monk' : p2, seed: 3, skipIntro: true }, o));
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
// põe o Prumo do rival; por padrão segura (sem volta) até o primeiro ganho
const setP = (M, O, v, hold = 999) => { sim('grvInit')(M, O); sim('grvSet')(M, O, v, 'teste'); O.grvHold = hold; O.grvRest = 0; };
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X', 'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB',
  'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC', 'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const FLUID = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('identidade: motor 4.5, 49 golpes com nome, descrições, stats, rig, paleta e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge da Gravidade'); assert.equal(C.short, 'GRAVIDADE'); assert.equal(C.glyph, '垂');
  assert.deepEqual(Object.keys(C.moves).sort(), FULL_SET.slice().sort());
  assert.equal(FULL_SET.length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name && /[a-zà-ú]/i.test(C.moves[id].name), `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem desc`);
  assert.doesNotMatch(C.desc, /motor/i);
  const st = C.stats;
  assert.deepEqual([st.hp, st.walkF, st.walkB, st.run, st.dashV, st.dashF, st.jumpV, st.jump2V, st.gravity, st.fallMax, st.weight, st.airDashes],
    [1100, 222, 190, 520, 780, 14, 1150, 760, 3300, 1650, 1.2, 0]);
  assert.equal(C.R.weapon, 'sigil');
  const def = sim('GRV_DEF');
  assert.deepEqual([def.rig.scale, def.rig.lw, def.rig.tw, def.rig.hr], [0.96, 19, 27, 22]);
  assert.equal(C.look.accent, '#c2337a'); assert.equal(C.look.glowRGB, '255,140,200'); assert.equal(C.look.smearRGB, '122,29,76');
  assert.equal(C.look.cloth.map(c => c.grv).join(' '), 'skirt kasaya sash sleeveB sleeveF');
  const rig = read('src/fighters/draw-monk-rig.js');
  assert.match(rig, /GRV_MALA_N = 12, GRV_TAIL_N = 6, GRV_TAIL_LEN = 46, GRV_BEAD_R = 7/);
  assert.match(rig, /new PhysRope\(GRV_MALA_N/); assert.match(rig, /new PhysRope\(GRV_TAIL_N/);
  assert.match(read('src/fighters/draw-monk-motion.js'), /defineMotion\('monk', \{/);
  // o Horizonte do kit velho saiu do jogo: nem o arquivo nem a linha do index.html existem mais (integração)
  assert.doesNotMatch(read('index.html'), /monk-horizon\.js/);
});

// ---------- cada golpe sai e acerta o rival parado ----------
const AIR = new Set(['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JS', 'JSD']);
const LAUNCH = { LU2: 'LU', KU2: 'KU' };
for (const id of FULL_SET.filter(x => x !== 'X')) {
  test(`golpe ${id} sai e acerta o rival parado`, () => {
    let total = 0;
    for (const d of [70, 100]) {
      const M = match('storm', d), [A, B] = M.fighters;
      if (AIR.has(id)) { A.y = -120; A.vy = 0; A.st = 'air'; }
      if (id === 'SU') { B.y = -160; B.vy = 0; B.st = 'air'; }
      if (LAUNCH[id]) {
        S.startMoveForTest(M, A, LAUNCH[id]);
        for (let i = 0; i < 40 && !(B.st === 'juggle'); i++) steps(M, 1);
        steps(M, 2);
      }
      S.startMoveForTest(M, A, id);
      const ev = steps(M, 90);
      total += hits(ev).filter(e => !LAUNCH[id] || e.mv === id).length;
    }
    assert.ok(total >= 1, `${id} não acertou`);
  });
}

// ---------- o Prumo ----------
test('Prumo: estado no rival, zerado no começo; ganho pelo nível (leve 8, chute 11, pesado 16) e × 1,25 no baixo; nada no monge', () => {
  const M = match('storm', 90), [A, B] = M.fighters;
  assert.equal(B.grvPrumo, 0); assert.equal(B.grvRest, 0);
  for (const [id, want] of [['L1', 8], ['K', 11], ['H', 16], ['KD', 11 * 1.25], ['SN', 22], ['HD', 30]]) {
    const N = match('storm', 90), [a, b] = N.fighters;
    S.startMoveForTest(N, a, id);
    for (let i = 0; i < 60 && !hits(steps(N, 1)).length; i++);
    steps(N, 2);
    assert.ok(Math.abs(b.grvPrumo - want) < 1.2, `${id}: ${b.grvPrumo} (esperado ${want})`);
    assert.ok(!(a.grvPrumo > 0), `${id}: o monge não ganha Prumo`);
  }
  void A; void B;
});

test('Prumo: bloqueado dá 40% e nunca passa de 99; a sobra vira guarda (0,6 × sobra)', () => {
  const run = p0 => {
    const M = match('storm', 90), [A, B] = M.fighters;
    setP(M, B, p0);
    const s0 = B.stamina;
    S.startMoveForTest(M, A, 'H');
    steps(M, 40, 0, I.BLOCK);
    return { p: B.grvPrumo, g: s0 - B.stamina };
  };
  const low = run(0), high = run(97);
  assert.ok(Math.abs(low.p - 16 * 0.4) < 0.3, `40%: ${low.p}`);
  assert.equal(high.p, 99);
  // a 97 está Fora do Prumo (guarda × 2) e a sobra (97 + 6,4 − 99 = 4,4) soma round(2,64) = 3
  assert.ok(high.g >= low.g * 2 + 2, `guarda ${low.g} → ${high.g}`);
});

test('Prumo: counter e parry não dão nada (só hit e block); Tombo aparado não zera', () => {
  const M = match('storm', 90), [A, B] = M.fighters;
  setP(M, B, 50);
  const onC = sim('grvOnContact'), h = { grvGain: 10, dmg: 30 };
  A.st = 'attack';
  for (const r of ['counter', 'parry', 'armor', 'absorbed']) onC(M, A, B, r, h, null, null);
  assert.equal(B.grvPrumo, 50);
  onC(M, A, B, 'parry', { grvGain: 10, grvTombo: 'back', dmg: 50 }, null, null);
  assert.equal(B.grvPrumo, 50); assert.equal(B.grvRest, 0);
  onC(M, A, B, 'block', h, null, null);
  assert.equal(B.grvPrumo, 54);
  onC(M, A, B, 'hit', h, null, null);
  assert.equal(B.grvPrumo, 64); assert.equal(B.grvHold, 40);
});

test('Prumo: segura 40 quadros e volta 0,45 por quadro parado, também na guarda; 0,9 agachado na guarda; dash custa 20', () => {
  const M = match('storm', 400), [, B] = M.fighters;
  setP(M, B, 60, 40);
  steps(M, 40);
  assert.ok(Math.abs(B.grvPrumo - 60) < 0.5, `segurou: ${B.grvPrumo}`);
  steps(M, 20);
  assert.ok(Math.abs(B.grvPrumo - (60 - 0.45 * 20)) < 1, `parado: ${B.grvPrumo}`);
  setP(M, B, 60, 0); steps(M, 20, 0, I.BLOCK);
  assert.ok(Math.abs(B.grvPrumo - (60 - 0.45 * 20)) < 1, `guarda de pé: ${B.grvPrumo}`);
  setP(M, B, 60, 0); steps(M, 20, 0, I.BLOCK | I.DOWN);
  assert.ok(B.grvPrumo < 60 - 0.45 * 20 - 3, `agachado na guarda volta mais: ${B.grvPrumo}`);
  setP(M, B, 60, 0); steps(M, 1, 0, I.LEFT); steps(M, 1, 0, 0); steps(M, 1, 0, I.LEFT);
  steps(M, 3);
  assert.ok(B.grvPrumo <= 41 && B.grvPrumo >= 36, `dash: ${B.grvPrumo} (${B.st})`);
});

test('Prumo: ao cair em down vai a no máximo 60 e liga o descanso de 150 (sem Tombo garantido no levantar)', () => {
  const M = match('storm', 90), [A, B] = M.fighters;
  setP(M, B, 90);
  S.startMoveForTest(M, A, 'KD');
  let rest = 0;
  for (let i = 0; i < 80; i++) { steps(M, 1); if (B.st === 'down') { rest = B.grvRest; break; } }
  assert.equal(B.st, 'down');
  steps(M, 1);
  assert.ok(B.grvPrumo <= 60, `${B.grvPrumo}`);
  assert.ok(B.grvRest > 140, `descanso ${rest} / ${B.grvRest}`);
  // durante o descanso, nada passa de 60 e o golpe que levaria a 100 não vira Tombo
  const mh = sim('grvModHit');
  B.st = 'idle'; B.y = 0; A.st = 'attack'; A.mv = 'H'; B.grvPrumo = 60;
  const out = mh(M, A, B, Object.assign({}, C.moves.H.hits[0], { grv: 50 }), null, null);
  assert.ok(!out.grvTombo);
});

// rival pula com Prumo dado; devolve as alturas quadro a quadro e o landLag do pouso
function jumpTrace(p, slot) {
  const M = match('storm', 600, {}, slot);
  const me = M.fighters[slot], B = M.fighters[1 - slot];
  setP(M, B, p); B.grvHold = 999;
  const ys = [];
  let lag = 0, heavy = 0;
  for (let i = 0; i < 90; i++) {
    const inp = i === 0 ? I.UP : 0;
    S.stepMatch(M, slot ? [inp, 0] : [0, inp]);
    for (const e of M.events) if (e.type === 'grvHeavyLand') heavy++;
    ys.push(Math.round(B.y * 1000) / 1000);
    if (B.st === 'land') lag = Math.max(lag, B.landLag);
  }
  void me;
  return { ys, lag, heavy };
}
test('Vacila: descida de chumbo (ápice igual, desce mais rápido) e pouso preso; posições iguais nos slots 0 e 1', () => {
  const free = jumpTrace(0, 0), v70 = jumpTrace(70, 0), v99 = jumpTrace(99, 0), m70 = jumpTrace(70, 1);
  assert.equal(Math.min(...free.ys), Math.min(...v70.ys), 'o ápice não muda');
  const landAt = t => t.ys.findIndex((y, i) => i > 5 && y >= 0);
  assert.ok(landAt(v70) < landAt(free), `pousa antes: ${landAt(v70)} x ${landAt(free)}`);
  assert.ok(landAt(v99) <= landAt(v70));
  assert.equal(free.heavy, 0); assert.equal(v70.heavy, 1);
  assert.equal(v70.lag, 11); assert.equal(v99.lag, 12);
  assert.deepEqual(v70.ys, m70.ys, 'slot 0 = slot 1');
  assert.equal(v70.lag, m70.lag);
});

test('Vacila e Fora do Prumo: guarda × 1,5 e × 2 (+3 de bstun e stun) nos golpes dele bloqueados', () => {
  const mh = sim('grvModHit');
  const M = match('storm', 90), [A, B] = M.fighters;
  A.st = 'attack'; A.mv = 'L1';
  const h = Object.assign({}, C.moves.L1.hits[0], { g: 10 });
  const g = p => { B.grvPrumo = p; return mh(M, A, B, h, null, null); };
  assert.equal(g(10).g, 10); assert.equal(g(45).g, 15);
  const f = g(75);
  assert.equal(f.g, 20); assert.equal(f.bstun, h.bstun + 3); assert.equal(f.stun, h.stun + 3);
});

test('Tombo de costas: parado, leva a 100 — kd, big 2, +40 + 10 × peso, zera e descansa; perto da parede, wb', () => {
  for (const [x, wall] of [[0, false], [sim('grvLim')() - 120, true]]) {
    const M = match('storm', 90), [A, B] = M.fighters;
    A.x = x - 90; B.x = x;
    steps(M, 1);
    setP(M, B, 95);
    S.startMoveForTest(M, A, 'L1');
    const ev = steps(M, 30);
    const top = ev.find(e => e.type === 'grvTopple');
    assert.ok(top, 'tombou');
    assert.equal(top.side, 'back');
    const hit = hits(ev).find(e => e.mv === 'L1');
    assert.ok(hit.dmg >= 34 + 40 + 10 * S.CHARS.storm.stats.weight - 1, `dano ${hit.dmg}`);
    assert.equal(B.grvPrumo, 0); assert.ok(B.grvRest > 100); assert.ok(B.grvTomboT > 0);
    assert.equal(!!ev.find(e => e.type === 'wallBounce' && e.slot === 1), wall, `parede ${x}`);
  }
});

test('Tombo de cara: vindo para o monge, cai aos pés dele (gb); o lado sai do embalo do rival', () => {
  const M = match('storm', 160), [A, B] = M.fighters;
  setP(M, B, 95);
  steps(M, 6, 0, I.LEFT);                     // anda para o monge
  S.startMoveForTest(M, A, 'L1');
  const ev = steps(M, 30, 0, I.LEFT);
  const top = ev.find(e => e.type === 'grvTopple');
  assert.ok(top, 'tombou');
  assert.equal(top.side, 'front');
  assert.ok(ev.find(e => e.type === 'groundBounce' && e.slot === 1) || B.st === 'down' || B.st === 'juggle');
});

test('Tombo nunca: bloqueado, no ar, em grabbed, em cinemática ou com descanso', () => {
  const mh = sim('grvModHit');
  const M = match('storm', 90), [A, B] = M.fighters;
  A.st = 'attack'; A.mv = 'L1';
  const h = C.moves.L1.hits[0];
  const t = mut => { B.st = 'idle'; B.y = 0; B.grvRest = 0; B.grvPrumo = 98; M.cine = null; mut(); return !!mh(M, A, B, h, null, null).grvTombo; };
  assert.equal(t(() => {}), true);
  assert.equal(t(() => { B.st = 'blockstun'; }), false);
  assert.equal(t(() => { B.y = -80; }), false);
  assert.equal(t(() => { B.st = 'grabbed'; }), false);
  assert.equal(t(() => { B.grvRest = 20; }), false);
  assert.equal(t(() => { M.cine = { f: 0 }; }), false);
  M.cine = null;
});

test('Calço: noJump = 60 + 0,6 × Prumo (até 120), recarga 240; bloqueado só a guarda', () => {
  const M = match('storm', 100), [A, B] = M.fighters;
  setP(M, B, 30);
  S.startMoveForTest(M, A, 'SD');
  const ev = steps(M, 14);
  assert.ok(ev.some(e => e.type === 'grvShimmed'));
  const p = B.grvPrumo;
  assert.ok(B.noJump >= Math.round(60 + 0.6 * p) - 14 && B.noJump <= 120, `noJump ${B.noJump} (Prumo ${p})`);
  assert.ok(A.cd.SD > 200);
  steps(M, 30);
  const y0 = B.y; steps(M, 20, 0, I.UP);
  assert.ok(B.y >= y0 - 1, 'não sai do chão');
  const N = match('storm', 100), [a, b] = N.fighters;
  S.startMoveForTest(N, a, 'SD');
  steps(N, 20, 0, I.BLOCK | I.DOWN);
  assert.ok(!(b.noJump > 0), 'bloqueado: sem noJump');
});

test('Quadril que Gira: o monge não sai do lugar, o rival passa por cima e cai do outro lado; cobra o Prumo (70 a 110) e zera', () => {
  for (const [p, lo, hi] of [[0, 68, 74], [100, 108, 114]]) {
    const M = match('storm', 80), [A, B] = M.fighters;
    setP(M, B, p);
    if (p === 100) { B.grvPrumo = 99; B.grvRest = 0; }
    const x0 = A.x, side0 = Math.sign(B.x - A.x), hp0 = B.hp;
    S.startMoveForTest(M, A, 'HB');
    const ev = steps(M, 60);
    assert.ok(ev.some(e => e.type === 'grvGrab'));
    assert.ok(Math.abs(A.x - x0) < 4, `monge andou ${A.x - x0}`);
    assert.notEqual(Math.sign(B.x - A.x), side0, 'caiu do outro lado');
    const d = hp0 - B.hp;
    assert.ok(d >= lo && d <= hi, `dano ${d} com Prumo ${p}`);
    assert.equal(B.grvPrumo, 0);
    assert.ok(ev.some(e => e.type === 'grvTake'));
  }
});

// ---------- combos fluidos ----------
const DIRS = { '': 0, F: I.RIGHT, D: I.DOWN, U: I.UP, B: I.LEFT };
const FIN = { L: { '': 'LC', F: 'LCF', D: 'LCD', U: 'LCU', B: 'LCB' }, K: { '': 'KC', F: 'KCF', D: 'KCD', U: 'KCU', B: 'KCB' } };
test('os dez combos fluidos encadeiam a 90 e 110 (storm); ← termina do outro lado', () => {
  for (const b of ['L', 'K']) for (const d of ['', 'F', 'D', 'U', 'B']) for (const dist of [90, 110]) {
    const M = match('storm', dist), [A, B] = M.fighters, bits = (b === 'L' ? I.LIGHT : I.KICK) | DIRS[d], side0 = Math.sign(B.x - A.x);
    const seen = [];
    steps(M, 160, i => { if (A.st === 'attack' && !seen.includes(A.mv)) seen.push(A.mv); return i % 9 === 0 && i < 40 ? bits : (i < 40 ? DIRS[d] : 0); });
    assert.ok(seen.includes(FIN[b][d]), `${b}${d}@${dist}: ${seen.join('>')}`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), side0, `${FIN[b][d]} troca de lado`);
  }
});

test('combos fluidos: todos os acertos conectam, dano nas faixas (leve 110–135, chute 125–150), multi, cancela no X, último big 2', () => {
  for (const id of FLUID) {
    const mv = C.moves[id], sum = mv.hits.reduce((s, h) => s + h.dmg, 0), kick = id.startsWith('K');
    assert.ok(sum >= (kick ? 125 : 110) && sum <= (kick ? 150 : 135), `${id} ${sum}`);
    assert.ok(mv.multi && mv.cancel.includes('X') && mv.cw, `${id} multi/cancel/cw`);
    assert.equal(mv.hits[mv.hits.length - 1].big, 2, `${id} último big 2`);
    const M = match('storm', 90), [A, B] = M.fighters;
    S.startMoveForTest(M, A, id);
    const ev = steps(M, 90);
    const n = hits(ev).filter(e => e.mv === id).length;
    assert.equal(n, mv.hits.length, `${id}: ${n}/${mv.hits.length}`);
    assert.ok(B.grvPrumo > 0 || ev.some(e => e.type === 'grvTopple'), `${id} Prumo`);
  }
});

// os corpos não se encavalam: o Calço, o Tirar o Centro, o Saco de Arroz e o fim do supremo afastam os dois
test('corpos separados: Calço ≥ 95, Tirar o Centro ≥ 80 (≥ 100 deitado), Saco de Arroz no ombro, supremo termina a ≥ 120', () => {
  for (const slot of [0, 1]) {
    const gap = (M, A, B) => (B.x - A.x) * A.face;
    // Calço: do toque em diante (fora o congelamento do impacto) eles ficam afastados
    let M = match('storm', 100, {}, slot), A = M.fighters[slot], B = M.fighters[1 - slot];
    S.startMoveForTest(M, A, 'SD');
    let minGap = 999;
    for (let i = 0; i < 30; i++) { steps(M, 1); if (A.mv === 'SD' && A.hitMask & 1) minGap = Math.min(minGap, gap(M, A, B)); }
    assert.ok(minGap < 999 && minGap >= 95, `Calço slot ${slot}: ${minGap.toFixed(1)}`);
    // Tirar o Centro: segurado diante das palmas
    M = match('storm', 90, {}, slot); A = M.fighters[slot]; B = M.fighters[1 - slot];
    S.startMoveForTest(M, A, 'LCD');
    const g = {};
    for (let i = 0; i < 30; i++) { steps(M, 1); if (A.mv === 'LCD' && A.mf >= 9 && A.mf <= 22) g[A.mf] = gap(M, A, B); }
    assert.ok(Object.keys(g).length >= 10, `LCD slot ${slot}: ${Object.keys(g).length} quadros`);
    for (const f in g) assert.ok(g[f] >= (f >= 19 ? 100 : 80), `LCD slot ${slot} f${f}: ${g[f].toFixed(1)}`);
    // Saco de Arroz: no ombro, a raiz dele fica acima da cabeça do monge (não no meio do tronco)
    M = match('storm', 90, {}, slot); A = M.fighters[slot]; B = M.fighters[1 - slot];
    S.startMoveForTest(M, A, 'LCU');
    let up = 0;
    for (let i = 0; i < 30; i++) { steps(M, 1); if (A.mv === 'LCU' && A.mf >= 15 && A.mf <= 22) up = Math.max(up, A.y - B.y); }
    assert.ok(up >= 110, `LCU slot ${slot}: ${up.toFixed(1)}`);
    // supremo: depois da cena os dois ficam de pé longe um do outro
    M = match('storm', 220, {}, slot); A = M.fighters[slot]; B = M.fighters[1 - slot];
    B.hp = B.hpMax = 3000; A.meter = 100;
    const press = i => (i === 0 ? I.SUPER : 0);
    let cine = false;
    steps(M, 420, slot ? 0 : i => { if (M.cine) cine = true; return press(i); }, slot ? i => { if (M.cine) cine = true; return press(i); } : 0);
    assert.ok(cine, `supremo slot ${slot}: cinemática`);
    assert.ok(Math.abs(B.x - A.x) >= 120, `supremo slot ${slot}: ${Math.abs(B.x - A.x).toFixed(1)}`);
  }
});

// ---------- supremo ----------
// a ficha soma 276 sem a abertura (28 + 32 + 36 + 40 + 140); com a abertura de 10, a cena dá 286
test('O Mundo Fora do Prumo: barra cheia, cinemática, 286 de dano (+0,5 × Prumo até 50); depois Prumo 0', () => {
  for (const [p, bonus] of [[0, 0], [60, 30], [99, 50]]) {
    const M = match('storm', 160), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100;
    setP(M, B, p); B.grvHold = 999;
    const hp0 = B.hp;
    let cine = false;
    const ev = steps(M, 420, i => { if (M.cine) cine = true; return i === 0 ? I.SUPER : 0; });
    assert.ok(cine, 'cinemática');
    const dmg = hp0 - B.hp;
    assert.ok(dmg >= 286 + bonus - 2 && dmg <= 286 + bonus + 6, `dano ${dmg} (Prumo ${p})`);
    assert.equal(B.grvPrumo, 0);
    for (const n of ['grvXNail', 'grvXTurn', 'grvXDiag', 'grvXCross', 'grvXDrop', 'grvXCrash', 'grvXSettle']) assert.ok(ev.some(e => e.type === n || e.name === n || e.ev === n), `evento ${n}`);
  }
});

// ---------- round, espelho, simetria, determinismo ----------
test('round novo: Prumo, descanso e rótulo zerados', () => {
  const M = match('storm', 300), [, B] = M.fighters;
  setP(M, B, 80); B.grvRest = 50; B.grvTomboT = 20;
  B.hp = 0; B.st = 'ko';
  const r = M.round;
  for (let i = 0; i < 900 && M.round === r; i++) steps(M, 1);
  assert.notEqual(M.round, r);
  steps(M, 2);
  assert.equal(B.grvPrumo, 0); assert.equal(B.grvRest, 0); assert.equal(B.grvTomboT, 0);
});

test('espelho: monge contra monge, cada um escreve o Prumo só no outro', () => {
  const M = S.createMatch({ p1: 'monk', p2: 'monk', seed: 5, skipIntro: true });
  const [A, B] = M.fighters; A.x = -45; B.x = 45; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  S.startMoveForTest(M, A, 'H');
  steps(M, 40);
  assert.ok(B.grvPrumo > 10 && A.grvPrumo === 0, `${A.grvPrumo} / ${B.grvPrumo}`);
  S.startMoveForTest(M, B, 'L1'); B.x = A.x + 80; B.face = -1;
  steps(M, 30);
  assert.ok(A.grvPrumo > 0);
});

function trace(slot, seed) {
  const M = S.createMatch({ p1: slot ? 'storm' : 'monk', p2: slot ? 'monk' : 'storm', seed, skipIntro: true });
  const me = M.fighters[slot], foe = M.fighters[1 - slot], out = [];
  const seq = i => [I.LIGHT, 0, 0, I.SPECIAL | I.DOWN, 0, 0, I.HEAVY | I.LEFT, I.KICK, 0, I.HEAVY | I.UP][Math.floor(i / 23) % 10] | (Math.floor(i / 50) % 2 ? I.RIGHT : 0);
  const fseq = i => [0, I.UP, 0, 0, I.LIGHT, 0, I.BLOCK, 0][Math.floor(i / 31) % 8];
  const mirror = b => (b & ~(I.LEFT | I.RIGHT)) | (b & I.LEFT ? I.RIGHT : 0) | (b & I.RIGHT ? I.LEFT : 0);
  for (let i = 0; i < 800; i++) {
    const b = seq(i), c = fseq(i);
    S.stepMatch(M, slot ? [mirror(c), mirror(b)] : [b, c]);
    out.push([Math.round((foe.grvPrumo || 0) * 100), foe.st, me.st, me.mv || '', Math.round(Math.abs(foe.y) * 100), foe.hp, foe.landLag | 0].join(','));
  }
  return out;
}
test('simetria e determinismo: a mesma semente dá a mesma luta, com ele no slot 0 ou no 1', () => {
  const a = trace(0, 7), b = trace(0, 7), c = trace(1, 7);
  assert.deepEqual(a, b, 'determinismo');
  assert.deepEqual(a, c, 'slot 0 = slot 1 (espelhado)');
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar; constrói Prumo', () => {
  for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'monk', p2: 'storm', seed: 9 });
    const ai = [S.createAI(0, 'aggressive', 9, lv), S.createAI(1, 'defensive', 13, lv)];
    const seen = new Set();
    let f = 0, maxP = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      const A = M.fighters[0];
      if (A.st === 'attack') seen.add(A.mv);
      maxP = Math.max(maxP, M.fighters[1].grvPrumo || 0);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `nível ${lv}`);
    assert.ok(maxP >= 40, `nível ${lv}: Prumo máximo ${maxP}`);
    assert.ok(seen.size >= 8, `nível ${lv}: ${[...seen].join(' ')}`);
  }
});

// ---------- nomes, efeitos e sons referenciados; pureza ----------
// (os esboços -extra vazios saíram na integração da versão final)
const MOVE_SRC = ['monk', 'monk-special', 'monk-plus', 'monk-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['monk', 'monk-combo', 'monk-cine'].map(f => read(`src/fx/${f}.js`)).join('\n') + ['rig', '', 'motion'].map(f => read(`src/fighters/draw-monk${f ? '-' + f : ''}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-monk.js');
test('todos os sons, impactos, mvfx, eventos e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(grv\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of ['grvPalm', 'grvHeavy', 'grvStomp', 'grvIron', 'grvBead', 'grvCord', 'grvTilt', 'grvEdge', 'grvHeavyLand', 'grvShim', 'grvTopBack', 'grvTopFront', 'grvRock', 'grvThrow',
    'grvXNail', 'grvXTurn', 'grvXDiag', 'grvXCross', 'grvXDrop', 'grvXCrash', 'grvXSettle']) assert.ok(SFX_SRC.includes(`${n}(X, t, g`), `som da ficha: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(grv\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(grv\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(grv\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(grv\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of ['grvXNail', 'grvXTurn', 'grvXDiag', 'grvXCross', 'grvXDrop', 'grvXCrash', 'grvXSettle']) assert.ok(new RegExp(`\\b${n}\\(e, G`).test(FX_SRC), `cena do supremo ausente: ${n}`);
  for (const n of ['fid.grvBead', 'fid.grvIron', 'fid.grvRock', 'grvRise', 'grvApex', 'grvFall', 'grvBrake', 'grvAlert', 'grvReady', 'grvRoot', 'grvTip', 'grvSack', 'grvStomp', 'grvCrank', 'cine.grvWorld', 'intro', 'victory'])
    assert.ok(C.anims[n] || C.lib[n], `animação/pose: ${n}`);
  for (const n of ['grvTopBack', 'grvTopFront', 'grvHeavyLand', 'grvSideFall']) assert.ok(S.CHARS.storm.anims[n], `reação do rival: ${n}`);
  // as poses do CINE e as reações do rival usadas nos golpes existem
  for (const n of uniq(MOVE_SRC, /playAnim\(\w+, '(\w+)'\)/g)) assert.ok(S.CHARS.storm.anims[n] || C.anims[n], `animação do rival: ${n}`);
});

test('pureza da simulação: sem Math.random, DOM nem apresentação; prefixo grv em todo global novo; prefixo livre fora do monge', () => {
  const src = (MOVE_SRC + read('src/fighters/monk.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  for (const m of src.matchAll(/^(?:function|const|let|class) ([A-Za-z_$][\w$]*)/gm)) assert.match(m[1], /^(grv|GRV)/, `global sem prefixo: ${m[1]}`);
  // nada do kit antigo (gv*, Lastro, Horizonte)
  assert.doesNotMatch(MOVE_SRC + FX_SRC + SFX_SRC, /\bgv[A-Z]\w*|Lastro|Horizonte|Desabar/);
});

test('todos os sons SFX.grv* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('grv'));
  assert.ok(names.length >= 21, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- vista 4.5 e desenho (Puppet sem env.M) ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const others = FINAL_IDS.filter(x => x !== 'monk');
  const alien = new RegExp(`fighters/draw-(${others.join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { if (/monk|grv/.test(a.join(' '))) throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' }, Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...finalFiles('monk'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'monk-view.js' });
  K.buildRoster();
  return K;
}
function mockCanvas2D() {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {}, setLineDash() {},
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); },
    quadraticCurveTo(a, b, c, d) { check(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); },
    ellipse(x, y, rx, ry, rot, a0, a1) { check(x, y, rx, ry, rot, a0, a1); assert.ok(rx >= 0 && ry >= 0); },
    rect(x, y, w, h) { check(x, y, w, h); }, fillRect(x, y, w, h) { check(x, y, w, h); }, strokeRect(x, y, w, h) { check(x, y, w, h); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, transform() {}, setTransform() {},
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }; }, canvas: { width: 1280, height: 720 },
    fillText(t, x, y) { check(x, y); }, strokeText(t, x, y) { check(x, y); }, measureText() { return { width: 40 }; },
  };
}
function checkView(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j}`);
  }
  const ex = view.extra;
  for (const r of [ex.mala, ex.tail]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
  assert.equal(ex.clothResets, 0, `${label}: clothResets`);
  assert.equal(ex.ropeResets, 0, `${label}: ropeResets`);
  assert.ok(Number.isFinite(ex.iron[0]) && Number.isFinite(ex.iron[1]) && Number.isFinite(ex.ironA), `${label}: ferro`);
}

test('vista 4.5 + Puppet (env.M null, sem F.ib) + partida inteira contra a IA: esqueleto finito, cordas, pano e HUD', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.monk, 'MOTION45.monk');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'monk', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45);
  for (let i = 0; i < 90; i++) {
    pView.step(puppetF, false);
    K.drawShadow(ctx2d, pView.S);
    K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null });
  }
  checkView(pView, 'Puppet');
  for (const lvSeed of [11, 12]) {
    const M = K.createMatch({ p1: 'monk', p2: lvSeed === 11 ? 'storm' : 'kane', seed: lvSeed });
    const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
    const ai = [K.createAI(0, 'aggressive', 7), K.createAI(1, 'chaotic', 7)];
    let f = 0, superSeen = false;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
      K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
      for (const e of M.events) {
        if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
        if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
        if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
        if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
      }
      const A = M.fighters[0];
      if (f === 600 && M.phase === 'fight' && !M.cine) A.meter = 100;
      if (A.st === 'cine') superSeen = true;
      for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
      if (f % 7 === 0 || A.st === 'cine') {
        checkView(vs[0], `f${f}`);
        K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
        K.CHARS.monk.look.hudDraw(ctx2d, M, A, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
        assert.ok(K.CHARS.monk.look.hudLabel(M, A, M.fighters[1]));
      }
      f++;
    }
    assert.equal(M.phase, 'matchEnd');
    void superSeen;
  }
});

for (const id of ['L1', 'H', 'HF', 'SF', 'SN', 'LCF', 'KCB']) {
  test(`vista 4.5: ${id} mantém a pose exata das hitboxes nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'monk', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.monk.moves[id], A = K.CHARS.monk.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 10; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) {
          const d = view.tgt[k] - ref[k];
          if (k === 0 || k === 18) assert.ok(Math.abs(((d % 360) + 540) % 360 - 180) < 1e-3, `${id} f${F.mf} canal ${k}`);
          else assert.equal(view.tgt[k], ref[k], `${id} f${F.mf} canal ${k}`);
        }
      }
      checkView(view, `${id} ${i}`);
    }
    assert.ok(actives >= 1);
  });
}
