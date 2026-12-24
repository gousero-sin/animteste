// Testes de Geleira, o Monge Feiticeiro do Gelo (variante feiticeira do Monge do Gelo, motor 4.5): identidade, cada
// golpe sai e acerta, a mecânica ESPELHOS DE GEADA (erguer atrás do rival e às costas, ângulo pela direção segurada, até
// 3, o mais velho estoura, derrete, o raio reflete e esfria, Frio 1/2/3, cristal e degelo, lança do chão, o espelho
// segura o tiro do rival e racha com o golpe dele), simetria espelhada nos dois slots (mecânica e os dez combos contra
// tide, koi e kane), determinismo, o gerente sem corpo (a IA rival não o vê), os combos fluidos, o supremo, a IA, os
// nomes que ninguém confere em tempo de execução e a vista 4.5 (partida inteira e o boneco da seleção).
// Rodar: node --test tests/geleira.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMago, magoFiles, MAGO_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadMago('geleira');
const I = S.IN;
const C = S.CHARS.geleira;
const sim = name => C.onTick.constructor(`return ${name}`)();
const glrErgue = sim('glrErgue'), glrCristaliza = sim('glrCristaliza');
const FOES = ['tide', 'koi', 'kane'];

function match(p2 = 'tide', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'geleira', p2, seed: 3, skipIntro: true }, o));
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
const kinds = (ev, t) => ev.filter(e => e.type === t);

test('identidade: motor 4.5, 49 golpes com nome, frases, o espelho no rig, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge Feiticeiro do Gelo');
  assert.equal(C.short, 'GELEIRA');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.match(C.desc, /espelhos de geada/);
  assert.equal(C.R.weapon, 'spear'); assert.ok(Math.abs(C.R.spearLen - 52 * 0.9) < 1e-6);
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.glr).join(' '), 'waist:saia cape:manto strip:faixa strip:orelhaB strip:orelhaF');
  // o espelho nunca sai da mão: toda pose própria tem o espelho visível
  for (const k in C.lib) if (/^glr|^(ready|guard|run)$/.test(k)) assert.equal(C.lib[k].spear, 1, k);
  const rig = fs.readFileSync(new URL('../src/fighters/draw-geleira-rig.js', import.meta.url), 'utf8');
  for (const re of [/new PhysRope\(GLR_CORDAO_N,/, /new PhysRope\(GLR_PINGENTE_N,/, /new PhysRope\(GLR_MALA_N,/, /new PhysRope\(GLR_TALISMA_N,/, /new PhysRope\(GLR_BORLA_N,/, /new OrbitSwarm\(GLR_CRISTAIS,/]) assert.match(rig, re);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-geleira-motion.js', import.meta.url), 'utf8'), /defineMotion\('geleira', \{/);
});

test('cada golpe sai e acerta o oponente parado (aéreos do ar; o raio de trás e o de cima com espelho)', () => {
  const fails = [];
  for (const id in C.moves) {
    if (/^(LC|KC)/.test(id) || id === 'X' || id === 'LU2' || id === 'KU2' || id === 'SD') continue;
    let ok = false;
    for (const dist of [90, 120, 160, 200, 260]) {
      const M = match('tide', dist), [A] = M.fighters;
      if (C.moves[id].air) { A.y = -140; A.vy = 0; A.st = 'air'; A.anim = 'fall'; }
      S.startMoveForTest(M, A, id);
      const ev = steps(M, 90);
      if (hits(ev).length) { ok = true; break; }
    }
    if (!ok) fails.push(id);
  }
  for (const [id, bits] of [['LU2', I.LIGHT | I.UP], ['KU2', I.KICK | I.UP]]) {
    const ok = [90, 110].some(d => { const M = match('tide', d); return hits(steps(M, 40, i => (i === 0 || i === 4 ? bits : 0))).some(e => e.mv === id); });
    if (!ok) fails.push(id);
  }
  assert.deepEqual(fails, []);
});

// ---------- espelhos ----------
test('Espelho de Geada: nasce atrás do rival (110 além, entre 200 e 760), face para o monge; ↑ alto, → baixo', () => {
  const run = (dist, hold) => { const M = match('tide', dist), A = M.fighters[0]; steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : i < 12 ? hold : 0)); return [M, A]; };
  let [M, A] = run(400, 0);
  assert.equal(A.glrEsp.length, 1);
  assert.ok(Math.abs(A.glrEsp[0].x - (-200 + 510)) < 2, `x ${A.glrEsp[0].x}`);
  assert.equal(A.glrEsp[0].kind, 0); assert.equal(A.glrEsp[0].face, -1);
  [M, A] = run(100, 0);
  assert.ok(Math.abs(A.glrEsp[0].x - A.x) >= 199, 'mínimo 200');
  [M, A] = run(1400, 0);
  assert.ok(Math.abs(A.glrEsp[0].x - A.x) <= 761 || Math.abs(A.glrEsp[0].x) >= 950, 'máximo 760 ou a parede');
  [M, A] = run(400, I.UP); assert.equal(A.glrEsp[0].kind, 1, 'alto');
  [M, A] = run(400, I.RIGHT); assert.equal(A.glrEsp[0].kind, 2, 'baixo');
});

test('espelhos: até 3, o 4º estoura o mais velho, um novo perto de outro o substitui, derretem com 480 quadros', () => {
  const M = match('tide', 400), A = M.fighters[0];
  for (const x of [-500, 0, 500]) glrErgue(M, A, x, 0, 1, 'teste');
  assert.equal(A.glrEsp.length, 3);
  glrErgue(M, A, 800, 0, 1, 'teste');
  assert.equal(JSON.stringify(A.glrEsp.map(m => m.x)), '[0,500,800]');
  const ev = [];
  glrErgue(M, A, 520, 0, 1, 'teste'); ev.push(...M.events);
  assert.equal(JSON.stringify(A.glrEsp.map(m => m.x)), '[0,800,520]');
  const M2 = match('tide', 400), A2 = M2.fighters[0];
  glrErgue(M2, A2, 600, 0, 1, 'teste');
  const ev2 = steps(M2, 482);
  assert.equal(A2.glrEsp.length, 0);
  assert.ok(ev2.some(e => e.type === 'glrEstilhaca' && e.why === 'derrete'));
});

test('raio: reflete no espelho (reto inverte o x), cada reflexão dá +1 Frio e mais velocidade; até 2 no ar', () => {
  const M = match('tide', 400), [A, B] = M.fighters;
  B.x = 900; glrErgue(M, A, 400, 0, -1, 'teste');
  const P = S.spawnProjectile(M, A, B, 'glrRaio', {});
  const v0 = Math.abs(P.vx);
  const ev = steps(M, 50);
  const r = kinds(ev, 'glrReflexo');
  assert.equal(r.length, 1);
  assert.equal(r[0].frio, 1);
  assert.ok(P.vx < 0 && Math.abs(P.vx) > v0, 'voltou mais rápido');
  // o terceiro raio substitui o mais velho
  S.spawnProjectile(M, A, B, 'glrRaio', {}); S.spawnProjectile(M, A, B, 'glrRaio', {});
  assert.equal(M.projectiles.filter(Q => !Q.dead && Q.type === 'glrRaio').length, 2);
});

test('raio: alto devolve para cima, baixo devolve para o chão e nasce a Lança do Chão (lança)', () => {
  let M = match('tide', 400), [A, B] = M.fighters;
  B.x = 900; glrErgue(M, A, 300, 1, -1, 'teste');
  let P = S.spawnProjectile(M, A, B, 'glrRaio', {});
  steps(M, 40);
  assert.ok(P.vy < 0 && P.vx < 0, 'alto');
  M = match('tide', 400); [A, B] = M.fighters;
  glrErgue(M, A, B.x + 110, 2, -1, 'teste');
  B.x = 90; S.stepMatch(M, [0, 0]);
  P = S.spawnProjectile(M, A, B, 'glrRaio', {});
  B.y = -400; B.st = 'air';
  const ev = steps(M, 40);
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'glrLanca'), 'lança do chão');
});

test('Frio no acerto: 30/38/46/54; Frio 1 e 2 dão Lento; Frio 3 cristaliza (70) e depois o degelo (300)', () => {
  const dmgOf = f => { const M = match('tide', 300), [A, B] = M.fighters; B.hp = B.hpMax = 3000; S.spawnProjectile(M, A, B, 'glrRaio', { frio: f }); const ev = steps(M, 30); return [hits(ev)[0], B]; };
  assert.deepEqual([0, 1, 2, 3].map(f => dmgOf(f)[0].dmg), [30, 38, 46, 54]);
  let [, B] = dmgOf(1); assert.ok(B.moveK < 0.8 && B.moveT > 0, 'Lento 1');
  [, B] = dmgOf(2); assert.ok(B.moveK <= 0.61 && B.moveT > 30, 'Lento 2');
  const M = match('tide', 300), [A, D] = M.fighters;
  S.spawnProjectile(M, A, D, 'glrRaio', { frio: 3 });
  const ev = steps(M, 30);
  assert.ok(ev.some(e => e.type === 'glrCristal'));
  assert.equal(D.st, 'frozen'); assert.equal(D.glrCristal, 1);
  const ev2 = steps(M, 80);
  assert.ok(ev2.some(e => e.type === 'glrDegelo'));
  assert.ok(D.glrDegeloT > 200 && !D.glrCristal);
  // em degelo, Frio 3 só dá Lento
  S.spawnProjectile(M, A, D, 'glrRaio', { frio: 3 });
  const ev3 = steps(M, 40);
  assert.ok(!ev3.some(e => e.type === 'glrCristal') && ev3.some(e => e.type === 'glrLento'));
});

test('cristal: o golpe que quebra leva o ×1,3 do motor e dispara o evento de quebra', () => {
  const M = match('tide', 120), [A, D] = M.fighters;
  glrCristaliza(M, A, D);
  S.stepMatch(M, [0, 0]);
  const ev = steps(M, 30, i => (i === 0 ? I.LIGHT : 0));
  const h = hits(ev)[0];
  assert.ok(h && h.shatter, 'shatter do motor');
  assert.equal(h.dmg, Math.round(32 * 1.3));
  assert.ok(ev.some(e => e.type === 'glrQuebra'));
});

test('o espelho segura o projétil do rival (some e racha) e racha com o golpe do rival; três rachas estilhaçam', () => {
  const M = match('tide', 500), [A, B] = M.fighters;
  glrErgue(M, A, -40, 0, 1, 'teste');
  const Q = S.spawnProjectile(M, B, A, 'tdeJet', {});
  const ev = steps(M, 40);
  assert.ok(ev.some(e => e.type === 'glrSegura'), 'segurou');
  assert.ok(Q.dead);
  assert.equal(A.glrEsp[0].r, 1);
  const M2 = match('tide', 160), [A2, B2] = M2.fighters;
  glrErgue(M2, A2, 10, 0, -1, 'teste');
  const ev2 = steps(M2, 60, 0, i => (i === 0 ? I.KICK : i === 30 ? I.HEAVY : 0));
  assert.ok(ev2.some(e => e.type === 'glrRacha' && e.why === 'golpe'), 'golpe racha');
  const m = { ...A2.glrEsp[0] };
  void m; void B2;
  const M3 = match('tide', 400), A3 = M3.fighters[0];
  const e3 = glrErgue(M3, A3, 0, 0, 1, 'teste');
  const glrRacha = sim('glrRacha');
  glrRacha(M3, A3, e3, 1, 'teste', 0, -80); glrRacha(M3, A3, e3, 2, 'teste', 0, -80);
  assert.equal(A3.glrEsp.length, 0);
});

test('Espelho às Costas: ergue a 95 atrás e o raio volta com Frio 1, atravessando o monge', () => {
  const M = match('tide', 420), [A, B] = M.fighters;
  const ev = steps(M, 70, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  const er = kinds(ev, 'glrErgue')[0];
  assert.ok(er && Math.abs(er.px - (A.x - 95)) < 40);
  const r = kinds(ev, 'glrReflexo');
  assert.ok(r.length >= 1 && r[0].frio === 1);
  assert.ok(hits(ev).some(h => h.mv === 'glrRaio' && h.dmg === 38) || ev.some(e => e.type === 'block' && e.slot === 1), 'chegou no rival com Frio 1');
  void B;
});

// ---------- simetria e determinismo ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function setup(slot, foe, dist) {
  const M = S.createMatch({ p1: slot ? foe : 'geleira', p2: slot ? 'geleira' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  return { M, A, B, k };
}
const row = (M, A, B, k) => [A.mv, A.mf, (A.glrEsp || []).map(m => `${Math.round(m.x * k)}:${m.kind}:${m.r}`).join('/'), B.st, Math.round(B.hp), Math.round((B.x - A.x) * k * 100), Math.round(B.y * 100),
  M.projectiles.filter(P => P.type === 'glrRaio' && !P.dead).map(P => `${Math.round(P.x * k)}:${P.glrFrio}`).join('/'), B.glrCristal || 0, Math.round(B.moveK * 100)].join(',');
function runSeq(slot, foe, dist, bits, foeBits, n) {
  const { M, A, B, k } = setup(slot, foe, dist), tr = [];
  for (let i = 0; i < n; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const a = bits(i, fwd, back, A), b = foeBits(i, back, fwd);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    tr.push(row(M, A, B, k));
  }
  return tr;
}
function comboBits(fin) {
  const [bit, d] = FIRST[fin];
  return (i, fwd, back, A) => (A.mv === fin ? 0 : (d === 'F' ? fwd : d === 'B' ? back : d) | (i % 3 === 0 ? bit : 0));
}
test('simetria: a mecânica e os dez combos dão a mesma partida espelhada nos dois slots contra tide, koi e kane', () => {
  const casos = [];
  for (const fin in FIRST) casos.push([fin, 100, comboBits(fin), () => 0, 200]);
  casos.push(['espelho + raio + pulo', 420, (i, f, b) => (i === 0 ? I.SPECIAL | I.DOWN : i === 40 ? I.SPECIAL : i === 90 ? I.SPECIAL | b : 0), i => (i % 45 === 20 ? I.UP : 0), 220]);
  casos.push(['lente, raio e espelho às costas', 420, (i, f, b) => (i === 0 ? I.SPECIAL | I.DOWN : i < 12 ? b : i === 40 ? I.SPECIAL | I.DOWN : i === 80 ? I.SPECIAL : i === 130 ? I.SPECIAL | b : 0), i => (i % 50 === 30 ? I.UP : 0), 220]);
  casos.push(['espelho baixo', 380, (i, f) => (i === 0 ? I.SPECIAL | I.DOWN : i < 12 ? f : i === 40 ? I.SPECIAL : 0), () => 0, 160]);
  casos.push(['espelho alto e anti-aéreo', 380, i => (i === 0 ? I.SPECIAL | I.DOWN : i < 12 ? I.UP : i === 40 ? I.SPECIAL : 0), i => (i === 44 ? I.UP : 0), 160]);
  casos.push(['lanças, estalactites, abraço', 240, (i, f, b) => (i === 0 ? I.SPECIAL | f : i === 60 ? I.HEAVY | I.DOWN : i === 130 ? I.HEAVY | b : 0), (i, f) => (i > 100 && i < 128 ? f : 0), 220]);
  const diffs = [];
  for (const foe of FOES) for (const [nome, dist, a, b, n] of casos) {
    const t0 = runSeq(0, foe, dist, a, b, n), t1 = runSeq(1, foe, dist, a, b, n);
    const i = t0.findIndex((r, j) => r !== t1[j]);
    if (i >= 0) diffs.push(`${nome} x ${foe} quadro ${i}: ${t0[i]} | ${t1[i]}`);
  }
  assert.deepEqual(diffs, []);
});

test('determinismo: a mesma semente dá a mesma partida inteira (IA x IA)', () => {
  const run = () => { const tr = []; playMatch(S, { p1: 'geleira', p2: 'koi', s1: 'chaotic', s2: 'aggressive', seed: 77, onFrame: M => { const [A, B] = M.fighters; tr.push(`${A.x.toFixed(2)},${A.hp},${B.x.toFixed(2)},${B.hp},${(A.glrEsp || []).length}`); } }); return tr.join('|'); };
  assert.equal(run(), run());
});

test('o gerente não tem corpo: sólido, longe e com o rival de dono; a IA rival decide igual sem vê-lo', () => {
  const M = match('tide', 300);
  steps(M, 3);
  const P = M.projectiles.find(Q => Q.type === 'glrGerente');
  assert.ok(P && P.owner === 1 && P.glr === 0 && P.x > 1e5 && S.PROJ.glrGerente.solid);
  const play = oracle => {
    const ai = S.aiInput, Sx = oracle ? Object.assign(Object.create(S), { aiInput(a, Mx) { const keep = Mx.projectiles; Mx.projectiles = keep.filter(Q => Q.type !== 'glrGerente'); try { return ai(a, Mx); } finally { Mx.projectiles = keep; } } }) : S;
    const tr = [];
    playMatch(Sx, { p1: 'geleira', p2: 'kane', s1: 'aggressive', s2: 'chaotic', seed: 31, onFrame: Mx => { const [A, B] = Mx.fighters; tr.push(`${A.x.toFixed(2)},${A.hp},${B.x.toFixed(2)},${B.hp},${B.st}`); } });
    return tr.join('|');
  };
  assert.equal(play(false), play(true));
});

// ---------- combos e supremo ----------
test('combos fluidos encadeiam e o dano total fica nas faixas (leve 110–135, chute 125–150)', () => {
  for (const fin in FIRST) {
    const mv = C.moves[fin], total = mv.hits.reduce((a, h) => a + h.dmg, 0);
    const [lo, hi] = fin[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${fin}: ${total}`);
    // contra os três rivais, todos os acertos do combo fluido conectam
    for (const foe of FOES) {
      const { M, A, B } = setup(0, foe, 100), [bit, d] = FIRST[fin], ids = [];
      let viu = false;
      for (let i = 0; i < 200; i++) {
        const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
        S.stepMatch(M, [A.mv === fin || viu ? 0 : (d === 'F' ? fwd : d === 'B' ? back : d) | (i % 3 === 0 ? bit : 0), 0]);
        for (const e of M.events) if (e.type === 'hit' && e.slot === 0) ids.push(e.mv);
        if (A.mv === fin) viu = true;
        if (viu && A.mv !== fin) break;
      }
      assert.equal(ids.filter(x => x === fin).length, mv.hits.length, `${fin} x ${foe}: ${ids.join(' ')}`);
    }
  }
});

test('Espelho Diante (← no Espelho de Geada): a lente entre os dois; o raio atravessa e sai com Frio 1 (duas lentes, Frio 2)', () => {
  const M = match('tide', 420), [A, B] = M.fighters;
  steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : i < 12 ? I.LEFT : 0));
  const m = A.glrEsp[0];
  assert.ok(m && m.lente === 1 && Math.abs(m.x - (A.x + 140)) < 2 && m.face === 1, 'lente a 140, face para o rival');
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'glrLente' && e.frio === 1), 'atravessou');
  assert.ok(hits(ev).some(h => h.mv === 'glrRaio' && h.dmg === 38), 'acertou com Frio 1');
  const M2 = match('tide', 700), [A2, B2] = M2.fighters;
  glrErgue(M2, A2, A2.x + 140, 0, 1, 'teste', 1); glrErgue(M2, A2, A2.x + 250, 0, 1, 'teste', 1);
  const ev2 = steps(M2, 60, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(hits(ev2).some(h => h.mv === 'glrRaio' && h.dmg === 46), 'duas lentes: Frio 2');
  void B; void B2;
});

test('teto de reflexões: dois espelhos frente a frente estilhaçam o raio na 5ª lâmina', () => {
  const M = match('tide', 400), [A, B] = M.fighters;
  B.x = 900; glrErgue(M, A, -300, 0, 1, 'teste'); glrErgue(M, A, 0, 0, -1, 'teste');
  S.spawnProjectile(M, A, B, 'glrRaio', {});
  const ev = steps(M, 140);
  assert.equal(kinds(ev, 'glrReflexo').length, 4);
  assert.ok(ev.some(e => e.type === 'glrRaioGasto'));
});

test('supremo: barra cheia, cinemática completa, 280 de dano e o rival sai em degelo', () => {
  const M = match('tide', 220), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 700; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  assert.ok(cine, 'houve cinemática');
  assert.equal(3000 - B.hp, 280);
  assert.equal(kinds(ev, 'cineHit').map(e => e.dmg).join(','), '16,18,20,22,24,26,30');
  assert.equal(C.moves.X.freeze, 40);
  assert.ok(B.glrDegeloT > 250 && !B.glrCristal);
  const M3 = match('tide', 220);
  steps(M3, 60, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M3.cine, 'sem barra, nada');
});

// ---------- IA ----------
test('a IA usa a mecânica: ergue espelhos, dispara raios que refletem, usa os especiais', () => {
  const seen = {};
  for (let k = 0; k < 9; k++) {
    playMatch(S, {
      p1: 'geleira', p2: FOES[k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'defensive', seed: 5 + k * 7,
      onFrame: M => { for (const e of M.events) { const n = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type; if (/^(glr|mv:)/.test(n) && e.slot === 0) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  for (const k of ['mv:SD', 'mv:SN', 'glrErgue', 'glrReflexo']) assert.ok(seen[k] > 0, k);
});

test('IA nível 4 e 8: partidas inteiras sem travar e sem valor não finito', () => {
  for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'geleira', p2: 'kane', seed: 40 + lv });
    const ai = [S.createAI(0, 'aggressive', 3 + lv, lv), S.createAI(1, 'chaotic', 5 + lv, lv)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      for (const F of M.fighters) assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && Number.isFinite(F.hp), `nível ${lv} quadro ${f}`);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `nível ${lv}`);
  }
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['geleira', 'geleira-special', 'geleira-plus', 'geleira-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['geleira', 'geleira-combo', 'geleira-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['geleira-rig', 'geleira', 'geleira-motion', 'geleira-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-geleira.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(glr\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(glr\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(glr\w+)'/g).concat(uniq(MOVE_SRC, /name: '(glr\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(glr\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  const cine = MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.glrFlor = {'));
  for (const n of uniq(cine.slice(0, cine.indexOf('final:')), /\[[^\]]*?'(glrX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(glr\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['glrRaio', 'glrLanca', 'glrGerente', 'glrEstalactite', 'glrEspinhos']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  for (const n of Object.values(Object.fromEntries([...FX_SRC.matchAll(/(glr\w+): \['(glr\w+)', [\d.]+\]/g)].map(m => [m[1], m[2]])))) assert.ok(new RegExp(`\\b${n}\\(X, t, g`).test(SFX_SRC), `som de efeito ${n}`);
  assert.ok(/Kairos\.defineKind\('glr\w+'/.test(FX_SRC), 'forma própria do Kairos');
  const anims = uniq(read('src/fighters/draw-geleira-motion.js'), /anim: '([\w.]+)'/g).concat(['glrRise', 'glrApex', 'glrFall', 'glrBrake', 'glrAlert', 'glrReady', 'glrWalk']);
  for (const n of anims) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
  for (const n of ['glrCristal', 'glrRodopio', 'glrRaiz', 'glrSuspenso', 'glrDegelo']) assert.ok(S.CHARS.tide.anims[n], `reação ${n}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/geleira.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('glr'));
  assert.ok(names.length >= 22, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 e o boneco da seleção ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${MAGO_IDS.filter(x => x !== 'geleira').join('|')})(-[a-z]+)?\\.js$`);
  // GLR_FORA=constantino tira da vista os arquivos de um lutador que outra sessão deixou quebrado no meio da obra
  const fora = (process.env.GLR_FORA || '').split(',').filter(Boolean), deFora = f => fora.some(id => f.includes('/' + id) || f.includes('-' + id));
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f) && !deFora(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...magoFiles('geleira').filter(f => !deFora(f)), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, drawFighter, NP, IN, PX,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'geleira-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip', 'butt']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex) {
    for (const r of [ex.cordF, ex.cordB, ex.malaA, ex.malaB, ex.borla, ...ex.pingentes, ...ex.talismas]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
    for (const q of ex.aura.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: aura`);
    assert.ok(Number.isFinite(ex.gorro.x) && Number.isFinite(ex.gorro.y), `${label}: gorro`);
  }
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano ${cl.cfg.glr}`);
}
function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, { get: (o, k) => (k in o ? o[k] : /Gradient$/.test(k) ? () => grad : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira contra a IA (com cristal e supremo)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.geleira, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'geleira', p2: 'kane', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  const g = fakeCtx();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    if (f === 300) M.fighters[0].meter = 100;
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 30 === 0) K.drawFighter(g, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

for (const id of ['H', 'HF', 'SN', 'LCF', 'KCU']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'geleira', p2: 'kane', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.geleira.moves[id], A = K.CHARS.geleira.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf}: canal ${k}`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= Math.min(mv.a, 3), `${id}: ativos não vistos (${actives})`);
  });
}

test('o boneco da seleção (sem F.ib, sem M) desenha sem erro, com a aura e os talismãs', () => {
  const K = viewCtx();
  const F = { char: 'geleira', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), g = fakeCtx();
  for (let i = 0; i < 240; i++) {
    if (i === 60) { F.anim = 'victory'; F.af = 0; F.aseq++; }
    if (F.anim !== 'idle') F.af++;
    view.step(F, false);
    K.drawFighter(g, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null });
    finite(view, `boneco ${i}`);
  }
  assert.ok(view.extra.aura.ready && view.extra.talismas.every(r => r.ready));
});
