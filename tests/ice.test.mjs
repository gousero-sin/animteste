// Testes do Monge do Gelo (versão final, motor 4.5): identidade, cada golpe sai e acerta, a mecânica PEDRA E PÁ (neve
// na pá, Pedra do Pátio, Vira-Pedra, Bloco, tacada, raspar à frente, parede, estilhaço, teto, degelo, KO pela parede,
// treino, super flash, simetria nos dois slots, determinismo), os dez combos fluidos, o supremo Inverno no Pátio, a IA,
// os nomes que ninguém confere em tempo de execução e a vista 4.5 (partida inteira e o boneco da seleção).
// Substitui tests/ice-v4.test.mjs (kit antigo, apagado). Rodar: node --test tests/ice.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFinal, finalFiles, FINAL_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadFinal('ice');
const I = S.IN;
const C = S.CHARS.ice;
const sim = name => C.onTick.constructor(`return ${name}`)();
const mglAddNeve = sim('mglAddNeve'), mglComecaBloco = sim('mglComecaBloco');

function match(p2 = 'storm', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'ice', p2, seed: 3, skipIntro: true }, o));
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
const neve = (M, F, v) => { F.mglNeve = 0; mglAddNeve(M, F, v, 'teste'); };
// põe o rival num Bloco pela mesma função da simulação
const bloco = (M, dur = 80) => { const [A, B] = M.fighters; assert.ok(mglComecaBloco(M, A, B, dur)); return B; };

test('identidade: motor 4.5, 49 golpes com nome, frases, a pá no rig, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge do Gelo');
  assert.equal(C.short, 'GELO');
  assert.equal(C.glyph, '冰');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'HB', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.match(C.desc, /bloco que desliza/);
  // hp 880 (a ficha previa 980; o acabamento pôs 1080): com a IA que usa a Pedra e Pá, 1080 dava uns 66% no laço IA x
  // elenco (nível normal), 900 dava 53,5% e 880 dá 52,5%
  assert.equal(C.stats.hp, 880); assert.equal(C.stats.walkF, 250); assert.equal(C.stats.run, 600); assert.equal(C.stats.jumpV, 1180);
  assert.equal(C.stats.airDashes, 0); assert.equal(C.stats.gravity, 3500); assert.equal(C.stats.weight, 1.05);
  assert.equal(C.R.weapon, 'spear'); assert.ok(Math.abs(C.R.spearLen - 124 * 0.9) < 1e-6); assert.equal(C.R.s, 0.9);
  assert.equal(C.look.accent, '#a8e8ff'); assert.equal(C.look.glowRGB, '140,215,255'); assert.equal(C.look.smearRGB, '90,170,240');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.mgl).join(' '), 'waist:saia cape:manto strip:faixa strip:orelhaB strip:orelhaF');
  // a pá nunca sai da mão: toda pose própria tem a pá visível
  for (const k in C.lib) if (/^mgl|^(ready|guard|run)$/.test(k)) assert.equal(C.lib[k].spear, 1, k);
  const rig = fs.readFileSync(new URL('../src/fighters/draw-ice-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /new PhysRope\(MGL_CORDAO_N,/, 'cordões das orelheiras');
  assert.match(rig, /new PhysRope\(MGL_PINGENTE_N,/, 'pingentes do gorro');
  assert.match(rig, /new PhysRope\(MGL_MALA_N,/, 'mala');
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-ice-motion.js', import.meta.url), 'utf8'), /defineMotion\('ice', \{/);
});

test('cada golpe sai e acerta o oponente parado (aéreos do ar; a etapa 2 de ↑ depois do lançador)', () => {
  const fails = [];
  for (const id in C.moves) {
    if (/^(LC|KC)/.test(id) || id === 'X' || id === 'LU2') continue;
    let ok = false;
    for (const dist of [90, 120, 160, 200]) {
      const M = match('storm', dist), [A, B] = M.fighters;
      if (C.moves[id].air) { A.y = -140; A.vy = 0; A.st = 'air'; A.anim = 'fall'; }
      S.startMoveForTest(M, A, id);
      if (hits(steps(M, 80)).length) { ok = true; break; }
      void B;
    }
    if (!ok) fails.push(id);
  }
  // LU2 persegue o rival lançado pela Borda que Sobe
  const M = match('storm', 110);
  const ev = steps(M, 40, i => (i === 0 ? I.LIGHT | I.UP : i === 4 ? I.LIGHT | I.UP : 0));
  if (!hits(ev).some(e => e.mv === 'LU2')) fails.push('LU2');
  assert.deepEqual(fails, []);
});

// ---------- neve na pá ----------
test('neve: o round começa vazio e nada enche sozinho; teto 90', () => {
  const M = match('storm', 600), A = M.fighters[0];
  assert.equal(A.mglNeve, 0);
  steps(M, 300);
  assert.equal(A.mglNeve, 0);
  mglAddNeve(M, A, 200, 'teste');
  assert.equal(A.mglNeve, 90);
  mglAddNeve(M, A, -500, 'teste');
  assert.equal(A.mglNeve, 0);
});

test('neve: raspar acerta +12, bloqueado +8; Encher a Pá +15 por pazada que pega, +5 no ar; Pá do Beiral +8', () => {
  const run = (bits, dist, block) => { const M = match('storm', dist), A = M.fighters[0]; if (block) steps(M, 20, 0, I.BLOCK); steps(M, 50, i => (i === 0 ? bits : 0), block ? I.BLOCK : 0); return A.mglNeve; };
  assert.equal(run(I.LIGHT | I.DOWN, 110), 12, 'Raspar o Pé');
  assert.equal(run(I.SPECIAL, 200), 12, 'Raspada Longa');
  assert.equal(run(I.LIGHT | I.DOWN, 110, true), 8, 'bloqueado');
  assert.equal(run(I.LIGHT, 110), 0, 'golpe sem raspa');
  assert.equal(run(I.SPECIAL | I.DOWN, 90), 30, 'duas pazadas que pegam');
  assert.equal(run(I.SPECIAL | I.DOWN, 600), 10, 'duas pazadas no ar');
  const M = match('storm', 120), [A, B] = M.fighters;
  A.y = -120; A.st = 'air'; A.anim = 'fall'; B.y = -60; B.st = 'air'; B.anim = 'fall';
  S.startMoveForTest(M, A, 'JS');
  const ev = steps(M, 30);
  assert.ok(hits(ev).some(e => e.mv === 'JS'));
  assert.equal(A.mglNeve, 8);
});

test('neve: perde 15 ao levar golpe grande ou ir ao chão (uma vez a cada 40 quadros)', () => {
  const M = match('storm', 110), A = M.fighters[0];
  neve(M, A, 60);
  const ev = steps(M, 40, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(ev.some(e => e.type === 'hit' && e.target === 0 && e.big), 'golpe grande');
  assert.equal(A.mglNeve, 45);
  const M2 = match('storm', 110), A2 = M2.fighters[0];
  neve(M2, A2, 60);
  const ev2 = steps(M2, 80, 0, i => (i === 0 ? I.KICK | I.DOWN : 0));
  assert.ok(ev2.some(e => e.type === 'knockdown' && e.slot === 0), 'derrubado');
  assert.equal(A2.mglNeve, 45, 'a rasteira que derruba tira só uma vez');
});

// ---------- Pedra do Pátio e Bloco ----------
test('Pedra do Pátio: gasta um punhado e congela num Bloco de 110, sem o freeze genérico; sem neve sai o Pó da Pá', () => {
  const M = match('storm', 420), [A, B] = M.fighters;
  neve(M, A, 40);
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.equal(A.mglNeve, 10, 'gastou 30');
  const h = hits(ev).find(e => e.mv === 'mglPedra');
  assert.ok(h, 'a pedra acertou');
  assert.equal(h.freeze, false, 'sem o campo freeze do motor');
  assert.ok(ev.some(e => e.type === 'mglFreeze'), 'evento');
  assert.equal(B.st, 'frozen');
  assert.equal(B.anim, 'mglPreso');
  assert.equal(B.mglBloco, 1);
  assert.ok(B.frozenT > 50 && B.frozenT <= 114, `relógio ${B.frozenT}`);
  const M2 = match('storm', 260), A2 = M2.fighters[0];
  const ev2 = steps(M2, 40, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(ev2.some(e => e.type === 'proj' && e.ptype === 'mglPo'), 'pó da pá');
  assert.ok(hits(ev2).some(e => e.mv === 'mglPo' && e.dmg === 20));
  assert.equal(A2.mglNeve, 0);
  assert.ok(!M2.fighters[1].mglBloco);
});

test('Pedra do Pátio bloqueada quebra e o punhado se perde; em degelo vira golpe comum e devolve +30', () => {
  const M = match('storm', 420), [A, B] = M.fighters;
  neve(M, A, 30);
  const ev = steps(M, 70, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'mglPedraQuebra'), 'quebrou');
  assert.equal(A.mglNeve, 0);
  assert.ok(!B.mglBloco);
  // degelo: a pedra sai sem gastar
  const M2 = match('storm', 420), [A2, B2] = M2.fighters;
  neve(M2, A2, 30); B2.mglDegeloT = 200;
  steps(M2, 60, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.equal(A2.mglNeve, 30, 'não gastou');
  assert.ok(B2.st !== 'frozen');
  // gastou no lançamento e o rival entrou em degelo antes de a pedra chegar: devolve
  const M3 = match('storm', 480), [A3, B3] = M3.fighters;
  neve(M3, A3, 30);
  steps(M3, 20, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.equal(A3.mglNeve, 0);
  B3.mglDegeloT = 200;
  const ev3 = steps(M3, 60);
  assert.ok(hits(ev3).some(e => e.mv === 'mglPedra'));
  assert.equal(A3.mglNeve, 30, 'devolveu');
});

test('tacada: × 0,77 (o golpe sai com o dano dele), uma racha por golpe, velocidade |kb| × 1,4 para longe', () => {
  const M = match('storm', 110), [A, B] = M.fighters;
  bloco(M);
  const ev = steps(M, 2, I.HEAVY | I.RIGHT);
  const ev2 = ev.concat(steps(M, 60));
  const h = hits(ev2).find(e => e.mv === 'HF');
  assert.ok(h, 'tacada');
  assert.ok(Math.abs(h.dmg - 72) <= 1, `dano ${h.dmg}`);
  assert.equal(B.mglRachas, 1);
  assert.equal(B.st, 'frozen');
  assert.ok(ev2.some(e => e.type === 'mglTacada' && e.v === 1100), 'kb 900 × 1,4 → 1100 (teto)');
  assert.ok(B.x > 300, `deslizou ${B.x}`);
  // a Tacada de Pá: 1100 fixo
  const M2 = match('storm', 130), B2 = M2.fighters[1];
  bloco(M2);
  const e2 = steps(M2, 40, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(e2.some(e => e.type === 'mglTacada' && e.v === 1100));
  assert.equal(B2.mglNeve, undefined);
});

test('deslizar: perde 700 u/s²; raspando atrás dele, a até 220 e andando para ele, não perde nada', () => {
  const run = walk => {
    const M = match('storm', 140), [A, B] = M.fighters;
    const O = bloco(M, 200);
    if (walk) steps(M, 2, I.RIGHT);
    O.mglVel = 300; O.mglDir = 1;
    const v = [];
    for (let i = 0; i < 20; i++) { S.stepMatch(M, [walk ? I.RIGHT : 0, 0]); v.push(O.mglVel); }
    return { v, A, B };
  };
  const solto = run(false);
  assert.ok(Math.abs(solto.v[9] - (300 - 700 * 10 / 60)) < 1, `${solto.v[9]}`);
  const raspa = run(true);
  assert.equal(raspa.v[19], 300, 'raspando: sem perda');
  assert.ok(raspa.A.mglRasp === 1, 'o andar vira raspar');
});

test('parede: batida de 10 + v/50 (até 32), uma racha e volta com 55%; abaixo de 300 encosta e para', () => {
  const M = match('storm', 200), [A, B] = M.fighters;
  const O = bloco(M, 200);
  A.x = 400; O.x = 900; O.mglVel = 800; O.mglDir = 1;
  const hp0 = O.hp;
  const ev = steps(M, 12);
  const bat = hits(ev).find(e => e.mv === 'mglParede');
  assert.ok(bat, 'bateu');
  assert.ok(bat.dmg >= 24 && bat.dmg <= 26, `batida ${bat.dmg}`);
  assert.equal(O.mglRachas, 1);
  assert.equal(O.mglDir, -1);
  assert.ok(O.mglVel < 800 * 0.55 && O.mglVel > 300, `volta ${O.mglVel}`);
  assert.equal(hp0 - O.hp, bat.dmg);
  const M2 = match('storm', 200), [A2] = M2.fighters;
  const O2 = bloco(M2, 200);
  A2.x = 600; O2.x = 940; O2.mglVel = 250; O2.mglDir = 1;
  const ev2 = steps(M2, 20);
  assert.ok(!hits(ev2).some(e => e.mv === 'mglParede'));
  assert.equal(O2.mglVel, 0);
});

test('estilhaço: a terceira racha estoura (+28 pelo golpe), o rival sobe solto e fica 300 quadros em degelo', () => {
  const M = match('storm', 100), [A, B] = M.fighters;
  bloco(M, 300);
  B.mglRachas = 2;
  const hp0 = B.hp;
  const ev = steps(M, 20, i => (i === 0 ? I.LIGHT : 0));
  const h = hits(ev).find(e => e.mv === 'L1');
  assert.ok(ev.some(e => e.type === 'mglShatter'), 'estilhaçou');
  assert.equal(h.dmg, 32 + 28);
  assert.equal(hp0 - B.hp, 60);
  assert.ok(!B.mglBloco);
  assert.ok(B.mglDegeloT > 280);
  assert.ok(B.st === 'juggle' || B.y < 0);
  // em degelo não congela
  assert.equal(mglComecaBloco(M, A, B, 80), false);
});

test('teto de 150 por Bloco (o estilhaço fica fora); acertos repetidos do mesmo golpe só empurram com 60%', () => {
  const M = match('storm', 100), B = M.fighters[1];
  bloco(M, 400);
  B.mglDano = 140;
  const ev = steps(M, 30, i => (i === 0 ? I.HEAVY : 0));
  const h = hits(ev).find(e => e.mv === 'H');
  assert.equal(h.dmg, 10, 'cortou no teto');
  assert.equal(B.mglDano, 150);
  const ev2 = steps(M, 30, i => (i === 0 ? I.LIGHT : 0));
  const h2 = hits(ev2).find(e => e.mv === 'L1');
  assert.ok(!h2 || h2.dmg === 1, 'no teto, mínimo 1');
});

test('degelo: com o relógio no fim o monge encerra o Bloco (mglDegelo), sem estilhaço', () => {
  const M = match('storm', 300), B = M.fighters[1];
  bloco(M, 30);
  const ev = steps(M, 40);
  assert.ok(ev.some(e => e.type === 'mglThaw'), 'degelo');
  assert.ok(!ev.some(e => e.type === 'thaw'), 'sem o thaw genérico');
  assert.ok(!ev.some(e => e.type === 'mglShatter'));
  assert.ok(B.st !== 'frozen');
  assert.ok(B.mglDegeloT > 250);
});

test('KO pela parede encerra o round; no treino a batida para em 1', () => {
  const M = match('storm', 200), [A] = M.fighters;
  const O = bloco(M, 200);
  A.x = 400; O.x = 900; O.mglVel = 1000; O.mglDir = 1; O.hp = 10;
  const ev = steps(M, 30);
  assert.ok(hits(ev).some(e => e.mv === 'mglParede' && e.ko), 'KO');
  assert.ok(ev.some(e => e.type === 'roundKO'), 'round acabou');
  const M2 = match('storm', 200, { training: true }), [A2] = M2.fighters;
  const O2 = bloco(M2, 200);
  A2.x = 400; O2.x = 900; O2.mglVel = 1000; O2.mglDir = 1; O2.hp = 10;
  steps(M2, 12);
  assert.equal(O2.hp, 1);
});

test('sem deslize no super flash', () => {
  const M = match('storm', 200), [A] = M.fighters;
  const O = bloco(M, 300);
  O.mglVel = 600; O.mglDir = 1; A.meter = 100;
  S.stepMatch(M, [I.SUPER, 0]);
  assert.ok(M.freeze, 'flash');
  const x0 = O.x;
  for (let i = 0; i < 20; i++) S.stepMatch(M, [0, 0]);
  assert.equal(O.x, x0);
});

test('Vira-Pedra: o rival vai para o outro lado e, com punhado, cai em Bloco de 100 (só então gasta); tech no pouso não gasta', () => {
  const M = match('storm', 90), [A, B] = M.fighters;
  neve(M, A, 30);
  const x0 = Math.sign(B.x - A.x);
  let froze = null;
  for (let i = 0; i < 90 && !froze; i++) { S.stepMatch(M, [i === 0 ? I.HEAVY | I.LEFT : 0, 0]); froze = M.events.find(e => e.type === 'mglFreeze'); }
  assert.ok(froze, 'Bloco no pouso');
  assert.equal(froze.dur, 100);
  assert.notEqual(Math.sign(B.x - A.x), x0, 'trocou de lado');
  assert.equal(A.mglNeve, 0, 'gastou no pouso');
  const M2 = match('storm', 90), [A2, B2] = M2.fighters;
  neve(M2, A2, 30);
  const ev = steps(M2, 90, i => (i === 0 ? I.HEAVY | I.LEFT : 0), i => (i % 2 ? I.BLOCK : 0));
  assert.ok(ev.some(e => e.type === 'tech' && e.slot === 1), 'tech');
  assert.ok(!B2.mglBloco);
  assert.equal(A2.mglNeve, 30, 'nada gasto');
});

test('Recolher a Pedra: com Bloco perto ele volta à frente do monge; sem Bloco, o gancho puxa para 90', () => {
  const M = match('storm', 380), [A, B] = M.fighters;
  bloco(M, 200);
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev.some(e => e.type === 'mglRecolhe'));
  assert.ok(Math.abs(B.x - A.x) < 260, `voltou ${Math.abs(B.x - A.x)}`);
  assert.ok(!hits(ev).some(e => e.mv === 'SB'), 'o gancho fica mascarado');
  const M2 = match('storm', 200), [A2, B2] = M2.fighters;
  const ev2 = steps(M2, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(hits(ev2).some(e => e.mv === 'SB'));
  assert.ok(Math.abs(Math.abs(B2.x - A2.x) - 90) < 16, `${Math.abs(B2.x - A2.x)}`);
});

// ---------- simetria e determinismo ----------
test('o Bloco é igual com o monge no slot 0 ou no slot 1 (tacada, deslize, parede, degelo)', () => {
  const run = slot => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'ice', p2: slot ? 'ice' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], s = slot ? -1 : 1;
    A.x = -60 * s; B.x = 60 * s; A.face = s; B.face = -s;
    S.stepMatch(M, [0, 0]);
    assert.ok(mglComecaBloco(M, A, B, 160));
    const out = [];
    const fwd = slot ? I.LEFT : I.RIGHT;
    for (let i = 0; i < 220; i++) {
      const bits = i === 2 ? I.HEAVY | fwd : i > 30 && i < 90 ? fwd : i === 120 ? I.LIGHT : 0;
      S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
      out.push([Math.round(B.x * s * 100), B.hp, B.st, B.mglRachas, Math.round((B.mglVel || 0) * 100), A.mglNeve].join(':'));
    }
    return out;
  };
  assert.deepEqual(run(0), run(1));
});

test('a parede é igual nos dois slots: batida, estilhaço pela parede e KO pela parede', () => {
  const run = (slot, hp) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'ice', p2: slot ? 'ice' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], s = slot ? -1 : 1;
    A.x = 500 * s; B.x = 760 * s; A.face = s; B.face = -s;
    S.stepMatch(M, [0, 0]);
    assert.ok(mglComecaBloco(M, A, B, 200));
    B.mglRachas = 2; B.mglVel = 900; B.mglDir = s; B.hp = hp;
    const out = [];
    for (let i = 0; i < 90; i++) { S.stepMatch(M, [0, 0]); out.push([Math.round(B.x * s * 100), Math.round(B.y * 100), B.hp, B.st, B.sf, M.phase].join(':')); }
    return out;
  };
  assert.deepEqual(run(0, 900), run(1, 900));
  assert.deepEqual(run(0, 20), run(1, 20));
});

function trace(p1, p2, seed) {
  const out = [];
  const r = playMatch(S, { p1, p2, seed, onFrame: M => { for (const F of M.fighters) out.push(Math.round(F.x), F.mglNeve || 0, F.mglBloco || 0); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma luta, com o monge no slot 0 e no slot 1', () => {
  const a = trace('ice', 'tide', 21), b = trace('ice', 'tide', 21);
  assert.equal(a.r.frames, b.r.frames); assert.deepEqual(a.r.wins, b.r.wins); assert.deepEqual(a.out, b.out);
  const c = trace('kane', 'ice', 22), d = trace('kane', 'ice', 22);
  assert.equal(c.r.frames, d.r.frames); assert.deepEqual(c.out, d.out);
});

test('espelho: gelo contra gelo, cada um congela o outro pelas mesmas regras', () => {
  const r = playMatch(S, { p1: 'ice', p2: 'ice', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  const M = S.createMatch({ p1: 'ice', p2: 'ice', seed: 3, skipIntro: true }), [A, B] = M.fighters;
  A.x = -60; B.x = 60;
  S.stepMatch(M, [0, 0]);
  assert.ok(mglComecaBloco(M, B, A, 80), 'o slot 1 congela o slot 0');
  const ev = steps(M, 30, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(ev.some(e => e.type === 'mglTacada' && e.slot === 1));
  assert.ok(A.x < -100, 'o slot 0 deslizou para longe');
});

// ---------- combos e supremo ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first) {
  const M = S.createMatch({ p1: 'ice', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let seen = false, n = 0, end = 0, x0 = 0;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
    if (A.mv === FIN[first] && !seen) { seen = true; end = i + 70; x0 = Math.sign(B.x - A.x); }
    if (seen && i <= end) n += M.events.filter(e => e.type === 'hit' && e.slot === 0).length;
  }
  return { seen, n, flipped: Math.sign(B.x - A.x) !== x0 };
}
test('os dez combos fluidos encadeiam 3+ acertos contra storm e kane, a 90 e 110; ninguém troca de lado no LCB', () => {
  const fails = [];
  for (const p2 of ['storm', 'kane']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = fluid(p2, dist, first);
    if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
    if (first === 'LB' && r.flipped) fails.push(`${p2} ${dist} LCB trocou de lado`);
  }
  assert.deepEqual(fails, []);
  for (const first in FIN) {
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    const last = FIN[first] === 'LCU' ? S.PROJ.mglPlaca.hit : mv.hits[mv.hits.length - 1];
    assert.ok(last.big >= 2, `${FIN[first]}: o último golpe pesa`);
  }
});

test('combos fluidos: dano total nas faixas da referência (leve 110–135, chute 125–150; a placa conta no LCU)', () => {
  for (const first in FIN) {
    const id = FIN[first], mv = C.moves[id];
    const total = mv.hits.reduce((a, h) => a + h.dmg, 0) + (id === 'LCU' ? S.PROJ.mglPlaca.hit.dmg : 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${id}: ${total}`);
  }
});

test('supremo: barra cheia, cinemática completa, 280 de dano e o rival sai em degelo', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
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
  assert.ok(3000 - B.hp >= 260);
  assert.equal(ev.filter(e => e.type === 'cineHit').map(e => e.dmg).join(','), '28,36,34,18,20,22,24');
  assert.ok(ev.some(e => e.type === 'superFlash'));
  assert.equal(C.moves.X.freeze, 40);
  assert.ok(!B.mglBloco && B.mglDegeloT > 250);
  // começar com o rival no Bloco: o Bloco não sobra
  const M2 = match('storm', 160), [A2, B2] = M2.fighters;
  A2.meter = 100; bloco(M2, 200);
  let c2 = false;
  for (let i = 0; i < 700; i++) { S.stepMatch(M2, [i === 0 ? I.SUPER : 0, 0]); if (M2.cine) c2 = true; if (c2 && !M2.cine) break; }
  assert.ok(c2 && !B2.mglBloco);
  const M3 = match('storm', 220);
  steps(M3, 60, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M3.cine, 'sem barra, nada');
});

// ---------- IA ----------
test('a IA usa a mecânica: enche a pá, congela, joga com o Bloco e usa os especiais', () => {
  const seen = {};
  for (let k = 0; k < 12; k++) {
    playMatch(S, {
      p1: 'ice', p2: ['storm', 'kane', 'tide', 'koi', 'reaper', 'lava', 'ninja', 'capoeira', 'dream', 'crab', 'holy', 'pulsar'][k], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'defensive', seed: 5 + k * 7,
      onFrame: M => { for (const e of M.events) { const n = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type; if (/^(mgl|mv:)/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen['mv:SD'] > 0, 'encheu a pá');
  assert.ok(seen.mglFreeze > 0, 'congelou');
  assert.ok(seen.mglTacada > 0, 'tacada');
});

// a Pedra e Pá aparece contra a CPU: no nível normal, com sementes fixas (a fórmula do tools/equilibrio.mjs) e os dois
// lados, a IA forma Blocos, passa boa parte da luta com um punhado na pá e joga com o Bloco (tacada, parede, estilhaço).
// No laço inteiro IA x elenco (1568 partidas) deu 0,7 Bloco por partida e punhado em 22% do tempo; antes da IA nova,
// 0,19 e 5%. Aqui o piso fica abaixo disso, pela amostra pequena.
test('a IA usa a Pedra e Pá contra a CPU: Blocos, punhado na pá e jogo com o Bloco (sementes fixas, nível normal)', () => {
  const styles = ['aggressive', 'defensive', 'chaotic'];
  const n = { partidas: 0, blocos: 0, luta: 0, punhado: 0, tacadas: 0, parede: 0, estilhaco: 0 };
  for (const o of ['storm', 'reaper', 'tide', 'koi', 'kane']) {
    for (const side of [0, 1]) {
      for (let k = 0; k < 4; k++) {
        const p1 = side ? o : 'ice', p2 = side ? 'ice' : o;
        playMatch(S, {
          p1, p2, s1: styles[k % 3], s2: styles[(k + 1) % 3], l1: 'normal', l2: 'normal', seed: 300 + k * 17 + p1.length * 5 + p2.length * 3,
          onFrame: M => {
            if (M.phase === 'fight' && !M.cine) { n.luta++; if (M.fighters[side].mglNeve >= 30) n.punhado++; }
            for (const e of M.events) {
              if (e.slot !== side) continue;
              if (e.type === 'mglFreeze') n.blocos++;
              if (e.type === 'mglTacada') n.tacadas++;
              if (e.type === 'mglWall') n.parede++;
              if (e.type === 'mglShatter') n.estilhaco++;
            }
          },
        });
        n.partidas++;
      }
    }
  }
  const resumo = JSON.stringify(n);
  assert.ok(n.blocos / n.partidas >= 0.45, `Blocos por partida ${resumo}`);
  assert.ok(n.punhado / n.luta >= 0.15, `punhado no tempo de luta ${resumo}`);
  assert.ok(n.tacadas >= n.blocos, `ao menos uma tacada por Bloco ${resumo}`);
  assert.ok(n.parede > 0 && n.estilhaco > 0, `parede e estilhaço ${resumo}`);
});

test('IA nível 4 e 8: partidas inteiras sem travar e sem valor não finito', () => {
  for (const lv of [4, 8]) {
    const M = S.createMatch({ p1: 'ice', p2: 'storm', seed: 40 + lv });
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
const MOVE_SRC = ['ice', 'ice-special', 'ice-plus', 'ice-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
// (o esboço fx/ice-extra.js vazio saiu na integração da versão final)
const FX_SRC = ['ice', 'ice-combo', 'ice-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['ice-rig', 'ice', 'ice-motion', 'ice-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-ice.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(mgl\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of ['mglScrape', 'mglTok', 'mglCrunch', 'mglPack', 'mglStone', 'mglGlide', 'mglFreeze', 'mglCrack', 'mglKnock', 'mglShatter', 'mglThaw', 'mglTinkle', 'mglBreath', 'mglXBell', 'mglXGlide', 'mglXScrape', 'mglXTap', 'mglXBurst']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(mgl\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(mgl\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(mgl\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(mgl\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.mglInverno = {')), /'(mglX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC) || new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(mgl\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['mglPedra', 'mglPo', 'mglPlaca', 'mglTranco']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  assert.ok(/Kairos\.defineKind\('mgl\w+'/.test(FX_SRC), 'forma própria do Kairos');
  const anims = uniq(read('src/fighters/draw-ice-motion.js'), /anim: '([\w.]+)'/g).concat(['mglRise', 'mglApex', 'mglFall', 'mglBrake', 'mglAlert', 'mglReady', 'mglScrape', 'mglWalk', 'mglNoT', 'mglTacada']);
  for (const n of anims) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
  // nada do kit antigo
  for (const old of ['iceWall', 'iceLance', 'iceShards', 'iceSpikes', 'ICE_FX', 'icFit', 'icPoses']) assert.ok(!(MOVE_SRC + FX_SRC + read('src/fighters/ice.js')).includes(old), old);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/ice.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('mgl'));
  assert.ok(names.length >= 19, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 e o boneco da seleção ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${FINAL_IDS.filter(x => x !== 'ice').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...finalFiles('ice'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, drawFighter, NP, IN, PX,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'ice-view.js' });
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
    for (const r of [ex.cordF, ex.cordB, ex.malaA, ex.malaB, ...ex.pingentes]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
    for (const m of ex.montes) assert.ok(Number.isFinite(m.x) && Number.isFinite(m.v), `${label}: neve`);
    assert.ok(Number.isFinite(ex.gorro.x) && Number.isFinite(ex.gorro.y), `${label}: gorro`);
  }
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano ${cl.cfg.mgl}`);
}
// contexto de desenho falso
function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, { get: (o, k) => (k in o ? o[k] : /Gradient$/.test(k) ? () => grad : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira contra a IA (com Bloco e supremo)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.ice, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'ice', p2: 'storm', seed: 9 });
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
    const M = K.createMatch({ p1: 'ice', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.ice.moves[id], A = K.CHARS.ice.anims[mv.animId], ref = new Float32Array(K.NP);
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
    assert.ok(actives >= Math.min(mv.a, 4), `${id}: ativos não vistos (${actives})`);
  });
}

test('o boneco da seleção (sem F.ib, sem M) desenha sem erro, com dois montes fixos de neve', () => {
  const K = viewCtx();
  const F = { char: 'ice', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), g = fakeCtx();
  for (let i = 0; i < 240; i++) {
    if (i === 60) { F.anim = 'victory'; F.af = 0; F.aseq++; }
    if (F.anim !== 'idle') F.af++;
    view.step(F, false);
    K.drawFighter(g, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null });
    finite(view, `boneco ${i}`);
  }
  assert.equal(view.extra.montes.filter(m => m.on > 0.5).length, 2);
});
