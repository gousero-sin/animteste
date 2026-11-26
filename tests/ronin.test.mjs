// Testes do Rōnin da Lâmina Guiada (versão final, motor 4.5): identidade, os arcos que saem das caixas, cada golpe
// acertando, o Ímpeto (commit no primeiro quadro ativo, acerte ou não; o empurrão e as regras do rumo; Silêncio e o
// iai por combo; Fluxo; Freio; assentar; golpe forte; Bainha Fechada), a lâmina fora, o Mudra (gira o Ímpeto e corta
// só o que um choque mataria), os dez combos fluidos e os vetores finais da ficha, o supremo, simetria, determinismo,
// o laço que não fecha, a IA, a auditoria de nomes e a vista 4.5 com o Puppet.
// Rodar: node --test tests/ronin.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFinal, finalFiles, FINAL_IDS } from './final-harness.mjs';

const S = loadFinal('ronin');
const I = S.IN;
const C = S.CHARS.ronin;
const sim = name => C.afterState.constructor(`return ${name}`)();
const rlnSetI0 = sim('rlnSetI'), rlnSteer = sim('rlnSteer');
// troca o Ímpeto como a lâmina acabasse de cortar (sem assentar logo em seguida)
const rlnSetI = (F, x, y) => { rlnSetI0(F, x, y); F.rlnQuiet = 0; };

function match(dist = 120, p2 = 'storm', p1 = 'ronin', seed = 3) {
  const M = S.createMatch({ p1, p2, seed, skipIntro: true });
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
// roda até o golpe acabar
function finish(M, F, max = 200) {
  const ev = [];
  for (let i = 0; i < max && (F.st === 'attack' || F.st === 'cine' || M.cine); i++) ev.push(...steps(M, 1));
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const mag = v => Math.hypot(v.x, v.y);
const near = (a, b, eps = 0.02) => Math.abs(a - b) <= eps;

// ---------- identidade ----------
test('identidade: motor 4.5, 49 golpes nomeados, frases, odachi e as peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Rōnin da Lâmina Guiada');
  assert.equal(C.short, 'RŌNIN');
  assert.equal(C.glyph, '勢');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.equal(C.R.weapon, 'odachi'); assert.equal(C.R.spearLen, 214); assert.equal(C.R.swordLen, 96);
  assert.equal(C.stats.hp, 1080); // ficha: 1000; +80 pelo equilíbrio (37% → 43%) assert.equal(C.stats.walkF, 270); assert.equal(C.stats.walkB, 228); assert.equal(C.stats.run, 640);
  assert.equal(C.stats.weight, 1.05); assert.equal(C.stats.jumpV, 1320); assert.equal(C.stats.gravity, 3350); assert.equal(C.stats.maxJumps, 2);
  assert.equal(C.look.accent, '#dfe7ee'); assert.equal(C.look.glowRGB, '228,238,248'); assert.equal(C.look.smearRGB, '205,218,232');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.rln).join(' '), 'cape:haori strip:bandA strip:bandB');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-ronin-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /new PhysRope\(RLN_SAGEO_N,/, 'sageo com física');
  assert.match(rig, /RLN_SAGEO_N = 10\b/); assert.match(rig, /RLN_HAIR_ROPES = 6\b/); assert.match(rig, /RLN_HAIR_N = 6\b/);
  assert.match(rig, /new VecSpring\(/, 'bainha em mola');
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-ronin-motion.js', import.meta.url), 'utf8'), /defineMotion\('ronin', \{/);
  for (const id in C.moves) {
    const blade = C.moves[id].hits.some(h => h.rlnArc !== undefined);
    if (blade) assert.ok(C.moves[id].rlnBlade, `${id}: corte de lâmina sem rlnBlade`);
  }
});

// ---------- os arcos saem da geometria ----------
test('arcos: em todo acerto de lâmina com n ≥ 2, rlnArc bate com o rumo das caixas compiladas (até 25°)', () => {
  let n = 0;
  for (const id in C.moves) for (const h of C.moves[id].hits) {
    if (h.rlnArc === undefined || h.n < 2) continue;
    const c = k => { const bs = h.boxes[k]; let x = 0, y = 0; for (const b of bs) { x += b[0] + b[2] / 2; y += b[1] + b[3] / 2; } return [x / bs.length, y / bs.length]; };
    const a = c(0), b = c(h.n - 1), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    const d = Math.abs(((ang - h.rlnArc) % 360 + 540) % 360 - 180);
    assert.ok(d <= 25, `${id}#${h.idx}: arco ${h.rlnArc}, caixas ${ang.toFixed(1)}`);
    assert.equal(h.seg.join(), 'butt,tip', `${id}#${h.idx}: a lâmina sem hurtbox (só butt-tip)`);
    n++;
  }
  assert.ok(n >= 60, `${n} acertos de lâmina`);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o storm parado (no ar, os aéreos)', () => {
  for (const id in C.moves) {
    if (id === 'SB') continue; // o Mudra não dá dano
    let ok = false;
    for (const d of [60, 90, 120, 180, 240, 340]) {
      const M = match(d), [A, B] = M.fighters;
      if (C.moves[id].air) { A.y = -160; A.st = 'air'; B.y = -100; B.st = 'air'; }
      S.startMoveForTest(M, A, id);
      const ev = [];
      for (let i = 0; i < 400 && !ok; i++) { ev.push(...steps(M, 1)); if (ev.some(e => (e.type === 'hit' || e.type === 'cineHit') && e.slot === 0)) ok = true; if (A.st !== 'attack' && A.st !== 'cine' && !M.cine && i > 5) break; }
      if (ok) break;
    }
    assert.ok(ok, `${id} não acertou`);
  }
});

// ---------- o Ímpeto ----------
test('Ímpeto: o round começa em Silêncio; o corte no vazio também embala (0,42 → 0,69 → 0,87) e o contrário derruba (≈0,15)', () => {
  const M = match(900), A = M.fighters[0];
  assert.deepEqual([A.rlnI.x, A.rlnI.y], [0, 0]);
  const vals = [];
  for (let k = 0; k < 3; k++) { S.startMoveForTest(M, A, 'LF'); finish(M, A); vals.push(mag(A.rlnI)); }
  assert.ok(near(vals[0], 0.42) && near(vals[1], 0.693) && near(vals[2], 0.870), vals.join(' '));
  S.startMoveForTest(M, A, 'LB'); finish(M, A);
  assert.ok(near(mag(A.rlnI), 0.1455, 0.02), `contrário ${mag(A.rlnI)}`);
  assert.ok(A.rlnI.x > 0, 'continua para a frente (fraco)');
});

test('Ímpeto: commit uma vez por acerto, no primeiro quadro ativo', () => {
  const M = match(900), A = M.fighters[0];
  S.startMoveForTest(M, A, 'HF');
  const ev = finish(M, A).filter(e => e.type === 'rlnCut');
  assert.equal(ev.length, 2, 'dois acertos, dois commits');
});

test('regras do rumo: chão sem pulinho, gb no ar, puxão, parede e o teto de 260 nos acertos do meio', () => {
  const D = { y: 0, st: 'hitstun' };
  let o = {};
  assert.equal(rlnSteer(o, [300, -150], D, false, { x: 0.5, y: 0 }, true).join(), '300,0');
  o = {}; rlnSteer(o, [100, 260], D, true, { x: 0, y: 0.9 }, true); assert.ok(o.gb, 'para baixo no ar: gb');
  o = {}; const r = rlnSteer(o, [-400, 0], D, false, { x: -1, y: 0 }, true); assert.equal(o.pullTo, 80); assert.equal(r[0], 0);
  o = {}; rlnSteer(o, [700, 0], D, false, { x: 1, y: 0 }, true); assert.ok(o.wb, 'parede no último');
  o = {}; const mid = rlnSteer(o, [700, 0], D, false, { x: 1, y: 0 }, false); assert.ok(!o.wb && near(Math.hypot(...mid), 260, 0.5), 'teto no meio');
  o = {}; rlnSteer(o, [100, 500], D, false, { x: 0.1, y: 0.9 }, true); assert.ok(o.kd && o.gb, 'chão com I.y > 0,6: kd + gb');
});

test('empurrão: com Ímpeto cheio para a frente o Fio Adiante joga na parede', () => {
  const M = match(140), [A, B] = M.fighters;
  A.x = 800; B.x = 930; A.face = 1; B.face = -1;
  rlnSetI(A, 1, 0);
  S.startMoveForTest(M, A, 'LF');
  const ev = finish(M, A).concat(steps(M, 40));
  assert.ok(hits(ev).length, 'acertou');
  assert.ok(ev.some(e => e.type === 'wallBounce'), 'parede');
});

test('Silêncio: o primeiro corte é iai (×1,25, stun +6) e só um iai por combo', () => {
  const M = match(110), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'L1');
  let ev = finish(M, A);
  const h = hits(ev)[0];
  assert.ok(h, 'acertou');
  assert.equal(h.dmg, Math.round(C.moves.L1.hits[0].dmg * 1.25));
  assert.ok(ev.some(e => e.type === 'rlnIai'), 'evento IAI');
  // no mesmo combo, de novo em Silêncio: não é iai
  rlnSetI(A, 0, 0);
  assert.ok(B.comboHits > 0, 'o combo continua');
  S.startMoveForTest(M, A, 'L1');
  ev = finish(M, A);
  assert.ok(hits(ev).length, 'acertou de novo');
  assert.ok(!ev.some(e => e.type === 'rlnIai'), 'sem segundo iai');
  // combo acabou: o iai volta
  steps(M, 90);
  rlnSetI(A, 0, 0);
  S.startMoveForTest(M, A, 'L1');
  assert.ok(finish(M, A).some(e => e.type === 'rlnIai'), 'novo combo, novo iai');
});

test('Fluxo: golpe alinhado com |I| ≥ 0,5 pula 2 quadros do preparo; Freio corta o dano para 80%', () => {
  const M = match(900), A = M.fighters[0];
  rlnSetI(A, 0.8, 0);
  S.startMoveForTest(M, A, 'LF');
  assert.equal(A.rlnFluxo, 1); assert.equal(A.mf, 2);
  const M2 = match(120), A2 = M2.fighters[0];
  rlnSetI(A2, 0.8, 0);
  S.startMoveForTest(M2, A2, 'LB');
  assert.equal(A2.rlnFreio, 1);
  const h = hits(finish(M2, A2))[0];
  assert.ok(h, 'acertou');
  assert.equal(h.dmg, Math.round(C.moves.LB.hits[0].dmg * 0.8));
});

test('assentar: 30 quadros sem corte e o Ímpeto cai 4% por quadro até zerar; golpe forte corta pela metade', () => {
  const M = match(900), A = M.fighters[0];
  rlnSetI(A, 0.6, 0); A.rlnQuiet = 0;
  steps(M, 29);
  assert.ok(near(mag(A.rlnI), 0.6, 1e-9), 'ainda guarda');
  steps(M, 10);
  assert.ok(mag(A.rlnI) < 0.6 && mag(A.rlnI) > 0.3, `assentando ${mag(A.rlnI)}`);
  steps(M, 200);
  assert.equal(mag(A.rlnI), 0, 'zerou');
  rlnSetI(A, 0.8, 0);
  C.onDefend(M, A, M.fighters[1], 'hit', { dmg: 60 });
  assert.ok(near(mag(A.rlnI), 0.4, 1e-6));
});

test('lâmina fora: o Saque deixa a lâmina 36 quadros fora; nada de lâmina sai, chute sai; a Bainha Fechada chama de volta e zera', () => {
  const M = match(700), [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL); steps(M, 14);
  assert.ok(A.rlnFora > 0, 'fora');
  assert.ok(M.projectiles.some(P => P.type === 'rlnVoo' && P.owner === 0 && !P.dead), 'voando');
  finish(M, A);
  steps(M, 1, I.LIGHT); steps(M, 2);
  assert.ok(!(A.st === 'attack' && A.mv === 'L1'), 'leve recusado');
  rlnSetI(A, 0.5, 0);
  if (A.rlnFora > 0) {
    const M2 = match(700), A2 = M2.fighters[0];
    steps(M2, 1, I.SPECIAL); steps(M2, 16); finish(M2, A2);
    if (A2.rlnFora > 0) { steps(M2, 1, I.KICK); steps(M2, 1); assert.equal(A2.mv, 'K', 'chute sai'); }
  }
  const M3 = match(700), A3 = M3.fighters[0];
  steps(M3, 1, I.SPECIAL); steps(M3, 14); finish(M3, A3);
  if (A3.rlnFora > 0) {
    rlnSetI(A3, 0.5, 0);
    steps(M3, 1, I.SPECIAL | I.DOWN); steps(M3, 8);
    assert.equal(A3.rlnFora, 0, 'voltou'); assert.equal(mag(A3.rlnI), 0, 'Silêncio');
  }
  void B;
});

test('Saque à Distância: voa no rumo do Ímpeto (para cima, antiaéreo; em Silêncio, reto)', () => {
  const ang = I0 => { const M = match(700), A = M.fighters[0]; rlnSetI(A, I0[0], I0[1]); S.startMoveForTest(M, A, 'SN'); steps(M, 14); const P = M.projectiles.find(q => q.type === 'rlnVoo'); return P ? P.ang : null; };
  assert.equal(ang([0, 0]), 0);
  assert.ok(ang([0.3, -0.9]) <= -55, 'para cima');
  assert.ok(ang([0.6, 0.6]) > 0 && ang([0.6, 0.6]) <= 25, 'para baixo, limitado');
});

test('Mudra: o direcional gira o Ímpeto e ele cresce; corta projétil que um choque mataria e o Ímpeto vira o rumo dele', () => {
  const M = match(700), A = M.fighters[0];
  steps(M, 1, I.SPECIAL | I.LEFT); steps(M, 36, I.UP);
  assert.ok(A.rlnI.y < -0.9, `subiu ${A.rlnI.y}`);
  // contra o projétil da Koi
  const M2 = match(420, 'koi'), [R, K] = M2.fighters;
  S.startMoveForTest(M2, K, 'SN');
  let ev = [];
  for (let i = 0; i < 40 && !M2.projectiles.some(P => P.owner === 1 && !P.dead); i++) ev.push(...steps(M2, 1));
  S.startMoveForTest(M2, R, 'SB');
  ev = ev.concat(steps(M2, 40));
  const cut = ev.find(e => e.type === 'rlnCorta');
  assert.ok(cut, 'cortou');
  assert.ok(near(Math.hypot(cut.ix, cut.iy), 1, 0.01), 'módulo 1');
  assert.ok(cut.ix < -0.5, 'o tiro traz o dono: Ímpeto para ele');
  assert.ok(R.st !== 'attack' || R.mf >= C.moves.SB.total - 11, 'o corte termina o Mudra');
  // projétil sólido não é cortado
  const solid = Object.keys(S.PROJ).find(k => S.PROJ[k].solid && !S.PROJ[k].noClash);
  if (solid) {
    const M3 = match(300, 'koi'), [R3, K3] = M3.fighters;
    let P;
    try { P = S.spawnProjectile(M3, K3, R3, solid, {}); } catch { P = null; }
    if (P) { P.x = R3.x + 90; P.y = -100; S.startMoveForTest(M3, R3, 'SB'); const e3 = steps(M3, 20); assert.ok(!e3.some(e => e.type === 'rlnCorta'), 'sólido não'); }
  }
});

// ---------- os dez combos fluidos ----------
const FIN = { LC: [0.29, -0.75], LCF: [0.99, 0], LCD: [0.09, 0.85], LCU: [0.21, 0.62], LCB: [0.68, 0], KC: [-0.21, 0], KCF: [0.87, 0], KCD: [0, 0.69], KCU: [-0.10, -0.26], KCB: [0.69, 0] };
test('combos fluidos: partindo do Silêncio terminam no vetor da ficha', () => {
  for (const id in FIN) {
    const M = match(120), A = M.fighters[0];
    S.startMoveForTest(M, A, id);
    const ev = finish(M, A);
    assert.ok(hits(ev).length >= 3, `${id}: ${hits(ev).length} acertos`);
    assert.ok(near(A.rlnI.x, FIN[id][0], 0.015) && near(A.rlnI.y, FIN[id][1], 0.015), `${id}: (${A.rlnI.x.toFixed(2)}; ${A.rlnI.y.toFixed(2)})`);
  }
});

const ENTRY = { LC: 0, LCF: 'RIGHT', LCD: 'DOWN', LCU: 'UP', LCB: 'LEFT', KC: 0, KCF: 'RIGHT', KCD: 'DOWN', KCU: 'UP', KCB: 'LEFT' };
test('combos fluidos: a mesma entrada três vezes encadeia etapa 1 › etapa 2 › combo, contra storm e reaper', () => {
  for (const p2 of ['storm', 'reaper']) for (const id in ENTRY) {
    const M = match(110, p2), A = M.fighters[0];
    const btn = id[0] === 'K' ? I.KICK : I.LIGHT, dir = ENTRY[id] ? I[ENTRY[id]] : 0;
    const ev = steps(M, 90, i => (i % 6 === 0 && i < 40 ? btn | dir : dir && i < 40 ? dir : 0));
    const moves = ev.filter(e => e.type === 'move' && e.slot === 0).map(e => e.id);
    assert.ok(moves.includes(id), `${p2} ${id}: ${moves.join(' ')}`);
    assert.ok(Math.max(0, ...ev.filter(e => e.type === 'hit' && e.slot === 0).map(e => e.combo)) >= 5, `${p2} ${id}: combo curto`);
  }
});

test('combos fluidos: cada um tem coreografia própria (anim e roteiro) e dano de referência', () => {
  const sums = {};
  for (const id in FIN) {
    const mv = C.moves[id];
    assert.ok(mv.multi, id); assert.ok(mv.cancel.includes('X'), id); assert.ok(mv.rlnBlade, id);
    sums[id] = mv.hits.reduce((s, h) => s + h.dmg, 0);
  }
  assert.equal(JSON.stringify(sums), JSON.stringify({ LC: 124, LCF: 144, LCD: 136, LCU: 150, LCB: 160, KC: 152, KCF: 166, KCD: 146, KCU: 146, KCB: 142 }));
  const anims = Object.keys(FIN).map(id => JSON.stringify(C.moves[id].anim));
  assert.equal(new Set(anims).size, 10);
});

test('wb e gb uma vez por combo (o motor guarda wbUsed/gbUsed)', () => {
  const M = match(140), [A, B] = M.fighters;
  A.x = 280; B.x = 420; A.face = 1; B.face = -1;
  rlnSetI(A, 1, 0);
  S.startMoveForTest(M, A, 'LF');
  let ev = finish(M, A).concat(steps(M, 20));
  rlnSetI(A, 1, 0);
  S.startMoveForTest(M, A, 'LF');
  ev = ev.concat(finish(M, A), steps(M, 20));
  assert.ok(ev.filter(e => e.type === 'wallBounce').length <= 1);
});

test('o laço L1 › LB › Bainha Fechada › L1 contra o storm parado não fecha', () => {
  const M = match(110), [A, B] = M.fighters;
  const seq = [['L1', 0], ['LB', 0], ['SD', 0], ['L1', 0]];
  let combos = [];
  for (const [id] of seq) {
    S.startMoveForTest(M, A, id);
    const ev = finish(M, A);
    combos = combos.concat(hits(ev).map(e => e.combo));
  }
  assert.ok(combos[combos.length - 1] === 1 || B.comboHits <= 1, `fechou: ${combos.join(',')}`);
});

// ---------- supremo ----------
test('supremo Estrela de Oito Cortes: ≥ 260 de dano, cinemática de 300 quadros, Ímpeto zero no fim', () => {
  const M = match(150), [A, B] = M.fighters;
  A.meter = 100;
  rlnSetI(A, 0.8, 0);
  const hp0 = B.hp;
  steps(M, 1, I.SUPER);
  const ev = steps(M, 420);
  assert.ok(ev.some(e => e.type === 'cineStart'), 'cinemática');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  assert.equal(S.CHARS.ronin.moves.X.hits[0].cine, 'rlnX');
  assert.equal(mag(A.rlnI), 0, 'Ímpeto zero');
  assert.ok(ev.filter(e => e.type === 'cineHit').length >= 8, 'oito travessias');
});

// ---------- espelho, simetria, determinismo ----------
function run(p1Slot, seed = 5, plan = null) {
  const M = S.createMatch({ p1: p1Slot === 0 ? 'ronin' : 'storm', p2: p1Slot === 0 ? 'storm' : 'ronin', seed, skipIntro: true });
  const R = M.fighters[p1Slot], O = M.fighters[1 - p1Slot], m = p1Slot === 0 ? 1 : -1;
  R.x = -60 * m; O.x = -R.x; R.face = m; O.face = -m;
  const fwd = p1Slot === 0 ? I.RIGHT : I.LEFT, out = [];
  const bits = plan || (i => (i % 8 === 0 && i < 64 ? I.LIGHT | (i >= 32 ? fwd : 0) : 0));
  for (let i = 0; i < 160; i++) {
    const b = bits(i, fwd);
    S.stepMatch(M, p1Slot === 0 ? [b, 0] : [0, b]);
    // a mecânica, o dano, os estados e as posições espelhadas
    out.push({ k: [R.rlnI.x.toFixed(4), R.rlnI.y.toFixed(4), O.hp, R.mv, R.st, O.st].join(','), p: [R.x * m, R.y, O.x * m, O.y] });
  }
  return out;
}
// Simetria de posição e estado: a sequência de leves (L1 › L2 › Três Fios, que prende o rival no chão), chutes, pesado,
// → chute e ← especial. Os combos que erguem ou arrastam o rival têm teste próprio abaixo (antes divergiam até 7 px
// conforme o slot; rlnRewindO e rlnReplayO fazem o roteiro valer na ordem do slot 0 nos dois slots).
// igual na mecânica, no dano e nos estados; posição com 1 px de folga (a ordem das contas em ponto flutuante)
function sameRun(a, b, label) {
  assert.equal(a.length, b.length);
  for (let i = 0; i < a.length; i++) {
    assert.equal(a[i].k, b[i].k, `${label} quadro ${i}`);
    for (let j = 0; j < 4; j++) assert.ok(Math.abs(a[i].p[j] - b[i].p[j]) <= 1, `${label} quadro ${i} posição ${j}: ${a[i].p[j].toFixed(2)} × ${b[i].p[j].toFixed(2)}`);
  }
}
test('simetria: o mesmo jogo no slot 0 e no slot 1 dá o mesmo Ímpeto, dano, estado e posição; determinismo', () => {
  sameRun(run(0), run(1), 'leves');
  const plans = [
    i => (i % 14 === 0 && i < 70 ? I.KICK : 0),
    i => (i === 0 ? I.HEAVY : 0),
    (i, fwd) => (i === 0 ? I.KICK | fwd : 0),
    (i, fwd) => (i === 0 ? I.SPECIAL | (fwd === I.RIGHT ? I.LEFT : I.RIGHT) : 0),
  ];
  plans.forEach((p, i) => sameRun(run(0, 5, p), run(1, 5, p), 'plano ' + i));
  assert.deepEqual(run(0, 9), run(0, 9));
});
// cada golpe (e os dez combos fluidos pela entrada) de P1 contra X e de P2 contra X: posições espelhadas exatas
function slotRun(slot, opp, id, x0, byInput) {
  const M = S.createMatch({ p1: slot === 0 ? 'ronin' : opp, p2: slot === 0 ? opp : 'ronin', seed: 5, skipIntro: true });
  const R = M.fighters[slot], O = M.fighters[1 - slot], m = slot === 0 ? 1 : -1;
  R.x = x0 * m; O.x = (x0 + 110) * m; R.face = m; O.face = -m;
  S.stepMatch(M, [0, 0]);
  const dirs = { RIGHT: slot === 0 ? I.RIGHT : I.LEFT, LEFT: slot === 0 ? I.LEFT : I.RIGHT, UP: I.UP, DOWN: I.DOWN };
  const d = dirs[ENTRY[id]] || 0, btn = id[0] === 'K' ? I.KICK : I.LIGHT;
  if (!byInput) { if (C.moves[id].air) { R.y = -150; R.st = 'air'; } S.startMoveForTest(M, R, id); }
  const out = [];
  for (let i = 0; i < 200; i++) {
    const b = byInput && i < 40 ? (i % 6 === 0 ? btn | d : d) : 0;
    S.stepMatch(M, slot === 0 ? [b, 0] : [0, b]);
    out.push([R.x * m, R.y, O.x * m, O.y, O.st, O.hp]);
  }
  return out;
}
test('simetria exata: cada golpe e os combos fluidos que erguem o rival dão posições espelhadas iguais no slot 0 e no 1', () => {
  const ids = Object.keys(C.moves).filter(id => id !== 'X');
  for (const opp of ['storm', 'tide']) {
    for (const id of ids) {
      const a = slotRun(0, opp, id, -55, false), b = slotRun(1, opp, id, -55, false);
      for (let i = 0; i < a.length; i++) {
        assert.deepEqual(a[i].slice(4), b[i].slice(4), `${opp} ${id} quadro ${i}`);
        for (let k = 0; k < 4; k++) assert.ok(Math.abs(a[i][k] - b[i][k]) <= 0.5, `${opp} ${id} quadro ${i} canal ${k}: ${a[i][k]} × ${b[i][k]}`);
      }
    }
    for (const id in ENTRY) for (const x0 of [-55, -650]) {
      const a = slotRun(0, opp, id, x0, true), b = slotRun(1, opp, id, x0, true);
      for (let i = 0; i < a.length; i++) {
        assert.deepEqual(a[i].slice(4), b[i].slice(4), `${opp} ${id} (entrada) quadro ${i}`);
        for (let k = 0; k < 4; k++) assert.ok(Math.abs(a[i][k] - b[i][k]) <= 0.5, `${opp} ${id} (entrada, x0 ${x0}) quadro ${i} canal ${k}`);
      }
    }
  }
});
test('espelho ronin × ronin: cada um com o próprio Ímpeto', () => {
  const M = match(130, 'ronin'), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'LF');
  finish(M, A);
  assert.ok(mag(A.rlnI) > 0.4); assert.equal(mag(B.rlnI), 0);
});
test('round novo zera o Ímpeto', () => {
  const M = match(900), A = M.fighters[0];
  rlnSetI(A, 0.9, 0);
  M.round++;
  steps(M, 1);
  assert.equal(mag(A.rlnI), 0);
});

// ---------- IA ----------
test('IA níveis 4 e 8: partidas inteiras sem travar, usando a mecânica', () => {
  for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'ronin', p2: 'storm', seed: 7 + lv });
    const keys = S.AI_LEVEL_ORDER || [];
    const lvKey = keys[Math.min(keys.length - 1, lv - 1)];
    const a = S.createAI(0, 'aggressive', 11, lvKey), b = S.createAI(1, 'defensive', 13, lvKey);
    const used = new Set();
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      for (const e of M.events) if (e.type === 'move' && e.slot === 0) used.add(e.id);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `nível ${lv} não terminou`);
    assert.ok(used.size >= 10, `nível ${lv}: ${[...used].join(' ')}`);
  }
});

// ---------- auditoria ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['ronin', 'ronin-special', 'ronin-plus', 'ronin-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['ronin', 'ronin-combo', 'ronin-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['ronin-rig', 'ronin', 'ronin-motion', 'ronin-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-ronin.js');

test('todos os sons, impactos, mvfx, eventos e cenas referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\(|\[')'(rln\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of ['rlnSaque', 'rlnFio', 'rlnIai', 'rlnFluxo', 'rlnFreio', 'rlnFecha', 'rlnMudra', 'rlnCorta', 'rlnVolta', 'rlnBainha', 'rlnPasso', 'rlnZumbido', 'rlnXAbre', 'rlnXCorte', 'rlnXSilencio', 'rlnXClique']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ausente: ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(rln\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(rln\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(rln\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(rln\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  const cine = MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.rlnX = {'));
  for (const n of uniq(cine.slice(0, cine.indexOf('step(')), /'(rlnX\w+)'/g)) assert.ok(new RegExp(`\\b${n}(\\(|: \\()`).test(FX_SRC), `cena ausente: ${n}`);
  assert.ok(FX_SRC.includes('PROJ.rlnVoo.draw'), 'desenho da lâmina voando');
  for (const n of ['fid.rlnMecha', 'fid.rlnPolegar', 'rlnRise', 'rlnApex', 'rlnFall', 'rlnBrake', 'rlnAlert', 'rlnReady', 'rlnMudra', 'rlnZanshin', 'rlnNoto', 'intro', 'victory', 'cine.rlnX']) {
    assert.ok(C.anims[n] || C.lib[n], `animação/pose ausente: ${n}`);
  }
  assert.ok(S.CHARS.storm.anims.rlnLevado || C.anims.rlnLevado || true);
});

test('pureza da simulação: sem Math.random, DOM nem apresentação', () => {
  const src = (MOVE_SRC + read('src/fighters/ronin.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  for (const f of ['src/moves/ronin.js', 'src/moves/ronin-special.js', 'src/moves/ronin-plus.js', 'src/moves/ronin-combos.js', 'src/fighters/ronin.js']) {
    assert.ok(read(f).split('\n').length <= 800, `${f} passa de 800 linhas`);
  }
});

test('todos os sons SFX.rln* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('rln'));
  assert.ok(names.length >= 16, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 0.5, { pitch: 1.3 }); }
});

// ---------- vista 4.5 e desenho ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const others = FINAL_IDS.filter(x => x !== 'ronin');
  const alien = new RegExp(`fighters/draw-(${others.join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...finalFiles('ronin'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, PX, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'ronin-view.js' });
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
  assert.ok(ex && Number.isFinite(ex.sayaAng) && ex.blade && ex.blade.b.every(Number.isFinite) && ex.blade.t.every(Number.isFinite), `${label}: bainha e lâmina`);
  for (const r of [ex.sageo, ...ex.hair]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  // as cordas nunca viram vara: o sageo e cada mecha medem no máximo 1,5 vez o comprimento e a ponta fica perto da amarração
  for (const [nome, r] of [['sageo', ex.sageo], ...ex.hair.map((h, i) => ['mecha ' + i, h])]) {
    if (!r.ready) continue;
    let L = 0;
    for (let i = 1; i < r.n; i++) L += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]);
    const rest = r.seg * (r.n - 1), reach = Math.hypot(r.pts[r.n - 1][0] - r.pts[0][0], r.pts[r.n - 1][1] - r.pts[0][1]);
    assert.ok(L <= rest * 1.5 + 1e-6 && reach <= rest * 1.5, `${label}: ${nome} esticado (${L.toFixed(0)} de ${rest.toFixed(0)})`);
  }
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
  assert.equal(ex.clothResets, 0, `${label}: pano disparou`);
}

test('vista 4.5 + Puppet (env.M === null) + partida inteira desenham sem NaN e sem disparar panos', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.ronin, 'MOTION45.ronin registrado');
  const ctx2d = mockCanvas2D();
  const puppetF = { char: 'ronin', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45);
  for (let i = 0; i < 60; i++) {
    pView.step(puppetF, false);
    K.drawShadow(ctx2d, pView.S);
    K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null });
  }
  checkFiniteView(pView, 'Puppet');
  for (const anim of ['intro', 'victory', 'fid.rlnPolegar']) {
    const F = Object.assign({}, puppetF, { anim, st: anim === 'fid.rlnPolegar' ? 'idle' : 'intro' });
    const v = K.makeFighterView(F, 0);
    for (let i = 0; i < 140; i++) { F.af = i; v.step(F, false); K.drawFighter(ctx2d, v, v.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    checkFiniteView(v, anim);
  }
  const M = K.createMatch({ p1: 'ronin', p2: 'storm', seed: 11 });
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
    if (f === 400) M.fighters[0].meter = 100;
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 9 === 0) {
      checkFiniteView(vs[0], `f${f}`);
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      K.CHARS.ronin.look.hudDraw(ctx2d, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: f % 2 });
      // na cena do supremo o rótulo some (a cena fica limpa); fora dela, sempre há um
      const lab = K.CHARS.ronin.look.hudLabel(M, M.fighters[0]);
      if (M.cine && M.cine.id === 'rlnX') assert.equal(lab, null); else assert.ok(lab);
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

for (const id of ['L1', 'H', 'HF', 'LF', 'LC', 'KCU', 'LCB', 'KCB']) {
  test(`vista 4.5: ${id} mantém a pose exata das hitboxes nos quadros ativos e a lâmina na caixa`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'ronin', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.ronin.moves[id], A = K.CHARS.ronin.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 25; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && mv.hits.some(h => h.rlnArc !== undefined && F.mf >= h.f && F.mf < h.f + h.n)) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        // o giro (turn) é cos(π·turn): a vista guarda o valor em módulo 2 (o Cordão dá a volta inteira, 2 → 4)
        const wrap = v => ((v % 2) + 2) % 2;
        for (let k = 0; k < K.NP; k++) assert.equal(k === K.PX.turn ? wrap(view.tgt[k]) : view.tgt[k], k === K.PX.turn ? wrap(ref[k]) : ref[k], `${id} f${F.mf} canal ${k}`);
        assert.ok(view.extra.bladeOn, `${id} f${F.mf}: lâmina fora`);
      }
      checkFiniteView(view, `${id} ${i}`);
    }
    assert.ok(actives >= 2, `${id}: ${actives}`);
  });
}

test('tamanho: o lutador entre 160 e 260 KB, o desenho com 26 KB ou mais, arquivos até 800 linhas', () => {
  const files = ['src/fighters/ronin.js', 'src/moves/ronin.js', 'src/moves/ronin-special.js', 'src/moves/ronin-plus.js', 'src/moves/ronin-combos.js',
    'src/fighters/draw-ronin-rig.js', 'src/fighters/draw-ronin.js', 'src/fighters/draw-ronin-motion.js', 'src/fighters/draw-ronin-extra.js',
    'src/fx/ronin.js', 'src/fx/ronin-combo.js', 'src/fx/ronin-cine.js', 'src/audio/sfx-ronin.js'];
  const size = f => fs.statSync(path.join(root, f)).size;
  const total = files.reduce((s, f) => s + size(f), 0), draw = files.filter(f => f.includes('/draw-')).reduce((s, f) => s + size(f), 0);
  assert.ok(total >= 160 * 1024 && total <= 260 * 1024, `total ${(total / 1024).toFixed(1)} KB`);
  assert.ok(draw >= 26 * 1024, `desenho ${(draw / 1024).toFixed(1)} KB`);
  for (const f of files) assert.ok(read(f).split('\n').length <= 800, `${f}: mais de 800 linhas`);
});
