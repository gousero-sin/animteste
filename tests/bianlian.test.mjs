// Testes de Mei, a Atriz das Cem Faces (motor 5.0, MoveGo; ficha docs/travessia/ficha-bianlian.md).
// A mecânica Cem Faces: o SN prepara uma palma de 14 quadros; soltar e tocar especial de novo nos quadros 3 a 8 gasta a
// troca (150 quadros vivos de recarga), revela o rosto azul no quadro 9 e adia a palma para o 24 (derruba). Sem
// carga, segurar ou um toque só: sorriso no 9 e palma no 14. Bordas lidas no histórico do próprio jogador, também
// durante pausas, sem repetir; nenhum especial enfileirado por acidente. Tabela da ficha, os 49 golpes, os dez combos
// espelhados contra tide, koi e kane, Mei × Mei, interrupção, guarda, aparo, agarrão, KO, round novo, replay, a
// Vigília da Pujithy, Mei × Qiu, supremo de 268, HUD, IA, a vista 5.0 (mangas e plumas), o boneco e os efeitos.
// Rodar: node --test tests/bianlian.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.bianlian;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sim = name => C.onTick.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const BLUE = 'SN~Azul';
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

// ---------- ajudas ----------
function duel(slot = 0, foe = 'kane', dist = 100, options = {}) {
  const M = S.createMatch({ p1: slot ? foe : 'bianlian', p2: slot ? 'bianlian' : foe, seed: 19, skipIntro: true, ...options });
  const A = M.fighters[slot], B = M.fighters[1 - slot], side = slot === 0 ? 1 : -1;
  Object.assign(A, { x: -side * dist / 2, face: side });
  Object.assign(B, { x: side * dist / 2, face: -side });
  return { M, A, B };
}
function frame(D, a = 0, b = 0) {
  S.stepMatch(D.M, D.A.slot ? [b, a] : [a, b]);
  return D.M.events.map(e => Object.assign({}, e));
}
function until(D, n, a = () => 0, b = () => 0) {
  const out = [];
  for (let i = 1; i <= n; i++) out.push(...frame(D, a(i), b(i)));
  return out;
}
const hitsOf = (ev, slot) => ev.filter(e => e.type === 'hit' && e.slot === slot);
// SN com a segunda borda no quadro `edge` (0 = toque só); devolve a revelação, o primeiro ativo e o gasto
function maskRun(slot, edge, o = {}) {
  const D = duel(slot, o.foe || 'kane', o.dist || 100);
  D.B.hp = D.B.hpMax = 3000;
  if (o.ready !== undefined) D.A.blnMask = { ...sim('blnMaskOf')(D.A, D.M), ready: o.ready };
  frame(D, I.SPECIAL);
  let reveal = null, strike = null;
  const ev = [];
  for (let f = 1; f <= 60; f++) {
    const e = frame(D, f === edge ? I.SPECIAL : 0, o.b ? o.b(f) : 0);
    ev.push(...e);
    if (e.some(x => x.type === 'blnReveal' && x.slot === slot)) reveal = [D.A.mf, D.A.mv];
    if (strike === null && e.some(x => (x.type === 'hit' && x.slot === slot) || ((x.type === 'block' || x.type === 'parry') && x.attacker === slot))) strike = D.A.mf;
  }
  return { D, reveal, strike, ev, mask: sim('blnMaskOf')(D.A, D.M) };
}

// ---------- identidade e a tabela da ficha ----------
const FICHA = {};
for (const l of read('docs/travessia/ficha-bianlian.md').split('\n')) {
  const m = l.match(/^\| (\w+) \| ([^|]+) \| (\d+)\/(\d+)\/(\d+) \| (\d+) \| (\d+) \| ([^|]+) \| ([^|]+) \|/);
  if (m) FICHA[m[1]] = { name: m[2].trim(), s: +m[3], a: +m[4], r: +m[5], dmg: +m[6], reach: +m[7], react: m[8].trim(), cancel: m[9].trim() };
}
test('identidade: motor 5.0, 49 golpes nomeados, especiais descritos, status e aparelho da ficha', () => {
  assert.equal(C.engine, 5);
  assert.equal(VISIBLE.length, 49);
  for (const id of VISIBLE) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id}: desc`);
  assert.equal(C.stats.hp, 940);
  const st = C.stats;
  assert.deepEqual([st.weight, st.walkF, st.walkB, st.run, st.jumpV, st.maxJumps, st.gravity], [0.91, 260, 210, 610, 1320, 2, 3400]);
  assert.equal(C.rig.scale, 0.99);
  assert.ok(C.desc.length >= 40 && C.desc.length <= 220, `desc com ${C.desc.length}`);
  assert.equal(C.glyph, '面');
  assert.ok(C.moves[BLUE] && C.moves[BLUE].hidden, 'SN~Azul oculto');
});

test('a tabela da ficha: tempos, dano, nomes e cancelamentos dos 49 (e o SN~Azul 24/3/25, 64)', () => {
  assert.equal(Object.keys(FICHA).length, 49, 'a ficha lista 49');
  for (const id of VISIBLE) {
    const f = FICHA[id], mv = C.moves[id];
    assert.ok(f, `${id} fora da ficha`);
    assert.equal(mv.name, f.name, `${id}: nome`);
    assert.deepEqual([mv.s, mv.a, mv.r], [f.s, f.a, f.r], `${id}: tempos`);
    const cine = sim('CINE').blnAplauso;
    const dmg = id === 'X' ? mv.hits[0].dmg + cine.events.filter(e => e[1] === 'dmg').reduce((t, e) => t + e[2].dmg, 0) + cine.final.hit.dmg : mv.hits.reduce((t, h) => t + h.dmg, 0);
    assert.equal(dmg, f.dmg, `${id}: dano`);
    const want = f.cancel === '—' ? [] : [f.cancel];
    assert.deepEqual([...(mv.cancel || [])], want, `${id}: cancela`);
  }
  const b = C.moves[BLUE];
  assert.deepEqual([b.s, b.a, b.r, b.hits[0].dmg], [24, 3, 25, 64]);
  assert.ok(b.hits[0].kd, 'a palma azul derruba');
});

test('a reação de cada golpe segue a coluna da ficha', () => {
  for (const id of VISIBLE) {
    const f = FICHA[id], hs = C.moves[id].hits, last = hs[hs.length - 1];
    const tag = `${id} (${f.react})`;
    switch (f.react) {
      case 'derruba': assert.ok(last.kd, tag); break;
      case 'lança': assert.ok(last.kb[1] <= -450, tag); break;
      case 'quique': assert.ok(last.gb, tag); break;
      case 'afasta': assert.ok(last.kb[0] >= 380, tag); break;
      case 'empurra': assert.ok(last.kb[0] >= 250 && last.kb[0] < 760, tag); break;
      case 'baixa': assert.equal(last.h, 'low', tag); break;
      case 'alta': assert.equal(last.h, 'high', tag); break;
      case 'descendente': assert.ok(last.akb && last.akb[1] > 0, tag); break;
      case 'pressiona': assert.ok(last.bstun >= 16, tag); break;
      case 'cinemática': assert.equal(last.cine, 'blnAplauso', tag); break;
      case 'leve': assert.ok(last.kb[0] <= 160 && !last.kd, tag); break;
      case 'média': assert.ok(!last.kd && last.kb[1] > -300, tag); break;
      default: assert.fail(`reação desconhecida ${tag}`);
    }
  }
});

// alcance efetivo: frente da caixa mais o deslocamento até o quadro ativo (Mei parada, rival longe)
function reachOf(id) {
  const D = duel(0, 'kane', 1400);
  if (AIR[id]) { frame(D, I.UP); until(D, 9); }
  const x0 = D.A.x;
  S.startMoveForTest(D.M, D.A, id);
  const mv = C.moves[id];
  let r = 0;
  for (let f = 0; f < mv.total && D.A.mv === id; f++) {
    const af = D.A.mf;
    for (const h of mv.hits) if (af >= h.f && af < h.f + h.n) for (const b of h.boxes[af - h.f]) r = Math.max(r, b[0] + b[2] + (D.A.x - x0));
    frame(D);
  }
  return r;
}
test('alcance: a frente das caixas, com o passo do golpe, fica perto do alcance da ficha (±18 u ou 15%)', () => {
  const bad = [];
  for (const id of VISIBLE) {
    if (id === 'X') continue;
    const r = reachOf(id), want = FICHA[id].reach, tol = Math.max(18, want * 0.15);
    if (Math.abs(r - want) > tol) bad.push(`${id}: ${r.toFixed(0)} × ${want}`);
  }
  assert.deepEqual(bad, []);
});

test('as dez sequências têm coreografias distintas (poses, membro e trajetória próprios)', () => {
  const FIN = ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
  const sig = FIN.map(id => JSON.stringify(C.moves[id].anim.map(k => k[1])));
  assert.equal(new Set(sig).size, 10);
  const seg = FIN.map(id => JSON.stringify(C.moves[id].hits.map(h => h.seg || h.box)));
  assert.ok(new Set(seg).size >= 7, 'membros variados');
  // nenhum golpe reciclado: os 49 têm animação própria
  const all = VISIBLE.map(id => JSON.stringify(C.moves[id].anim.map(k => k[1])));
  assert.equal(new Set(all).size, 49, 'animações únicas');
});

// ---------- a mecânica ----------
test('Cem Faces: bordas 2, 3, 8 e 9 nos dois slots; revela no 9 e ataca no 14 ou no 24', () => {
  for (const slot of [0, 1]) for (const edge of [0, 2, 3, 5, 8, 9]) {
    const r = maskRun(slot, edge), ok = edge >= 3 && edge <= 8;
    assert.deepEqual(r.reveal, [9, ok ? BLUE : 'SN'], `slot ${slot} borda ${edge}`);
    assert.equal(r.strike, ok ? 24 : 14, `slot ${slot} borda ${edge}: ativo`);
    assert.equal(r.mask.uses, ok ? 1 : 0);
    // a recarga conta só quadros vivos desde a escolha: o impacto (hitstop) não entra
    const live = 150 - (60 - edge);
    if (ok) assert.ok(r.mask.ready >= live && r.mask.ready <= live + 12, `recarga ${r.mask.ready} (viva ${live})`);
    else assert.equal(r.mask.ready, 0);
  }
});

test('a troca preserva a idade da animação e do golpe; as duas versões dividem os oito primeiros quadros', () => {
  const sn = C.moves.SN, bl = C.moves[BLUE];
  const sample = (id, f) => { const P = new Float32Array(sim('NP')); sim('sampleAnim')(C.anims['mv.' + id], f, P); return Array.from(P).map(v => +v.toFixed(4)); };
  for (let f = 0; f <= 8; f++) assert.deepEqual(sample('SN', f), sample(BLUE, f), `quadro ${f}`);
  assert.equal(sn.s, 14); assert.equal(bl.s, 24);
  const D = duel(0, 'kane', 300);
  frame(D, I.SPECIAL);
  const seen = [];
  for (let f = 1; f <= 12; f++) { frame(D, f === 4 ? I.SPECIAL : 0); seen.push([D.A.mf, D.A.af, D.A.aseq]); }
  for (let k = 1; k < seen.length; k++) {
    assert.equal(seen[k][0], seen[k - 1][0] + 1, 'idade do golpe contínua');
    assert.equal(seen[k][1], seen[k - 1][1] + 1, 'idade da animação contínua');
    assert.equal(seen[k][2], seen[0][2], 'a vista não recomeça a animação');
  }
  assert.equal(D.A.mv, BLUE);
});

test('segurar fica vermelho; três toques gastam uma troca e nunca enfileiram outro especial', () => {
  const held = duel(0, 'kane', 300);
  frame(held, I.SPECIAL);
  const e1 = until(held, 80, () => I.SPECIAL);
  assert.equal(e1.filter(e => e.type === 'move').length, 0);
  assert.equal(sim('blnMaskOf')(held.A, held.M).uses, 0);
  const tri = duel(0, 'kane', 300);
  frame(tri, I.SPECIAL);
  const e2 = until(tri, 80, f => (f === 3 || f === 5 || f === 7 ? I.SPECIAL : 0));
  assert.equal(e2.filter(e => e.type === 'blnChoice').length, 1);
  assert.equal(e2.filter(e => e.type === 'move').length, 0);
  // depois do primeiro ativo o fluxo comum volta: um toque no ativo pode virar outro golpe (o motor decide)
  assert.equal(sim('blnMaskOf')(tri.A, tri.M).uses, 1);
});

test('recarga: 150 quadros vivos a partir da escolha; sem carga a palma sai cedo; interrompida mantém o gasto', () => {
  const r = maskRun(0, 4, { dist: 300 });
  const D = r.D;
  // a escolha no quadro 4: até aqui passaram 60 − 4 quadros vivos
  assert.equal(sim('blnMaskOf')(D.A, D.M).ready, 150 - (60 - 4));
  // congela no hitstop, no clarão e na cinemática
  const before = sim('blnMaskOf')(D.A, D.M).ready;
  D.M.hitstop = 9; until(D, 9);
  assert.equal(sim('blnMaskOf')(D.A, D.M).ready, before, 'hitstop');
  // sem carga: a borda no quadro 5 não muda nada
  frame(D, I.SPECIAL);
  for (let f = 1; f <= 20; f++) frame(D, f === 5 ? I.SPECIAL : 0);
  assert.equal(D.A.mv, 'SN', 'sem carga sai o sorriso');
  // até zerar
  until(D, 200);
  const m = sim('blnMaskOf')(D.A, D.M);
  assert.equal(m.ready, 0);
  assert.ok(D.M.events !== null);
  // interrompida no quadro 7 (depois da escolha): o gasto fica
  const X = duel(0, 'kane', 70);
  X.B.hp = X.B.hpMax = 3000;
  frame(X, I.SPECIAL);
  for (let f = 1; f <= 6; f++) frame(X, f === 4 ? I.SPECIAL : 0, f === 1 ? I.LIGHT : 0);
  until(X, 30);
  const mx = sim('blnMaskOf')(X.A, X.M);
  assert.equal(mx.uses, 1, 'a escolha conta');
  assert.ok(mx.ready > 0, 'a recarga segue mesmo interrompida');
  assert.notEqual(X.A.mv, BLUE);
});

test('borda em hitstop é lida na idade viva anterior e reproduzida no clone (quadros 2, 3 e 8)', () => {
  for (const age of [2, 3, 8]) {
    const D = duel(0, 'kane', 300);
    frame(D, I.SPECIAL);
    until(D, age);
    D.M.hitstop = 4;
    frame(D, I.SPECIAL);
    frame(D);
    const M = structuredClone(D.M), copy = { M, A: M.fighters[0], B: M.fighters[1] };
    until(D, 40); until(copy, 40);
    assert.deepEqual(JSON.parse(JSON.stringify(copy.M)), JSON.parse(JSON.stringify(D.M)));
    assert.equal(sim('blnMaskOf')(D.A, D.M).uses, age >= 3 ? 1 : 0, `idade ${age}`);
  }
});

test('as duas palmas aceitam guarda e aparo; a azul derruba e tem recuperação maior; recuar além de 130 u esquiva', () => {
  for (const edge of [0, 4]) {
    const blk = maskRun(0, edge, { foe: 'tide', b: () => I.BLOCK });
    assert.ok(blk.ev.some(e => e.type === 'block' && e.attacker === 0), `guarda ${edge}`);
    const at = edge ? 24 : 14;
    const par = maskRun(0, edge, { foe: 'tide', b: f => (f === at - 2 ? I.BLOCK : 0) });
    assert.ok(par.ev.some(e => e.type === 'parry' && e.attacker === 0), `aparo ${edge}`);
  }
  const blue = maskRun(0, 4, { foe: 'tide' });
  assert.ok(['juggle', 'knockdown', 'down', 'airHit'].includes(blue.D.B.st) || blue.ev.some(e => e.type === 'hit' && e.kd), 'derruba');
  assert.ok(C.moves[BLUE].r > C.moves.SN.r);
  // recuando: o vermelho pega quem fica, o azul erra quem sai além de 130 u
  const away = f => (f >= 6 ? I.RIGHT : 0);
  const red = maskRun(0, 0, { foe: 'tide', dist: 110, b: away }), blu = maskRun(0, 4, { foe: 'tide', dist: 110, b: away });
  assert.ok(hitsOf(red.ev, 0).length >= 1, 'o sorriso pega antes da saída');
  assert.equal(hitsOf(blu.ev, 0).length, 0, 'a palma azul erra quem recuou');
});

test('a escolha só depende da segunda entrada de Mei: a guarda rival não muda o tempo', () => {
  for (const b of [() => 0, () => I.BLOCK, f => (f % 4 ? 0 : I.BLOCK)]) {
    const r = maskRun(0, 6, { foe: 'tide', b });
    assert.deepEqual(r.reveal, [9, BLUE]);
  }
});

test('agarrão no preparo depois da escolha: Mei é pega e a troca continua gasta', () => {
  const D = duel(0, 'zebunda', 90);
  frame(D, I.SPECIAL);
  let grabbed = false;
  for (let f = 1; f <= 40; f++) {
    const ev = frame(D, f === 3 ? I.SPECIAL : 0, f === 3 ? I.HEAVY | I.LEFT : 0);
    if (ev.some(e => e.type === 'hit' && e.slot === 1)) grabbed = true;
  }
  assert.ok(grabbed, 'o agarrão do Zé passa pelo preparo');
  assert.equal(sim('blnMaskOf')(D.A, D.M).uses, 1);
});

test('KO no meio do preparo e round novo: a máscara volta ao sorriso com a troca pronta; nada carrega', () => {
  const D = duel(0, 'kane', 100);
  D.A.hp = 1;
  frame(D, I.SPECIAL);
  frame(D); frame(D); frame(D, I.SPECIAL);
  until(D, 4, () => 0, () => I.HEAVY);
  let n = 0;
  while (!(D.M.round === 2 && D.M.phase === 'fight') && n++ < 900) frame(D);
  assert.equal(D.M.round, 2);
  const m = sim('blnMaskOf')(D.A, D.M);
  assert.deepEqual([m.round, m.ready, m.choice, m.face, m.uses], [2, 0, 'red', 'red', 0]);
  // a prévia da seleção (sem partida) lê o sorriso
  assert.equal(sim('blnMaskOf')({}, null).face, 'red');
});

test('replay: clone no quadro 8 continua igual; mesma semente, mesma partida', () => {
  for (const edge of [0, 4]) {
    const D = duel(0, 'tide', 110);
    frame(D, I.SPECIAL);
    for (let f = 1; f <= 8; f++) frame(D, f === edge ? I.SPECIAL : 0);
    const M = structuredClone(D.M), copy = { M, A: M.fighters[0], B: M.fighters[1] };
    const plan = i => (i === 30 ? I.SPECIAL : i === 34 ? I.SPECIAL : i % 11 === 0 ? I.LIGHT : 0);
    const trace = X => { const out = []; for (let i = 0; i < 160; i++) { frame(X, plan(i), i % 13 === 0 ? I.KICK : 0); out.push([X.A.mv, X.A.mf, X.A.x.toFixed(4), X.B.hp, X.B.st, JSON.stringify(X.A.blnMask)].join()); } return out; };
    assert.deepEqual(trace(copy), trace(D), `borda ${edge}`);
  }
  const r1 = playMatch(S, { p1: 'bianlian', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  const r2 = playMatch(S, { p1: 'bianlian', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
});

function mirror(slot, tA, tB) {
  const M = S.createMatch({ p1: 'bianlian', p2: 'bianlian', seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -60 * k; B.x = 60 * k; A.face = k; B.face = -k;
  const rows = [];
  for (let i = 0; i < 320; i++) {
    const fA = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, fB = fA === I.RIGHT ? I.LEFT : I.RIGHT;
    const a = i === 2 || i === 2 + tA || i === 120 || i === 200 ? I.SPECIAL : i === 60 ? I.KICK | fA : i > 240 && i < 260 ? fA : 0;
    const b = i === 4 || (tB && i === 4 + tB) || i === 130 ? I.SPECIAL : i > 80 && i < 100 ? I.BLOCK : i === 150 ? I.LIGHT | fB : 0;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push({ key: [A.mv, A.mf, A.st, B.mv, B.mf, B.st, Math.round(A.hp), Math.round(B.hp), JSON.stringify(A.blnMask), JSON.stringify(B.blnMask)].join('|'), dx: (B.x - A.x) * k, ax: A.x * k });
  }
  return rows;
}
test('Mei × Mei em tempos opostos: igual nos dois slots quadro a quadro; as máscaras são independentes', () => {
  for (const [tA, tB] of [[0, 4], [4, 0], [5, 5], [0, 0]]) {
    const a = mirror(0, tA, tB), b = mirror(1, tA, tB);
    const i = a.findIndex((r, k) => r.key !== b[k].key || Math.abs(r.dx - b[k].dx) > 0.01 || Math.abs(r.ax - b[k].ax) > 0.01);
    assert.equal(i, -1, `tempos ${tA}/${tB}: difere no quadro ${i}\n${i >= 0 && a[i].key}\n${i >= 0 && b[i].key}`);
  }
  // independência: só a que tocou duas vezes gasta
  const M = S.createMatch({ p1: 'bianlian', p2: 'bianlian', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -200; B.x = 200;
  for (let i = 0; i < 30; i++) S.stepMatch(M, [i === 0 || i === 4 ? I.SPECIAL : 0, i === 0 ? I.SPECIAL : 0]);
  assert.equal(sim('blnMaskOf')(A, M).uses, 1);
  assert.equal(sim('blnMaskOf')(B, M).uses, 0);
});

// ---------- os 49 e os combos ----------
const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [40, 70, 110, 160, 220]) {
      if (ok) break;
      for (const w of AIR[id] ? [2, 4, 6, 10, 16, 20, 26, 30, 36, 38, 40, 42] : [0]) {
        const D = duel(0, 'kane', dist);
        D.B.hp = D.B.hpMax = 3000;
        if (AIR[id]) { frame(D, I.UP | I.RIGHT); until(D, w); }
        S.startMoveForTest(D.M, D.A, id);
        if (hitsOf(until(D, 100), 0).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'bianlian', p2: slot ? 'bianlian' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [], chain = [];
  let seen = false, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv && chain[chain.length - 1] !== A.mv) chain.push(A.mv);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (e.type === 'hit' && e.slot === slot) hits++;
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, hits, chain };
}
test('os dez combos encadeiam de verdade contra tide, koi e kane, iguais no slot 0 e no slot 1', () => {
  for (const foe of ['tide', 'koi', 'kane']) for (const fin in FIRST) {
    const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin), tag = `${fin} x ${foe}`;
    assert.ok(a.seen, `${tag}: o final saiu (${a.chain.join(' › ')})`);
    assert.ok(a.hits >= 3, `${tag}: ${a.hits} acertos`);
    assert.equal(a.rows.length, b.rows.length, `${tag}: duração`);
    const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
    assert.equal(i, -1, `${tag}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
    const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
    assert.ok(dpos < 0.01, `${tag}: posição difere ${dpos.toFixed(2)} u`);
  }
});

test('supremo Mil Rostos, Um Aplauso: 268 de dano, cinemática própria; a cena preserva a carga e congela a recarga', () => {
  for (const foe of ['kane', 'tide']) for (const spent of [false, true]) {
    const D = duel(0, foe, 140);
    const hp0 = D.B.hp;
    if (spent) D.A.blnMask = { ...sim('blnMaskOf')(D.A, D.M), ready: 120, uses: 1 };
    D.A.meter = 100;
    const ev = [...frame(D, I.SUPER)];
    let frozenMoved = 0, cineSeen = 0;
    for (let i = 0; i < 420 && !ev.some(e => e.type === 'cineEnd'); i++) {
      const was = sim('blnMaskOf')(D.A, D.M).ready, paused = !!(D.M.cine || D.M.freeze);
      ev.push(...frame(D));
      if (paused && D.M.cine) { cineSeen++; if (sim('blnMaskOf')(D.A, D.M).ready !== was) frozenMoved++; }
    }
    for (const t of ['superFlash', 'cineStart', 'cineFinal', 'cineEnd']) assert.ok(ev.some(e => e.type === t), `${foe}: ${t}`);
    assert.equal(hp0 - D.B.hp, 268, `${foe}: dano ${hp0 - D.B.hp}`);
    const m = sim('blnMaskOf')(D.A, D.M);
    assert.equal(m.uses, spent ? 1 : 0, 'a cena não gasta troca');
    assert.ok(cineSeen > 150, 'cinemática longa');
    assert.equal(frozenMoved, 0, 'a recarga não anda na cena');
    if (spent) assert.ok(m.ready < 120 && m.ready >= 95, `recarga ${m.ready}`);
  }
});

test('a Vigília da Pujithy aberta sete quadros depois: o sorriso cai na defesa, a palma azul chega depois', t => {
  if (!S.CHARS.pujithy) { t.skip('pujithy não carregada'); return; }
  const place = sim('pjtPlaceAt') || S.CHARS.pujithy.onTick.constructor('return pjtPlaceAt')();
  for (const slot of [0, 1]) for (const edge of [0, 4]) {
    const D = duel(slot, 'pujithy', 100);
    S.stepMatch(D.M, [0, 0]); S.stepMatch(D.M, [0, 0]);
    place(D.M, D.B, (D.A.x + D.B.x) / 2);
    D.B.hp = D.B.hpMax = 3000;
    frame(D, I.SPECIAL);
    const ev = [];
    for (let f = 1; f <= 60; f++) ev.push(...frame(D, f === edge ? I.SPECIAL : 0, f === 7 ? I.SPECIAL | (slot ? I.LEFT : I.RIGHT) : 0));
    const counter = ev.some(e => e.type === 'pjtCounter');
    const meiHit = ev.some(e => e.type === 'hit' && e.slot === D.A.slot);
    if (!edge) assert.ok(counter && !meiHit, `slot ${slot}: o sorriso cai na Vigília longa`);
    else assert.ok(!counter && meiHit, `slot ${slot}: a palma azul chega depois da janela`);
  }
});

test('Mei × Qiu nos dois lados: a máscara funciona e as partidas terminam', t => {
  const Q = S.CHARS.weiqi;
  if (!Q || Object.keys(Q.moves).length < 49) { t.skip('Qiu (weiqi) ainda não jogável'); return; }
  for (const slot of [0, 1]) {
    const r = maskRun(slot, 5, { foe: 'weiqi', dist: 100 });
    assert.deepEqual(r.reveal, [9, BLUE]);
    assert.equal(r.strike, 24);
    const m = playMatch(S, { p1: slot ? 'weiqi' : 'bianlian', p2: slot ? 'bianlian' : 'weiqi', seed: 13 + slot, l1: 'normal', l2: 'normal' });
    assert.equal(m.M.phase, 'matchEnd');
  }
});

// ---------- HUD e IA ----------
test('HUD: leque aberto pronto, fechado e abrindo em quatro partes na recarga; rótulo próprio', () => {
  const K = viewCtx(), L = K.CHARS.bianlian.look;
  assert.equal(typeof L.attach, 'function', 'aparelho físico');
  const M = K.createMatch({ p1: 'bianlian', p2: 'tide', seed: 19, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -200; B.x = 200;
  const step = (n, a = () => 0) => { for (let i = 1; i <= n; i++) K.stepMatch(M, [a(i), 0]); };
  const ctx = mockCtx(), draw = () => { for (const side of [0, 1]) L.hudDraw(ctx, M, A, { x: 20, y: 60, w: 300, h: 18, K: 1, side }); };
  step(1); draw();
  assert.match(L.hudLabel(M, A).text, /LEQUE ABERTO/);
  step(1, () => K.IN.SPECIAL); step(5, f => (f === 4 ? K.IN.SPECIAL : 0)); draw();
  assert.match(L.hudLabel(M, A).text, /AZUL/);
  step(60); draw();
  assert.match(L.hudLabel(M, A).text, /LEQUE [1-3]\/4|LEQUE FECHADO/);
  step(120); draw();
  assert.match(L.hudLabel(M, A).text, /LEQUE ABERTO/);
  assert.equal(sim('blnFanOpen')({ ready: 0 }), 4);
  assert.equal(sim('blnFanOpen')({ ready: 150 }), 0);
  assert.equal(sim('blnFanOpen')({ ready: 75 }), 2);
  assert.equal(L.hudLabel(M, null), null);
});

test('IA nos níveis 4 e 8: usa a troca em mais da metade das partidas e termina', { todo: 'estrutural: com a palma de 24 quadros, rival preso até o 24 aparece menos de 0,2 vez por partida (out/travessia/bianlian/eq-*.txt); decisão do usuário' }, () => {
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane', 'koi']) {
    let choice = 0;
    const r = playMatch(S, { p1: 'bianlian', p2: foe, seed: 31 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.type === 'blnChoice' && e.slot === 0) choice++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe}`);
    if (choice) used++;
    n++;
  }
  assert.ok(used > n / 2, `troca em ${used} de ${n} partidas`);
});

// ---------- auditoria e pureza ----------
const MOVE_SRC = ['bianlian', 'bianlian-special', 'bianlian-plus', 'bianlian-combos', 'bianlian-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['bianlian', 'bianlian-combo', 'bianlian-cine', 'bianlian-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-bianlian.js') + read('src/fighters/draw-bianlian-extra.js');
const SFX_SRC = read('src/audio/sfx-bianlian.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  const sounds = uniq(MOVE_SRC + FX_SRC, /(?:sfx: ?|Sound\.sfx\()'(bln\w+)'/g).concat(Object.values(sim('BLN_SOUND')));
  for (const n of new Set(sounds)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  const fxs = new Set(uniq(MOVE_SRC, /\bfx: ?'(bln\w+)'/g).concat(Object.keys(sim('BLN_SOUND')).map(k => 'bln' + k[0].toUpperCase() + k.slice(1))));
  for (const n of fxs) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\[\d+, ?'(bln\w+)'(?:, ?\{[^\]]*\})?\]/g).filter(n => !/^blnAct/.test(n) && !sim('BLN_DEF').poses[n] && !sim('GENERIC_ANIMS')[n])) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, ?'(bln\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\[\d+, ?'(blnAct\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinefx ausente: ${n}`);
  for (const n of ['cine.blnAplauso', 'intro', 'victory', 'timeLose', 'ko', 'koDown', 'walk', 'run', 'jump', 'land', 'block', 'hitHigh']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/bianlian.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const all = src + FX_SRC.replace(/\/\/.*$/gm, '') + SFX_SRC + read('src/fighters/draw-bianlian-rig.js') + read('src/fighters/draw-bianlian-motion.js');
  const tops = [...all.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(bln|BLN|Bln)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.bln* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const sctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-bianlian.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(sctx);
  const { SFX } = new vm.Script('({ SFX })', { filename: 'bianlian-sfx-api.js' }).runInContext(sctx);
  const names = Object.keys(SFX).filter(k => k.startsWith('bln'));
  assert.ok(names.length >= 16, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- a vista 5.0 ----------
let blnViewK = null;
function viewCtx() {
  if (blnViewK) return blnViewK;
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  for (const f of [...simFiles(), ...views]) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null,
    MG_DEV_MAX: typeof MG_DEV_MAX !== 'undefined' ? MG_DEV_MAX : 6, blnFaceOf: typeof blnFaceOf !== 'undefined' ? blnFaceOf : null })`, { filename: 'bianlian-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  blnViewK = K;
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
  for (const R of [...ex.sleeves, ...ex.plumes]) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: pano`);
}
const stretch = R => { let m = 0; for (let i = 1; i < R.n; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg); return m; };

test('vista 5.0: partida inteira contra a IA com esqueleto, mangas e plumas finitas; nenhum pano estica além de 1,15×', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.bianlian, 'perfil registrado');
  const M = K.createMatch({ p1: 'bianlian', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.bianlian.look;
  let f = 0, worst = 0, faces = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const ex = vs[0].extra;
    for (const R of [...ex.sleeves, ...ex.plumes]) worst = Math.max(worst, stretch(R));
    faces.add(ex.face);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: f % 30 ? 0 : 1 });
      assert.ok(L.hudLabel(M, M.fighters[0]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(worst <= 1.15, `um pano esticou ${worst.toFixed(3)}×`);
  assert.equal(vs[0].extra.resets, 0, 'nenhum pano disparou');
  assert.ok(faces.has('red'), 'o sorriso aparece');
});

test('golpe ativo: o desenho fica a no máximo MG_DEV_MAX da pose das caixas nos 49 golpes', () => {
  const K = viewCtx(), CH = K.CHARS.bianlian;
  let worst = 0, label = '', checked = 0;
  for (const id of [...VISIBLE.filter(x => x !== 'X'), BLUE]) {
    const M = K.createMatch({ p1: 'bianlian', p2: 'tide', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -500; B.x = 500;
    const v = K.makeFighterView(A, 0);
    for (let i = 0; i < 12; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
    if (AIR[id]) { K.stepMatch(M, [K.IN.UP, 0]); v.step(A, false); for (let i = 0; i < 8; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); } }
    K.startMove(M, A, id, 0);
    const mv = CH.moves[id];
    for (let i = 0; i < mv.s + mv.a + 2 && A.st === 'attack'; i++) {
      K.stepMatch(M, [0, 0]); v.step(A, false);
      const h = mv.hits.find(x => A.mf >= x.f && A.mf < x.f + x.n), Bd = v.body;
      if (!h || A.mv !== id || Bd.mode !== 'active' || !Bd.lastT) continue;
      const d = Bd.rig.deviation(Bd.lastT) / Bd.R.s;
      checked++;
      if (d > worst) { worst = d; label = `${id}@${A.mf}`; }
    }
  }
  assert.ok(checked > 150, `quadros ativos conferidos: ${checked}`);
  assert.ok(worst <= K.MG_DEV_MAX + 1e-6, `desvio ${worst.toFixed(2)} em ${label}`);
});

test('a máscara no desenho: sorriso parado, azul depois da troca, manga cobre o rosto nos quadros 7 e 8', () => {
  const K = viewCtx(), I2 = K.IN;
  const M = K.createMatch({ p1: 'bianlian', p2: 'tide', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -300; B.x = 300;
  const v = K.makeFighterView(A, 0);
  for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); v.step(A, false); }
  assert.equal(v.extra.face, 'red');
  K.stepMatch(M, [I2.SPECIAL, 0]); v.step(A, false);
  const veil = [];
  for (let f = 1; f <= 30; f++) { K.stepMatch(M, [f === 4 ? I2.SPECIAL : 0, 0]); v.step(A, false); veil.push([A.mf, v.extra.veil]); }
  assert.ok(veil.filter(([mf, w]) => (mf === 7 || mf === 8) && w > 0.85).length === 2, `véu ${JSON.stringify(veil.slice(4, 10))}`);
  assert.equal(v.extra.face, 'blue');
  assert.equal(K.blnFaceOf(A, M), 'blue');
});

test('o boneco da seleção (sem partida, env.M null) desenha Mei em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'bianlian', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'timeLose', 'fid.blnFingers', 'fid.blnCap', 'walk', 'run', 'jump', 'jump2', 'jump2b', 'ko']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});

// ---------- os efeitos ----------
function fxCtx(K4) {
  const calls = { sound: 0 };
  const noop = new Proxy({}, { get: () => () => {} });
  const html = read('index.html');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const deco = mockCtx();
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Camera: { shake() {}, kick() {} }, ScreenFX: noop, Music: { duck() {} },
    Decals: { ctx: deco, begin() { return deco; }, skid() {}, crack() {} },
    Display: { view: { w: 1280, h: 720, W: 1280, H: 720, s: 1, x: 0, y: 0 } }, Sound: { sfx() { calls.sound++; } },
    FXP: { moves: {}, hitTypes: {}, events: {}, wallBounce() {} }, Supreme: { extra: {} }, MVFX_SFX: {}, ELEMENT_SFX: {} });
  if (K4) ctx.Kairos = new Proxy({}, { get: () => () => {} });
  const files = [...simFiles(), ...views, 'src/fx/effects.js', 'src/fx/bianlian.js', 'src/fx/bianlian-combo.js', 'src/fx/bianlian-cine.js', 'src/fx/bianlian-extra.js'];
  for (const f of files) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, makeFighterView, startMove, IN, FXD, FXP, Effects, Supreme, MVFX_SFX, ELEMENT_SFX })`, { filename: 'bianlian-fx-api.js' }).runInContext(ctx);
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
for (const K4 of [false, true]) test(`efeitos ${K4 ? 'com' : 'sem'} Kairos: impactos, gestos, eventos e o teatro desenham valores finitos`, () => {
  const { K, calls } = fxCtx(K4);
  const M = K.createMatch({ p1: 'bianlian', p2: 'tide', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -100; B.x = 100;
  const views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const tick = () => { K.stepMatch(M, [0, 0]); views.forEach((v, i) => v.step(M.fighters[i], false)); };
  for (let i = 0; i < 4; i++) tick();
  const G = { M, views, frame: M.frame, alpha: 1, cam: { x: 0, y: -200, s: 1 } };
  const seen = new Set();
  const add = s => { for (const t of s) seen.add(t); };
  for (const fn of Object.values(K.FXP.hitTypes)) for (const [dir, big, dmg] of [[1, false, 30], [-1, true, 120]]) { fn(B.x, -110, dir, big, dmg); add(drawAll(K, G)); }
  const mvs = ['SN', 'SN~Azul', 'SF', 'SD', 'SU', 'SB', 'HD', 'JS', 'LC', 'LCF', 'LCU', 'KCB', 'LCB', 'KC', 'JSD', 'L2', 'HB'];
  for (const [name, fn] of Object.entries(K.FXP.moves)) {
    if (!/bln|bianlian/.test(name)) continue;
    for (const st of [{ st: 'idle', mv: null }, { st: 'attack', mf: 10 }, { st: 'run', mv: null, vx: 600 }]) {
      Object.assign(A, st);
      for (const mv of st.st === 'attack' ? mvs : [A.mv]) {
        A.mv = mv;
        if (mv) { const m = K.CHARS.bianlian.moves[mv]; for (const mf of [m.s - 1, m.s, m.s + m.a - 1]) { A.mf = mf; fn(A, views[0], { style: 'sleeve', sweep: 0.5, back: mf % 2 === 0, beat: mf % 3, direction: 'F', o: {}, v: 900 }); } }
        else fn(A, views[0], { o: {}, v: 900 });
      }
      add(drawAll(K, G));
    }
  }
  const frameFx = K.FXP.moves['frame.bianlian'];
  Object.assign(A, { st: 'idle', mv: null });
  for (const anim of ['intro', 'victory', 'timeLose', 'ko', 'fid.blnFingers', 'fid.blnCap']) {
    A.anim = anim; A.st = anim === 'ko' ? 'ko' : 'idle';
    for (let f = 0; f < 170; f++) { A.af = f; frameFx(A, views[0]); }
    add(drawAll(K, G));
  }
  for (const id of ['LCF', 'KCB', 'LC', 'KCU']) {
    A.x = -60; B.x = 60; K.startMove(M, A, id, 0);
    for (let f = 0; f < 40 && A.st === 'attack'; f++) { tick(); frameFx(A, views[0]); }
    add(drawAll(K, G));
  }
  for (const [name, fn] of Object.entries(K.FXP.events)) {
    if (!name.startsWith('bln')) continue;
    for (const e of [{ type: name, slot: 0, blue: true, age: 4, face: 'blue', target: 1, cx: 0, side: 1 }, { type: name, slot: 0, blue: false, age: 9, face: 'red', target: 1, cx: 0, side: -1 }]) { fn(e, G); add(drawAll(K, G)); }
  }
  M.cine = { id: 'blnAplauso', f: 0, a: 0, d: 1 };
  for (const [name, fn] of Object.entries(K.Supreme.extra)) {
    if (!name.startsWith('bln')) continue;
    for (const face of ['blue', 'jade', 'ivory']) { fn({ name, o: { face } }, G, A, B, views[0], views[1]); add(drawAll(K, G)); }
  }
  for (const side of [1, -1]) {
    K.Supreme.extra.blnActOpen({ name: 'blnActOpen', o: {} }, G, side > 0 ? A : B, side > 0 ? B : A, views[0], views[1]);
    const scene = K.Effects.list.slice(), c = mockCtx();
    for (let f = 0; f < 200; f++) { M.cine.f = f; for (const e of scene) { seen.add(e.type); K.FXD[e.type].draw(c, e, f / 60, G); } }
    K.Effects.clear();
  }
  K.Supreme.extra.blnActOpen({ name: 'blnActOpen', o: {} }, G, A, B, views[0], views[1]);
  M.cine = null;
  const c = mockCtx();
  for (const e of K.Effects.list) { K.FXD[e.type].draw(c, e, 1, G); assert.equal(e.life, 1, `${e.type} apaga fora da cinemática`); }
  K.Effects.clear();
  const own = Object.keys(K.FXD).filter(n => n.startsWith('bln'));
  const missing = own.filter(n => !seen.has(n));
  assert.deepEqual(missing, [], `efeitos nunca nascidos: ${missing.join(', ')}`);
  assert.ok(calls.sound > 40, `os efeitos tocam som (${calls.sound})`);
  for (const [k, v] of Object.entries(K.MVFX_SFX)) if (k.startsWith('bln')) assert.ok(v, k);
});

// ---------- correções da revisão (15/12/2026) ----------
test('supremo: as faixas de cinema ficam acima das barras genéricas (11%) e fecham a cada ato', () => {
  const { K } = fxCtx(false), d = K.FXD.blnXFrame, V = { x: 0, y: 0, w: 1280, h: 720 };
  const heightAt = f => {
    const c = mockCtx(), rects = [];
    c.fillRect = (...a) => rects.push(a);
    d.draw(c, { life: 6 }, 0, { M: { cine: { id: 'blnAplauso', f } }, V });
    return rects.length ? rects[0][3] : 0;
  };
  const acts = [40, 80, 150].map(heightAt);
  for (const h of acts) assert.ok(h > V.h * 0.11 + 8, `faixa ${h} px não passa das barras genéricas`);
  assert.ok(acts[0] < acts[1] && acts[1] < acts[2], `fecha a cada ato: ${acts}`);
  assert.equal(heightAt(10), 0, 'antes do primeiro ato não há faixa própria');
});
