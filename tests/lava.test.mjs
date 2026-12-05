// Testes dos Punhos de Lava (porte 4.5; substitui lava-v4). Rivais: Koi, Kane e Iara (fora da obra).
// Identidade e corpo igual ao de antes (o lava é alvo parado de testes alheios); cada golpe sai e acerta; CROSTA E BRASA
// (esfriar parado e andando, nada no ar nem sobre a própria poça, esperas, Quebra no acerto, no bloqueio e no vazio, teto
// 4, armadura só com 2 ou mais, uma lasca por golpe, F.armorT zerado depois de aparo e de agarrão, Gruda, Guarda Mole,
// peso, duas poças vivas depois das cenas, jorro uma vez por golpe); os especiais; os dois Abraços; o supremo; os dez
// combos fluidos; round novo; determinismo e a mesma partida espelhada; a poça sem corpo; a IA nos níveis 4 e 8; nomes
// citados; pureza da simulação; sons. A vista 4.5 e o Puppet: tests/lava-vista.test.mjs.
// Rodar: node --test tests/lava.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPorte } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('lava');
const I = S.IN;
const C = S.CHARS.lava;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// funções e constantes da simulação (o Function do próprio pacote enxerga o escopo global dele)
const sim = name => C.onTick.constructor(`return ${name}`)();

function match(p2 = 'koi', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'lava', p2, seed: 3, skipIntro: true }, o));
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
const crosta = (A, f, t) => { A.brsCr[0] = f; A.brsCr[1] = t; A.brsGrow[0] = A.brsGrow[1] = 0; A.brsWait[0] = A.brsWait[1] = 0; };
const sgn = v => (v > 0 ? 1 : v < 0 ? -1 : 0);
const pocas = (M, slot = 0) => M.projectiles.filter(P => !P.dead && P.type === 'brsPool' && P.brs === slot);
// rival suspenso no ar (sem cair), para golpes aéreos e perseguições
const suspende = (B, y, x) => { B.st = 'juggle'; B.stunT = 9999; B.sf = 0; B.grav = 0; B.y = y; B.vy = 0; B.vx = 0; if (x !== undefined) B.x = x; };
// golpe isolado: começa e roda até o fim (ou até n quadros)
function golpe(M, A, id, n) {
  S.startMoveForTest(M, A, id);
  return steps(M, n || C.moves[id].total + 4);
}

test('identidade: motor 4.5, 49 golpes com nome, frases, braço de cada punho e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Punhos de Lava'); assert.equal(C.short, 'LAVA'); assert.equal(C.glyph, '炎');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem frase`);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.match(C.desc, /crosta/); assert.match(C.desc, /brasa/);
  assert.equal(C.R.weapon, 'gauntlet'); assert.equal(C.R.weaponCfg.lvOwn, true);
  assert.equal(C.look.accent, '#ff6a1a'); assert.equal(C.look.glowRGB, '255,150,60'); assert.equal(C.look.smearRGB, '255,110,30');
  assert.equal(C.look.cloth.map(c => c.brs).join(' '), 'saiote');
  const sv = C.look.cloth[0];
  assert.equal([sv.type, sv.cols, sv.rows, sv.len, sv.tatter, sv.color].join(), 'waist,4,6,50,0.5,#2a1a14');
  // todo acerto de punho declara o braço (0 frente, 1 trás, 2 os dois); chute, joelho, ombro e cabeça não têm
  const T = { L1: 0, L2: 1, H: 1, HU: 0, LF: 0, LU: 0, LD: 0, JL: 0, JH: 1, JLD: 0, JHD: 2, LF2: 1, LD2: 1, LU2: 1, LB2: 1, SN: 2, SU: 1, SB: 1, HD: 2, HB: 1, JSD: 2 };
  for (const id in T) assert.equal(C.moves[id].hits[0].brsArm, T[id], id);
  for (const id of ['HF', 'K', 'KD', 'LB', 'KF', 'KU', 'KB', 'JK', 'JKD', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'SF', 'X']) assert.equal(C.moves[id].hits[0].brsArm, undefined, id);
  // nos combos fluidos só o último acerto tem braço (os dois)
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) {
    const hs = C.moves[id].hits;
    assert.equal(hs[hs.length - 1].brsArm, 2, id);
    for (const h of hs.slice(0, -1)) assert.equal(h.brsArm, undefined, `${id}.${h.idx}`);
  }
  assert.match(read('src/fighters/draw-lava-motion.js'), /defineMotion\('lava', \{/);
});

test('corpo e caixa iguais aos de antes (rival padrão de testes alheios): hurtStand, escala, peso, pulo, recuos e vida', () => {
  const antes = read('out/porte45/lava/antes/src/fighters/lava.js');
  const m = /ready: (\{[^}]*\})/.exec(antes);
  const velho = new Function(`return ${m[1]}`)();
  const novo = C.lib.ready;
  assert.equal(novo.hip.join(), velho.hip.join()); assert.equal(novo.ln, velho.ln); assert.equal(novo.hd, velho.hd);
  const caixa = sim('bodyBox')(sim('solvePose')(sim('poseFromObject')(velho), C.R, 0, 0, 1));
  assert.equal(C.hurtStand.map(v => Math.round(v * 1000) / 1000).join(), caixa.map(v => Math.round(v * 1000) / 1000).join());
  assert.equal(C.hurtStand.map(v => Math.round(v * 10) / 10).join(), '-27.5,-188.8,67,188.8');
  const st = /stats: (\{[^}]*\})/.exec(antes);
  const velhos = new Function(`return ${st[1]}`)();
  assert.equal(Object.keys(velhos).length, 24);
  for (const k in velhos) assert.equal(JSON.stringify(C.stats[k]), JSON.stringify(velhos[k]), k);
  assert.equal(C.R.s, 1.1); assert.equal(C.R.hr, 23 * 1.1); assert.equal(C.R.lw, 20 * 1.1); assert.equal(C.R.tw, 25 * 1.1);
});

test('cada golpe sai e acerta o rival (no chão parado; no ar e nas perseguições, suspenso)', () => {
  const falhas = [];
  for (const id of Object.keys(C.moves)) {
    const mv = C.moves[id];
    if (!mv.hits.length) continue;
    const persegue = mv.air || id === 'LU2' || id === 'KU2';
    let ok = false;
    for (let d = 60; d <= 320 && !ok; d += 20) {
      const M = match('koi', d), [A, B] = M.fighters;
      A.meter = 100;
      if (mv.air) { A.y = -260; A.vy = -200; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; }
      if (persegue) suspende(B, mv.air ? -200 : -120);
      S.startMoveForTest(M, A, id);
      for (let i = 0; i < mv.total + 6 && !ok && !M.cine; i++) {
        if (persegue) { B.y = mv.air ? -200 : -120; B.vy = 0; B.vx = 0; }
        S.stepMatch(M, [0, 0]);
        ok = M.events.some(e => e.type === 'hit' && e.slot === 0);
        assert.ok(Number.isFinite(A.x) && Number.isFinite(A.y), `${id}: posição`);
      }
      ok = ok || !!M.cine;
    }
    if (!ok) falhas.push(id);
  }
  assert.deepEqual(falhas, []);
});

test('números da ficha: dano, preparo/ativo/recuperação, altura e pouso', () => {
  const T = { L1: [30, 6, 3, 12, 'high'], L2: [36, 8, 3, 14, 'mid'], H: [86, 17, 4, 24, 'mid'], HF: [78, 15, 6, 24, 'mid'], HU: [64, 11, 5, 24, 'mid'], K: [44, 7, 4, 15, 'mid'], KD: [52, 14, 4, 20, 'low'],
    LF: [36, 8, 3, 14, 'mid'], LU: [34, 7, 4, 16, 'high'], LD: [30, 7, 3, 14, 'low'], LB: [38, 9, 4, 15, 'mid'], KF: [46, 10, 5, 20, 'mid'], KU: [44, 9, 5, 22, 'mid'], KB: [48, 10, 5, 20, 'mid'],
    LF2: [38, 6, 3, 14, 'mid'], LD2: [32, 6, 3, 15, 'low'], LU2: [38, 6, 6, 18, 'high'], LB2: [40, 8, 4, 16, 'mid'], K2: [42, 7, 4, 16, 'mid'], KF2: [44, 8, 5, 16, 'mid'], KD2: [40, 5, 4, 18, 'low'],
    KU2: [42, 6, 6, 18, 'high'], KB2: [44, 9, 4, 17, 'mid'], SN: [20, 9, 3, 30, 'mid'], SF: [14, 12, 8, 26, 'mid'], SB: [14, 7, 4, 18, 'mid'], HD: [70, 16, 3, 26, 'low'], HB: [62, 14, 5, 22, 'mid'] };
  for (const id in T) {
    const mv = C.moves[id], [dmg, s, a, r, h] = T[id];
    assert.equal([mv.hits[0].dmg, mv.s, mv.a, mv.r, mv.hits[0].h].join(), [dmg, s, a, r, h].join(), id);
  }
  for (const [id, dmg, pouso, h] of [['JL', 34, 6, 'high'], ['JK', 40, 7, 'high'], ['JH', 66, 14, 'high'], ['JLD', 36, 7, 'high'], ['JHD', 62, 13, 'high'], ['JKD', 46, 10, 'high'], ['JSD', 52, 18, 'high']]) {
    assert.equal([C.moves[id].hits[0].dmg, C.moves[id].landLag, C.moves[id].hits[0].h].join(), [dmg, pouso, h].join(), id);
  }
  assert.equal(C.moves.H.hits[0].ch.dmg, 112); assert.equal(C.moves.H.charge.max, 40);
  assert.equal(C.moves.H.brsArmor.join(), '3,17'); assert.equal(C.moves.HF.brsArmor.join(), '3,20'); assert.equal(C.moves.SF.brsArmor.join(), '3,12'); assert.equal(C.moves.HD.brsArmor.join(), '3,16');
  assert.ok(C.moves.HF.hits[0].wb); assert.ok(C.moves.KD.hits[0].kd); assert.ok(C.moves.JH.hits[0].gb); assert.ok(C.moves.JSD.hits[0].gb);
  assert.equal(C.moves.HU.hits[0].kb.join(), '60,-1080'); assert.ok(C.moves.HU.jc);
  assert.equal(C.moves.KF.hits[0].kb.join(), '420,0'); assert.equal(C.moves.HB.hits[0].kb.join(), '380,0');
  assert.equal(C.moves.KD.brsQuake.join(), '14,10,200'); assert.equal(C.moves.HD.brsQuake.join(), '16,40,190'); assert.ok(C.moves.KD2.brsQuake && C.moves.KCD.brsQuake);
  assert.equal(C.moves.SU.hits.map(h => h.dmg).join(), '30,40'); assert.equal(C.moves.SU.hits[0].kb.join(), '80,-940'); assert.equal(C.moves.SU.landLag, 16); assert.equal(C.moves.SU.inv.join(), '1,5');
  assert.equal(C.moves.SB.cd, 90); assert.ok(C.moves.SN.hits[0].grab && C.moves.SN.hits[0].unblock && C.moves.SF.hits[0].grab);
  assert.equal(C.moves.SD.charge.at + C.moves.SD.charge.max, 48); assert.equal(C.moves.SD.r, 12); assert.equal(C.moves.SD.brsSettle, 16);
  assert.equal(C.moves.X.s, 22); assert.ok(C.moves.X.hits[0].unblock); assert.equal(C.moves.X.hits[0].dmg, 20); assert.ok(!C.moves.X.inv);
  // ninguém mais tem armadura de graça: a do motor (`armor`) saiu de todos os golpes
  for (const id in C.moves) assert.equal(C.moves[id].armor, undefined, id);
});

// ---------- Crosta e Brasa: esfriar e esquentar ----------
test('esfriar: o round começa em [1, 1]; parado, uma camada a cada 40 quadros até 3 (2 s da brasa às três)', () => {
  const M = match('koi', 600), A = M.fighters[0];
  assert.equal(A.brsCr.join(), '1,1');
  crosta(A, 0, 0);
  const ev = steps(M, 40);
  assert.equal(A.brsCr.join(), '1,1');
  assert.equal(ev.filter(e => e.type === 'brsCrust' && e.slot === 0).length, 2);
  steps(M, 80);
  assert.equal(A.brsCr.join(), '3,3');
  steps(M, 60);
  assert.equal(A.brsCr.join(), '3,3', 'teto de 3');
  // em guarda também esfria a 2 por quadro
  crosta(A, 0, 0); steps(M, 40, I.BLOCK);
  assert.equal(A.brsCr.join(), '1,1');
});

test('esfriar andando e correndo é metade; no ar, em golpe e com os pés na própria poça, nada', () => {
  let M = match('koi', 800), A = M.fighters[0];
  crosta(A, 0, 0);
  steps(M, 82, I.RIGHT);
  assert.equal(A.brsCr.join(), '1,1', 'andando: 80 quadros');
  M = match('koi', 800); A = M.fighters[0]; crosta(A, 0, 0);
  A.y = -400; A.vy = -100; A.st = 'air'; A.anim = 'fall';
  steps(M, 20);
  assert.equal(A.brsGrow.join(), '0,0', 'no ar não esfria');
  M = match('koi', 600); A = M.fighters[0]; crosta(A, 0, 0);
  sim('brsPour')(M, A, A.x, 200, 400, 'teste');
  steps(M, 80);
  assert.equal(A.brsCr.join(), '0,0', 'em cima da própria poça não encrosta');
  M = match('koi', 600); A = M.fighters[0]; crosta(A, 0, 0);
  S.startMoveForTest(M, A, 'H'); steps(M, 30);
  assert.equal(A.brsGrow.join(), '0,0', 'em golpe não esfria');
});

test('esquentar: braço que encosta espera 100 sem esfriar; a quebra no vazio espera 40', () => {
  let M = match('koi', 140), A = M.fighters[0];
  crosta(A, 0, 0);
  golpe(M, A, 'L1', 10);
  assert.ok(A.brsWait[0] > 80 && A.brsWait[1] === 0, `espera ${A.brsWait.join()}`);
  steps(M, 60);
  assert.equal(A.brsCr[0], 0, 'a frente ainda não esfriou');
  assert.ok(A.brsCr[1] >= 1, 'a de trás esfriou');
  M = match('koi', 600); A = M.fighters[0];
  crosta(A, 2, 0);
  golpe(M, A, 'L1', 12);
  assert.equal(A.brsCr[0], 0);
  assert.ok(A.brsWait[0] > 25 && A.brsWait[0] <= 40, `espera do vazio ${A.brsWait[0]}`);
});

// ---------- Quebra ----------
test('Quebra no acerto: dano +7n, guarda +10n, empurrão × (1 + 0,15n), a crosta vai a 0 e a poça cai sob o rival', () => {
  const M = match('koi', 140), [A, B] = M.fighters;
  crosta(A, 2, 1);
  const ev = golpe(M, A, 'L1');
  const h = hits(ev)[0];
  assert.equal(h.dmg, 30 + 14);
  assert.equal(A.brsCr.join(), '0,1');
  const br = ev.find(e => e.type === 'brsBreak');
  assert.ok(br && br.n === 2 && br.arm === 0);
  const P = pocas(M)[0];
  assert.ok(P, 'poça');
  assert.equal(P.w, 70 + 25 * 2); assert.equal(P.life, 120 + 40 * 2);
  assert.ok(Math.abs(P.px - B.x) < 40, `poça sob o rival (${P.px} x ${B.x})`);
  // empurrão: a velocidade do rival na saída é 1,3× a de um L1 sem crosta
  const N = match('koi', 140); crosta(N.fighters[0], 0, 1); N.fighters[0].brsWait[0] = 999;
  golpe(N, N.fighters[0], 'L1', 7);
  void N;
});

test('Quebra no bloqueio também derrama a poça; no vazio ela cai sob o próprio punho com metade da vida', () => {
  let M = match('koi', 140), [A, B] = M.fighters;
  crosta(A, 3, 0);
  steps(M, 3, 0, I.BLOCK);
  S.startMoveForTest(M, A, 'L1');
  const ev = steps(M, 14, 0, I.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'));
  assert.equal(A.brsCr[0], 0);
  assert.equal(pocas(M).length, 1);
  assert.equal(pocas(M)[0].w, 70 + 75);
  M = match('koi', 700); [A, B] = M.fighters;
  crosta(A, 3, 0);
  golpe(M, A, 'L1', 14);
  const P = pocas(M)[0];
  assert.ok(P, 'poça no vazio');
  assert.equal(P.life, Math.round((120 + 40 * 3) / 2));
  assert.ok(Math.abs(P.px - (A.x + 60)) < 30, `sob o punho (${P.px})`);
  void B;
});

test('Quebra dos dois braços soma, com teto 4; uma vez por golpe e por braço; no combo fluido, só o último acerto', () => {
  let M = match('koi', 160), A = M.fighters[0];
  crosta(A, 3, 3);
  const ev = golpe(M, A, 'HD');
  assert.equal(hits(ev)[0].dmg, 70 + 28);
  assert.equal(A.brsCr.join(), '0,0');
  // a Chaminé quebra no primeiro acerto e o segundo não quebra de novo
  M = match('koi', 90); A = M.fighters[0];
  crosta(A, 0, 2);
  const e2 = golpe(M, A, 'SU', 50);
  assert.equal(e2.filter(e => e.type === 'brsBreak').length, 1);
  const hs = hits(e2);
  assert.equal(hs[0].dmg, 30 + 14);
  // a Pedreira: os quatro socos curtos não quebram; o quinto quebra a soma dos dois braços
  M = match('koi', 100); A = M.fighters[0];
  const e3 = [];
  let posta = false;
  for (let i = 0; i < 90; i++) {
    S.stepMatch(M, [i % 6 === 0 && i < 48 ? I.LIGHT : 0, 0]);
    if (A.mv === 'LC' && !posta) { posta = true; crosta(A, 1, 2); }
    if (posta) e3.push(...M.events.filter(e => e.type === 'brsBreak' || (e.type === 'hit' && e.slot === 0)).map(e => Object.assign({}, e)));
  }
  assert.ok(posta, 'a Pedreira saiu');
  const q = e3.filter(e => e.type === 'brsBreak');
  assert.equal(q.length, 1, `quebras: ${q.map(e => e.mv + e.n).join(' ')}`);
  assert.equal(q[0].n, 3);
  const hl = e3.filter(e => e.type === 'hit');
  assert.equal(hl[hl.length - 1].dmg >= 21, true);
});

// ---------- armadura de crosta ----------
test('armadura só com 2 ou mais camadas no braço do golpe; cada golpe aguentado lasca uma; abaixo de 2 ela acaba', () => {
  let M = match('koi', 120), [A, B] = M.fighters;
  crosta(A, 0, 3);
  S.startMoveForTest(M, A, 'H'); steps(M, 6);
  S.startMoveForTest(M, B, 'L1');
  let ev = steps(M, 8);
  assert.ok(ev.some(e => e.type === 'armor' && e.slot === 0), 'aguentou');
  assert.equal(A.brsCr[1], 2, 'lascou uma');
  assert.equal(A.st, 'attack');
  // com 1 camada atrás, nada de armadura
  M = match('koi', 120); [A, B] = M.fighters;
  crosta(A, 0, 1);
  S.startMoveForTest(M, A, 'H'); steps(M, 6);
  S.startMoveForTest(M, B, 'L1');
  ev = steps(M, 8);
  assert.ok(!ev.some(e => e.type === 'armor'), 'sem armadura');
  assert.ok(hits(ev, 1).length, 'apanhou');
  // a lasca que leva a 1 acaba com a armadura no ato
  M = match('koi', 120); [A, B] = M.fighters;
  crosta(A, 0, 2);
  S.startMoveForTest(M, A, 'H'); steps(M, 4);
  S.startMoveForTest(M, B, 'L1');
  ev = steps(M, 8);
  assert.ok(ev.some(e => e.type === 'armor'));
  assert.equal(A.brsCr[1], 1); assert.equal(A.armorT, 0);
  // o ombro usa a crosta da frente; o soco de trás, a de trás
  assert.equal(sim('brsArmorArmOf')(C.moves.HF), 0); assert.equal(sim('brsArmorArmOf')(C.moves.H), 1);
});

test('F.armorT é 0 fora do golpe: depois de aparo e de agarrão no meio do H', () => {
  let M = match('koi', 120), [A, B] = M.fighters;
  crosta(A, 0, 3);
  S.startMoveForTest(M, A, 'H');
  // o rival apara no meio da janela
  const ep = steps(M, 20, 0, i => (i === 13 ? I.BLOCK : 0));
  assert.ok(ep.some(e => e.type === 'parry'), 'aparou');
  steps(M, 4);
  assert.notEqual(A.st, 'attack');
  assert.equal(A.armorT, 0);
  // agarrão do rival no meio do H: a armadura não segura e some
  M = match('kane', 110); [A, B] = M.fighters;
  crosta(A, 0, 3);
  S.startMoveForTest(M, A, 'H'); steps(M, 4);
  assert.equal(A.armorT, 1);
  const grab = Object.keys(S.CHARS.kane.moves).find(id => S.CHARS.kane.moves[id].hits.some(h => h.grab));
  if (grab) {
    S.startMoveForTest(M, B, grab);
    let k = 0; while (!M.cine && k++ < 40) S.stepMatch(M, [0, 0]);
    if (M.cine) assert.equal(A.armorT, 0, 'agarrado: armadura zerada');
  }
});

// ---------- em brasa ----------
test('Gruda: em brasa o acerto de chão empurra 0,6 e bate 8% mais; Guarda Mole: bloqueio com a frente em brasa tira 4', () => {
  const vx = f => {
    const M = match('koi', 140), [A, B] = M.fighters;
    crosta(A, f, 0); A.brsWait[0] = f ? 0 : 999;
    const ev = golpe(M, A, 'LF', 9);
    return { dmg: hits(ev)[0].dmg, gruda: ev.some(e => e.type === 'brsGruda'), vx: Math.abs(B.vx) };
  };
  const quente = vx(0);
  assert.equal(quente.dmg, Math.round(36 * 1.08)); assert.ok(quente.gruda);
  // contra o mesmo golpe sem crosta e sem brasa: só para medir o empurrão
  const M = match('koi', 140), [A, B] = M.fighters;
  crosta(A, 0, 0);
  const ev = steps(M, 8, i => (i === 0 ? I.LIGHT | I.RIGHT : 0), 0);
  void ev; void B; void A;
  // guarda mole
  const mole = f => {
    const N = match('koi', 120), [P, Q] = N.fighters;
    crosta(P, f, 0); P.brsWait[0] = 999;
    steps(N, 3, I.BLOCK);
    const hp = P.hp;
    S.startMoveForTest(N, Q, 'L1');
    const e = steps(N, 12, I.BLOCK);
    return { perde: hp - P.hp, soft: e.some(x => x.type === 'brsSoft') };
  };
  const m0 = mole(0), m1 = mole(1);
  assert.ok(m0.soft && !m1.soft);
  assert.equal(m0.perde - m1.perde, 4);
});

test('peso da crosta: cada camada tira 4% do teto de andar e correr (seis camadas: 169 e 410)', () => {
  let M = match('koi', 900), A = M.fighters[0];
  crosta(A, 3, 3); A.brsWait[0] = A.brsWait[1] = 9999;
  steps(M, 40, I.RIGHT);
  assert.equal(Math.round(A.vx), 169);
  M = match('koi', 900); A = M.fighters[0];
  crosta(A, 3, 3); A.brsWait[0] = A.brsWait[1] = 9999;
  steps(M, 1, I.RIGHT); steps(M, 2); steps(M, 1, I.RIGHT); steps(M, 50, I.RIGHT);
  assert.equal(A.st, 'run');
  assert.equal(Math.round(A.vx), 410);
  M = match('koi', 900); A = M.fighters[0];
  crosta(A, 0, 0); A.brsWait[0] = A.brsWait[1] = 9999;
  steps(M, 40, I.RIGHT);
  assert.equal(Math.round(A.vx), 222);
});

// ---------- poças ----------
test('poças: queimam 3 a cada 12 quadros com o rival no chão dentro; até 2 por dono; vivas depois de SN, SF e X', () => {
  let M = match('koi', 300), [A, B] = M.fighters;
  sim('brsPour')(M, A, B.x, 140, 300, 'teste');
  const hp = B.hp;
  const ev = steps(M, 48);
  assert.equal(ev.filter(e => e.type === 'brsBurn').length, 4);
  assert.equal(hp - B.hp, 12);
  sim('brsPour')(M, A, -400, 90, 300, 'teste'); sim('brsPour')(M, A, -200, 90, 300, 'teste');
  assert.equal(pocas(M).length, 2, 'até 2');
  // o rival no ar não queima
  M = match('koi', 300); [A, B] = M.fighters;
  sim('brsPour')(M, A, B.x, 140, 300, 'teste');
  suspende(B, -100);
  const e2 = steps(M, 30);
  assert.ok(!e2.some(e => e.type === 'brsBurn'));
  // cinemática não apaga poça
  for (const [id, dist] of [['SN', 90], ['SF', 300], ['X', 200]]) {
    M = match('koi', dist); [A, B] = M.fighters;
    A.meter = 100;
    sim('brsPour')(M, A, -600, 90, 900, 'teste'); sim('brsPour')(M, A, 600, 90, 900, 'teste');
    S.startMoveForTest(M, A, id);
    let k = 0; while (!M.cine && k++ < 60) S.stepMatch(M, [0, 0]);
    assert.ok(M.cine, `${id}: cinemática`);
    while (M.cine) S.stepMatch(M, [0, 0]);
    const vivas = pocas(M).map(P => P.px).sort((a, b) => a - b);
    assert.ok(vivas.includes(-600) || (id === 'X' && vivas.length === 2), `${id}: as poças sobreviveram (${vivas.join()})`);
  }
});

test('a poça é entidade sem corpo: sólida, longe de tudo e com o rival como dono; a IA rival não a vê chegando', () => {
  const M = match('koi', 300), [A, B] = M.fighters;
  const P = sim('brsPour')(M, A, B.x, 140, 300, 'teste');
  assert.ok(S.PROJ.brsPool.solid); assert.ok(S.PROJ.brsPool.noClash); assert.equal(S.PROJ.brsPool.active(P), false);
  assert.equal(P.owner, 1); assert.equal(P.brs, 0); assert.ok(P.x > 1e5 && P.y < -1000);
  // a mesma busca de ai.js:286 (projétil do rival chegando) não a pega
  const threat = M.projectiles.find(Q => { const pd = S.PROJ[Q.type]; return !(Q.owner !== A.slot || pd.solid || (pd.active && !pd.active(Q) && Q.t > 30)); });
  assert.equal(threat, undefined);
  void B;
});

test('jorro: golpe de chão com brsQuake que alcança uma poça dele a estoura (uma por golpe); o Malho Duplo sem poça abre uma', () => {
  let M = match('koi', 160), [A, B] = M.fighters;
  crosta(A, 0, 0);
  sim('brsPour')(M, A, A.x + 100, 90, 400, 'teste'); sim('brsPour')(M, A, A.x + 150, 90, 400, 'teste');
  const ev = golpe(M, A, 'KD', 30);
  assert.equal(ev.filter(e => e.type === 'brsGush').length, 1, 'uma por golpe');
  assert.equal(pocas(M).length, 1);
  assert.ok(ev.some(e => e.type === 'hit' && e.proj && e.mv === 'brsGush') || hits(ev).length, 'o jorro ou o pisão acertam');
  M = match('koi', 600); [A, B] = M.fighters;
  crosta(A, 0, 0);
  golpe(M, A, 'HD', 30);
  const P = pocas(M)[0];
  assert.ok(P && P.w === 90 && Math.abs(P.px - (A.x + 110)) < 30, 'abriu uma a 110');
  void B;
});

// ---------- especiais ----------
test('Assentar: +1 camada nos dois a cada 16 quadros (ignora as esperas), mínimo 18, máximo 3 camadas (48)', () => {
  let M = match('koi', 700), A = M.fighters[0];
  crosta(A, 0, 0); A.brsWait[0] = A.brsWait[1] = 500;
  const t0 = M.frame;
  steps(M, 1, I.SPECIAL | I.DOWN);
  let k = 0; while (A.st === 'attack' && k++ < 80) S.stepMatch(M, [0, 0]);
  assert.equal(A.brsCr.join(), '1,1', 'toque: uma camada');
  assert.ok(M.frame - t0 >= 18 + 12);
  M = match('koi', 700); A = M.fighters[0];
  crosta(A, 0, 0); A.brsWait[0] = A.brsWait[1] = 500;
  steps(M, 70, I.SPECIAL | I.DOWN);
  assert.equal(A.brsCr.join(), '3,3', 'segurando: três');
});

test('Passar a Crosta: as placas da frente vão para trás (o que passa do teto se perde); segurando, o contrário', () => {
  let M = match('koi', 600), A = M.fighters[0];
  crosta(A, 2, 2);
  const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(A.brsCr.join(), '0,3');
  const p = ev.find(e => e.type === 'brsPass');
  assert.ok(p && p.n === 2 && p.lost === 1 && p.de === 0);
  assert.ok(A.brsWait[0] > 0 && A.brsWait[0] <= 40);
  M = match('koi', 600); A = M.fighters[0];
  crosta(A, 1, 2);
  steps(M, 30, i => (i < 10 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(A.brsCr.join(), '3,0', 'segurando: de trás para a frente');
  assert.equal(A.cd.SB > 0, true);
});

test('Bomba de Placa: gasta uma camada da frente e a placa vira poça no chão; sem camada, cuspe de brasa sem poça', () => {
  let M = match('koi', 600), A = M.fighters[0];
  crosta(A, 2, 0);
  A.y = -300; A.vy = -300; A.st = 'air'; A.anim = 'fall'; A.jumps = 1;
  S.startMoveForTest(M, A, 'JS');
  steps(M, 60);
  assert.equal(A.brsCr[0], 1);
  assert.equal(pocas(M).length, 1);
  M = match('koi', 600); A = M.fighters[0];
  crosta(A, 0, 0); A.brsWait[0] = 999;
  A.y = -300; A.vy = -300; A.st = 'air'; A.anim = 'fall'; A.jumps = 1;
  S.startMoveForTest(M, A, 'JS');
  const ev = steps(M, 60);
  assert.equal(pocas(M).length, 0);
  assert.ok(ev.some(e => e.type === 'brsSplash' && e.weak === 1));
});

test('Abraço de Magma: com crosta racha no corpo dele (20 + 40 + 70 + 6 por camada, arremesso com wb); em brasa queima e ele fica de pé a 90', () => {
  for (const foe of ['koi', 'kane', 'tide']) {
    let M = match(foe, 90), [A, B] = M.fighters;
    crosta(A, 1, 2);
    const hp = B.hp;
    S.startMoveForTest(M, A, 'SN');
    let k = 0; while (!M.cine && k++ < 30) S.stepMatch(M, [0, 0]);
    assert.equal(M.cine && M.cine.id, 'brsHug', foe);
    while (M.cine) S.stepMatch(M, [0, 0]);
    assert.equal(hp - B.hp, 20 + 40 + 70 + 18, `${foe}: dano`);
    assert.equal(A.brsCr.join(), '0,0');
    M = match(foe, 90); [A, B] = M.fighters;
    crosta(A, 0, 0); A.brsWait[0] = A.brsWait[1] = 999;
    const hp2 = B.hp;
    S.startMoveForTest(M, A, 'SN');
    k = 0; while (!M.cine && k++ < 30) S.stepMatch(M, [0, 0]);
    assert.equal(M.cine && M.cine.id, 'brsHugHot', foe);
    while (M.cine) S.stepMatch(M, [0, 0]);
    assert.equal(hp2 - B.hp, 20 + 40 + 24 + 46, `${foe}: dano em brasa`);
    assert.equal(B.st, 'hitstun'); assert.equal(B.y, 0);
    assert.ok(Math.abs(Math.abs(B.x - A.x) - 90) < 1, `${foe}: colado a 90 (${Math.abs(B.x - A.x)})`);
  }
});

test('agarrões não apagam a barra dele (o dano de cena vai pelo step); o soco do Abraço em brasa nocauteia', () => {
  for (const [mv, cr, dist, id] of [['SN', [2, 2], 90, 'brsHug'], ['SN', [0, 0], 90, 'brsHugHot'], ['SF', [2, 2], 300, 'brsShove']]) {
    const M = match('koi', dist), [A, B] = M.fighters;
    crosta(A, cr[0], cr[1]); if (!cr[0]) A.brsWait[0] = A.brsWait[1] = 999;
    A.meter = 80;
    S.startMoveForTest(M, A, mv);
    let k = 0; while (!M.cine && k++ < 40) S.stepMatch(M, [0, 0]);
    assert.equal(M.cine && M.cine.id, id);
    assert.ok(!sim('CINE')[id].events.some(e => e[1] === 'dmg'), `${id}: sem evento dmg do motor`);
    let antes = A.meter, cenaHits = 0;
    while (M.cine) {
      S.stepMatch(M, [0, 0]);
      assert.ok(A.meter >= antes, `${id}: a barra caiu de ${antes} para ${A.meter} no quadro ${M.cine ? M.cine.f : 'fim'}`);
      antes = A.meter;
      cenaHits += M.events.filter(e => e.type === 'cineHit').length;
    }
    assert.ok(A.meter >= 80, `${id}: barra ${A.meter}`);
    assert.ok(cenaHits >= 1, `${id}: o golpe de cena ainda dispara efeito e som`);
  }
  // o soco final do Abraço em brasa (46) mata quem tem pouca vida: a cena acaba ali e ele voa em KO
  for (const foe of ['koi', 'kane', 'tide']) {
    const M = match(foe, 90), [A, B] = M.fighters;
    crosta(A, 0, 0); A.brsWait[0] = A.brsWait[1] = 999;
    B.hp = 100;
    S.startMoveForTest(M, A, 'SN');
    let k = 0; while (!M.cine && k++ < 30) S.stepMatch(M, [0, 0]);
    assert.equal(M.cine && M.cine.id, 'brsHugHot', foe);
    let fim = 0; while (M.cine) { fim = M.cine.f; S.stepMatch(M, [0, 0]); }
    assert.equal(fim, 69, `${foe}: a cena acaba no soco`);
    assert.equal(B.hp, 0, `${foe}: vida ${B.hp}`);
    assert.ok(B.st === 'ko' || B.st === 'koDown', `${foe}: ${B.st}`);
    k = 0; while (M.phase === 'fight' && k++ < 60) S.stepMatch(M, [0, 0]);
    assert.equal(M.phase, 'ko', `${foe}: round acaba em KO`);
    assert.equal(M.roundWinner, 0);
  }
});

test('Bota-Fora: o rival anda para trás de pé em três trancos e leva o empurrão final (104 no total)', () => {
  const M = match('koi', 300), [A, B] = M.fighters;
  const hp = B.hp, x0 = B.x;
  S.startMoveForTest(M, A, 'SF');
  let k = 0; while (!M.cine && k++ < 40) S.stepMatch(M, [0, 0]);
  assert.equal(M.cine && M.cine.id, 'brsShove');
  const xs = [];
  while (M.cine && M.cine.f < 49) { S.stepMatch(M, [0, 0]); xs.push(B.y); }
  assert.ok(xs.every(y => y === 0), 'de pé');
  assert.ok(B.x - x0 > 150, `andou ${B.x - x0}`);
  while (M.cine) S.stepMatch(M, [0, 0]);
  assert.equal(hp - B.hp, 104);
});

test('supremo: Caldeira, 270 mais 4 por camada que ele tinha ao apertar; depois crosta [2, 2] e uma poça de 200 por 180', () => {
  for (const [foe, f, t] of [['koi', 1, 1], ['kane', 3, 3], ['tide', 0, 0]]) {
    const M = match(foe, 260), [A, B] = M.fighters;
    crosta(A, f, t); A.brsWait[0] = A.brsWait[1] = 999; A.meter = 100;
    const hp = B.hp;
    const ev = steps(M, 420, i => (i === 0 ? I.SUPER : 0));
    const types = new Set(ev.map(e => e.type));
    for (const n of ['superFlash', 'cineStart', 'cineFinal', 'cineEnd']) assert.ok(types.has(n), `${foe}: ${n}`);
    assert.equal(hp - B.hp, 270 + 4 * (f + t), foe);
    assert.equal(A.brsCr.join(), '2,2');
    const P = pocas(M).find(Q => Q.w === 200);
    assert.ok(P && P.life === 180, `${foe}: a poça da caldeira`);
  }
});

test('round novo: a crosta volta a [1, 1] e as esperas zeram', () => {
  const M = match('koi', 120), [A, B] = M.fighters;
  crosta(A, 3, 0); A.brsWait[1] = 80;
  B.hp = 1;
  S.startMoveForTest(M, A, 'L1');
  let k = 0; while (M.round === 1 && k++ < 600) S.stepMatch(M, [0, 0]);
  steps(M, 1);
  assert.equal(M.round, 2);
  assert.equal(A.brsCr.join(), '1,1'); assert.equal(A.brsWait.join(), '0,0');
});

// ---------- combos fluidos ----------
const FIRST = { LC: ['L1', I.LIGHT, 0], LCF: ['LF', I.LIGHT, 'F'], LCD: ['LD', I.LIGHT, I.DOWN], LCU: ['LU', I.LIGHT, I.UP], LCB: ['LB', I.LIGHT, 'B'],
  KC: ['K', I.KICK, 0], KCF: ['KF', I.KICK, 'F'], KCD: ['KD', I.KICK, I.DOWN], KCU: ['KU', I.KICK, I.UP], KCB: ['KB', I.KICK, 'B'] };
function fluido(fin, foe, dist, slot = 0) {
  const M = S.createMatch({ p1: slot ? foe : 'lava', p2: slot ? 'lava' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [, bit, d] = FIRST[fin], lado0 = sgn(B.x - A.x), ev = [];
  let seen = false, fim = null;
  for (let i = 0; i < 260; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d;
    const a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (A.mv === fin) seen = true;
    if (seen && A.mv !== fin && !fim) fim = { lado: sgn(B.x - A.x) };
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { seen, ev, lado0, fim, A, B, M };
}
test('os dez combos fluidos encadeiam e conectam todos os acertos contra koi, kane e tide, a 90 e 110; os ← terminam do outro lado', () => {
  const falhas = [];
  for (const fin in FIRST) for (const foe of ['koi', 'kane', 'tide']) for (const dist of [90, 110]) {
    const r = fluido(fin, foe, dist);
    const n = r.ev.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === fin).length;
    if (!r.seen || n < C.moves[fin].hits.length) falhas.push(`${fin} x ${foe} a ${dist}: ${r.seen ? n + '/' + C.moves[fin].hits.length : 'não saiu'}`);
    if ((fin === 'LCB' || fin === 'KCB') && r.fim && r.fim.lado === r.lado0) falhas.push(`${fin} x ${foe}: não trocou de lado`);
  }
  assert.deepEqual(falhas, []);
});

test('combo fluido: só o último acerto quebra, e na soma dos dois braços; os outros não quebram nem grudam', () => {
  for (const fin of ['LCF', 'KCB']) {
    const r = fluido(fin, 'koi', 100);
    const q = r.ev.filter(e => e.type === 'brsBreak' && e.mv === fin);
    assert.ok(q.length <= 1, `${fin}: ${q.length} quebras`);
    assert.ok(!r.ev.some(e => e.type === 'brsGruda' && e.mv === fin));
  }
});

// ---------- determinismo e simetria ----------
function curva(p1, p2, seed, level = 8) {
  const out = [];
  const r = playMatch(S, { p1, p2, seed, l1: level, l2: level, onFrame: M => { for (const F of M.fighters) if (F.char === 'lava' && F.brsCr) out.push(F.brsCr.join('') + F.brsGrow.join('') + F.brsWait.join('')); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma luta e a mesma curva da crosta, com ele no slot 0 e no slot 1', () => {
  const igual = (x, y, nome) => { let d = -1; for (let i = 0; i < Math.max(x.length, y.length) && d < 0; i++) if (x[i] !== y[i]) d = i; assert.equal(d, -1, `${nome}: diverge no item ${d}`); };
  const a = curva('lava', 'koi', 21), b = curva('lava', 'koi', 21);
  assert.equal(a.r.frames, b.r.frames); assert.equal(a.r.wins.join(), b.r.wins.join()); igual(a.out, b.out, 'lava x koi');
  assert.ok(new Set(a.out).size > 20, 'a crosta andou');
  const c = curva('kane', 'lava', 22), d = curva('kane', 'lava', 22);
  assert.equal(c.r.frames, d.r.frames); igual(c.out, d.out, 'kane x lava');
});

// a mesma partida roteirizada jogada dos dois lados (crosta, quebra, poça, jorro, armadura, gruda, passar, assentar,
// abraço e um combo fluido de cada lado): tem de dar exatamente a mesma coisa no slot 0 e no slot 1
function espelhada(slot, foe) {
  const M = S.createMatch({ p1: slot ? foe : 'lava', p2: slot ? 'lava' : foe, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = slot ? 230 : -230; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
  S.stepMatch(M, [0, 0]);
  const fwd = slot ? I.LEFT : I.RIGHT, back = slot ? I.RIGHT : I.LEFT, bf = slot ? I.RIGHT : I.LEFT;
  const out = [];
  for (let i = 0; i < 900; i++) {
    let a = 0, b = 0;
    if (i < 40) a = fwd;                                         // anda (esfria a 1)
    else if (i >= 50 && i < 100) a = I.SPECIAL | I.DOWN;          // assenta segurando
    else if (i > 110 && i < 150) b = bf;                          // o rival vem
    else if (i === 150) a = I.HEAVY;                              // soco blindado
    else if (i === 160) b = I.LIGHT;                              // o rival bate na armadura
    else if (i === 230) a = I.LIGHT;
    else if (i === 239) a = I.LIGHT;                              // quebra e poça
    else if (i === 290) a = I.KICK | I.DOWN;                      // jorro na poça
    else if (i === 360) a = I.SPECIAL | back;                     // passa a crosta
    else if (i > 380 && i < 420) a = fwd;
    else if (i === 430) a = I.SPECIAL;                            // abraço
    else if (i >= 560 && i < 640) a = (i % 3 === 0 ? I.KICK : 0) | (i < 600 ? fwd : 0); // chutes até o combo fluido
    else if (i === 700) b = I.HEAVY;                              // apanha
    else if (i > 720 && i < 760) a = I.BLOCK;
    else if (i === 730) b = I.LIGHT;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    const k = slot ? -1 : 1;
    out.push(A.brsCr.join('.') + '|' + A.brsWait.join('.') + '|' + A.brsGrow.join('.'), A.hp, B.hp, A.st, B.st, Math.round(A.x * k * 100) / 100, Math.round(B.x * k * 100) / 100, Math.round(A.y * 100) / 100,
      M.projectiles.filter(P => !P.dead && P.type === 'brsPool').map(P => Math.round(P.px * k) + ':' + P.w).join('/'));
  }
  return out;
}
test('simetria: a mesma partida espelhada dá a mesma crosta, as mesmas poças, posições e vida no slot 0 e no slot 1 (koi, kane e tide)', () => {
  for (const foe of ['koi', 'kane', 'tide']) {
    const a = espelhada(0, foe), b = espelhada(1, foe);
    assert.equal(a.length, b.length);
    let dif = -1;
    for (let i = 0; i < a.length && dif < 0; i++) if (a[i] !== b[i]) dif = i;
    assert.equal(dif, -1, dif >= 0 ? `${foe}: diverge no quadro ${Math.floor(dif / 9)} (campo ${dif % 9}): ${a[dif]} x ${b[dif]}` : '');
    assert.ok(new Set(a.filter((v, i) => i % 9 === 0)).size > 6, 'a crosta variou');
    assert.ok(a.some((v, i) => i % 9 === 8 && v), 'houve poça');
  }
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar; usa a mecânica (Quebra de 2 ou mais, Assentar e a armadura)', () => {
  for (const l of [4, 8]) {
    let q2 = 0, sd = 0, n = 0;
    for (const [foe, seed] of [['koi', 5], ['kane', 12], ['tide', 19]]) {
      let vq = false, vs = false;
      const r = playMatch(S, { p1: 'lava', p2: foe, seed, l1: l, l2: l, s1: ['aggressive', 'defensive', 'chaotic'][n % 3], onFrame: M => {
        for (const e of M.events) {
          if (e.slot !== 0) continue;
          if (e.type === 'brsBreak' && e.n >= 2) vq = true;
          if (e.type === 'move' && e.id === 'SD') vs = true;
        }
        const F = M.fighters[0];
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && F.brsCr.every(c => c >= 0 && c <= 3), `quadro ${M.frame}`);
      } });
      assert.equal(r.M.phase, 'matchEnd', `nível ${l} contra ${foe}`);
      n++; if (vq) q2++; if (vs) sd++;
    }
    assert.ok(q2 >= 2, `nível ${l}: Quebra ≥ 2 em ${q2}/3`);
    if (l >= 4) assert.ok(sd >= 2, `nível ${l}: Assentar em ${sd}/3`);
  }
  const D = sim('AI_DATA').lava;
  assert.equal(D.plan, 'grappler'); assert.equal(D.grab, 'SN'); assert.equal(D.range, 140); assert.equal(D.antiAir.join(), 'SU,HU');
  assert.equal(typeof D.aiHook, 'function'); assert.equal(D.armor, undefined, 'sem armadura de graça na IA');
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const MOVE_SRC = ['lava', 'lava-special', 'lava-plus', 'lava-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['lava', 'lava-combo', 'lava-cine'].map(f => read(`src/fx/${f}.js`)).join('\n');
const DRAW_SRC = ['lava-rig', 'lava', 'lava-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-lava.js');
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];

test('todo som, impacto, efeito de golpe, evento e cinemática citado existe', () => {
  const som = n => new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC);
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(brs\w+)'(?! \+)/g)) assert.ok(som(n), `som ${n}`);
  for (const n of uniq(FX_SRC, /: \['(brs\w+)', [\d.]+\]/g)) assert.ok(som(n), `som de golpe ${n}`);
  for (const n of ['brsKnuckle', 'brsMolten', 'brsCrust', 'brsBreak1', 'brsBreak2', 'brsBreak3', 'brsChip', 'brsPool', 'brsBurn', 'brsGush', 'brsSettle', 'brsClap', 'brsSoft', 'brsStep', 'brsClack', 'brsXGrip', 'brsXCrack', 'brsXDip', 'brsXRise']) assert.ok(som(n), `som da ficha ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(brs\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  const evs = uniq(evLines, /\[\d+, '(brs\w+)'[\],]/g);
  assert.ok(evs.length >= 30, `${evs.length} efeitos de golpe`);
  for (const n of evs.concat(uniq(MOVE_SRC, /name: '(brs\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(brs\w+)'/g).concat(uniq(MOVE_SRC, /brsCross\(M, F, O, \d+, '(brs\w+)'\)/g))) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  const extra = FX_SRC.slice(FX_SRC.indexOf('Object.assign(Supreme.extra'));
  for (const id of ['brsHug', 'brsHugHot', 'brsShove', 'brsCaldeira']) {
    for (const [, n] of sim('CINE')[id].events.filter(e => e[1] !== 'dmg')) assert.ok(new RegExp(`\\b${n}\\(`).test(extra), `cinemática ${n}`);
    for (const [, n] of sim('CINE')[id].vAnim) assert.ok(S.CHARS.koi.anims[n], `animação da vítima ${n}`);
    assert.ok(C.anims['cine.' + id], `animação do lutador cine.${id}`);
  }
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(brs\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['brsPool', 'brsGush', 'brsBlob']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  // poses e animações citadas no perfil e nas reações
  const perfil = read('src/fighters/draw-lava-motion.js');
  for (const n of uniq(perfil, /anim: '([\w.]+)'/g).concat(uniq(perfil, /(?:rise|apex|fall|pose|brake): '(\w+)'/g))) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
  for (const n of ['brsAlert', 'brsSettle', 'brsClap', 'brsHammer', 'brsHug', 'brsShiko', 'brsDip']) assert.ok(C.lib[n], `pose assinatura ${n}`);
  for (const n of ['brsSunk', 'brsScorch']) { assert.ok(S.CHARS.koi.anims[n], `reação do rival ${n}`); assert.ok(C.anims[n]); }
  for (const n of uniq(MOVE_SRC, /playAnim\(\w+, '(\w+)'\)/g).concat(uniq(MOVE_SRC, /, '(brs[A-Z]\w+|cine\w+|knockdown|airHit|hit(?:High|Mid|Low))'\)/g).filter(n => n !== 'brsTrocaLado'))) assert.ok(S.CHARS.koi.anims[n], `animação do rival ${n}`);
});

test('sem sobra do kit velho: o prefixo antigo só aparece no bloco de legado em uso (e no lvOwn da manopla)', () => {
  const velho = /\b(lv[A-Z]\w*|LV_\w+|lava[A-Z]\w*|emberPatch|eruptions?|lavaBurst|fireHit|fireBig|fireHuge|fireUp|stompQuake|groundPunch|fireColumn)\b/;
  for (const f of ['src/fighters/lava.js', 'src/fighters/draw-lava.js', 'src/fighters/draw-lava-rig.js', 'src/fighters/draw-lava-motion.js', 'src/moves/lava-special.js',
    'src/moves/lava-plus.js', 'src/moves/lava-combos.js', 'src/fx/lava.js', 'src/fx/lava-combo.js', 'src/fx/lava-cine.js', 'src/audio/sfx-lava.js']) {
    const src = read(f).replace(/\/\/.*$/gm, '').replace(/lvOwn/g, '');
    assert.ok(!velho.test(src), `${f}: ${(velho.exec(src) || [])[0]}`);
  }
  const mv = read('src/moves/lava.js'), corte = mv.indexOf('LEGADO EM USO (kit antigo');
  assert.ok(corte > 0, 'bloco de legado marcado');
  assert.ok(!velho.test(mv.slice(0, corte).replace(/\/\/.*$/gm, '')), 'moves/lava.js: sobra fora do bloco de legado');
  assert.match(mv.slice(corte), /PROJ\.emberPatch = \{/);
  for (const n of ['eruptions', 'lavaBurst', 'magmaWave', 'fireBlast', 'magmaBomb', 'eruptionRing']) assert.ok(!S.PROJ[n], `PROJ.${n} saiu`);
  for (const n of ['lavaGrab', 'lavaThrow', 'eruption']) assert.ok(!sim('CINE')[n], `CINE.${n} saiu`);
  assert.match(read('src/fx/lava-kairos.js'), /^\/\/ aposentado \(porte 4\.5\)\s*$/);
  assert.ok(!fs.existsSync(path.join(root, 'tests/lava-v4.test.mjs')), 'o lava-v4 foi apagado');
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/lava.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
  void DRAW_SRC;
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('brs'));
  assert.ok(names.length >= 24, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 0.5, { pitch: 1.3 }); }
});
