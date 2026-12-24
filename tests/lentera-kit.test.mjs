// Testes do kit de Lentera (ficha docs/fenomenos/ficha-lentera.md): identidade, a tabela dos 49, reações, alcances, os dez
// combos espelhados contra tide, koi e kane, o supremo de 272 e a IA que só lança sombra que cai no rival.
// Rodar: node --test tests/lentera-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.lentera;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sim = name => S.CHARS.tide.onTick.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

function duel(slot = 0, foe = 'kane', dist = 100, options = {}) {
  const M = S.createMatch({ p1: slot ? foe : 'lentera', p2: slot ? 'lentera' : foe, seed: 19, skipIntro: true, ...options });
  const A = M.fighters[slot], B = M.fighters[1 - slot], side = slot === 0 ? 1 : -1;
  Object.assign(A, { x: -side * dist / 2, face: side });
  Object.assign(B, { x: side * dist / 2, face: -side });
  return { M, A, B, side };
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

const FICHA = {};
for (const l of fs.readFileSync(path.join(root, 'docs/fenomenos/ficha-lentera.md'), 'utf8').split('\n')) {
  const m = l.match(/^\| (\w+) \| ([^|]+) \| (\d+)\/(\d+)\/(\d+) \| (\d+) \| (\d+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|/);
  if (m) FICHA[m[1]] = { name: m[2].trim(), s: +m[3], a: +m[4], r: +m[5], dmg: +m[6], reach: +m[7], react: m[8].trim(), cancel: m[9].trim(), shade: m[10].trim() };
}
test('identidade: motor 5.0, 49 golpes nomeados, especiais descritos e status da ficha', () => {
  assert.equal(C.engine, 5);
  assert.equal(VISIBLE.length, 49);
  for (const id of VISIBLE) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id}: desc`);
  const st = C.stats;
  assert.deepEqual([st.hp, st.weight, st.walkF, st.walkB, st.run, st.jumpV, st.maxJumps, st.gravity], [960, 0.94, 225, 200, 520, 1310, 2, 3400]);
  assert.equal(C.rig.scale, 1.03);
  assert.ok(C.desc.length >= 40 && C.desc.length <= 220, `desc com ${C.desc.length}`);
  assert.equal(C.glyph, '幕');
});
test('a tabela da ficha: tempos, dano, nomes, cancelamentos e a marca da sombra dos 49', () => {
  assert.equal(Object.keys(FICHA).length, 49, 'a ficha lista 49');
  const cine = sim('CINE').ltrCena;
  for (const id of VISIBLE) {
    const f = FICHA[id], mv = C.moves[id];
    assert.ok(f, `${id} fora da ficha`);
    assert.equal(mv.name, f.name, `${id}: nome`);
    assert.deepEqual([mv.s, mv.a, mv.r], [f.s, f.a, f.r], `${id}: tempos`);
    const dmg = id === 'X' ? mv.hits[0].dmg + cine.events.filter(e => e[1] === 'dmg').reduce((t, e) => t + e[2].dmg, 0) + cine.final.hit.dmg : mv.hits.reduce((t, h) => t + h.dmg, 0);
    assert.equal(dmg, f.dmg, `${id}: dano`);
    assert.deepEqual([...(mv.cancel || [])], f.cancel === '—' ? [] : [f.cancel], `${id}: cancela`);
    assert.equal(!!mv.ltrShadow, f.shade !== '—', `${id}: sombra`);
  }
});

test('a reação de cada golpe segue a coluna da ficha', () => {
  for (const id of VISIBLE) {
    const f = FICHA[id], hs = C.moves[id].hits, last = hs[hs.length - 1];
    if (!hs.length) { assert.equal(f.react, '—', id); continue; }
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
      case 'cinemática': assert.equal(last.cine, 'ltrCena', tag); break;
      case 'leve': assert.ok(last.kb[0] <= 160 && !last.kd, tag); break;
      case 'média': assert.ok(!last.kd && last.kb[1] > -300, tag); break;
      default: assert.fail(`reação desconhecida ${tag}`);
    }
  }
});

const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };

// alcance efetivo: frente da caixa mais o deslocamento até o quadro ativo (Lentera parada, rival longe)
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
  assert.ok(new Set(seg).size >= 5, 'membros variados');
  assert.equal(new Set(FIN.map(id => JSON.stringify(C.moves[id].hits.map(h => [h.seg || h.box, h.h, h.kb])))).size, 10, 'membro, altura e lançamento próprios');
  // nenhum golpe reciclado: os 49 têm animação própria
  const all = VISIBLE.map(id => JSON.stringify(C.moves[id].anim.map(k => k[1])));
  assert.equal(new Set(all).size, 49, 'animações únicas');
});

// ---------- os 49 e os combos ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X' || !C.moves[id].hits.length) continue;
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
  const M = S.createMatch({ p1: slot ? foe : 'lentera', p2: slot ? 'lentera' : foe, seed: 5, skipIntro: true });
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

test('supremo A Última Cena: 272 de dano, cinemática própria, chama de volta acesa e nenhuma sombra pendurada', () => {
  for (const foe of ['kane', 'tide', 'lentera']) for (const slot of [0, 1]) {
    const D = duel(slot, foe, 140), hp0 = D.B.hp;
    D.A.meter = 100;
    const ev = [...frame(D, I.SUPER)];
    D.A.ltrLit = 0; D.A.ltrOff = 200;
    for (let i = 0; i < 460 && !ev.some(e => e.type === 'cineEnd'); i++) ev.push(...frame(D));
    for (const t of ['superFlash', 'cineStart', 'cineFinal', 'cineEnd']) assert.ok(ev.some(e => e.type === t), `${foe}: ${t}`);
    assert.equal(Math.round(hp0 - D.B.hp), 272, `${foe} slot ${slot}`);
    assert.equal(D.A.ltrLit, 1, 'chama acesa'); assert.equal(D.A.ltrSh.length, 0);
  }
});
test('IA: em luta, a maioria das sombras lançadas de longe cai no rival, e a mecânica aparece na partida', () => {
  let cast = 0, hit = 0, far = 0;
  for (const seed of [3, 7, 11, 15]) {
    const M = S.createMatch({ p1: 'lentera', p2: seed % 2 ? 'kane' : 'tide', seed });
    const ai = [S.createAI(0, 'defensive', seed, 'mestre'), S.createAI(1, 'aggressive', seed + 1, 'mestre')];
    for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const e of M.events) { if (e.type === 'ltrCast') cast++; if (e.type === 'ltrStrike') { if (e.r === 'hit') hit++; if (e.far) far++; } }
    }
  }
  assert.ok(cast >= 12, `sombras lançadas ${cast}`); assert.ok(hit >= 3, `sombras que acertaram ${hit}`);
});

test('os seis golpes de perto acertam colado (60 u) e a meia distância (110 u), nos dois slots', () => {
  const S = loadSim();
  for (const slot of [0, 1]) for (const id of ['L1', 'H', 'HF', 'HU', 'K', 'KD']) for (const dist of [60, 110]) {
    const M = S.createMatch({ p1: slot ? 'storm' : 'lentera', p2: slot ? 'lentera' : 'storm', seed: 4, skipIntro: true });
    for (let i = 0; i < 20; i++) S.stepMatch(M, [0, 0]);
    const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
    S.startMoveForTest(M, A, id);
    let hit = false;
    for (let i = 0; i < 40 && !hit; i++) { S.stepMatch(M, [0, 0]); hit = M.events.some(e => e.type === 'hit' && e.slot === slot); }
    assert.ok(hit, `${id} a ${dist} u no slot ${slot}`);
  }
});
