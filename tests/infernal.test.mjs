// Testes do Carcereiro do Inferno (porte 4.5): identidade, os 49 golpes, a Pena (prender, cumprir, teto, puxão e Tranco,
// ricochete, lances, Recolher, Trancar e a chave caída, Içar), os dez combos fluidos, o supremo Prisão Perpétua, round
// novo, espelho, determinismo e simetria nos dois slots, a IA, os nomes que ninguém confere, a pureza da simulação, os
// sons e a vista 4.5 (com o Puppet da seleção). Rival: tide, koi ou kane. Rodar: node --test tests/infernal.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPorte, porteFiles, PORTE_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('infernal');
const I = S.IN;
const C = S.CHARS.infernal;
const sim = name => C.onTick.constructor(`return ${name}`)();
const crcArrest = sim('crcArrest'), crcTryLock = sim('crcTryLock');

function match(p2 = 'tide', dist = 200, p1 = 'infernal', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 3, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({ at: i }, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const has = (ev, type) => ev.some(e => e.type === type);
// fecha o grilhão pela mesma função da simulação, deixando a Pena no valor pedido
function prende(M, A, B, pena = 1) {
  A.crcPena = pena - 1; A.crcAct = 0;
  B.boundT = 600; B.boundBy = A.slot; B.boundLen = 300;
  crcArrest(M, A, B);
  S.stepMatch(M, A.slot === 0 ? [0, 0] : [0, 0]);
}
const bound = (A, B) => B.boundT > 0 && B.boundBy === A.slot && !!A.crcAct;
const keysOnFloor = (M, A) => M.projectiles.filter(P => !P.dead && P.owner === A.slot && P.type === 'crcKey').length;

// ---------- identidade ----------
test('identidade: motor 4.5, 49 golpes (mais as cinco variantes ocultas), frases, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Carcereiro do Inferno'); assert.equal(C.short, 'INFERNO'); assert.equal(C.glyph, '獄');
  const visible = Object.keys(C.moves).filter(id => !C.moves[id].hidden);
  assert.equal(visible.length, 49);
  assert.deepEqual(Object.keys(C.moves).filter(id => C.moves[id].hidden).sort(), ['SBR', 'SDR', 'SFR', 'SNR', 'SUR']);
  for (const id in C.moves) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X', 'SNR', 'SFR', 'SDR', 'SUR', 'SBR']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem frase`);
  assert.doesNotMatch(C.desc, /motor/i);
  const st = C.stats;
  assert.deepEqual([st.hp, st.walkF, st.walkB, st.run, st.dashV, st.dashF, st.bdashV, st.jumpV, st.jump2V, st.gravity, st.fallMax, st.maxJumps, st.airDashes, st.weight],
    [1010, 232, 196, 555, 900, 17, 780, 1280, 960, 3450, 1650, 2, 0, 1.2]);
  assert.equal(C.R.weapon, 'chains'); assert.equal(C.rig.scale, 1.06); assert.equal(C.rig.lw, 17); assert.equal(C.rig.tw, 21); assert.equal(C.rig.hr, 21);
  assert.equal(C.look.accent, '#c79a3a'); assert.equal(C.look.glowRGB, '226,190,110'); assert.equal(C.look.smearRGB, '120,110,104');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.crc).join(' '), 'strip:strapA strip:strapB waist:skirt strip:apron');
  assert.equal(C.look.chains.hook.links, 18); assert.equal(C.look.chains.ball.links, 12);
  const rig = fs.readFileSync(new URL('../src/fighters/draw-infernal-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /CRC_CHAIN_N = 28\b/, 'grilhão: 28 nós');
  assert.match(rig, /new PhysRope\(CRC_CHAIN_N,/); assert.match(rig, /new PhysRope\(CRC_KEYRING_N,/); assert.match(rig, /new PhysRope\(CRC_COLLAR_N,/); assert.match(rig, /new PhysRope\(CRC_LAMP_N,/);
  assert.match(rig, /new OrbitSwarm\(CRC_MOTH_N,/); assert.match(rig, /CRC_MOTH_N = 5\b/);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-infernal-motion.js', import.meta.url), 'utf8'), /defineMotion\('infernal', \{/);
  // vizinhos: nenhum texto do jogo usa as palavras dos outros (Constantino, Magistrada, Kane, Punhos de Lava, Ceifador)
  const texts = [C.desc, ...Object.values(C.moves).flatMap(m => [m.name, m.desc || ''])].join(' | ');
  assert.doesNotMatch(texts, /d[ií]vida|cobra[rn]?\b|pagar|pacto|senten[çc]a|\bauto\b|multa|\blei\b|execu[çc][ãa]o|alvar[áa]|brasa|bronze|\bsino|moinho/i);
});

// ---------- cada golpe sai e acerta ----------
const FINS = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']);
const DIST = { SN: 400, SF: 170, SD: 240, SU: 90, SB: 120, HF: 240, H: 180, HU: 150, HD: 100, HB: 110, JS: 260, JSD: 40, X: 400, KD: 170, JHD: 60, JKD: 40, JLD: 80, JH: 110, JK: 90, JL: 100, KB: 80 };
const AIR_Y = { JL: -100, JK: -110 };
test('os 49: cada golpe de base, de direção, aéreo e especial sai e acerta o rival parado', () => {
  const fails = [];
  for (const id of Object.keys(C.moves)) {
    if (FINS.has(id) || C.moves[id].hidden) continue;
    const M = match('tide', DIST[id] || 100), [A] = M.fighters;
    if (C.moves[id].air) { A.st = 'air'; A.anim = 'fall'; A.y = AIR_Y[id] || -160; A.vy = 0; A.jumps = 1; }
    if (id === 'X') A.meter = 100;
    S.startMoveForTest(M, A, id);
    const ev = steps(M, 90);
    if (!hits(ev).length && !has(ev, 'cineHit')) fails.push(id);
  }
  assert.deepEqual(fails, []);
});
test('as cinco variantes com preso trocam no quadro 1 e acertam; sem preso sai o golpe de base', () => {
  for (const [bits, base, alt] of [[I.SPECIAL, 'SN', 'SNR'], [I.SPECIAL | I.RIGHT, 'SF', 'SFR'], [I.SPECIAL | I.DOWN, 'SD', 'SDR'], [I.SPECIAL | I.UP, 'SU', 'SUR'], [I.SPECIAL | I.LEFT, 'SB', 'SBR']]) {
    const M = match('tide', 280), [A, B] = M.fighters;
    prende(M, A, B, 2);
    const ev = steps(M, 60, i => (i === 0 ? bits : 0));
    assert.ok(ev.some(e => e.type === 'move' && e.id === alt), `${alt} saiu`);
    if (alt !== 'SNR') assert.ok(hits(ev).some(e => e.mv === alt), `${alt} acertou`);
    const M2 = match('tide', 280), ev2 = steps(M2, 30, i => (i === 0 ? bits : 0));
    assert.ok(ev2.some(e => e.type === 'move' && e.id === base) && !ev2.some(e => e.type === 'move' && e.id === alt), `${base} sem preso`);
  }
});

// ---------- a Pena ----------
test('Pena: começa em 0 com três chaves; cada prisão lavra um ano (teto 5), encurta a corrente e dá o prazo', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  assert.equal(A.crcPena, 0); assert.equal(A.crcKeys, 3); assert.ok(!A.crcAct);
  const lens = [], prazos = [];
  for (let k = 1; k <= 6; k++) {
    B.boundT = 600; B.boundBy = 0; B.boundLen = 300; A.crcAct = 0;
    crcArrest(M, A, B);
    lens.push(A.crcLen); prazos.push(A.crcPrazo);
    assert.equal(A.crcPena, Math.min(5, k));
  }
  assert.deepEqual(lens, [300, 268, 236, 204, 172, 172]);
  assert.deepEqual(prazos, [168, 186, 204, 222, 240, 240]);
});
test('prender de verdade: o Gancho fisga a 420, traz e fecha o grilhão; bloqueado não prende; preso de novo só devolve 40 de prazo', () => {
  const M = match('tide', 420), [A, B] = M.fighters;
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(hits(ev).some(e => e.mv === 'crcHook' && e.dmg === 30), 'fisgou');
  assert.ok(has(ev, 'crcBind') && bound(A, B)); assert.equal(A.crcPena, 1);
  assert.ok(Math.abs(B.x - A.x) < 200, `trouxe (${Math.abs(B.x - A.x)})`);
  assert.ok(M.projectiles.some(P => P.type === 'crcWard'), 'gerente da prisão');
  // o gerente não parece projétil chegando para a IA do rival (ai.js ignora projétil inativo com mais de 30 quadros)
  const PR = sim('PROJ');
  for (const P of M.projectiles.filter(q => q.type === 'crcWard')) assert.ok(!PR.crcWard.active(P) && P.t > 30, `gerente visível para a IA (t ${P.t})`);
  // de novo: só prazo
  A.crcPrazo = 50; B.boundT = 600; crcArrest(M, A, B);
  assert.equal(A.crcPena, 1); assert.equal(A.crcPrazo, 90);
  const M2 = match('tide', 380), [A2, B2] = M2.fighters;
  const ev2 = steps(M2, 60, i => (i === 0 ? I.SPECIAL : 0), I.BLOCK);
  assert.ok(has(ev2, 'block') && !has(ev2, 'crcBind') && B2.boundT === 0 && A2.crcPena === 0, 'bloqueado não prende');
});
test('sem teleporte: prender a 420 com Pena 5 nasce com a corrente do tamanho da distância e recolhe 20 por quadro', () => {
  const M = match('tide', 420), [A, B] = M.fighters;
  A.crcPena = 4; B.boundT = 600; B.boundBy = 0; B.boundLen = 300;
  const x0 = B.x;
  crcArrest(M, A, B);
  assert.equal(A.crcPena, 5); assert.equal(A.crcLen, 172); assert.equal(B.boundLen, 420); assert.equal(B.x, x0);
  let prev = Math.abs(B.x - A.x);
  for (let i = 0; i < 20; i++) { steps(M, 1); const d = Math.abs(B.x - A.x); assert.ok(prev - d <= 20.01, `passo ${prev - d}`); prev = d; }
  assert.equal(B.boundLen, 172); assert.ok(Math.abs(B.x - A.x) <= 172.01);
});
test('cumprir: o prazo só anda com o preso livre ou defendendo, longe do fim da corrente e sem puxar; no zero sai um ano', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  prende(M, A, B, 2);
  // na ponta da corrente o prazo não anda: o preso tem de ficar perto
  steps(M, 6); const tip = A.crcPrazo; steps(M, 10); assert.equal(A.crcPrazo, tip, 'na ponta da corrente');
  B.x = A.x + 220;
  const p0 = A.crcPrazo;
  steps(M, 30); assert.equal(A.crcPrazo, p0 - 30, 'parado');
  steps(M, 20, 0, I.BLOCK); assert.equal(A.crcPrazo, p0 - 50, 'defendendo');
  // atacando, o prazo pára
  const p1 = A.crcPrazo; steps(M, 1, 0, I.LIGHT); const mid = A.crcPrazo; steps(M, 8); assert.ok(B.st === 'attack' && A.crcPrazo === mid && p1 - mid <= 2, 'atacando');
  steps(M, 60);
  const ev = steps(M, 260);
  assert.ok(has(ev, 'crcServed'), 'pena cumprida'); assert.equal(A.crcPena, 1); assert.equal(B.boundT, 0); assert.ok(!A.crcAct);
  // puxando, não anda
  const M2 = match('tide', 300), [A2, B2] = M2.fighters;
  prende(M2, A2, B2, 1);
  const q0 = A2.crcPrazo; steps(M2, 20, 0, I.RIGHT);
  assert.ok(A2.crcPuxouT > 0 && A2.crcPrazo >= q0 - 1, `puxando o prazo pára (${q0 - A2.crcPrazo})`);
});
test('teto: toda prisão acaba em 480 quadros (600 trancada) sem tirar ano', () => {
  for (const lock of [false, true]) {
    const M = match('tide', 300), [A, B] = M.fighters;
    prende(M, A, B, 3);
    if (lock) assert.ok(crcTryLock(M, A, B));
    // o preso puxa de vez em quando: o prazo nunca chega ao fim
    let end = -1;
    for (let i = 0; i < 700 && end < 0; i++) { A.crcPrazo = 200; A.crcTens = 0; steps(M, 1); if (!bound(A, B)) end = i; }
    assert.ok(Math.abs(end - (lock ? 600 : 480)) <= 3, `acabou em ${end}`);
    assert.equal(A.crcPena, 3); assert.equal(A.crcKeys, 3, 'a chave volta ao aro');
  }
});
test('fugir é puxar: andando, correndo e pulando para longe dá Tranco; se é ele quem recua, nada', () => {
  const run = (bitsB, n = 80) => {
    const M = match('tide', 300), [A, B] = M.fighters;
    prende(M, A, B, 2);
    A.hitMask = 5; A.connected = false; A.confirmed = false;
    const hp0 = B.hp, ev = steps(M, n, 0, bitsB), tr = ev.find(e => e.type === 'crcTranco');
    return { M, A, B, ev, at: tr ? tr.at : -1, dmg: hp0 - B.hp };
  };
  const walk = run(I.RIGHT);
  assert.ok(walk.at > 30 && walk.at <= 46, `andando: tranco em ${walk.at}`);
  assert.equal(walk.dmg, 12 + 4 * 2, 'dano do Tranco, sem escala');
  assert.equal(walk.A.hitMask, 5); assert.equal(walk.A.connected, false); assert.equal(walk.A.confirmed, false);
  assert.ok(walk.ev.some(e => e.type === 'crcPull') && Math.abs(walk.B.x - walk.A.x) < 268, 'trouxe o preso de volta');
  const dash = run(i => (i === 0 || i === 3 || i > 3 ? I.RIGHT : 0));
  assert.ok(dash.at > 0 && dash.at <= 46, `correndo: tranco em ${dash.at}`);
  const jump = run(i => I.RIGHT | (i % 34 === 0 ? I.UP : 0), 90);
  assert.ok(jump.at > 0 && jump.at <= 60, `pulando: tranco em ${jump.at}`);
  // ele recua e arrasta o preso parado: nem tensão, nem "puxou", nem Tranco
  const M = match('tide', 300), [A, B] = M.fighters;
  prende(M, A, B, 2);
  const x0 = B.x, ev = steps(M, 80, I.LEFT, 0);
  assert.ok(!has(ev, 'crcTranco') && !has(ev, 'crcPull')); assert.equal(A.crcTens, 0); assert.equal(A.crcPuxouT, 0);
  assert.ok(B.x < x0 - 60, 'o preso foi arrastado'); assert.ok(Math.abs(B.x - A.x) <= B.boundLen + 0.01);
});
test('ricochete: o arremessado bate no fim da corrente e volta, uma vez por combo', () => {
  const M = match('tide', 290), [A, B] = M.fighters;
  prende(M, A, B, 1);
  const fly = () => { B.st = 'juggle'; B.sf = 0; B.anim = 'airHit'; B.stunT = 200; B.y = -90; B.vy = -200; B.vx = 800; };
  fly();
  const ev = steps(M, 6);
  assert.equal(ev.filter(e => e.type === 'crcRico').length, 1); assert.ok(B.vx <= -360, `voltou (${B.vx})`);
  fly();
  assert.ok(!has(steps(M, 6), 'crcRico'), 'só uma vez por combo');
});
test('lances: bloqueáveis se ele recuou, sem defesa se o preso puxou; gastam um ano (trancado não) e acabam a prisão', () => {
  // o preso defende e não puxou: o Puxão é bloqueado; a prisão acaba e o ano sai do mesmo jeito (a ficha: todo lance
  // gasta um ano; defender bem não pode dar Pena ao carcereiro)
  let M = match('tide', 280), [A, B] = M.fighters;
  prende(M, A, B, 2);
  steps(M, 30, I.LEFT, I.BLOCK);
  let ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'move' && e.id === 'SBR') && has(ev, 'block') && !hits(ev).length, 'bloqueado');
  assert.equal(B.boundT, 0); assert.equal(A.crcPena, 1, 'o lance bloqueado gasta o ano');
  assert.ok(ev.some(e => e.type === 'crcPena' && e.d === -1) && ev.some(e => e.type === 'crcFree' && e.why === 'lance'));
  // bloqueado e trancado: acaba a prisão, a chave volta ao aro e o ano fica
  M = match('tide', 280); [A, B] = M.fighters;
  prende(M, A, B, 2); assert.ok(crcTryLock(M, A, B));
  steps(M, 30, I.LEFT, I.BLOCK);
  ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), I.BLOCK);
  assert.ok(has(ev, 'block') && !hits(ev).length, 'bloqueado trancado');
  assert.equal(B.boundT, 0); assert.equal(A.crcPena, 2, 'trancado não gasta'); assert.equal(A.crcKeys, 3); assert.equal(A.crcLock, 0);
  // o preso puxou: passa da guarda, soma 8 por ano, traz, gasta um ano
  M = match('tide', 300); [A, B] = M.fighters;
  prende(M, A, B, 2);
  steps(M, 12, 0, I.RIGHT);
  assert.ok(A.crcPuxouT > 0);
  const hp0 = B.hp;
  ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), I.BLOCK);
  const h = hits(ev).find(e => e.mv === 'SBR');
  assert.ok(h, 'sem defesa'); assert.equal(h.dmg, 26 + 8 * 2); assert.equal(hp0 - B.hp, h.dmg);
  assert.equal(A.crcPena, 1); assert.equal(B.boundT, 0); assert.ok(Math.abs(B.x - A.x) < 150, 'trouxe');
  // o lance do preso que puxou sai 6 quadros antes
  assert.ok(h.at <= 12 && C.moves.SBR.s === 16, `quadro do acerto ${h.at}`);
  // trancado: o lance não gasta ano e a chave volta ao aro
  M = match('tide', 280); [A, B] = M.fighters;
  prende(M, A, B, 3); assert.ok(crcTryLock(M, A, B)); assert.equal(A.crcKeys, 2);
  ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(hits(ev).some(e => e.mv === 'SDR' && e.dmg === 30 + 9 * 3)); assert.equal(A.crcPena, 3); assert.equal(A.crcKeys, 3);
  // Perpétua: o lance sai com big 2
  M = match('tide', 200); [A, B] = M.fighters; prende(M, A, B, 5);
  assert.equal(C.modHit(M, A, B, C.moves.SBR.hits[0]).big, 2);
});
test('Recolher: tira 56 da corrente (mínimo 116) e não vale como puxão', () => {
  const M = match('tide', 200), [A, B] = M.fighters;
  prende(M, A, B, 1);
  const ev = steps(M, 34, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(has(ev, 'crcReel')); assert.equal(A.crcLen, 244); assert.equal(A.crcTens, 0); assert.equal(A.crcPuxouT, 0); assert.ok(bound(A, B));
  for (let k = 0; k < 4; k++) steps(M, 34, i => (i === 0 ? I.SPECIAL : 0));
  assert.equal(A.crcLen, 116); assert.ok(B.boundLen <= 200);
});
test('Trancar (↓ pesado): no quadro 12 gira uma chave, o prazo recomeça + 60 e cumprir não tira ano; uma vez por prisão', () => {
  const M = match('tide', 260), [A, B] = M.fighters;
  prende(M, A, B, 2);
  A.crcPrazo = 20;
  const ev = steps(M, 14, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(has(ev, 'crcLock')); assert.equal(A.crcLock, 1); assert.equal(A.crcKeys, 2);
  assert.ok(A.crcPrazo >= 150 + 36 + 60 - 4, `prazo ${A.crcPrazo}`);
  assert.equal(C.moves.HD.cd, 90);
  assert.ok(!crcTryLock(M, A, B), 'uma vez por prisão');
  A.crcPrazo = 3;
  const ev2 = steps(M, 60);
  assert.ok(has(ev2, 'crcServed')); assert.equal(A.crcPena, 2, 'o ano não sai'); assert.equal(A.crcKeys, 3);
  // sem preso, não gasta chave
  const M2 = match('tide', 120), A2 = M2.fighters[0];
  steps(M2, 40, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(A2.crcKeys, 3); assert.equal(A2.crcLock, 0);
});
test('chave caída: cai sempre que o grilhão solta porque ELE saiu do ar; só ele recolhe; derrete e volta ao aro', () => {
  for (const st of ['hitstun', 'juggle', 'down', 'grabbed', 'parried', 'gbreak', 'frozen']) {
    const M = match('tide', 260), [A, B] = M.fighters;
    prende(M, A, B, 2); assert.ok(crcTryLock(M, A, B));
    A.st = st; A.sf = 0; A.stunT = 12; A.frozenT = 12; A.mv = null; if (st === 'juggle') { A.y = -40; A.vy = 0; }
    const ev = steps(M, 3);
    assert.ok(has(ev, 'crcKeyDrop'), `${st}: a chave cai`);
    assert.equal(keysOnFloor(M, A), 1, st); assert.equal(A.crcKeys, 2, st); assert.equal(A.crcLock, 0, st); assert.equal(B.boundT, 0, st);
  }
  const M = match('tide', 260), [A, B] = M.fighters;
  prende(M, A, B, 2); crcTryLock(M, A, B);
  A.st = 'hitstun'; A.sf = 0; A.stunT = 6; A.x = -130;
  steps(M, 10);
  const key = M.projectiles.find(P => P.type === 'crcKey');
  assert.ok(key && Math.abs(key.gx - A.x) < 12);
  assert.ok(key.t > 30 && !sim('PROJ').crcKey.active(key), 'a chave caída não parece projétil chegando para a IA');
  // o rival passa por cima: a chave fica
  A.x = -360; B.x = key.gx; steps(M, 20);
  assert.equal(keysOnFloor(M, A), 1); assert.equal(A.crcKeys, 2);
  // ele volta e recolhe
  B.x = 300; A.x = key.gx - 20;
  const ev = steps(M, 20);
  assert.ok(ev.some(e => e.type === 'crcKeyPick' && !e.melt)); assert.equal(A.crcKeys, 3); assert.equal(keysOnFloor(M, A), 0);
  // sem coleta, derrete em 300 quadros e volta ao aro
  const M2 = match('tide', 260), [A2, B2] = M2.fighters;
  prende(M2, A2, B2, 2); crcTryLock(M2, A2, B2);
  A2.st = 'hitstun'; A2.sf = 0; A2.stunT = 6; steps(M2, 4); A2.x = -700;
  const ev2 = steps(M2, 310);
  assert.ok(ev2.some(e => e.type === 'crcKeyPick' && e.melt)); assert.equal(A2.crcKeys, 3); assert.equal(keysOnFloor(M2, A2), 0);
});
test('a chave caída some na cinemática e volta ao aro; o supremo acaba a prisão e devolve a chave da fechadura', () => {
  const M = match('tide', 300), [A, B] = M.fighters;
  prende(M, A, B, 2); crcTryLock(M, A, B);
  A.st = 'hitstun'; A.sf = 0; A.stunT = 4; steps(M, 8); A.x = 0; B.x = 300;
  assert.equal(keysOnFloor(M, A), 1);
  A.meter = 100; B.hp = B.hpMax = 3000;
  let cine = false;
  for (let i = 0; i < 500; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    // a cinemática apaga projéteis sem evento (cine.js): a chave some do chão
    if (M.cine && !cine) { cine = true; M.projectiles = M.projectiles.filter(P => P.type !== 'crcKey'); }
    if (cine && !M.cine) break;
  }
  assert.ok(cine); steps(M, 3);
  assert.equal(keysOnFloor(M, A), 0); assert.equal(A.crcKeys, 3, 'a rede de segurança devolve a chave ao aro');
  const M2 = match('tide', 300), [A2, B2] = M2.fighters;
  prende(M2, A2, B2, 4); crcTryLock(M2, A2, B2);
  A2.meter = 100; B2.hp = B2.hpMax = 3000;
  let c2 = false;
  for (let i = 0; i < 500; i++) { S.stepMatch(M2, [i === 0 ? I.SUPER : 0, 0]); if (M2.cine) c2 = true; if (c2 && !M2.cine) break; }
  assert.ok(c2); steps(M2, 3);
  assert.equal(A2.crcKeys, 3); assert.equal(A2.crcLock, 0); assert.equal(A2.crcPena, 0); assert.equal(B2.boundT, 0); assert.ok(!A2.crcAct);
});
test('Içar: o preso sobe pendurado a −170 por 40 + 8 por ano (teto 80); o primeiro acerto solta; igual nos dois slots', () => {
  const trace = slot => {
    const M = S.createMatch({ p1: slot ? 'tide' : 'infernal', p2: slot ? 'infernal' : 'tide', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    A.x = -120 * k; B.x = 120 * k; A.face = k; B.face = -k;
    S.stepMatch(M, [0, 0]);
    prende(M, A, B, 3);
    const out = [];
    for (let i = 0; i < 130; i++) {
      const bits = i === 0 ? I.SPECIAL | I.UP : 0;
      S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
      out.push([Math.round((B.x - A.x) * k * 100), Math.round(B.y * 100), B.st, A.crcHang, Math.round(B.hp)].join(','));
    }
    return { out, A, B, M };
  };
  const a = trace(0), b = trace(1);
  assert.deepEqual(a.out, b.out, 'mesma posição e mesmo tempo nos dois slots');
  assert.ok(a.out.some(s => s.split(',')[1] === '-17000' && s.split(',')[2] === 'juggle'), 'pendurado a −170');
  assert.equal(a.A.crcPena, 2, 'o lance gastou um ano');
  // duração e o primeiro acerto
  const M = match('tide', 240), [A, B] = M.fighters;
  prende(M, A, B, 3);
  const ev = steps(M, 24, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  const hang = ev.find(e => e.type === 'crcHang');
  assert.ok(hang); assert.equal(hang.t, 40 + 8 * 3);
  steps(M, 8); assert.equal(B.y, -170); steps(M, 18); assert.equal(B.y, -170); assert.ok(A.st !== 'attack', 'já livre, com o rival ainda pendurado');
  A.x = B.x - 90; const ev2 = steps(M, 20, i => (i === 0 ? I.HEAVY | I.UP : 0));
  assert.ok(hits(ev2).length, 'acertou o pendurado'); assert.equal(A.crcHang, 0, 'o primeiro acerto solta');
});

// ---------- combos fluidos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function runFluid(p2, dist, fin) {
  const [bit, d] = FIRST[fin], M = match(p2, dist), [A, B] = M.fighters;
  let seen = false, n = 0, wasBound = false;
  const side0 = Math.sign(B.x - A.x);
  for (let i = 0; i < 320; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : d;
    S.stepMatch(M, [A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0), 0]);
    if (A.mv === fin) seen = true;
    if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === fin).length;
    if (bound(A, B)) wasBound = true;
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { seen, n, flipped: Math.sign(B.x - A.x) !== side0, wasBound, A };
}
test('os dez combos fluidos encadeiam todos os acertos contra tide, koi e kane a 90 e 110', () => {
  const fails = [];
  for (const p2 of ['tide', 'koi', 'kane']) for (const dist of [90, 110]) for (const fin in FIRST) {
    const r = runFluid(p2, dist, fin), mv = C.moves[fin];
    if (!r.seen || r.n < mv.hits.length) fails.push(`${p2} ${dist} ${fin}: ${r.seen ? r.n + '/' + mv.hits.length : 'não saiu'}`);
  }
  assert.deepEqual(fails, []);
});
test('combos fluidos: dano nas faixas (leve 110–135, chute 125–150); só a Revista e o Gancho de Açougue prendem; a Troca de Guarda troca de lado', () => {
  for (const fin in FIRST) {
    const mv = C.moves[fin], total = mv.hits.reduce((s, h) => s + h.dmg, 0), [lo, hi] = fin[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${fin}: ${total}`);
    assert.ok(mv.multi && mv.cancel.includes('X'), fin);
    const last = mv.hits[mv.hits.length - 1];
    assert.ok(last.big >= (fin === 'LC' ? 1 : 2) && last.stop >= 9, `${fin}: fecho`);
    assert.equal(!!mv.hits.some(h => h.crcBind), fin === 'LC' || fin === 'KCU', `${fin}: prende?`);
    const r = runFluid('tide', 100, fin);
    assert.equal(r.wasBound, fin === 'LC' || fin === 'KCU', `${fin}: preso no fim`);
    if (fin === 'LC' || fin === 'KCU') assert.equal(r.A.crcPena, 1);
    if (fin === 'LCB') assert.ok(r.flipped, 'Troca de Guarda');
  }
});

// ---------- supremo ----------
function superRun(pena, o = {}) {
  const M = match('tide', o.dist || 300), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  if (o.bound) prende(M, A, B, pena); else A.crcPena = pena;
  if (o.fourth) B.comboHits = 3;
  let cine = false; const fx = new Set();
  for (let i = 0; i < 700; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, o.block ? I.BLOCK : 0]);
    if (M.cine) { cine = true; for (const e of M.events) if (e.type === 'cinefx') fx.add(e.name); }
    if (cine && !M.cine) break;
  }
  steps(M, 2);
  return { cine, dmg: 3000 - B.hp, A, B, M, fx };
}
test('supremo Prisão Perpétua: 274 fixos (≥ 260 com o gancho como quarto acerto), +10 por ano, e a Pena zera', () => {
  const base = superRun(0);
  assert.ok(base.cine, 'entrou na cinemática'); assert.equal(base.dmg, 274);
  for (const n of ['crcXHooked', 'crcXHaul', 'crcXGate', 'crcXLamp', 'crcXSuck', 'crcXTally', 'crcXLock', 'crcXSpit']) assert.ok(base.fx.has(n), `evento ${n}`);
  const fourth = superRun(0, { fourth: true });
  assert.ok(fourth.dmg >= 260, `quarto acerto: ${fourth.dmg}`);
  const three = superRun(3);
  assert.equal(three.dmg, 274 + 30); assert.equal(three.A.crcPena, 0);
  const full = superRun(5, { bound: true });
  assert.equal(full.dmg, 274 + 50); assert.equal(full.A.crcPena, 0); assert.equal(full.B.boundT, 0); assert.equal(full.A.crcTens, 0); assert.equal(full.A.crcKeys, 3);
  assert.equal(full.B.hideT, 0, 'o rival voltou a aparecer');
  // cuspido para trás do carcereiro (o outro lado)
  assert.ok(Number.isFinite(full.B.x) && Number.isFinite(full.B.vx));
  assert.equal(C.moves.X.super, true);
});
test('supremo com preso: o gancho corre pelo grilhão e não erra; bloqueável, a não ser que o preso tenha puxado', () => {
  // preso pulando longe do caminho reto: o gancho segue
  const M = match('tide', 280), [A, B] = M.fighters;
  prende(M, A, B, 2); A.meter = 100; B.hp = B.hpMax = 3000;
  let cine = false;
  for (let i = 0; i < 120 && !cine; i++) { S.stepMatch(M, [i === 0 ? I.SUPER : 0, i === 22 ? I.UP : 0]); if (M.cine) cine = true; }
  assert.ok(cine, 'pegou o preso no ar');
  assert.ok(!superRun(2, { bound: true, block: true }).cine, 'bloqueado');
  const M2 = match('tide', 300), [A2, B2] = M2.fighters;
  prende(M2, A2, B2, 2); A2.meter = 100; B2.hp = B2.hpMax = 3000;
  steps(M2, 10, 0, I.RIGHT);
  let c2 = false;
  for (let i = 0; i < 120 && !c2; i++) { S.stepMatch(M2, [i === 0 ? I.SUPER : 0, i < 18 ? I.RIGHT : I.BLOCK]); if (M2.cine) c2 = true; }
  assert.ok(c2, 'o preso que puxou não defende o gancho');
});

// ---------- round, espelho, determinismo, simetria ----------
test('round novo: Pena 0, três chaves, ninguém preso', () => {
  const M = S.createMatch({ p1: 'infernal', p2: 'tide', seed: 7 });
  const [A, B] = M.fighters, ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, forced = false;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    // no round 1, quando alguém passa da metade da vida, uma prisão trancada com Pena alta (fica pendurada até o round acabar)
    if (!forced && M.phase === 'fight' && M.round === 1 && !M.cine && A.crcPena !== undefined && A.hp > 0 && B.hp > 0 && Math.min(A.hp / A.hpMax, B.hp / B.hpMax) < 0.5) { forced = true; prende(M, A, B, 4); crcTryLock(M, A, B); }
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(A.crcPena, 0); assert.equal(A.crcKeys, 3); assert.ok(!A.crcAct); assert.equal(A.crcLock, 0); assert.equal(B.boundT, 0);
      checked++;
    }
  }
  assert.ok(forced, 'houve prisão no round 1'); assert.equal(checked, 1);
});
test('espelho carcereiro × carcereiro: cada um com a sua Pena e as suas chaves; os dois grilhões valem juntos', () => {
  const r = playMatch(S, { p1: 'infernal', p2: 'infernal', seed: 17 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.crcPena >= 0 && F.crcPena <= 5 && F.crcKeys >= 0 && F.crcKeys <= 3);
  const M = match('infernal', 260, 'infernal'), [A, B] = M.fighters;
  prende(M, A, B, 2);
  B.crcPena = 0; A.boundT = 600; A.boundBy = 1; A.boundLen = 300; crcArrest(M, B, A);
  steps(M, 20);
  assert.ok(bound(A, B) && bound(B, A), 'os dois presos um no outro');
  assert.equal(A.crcPena, 2); assert.equal(B.crcPena, 1);
  assert.equal(M.projectiles.filter(P => P.type === 'crcWard').length, 2);
});
function penaTrace(p1, p2, seed) {
  const out = [];
  const r = playMatch(S, { p1, p2, seed, onFrame: M => { for (const F of M.fighters) if (F.crcPena !== undefined) out.push(F.crcPena * 1e6 + Math.round((F.crcTens || 0) * 10) * 1000 + (F.crcPrazo || 0)); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma partida, nos dois lados', () => {
  const a = penaTrace('infernal', 'tide', 23), b = penaTrace('infernal', 'tide', 23);
  assert.equal(a.r.frames, b.r.frames); assert.deepEqual(a.r.wins, b.r.wins); assert.deepEqual(a.out, b.out);
  const c = penaTrace('koi', 'infernal', 29), d = penaTrace('koi', 'infernal', 29);
  assert.equal(c.r.frames, d.r.frames); assert.deepEqual(c.out, d.out);
});
test('simetria: a mesma partida roteirizada, espelhada, dá a mesma conta no slot 0 e no slot 1', () => {
  // gancho de longe, o preso puxa até o Tranco, Recolher, o preso puxa de novo, Puxão; depois prende no ar e tranca
  const simSlot = slot => {
    const M = S.createMatch({ p1: slot ? 'tide' : 'infernal', p2: slot ? 'infernal' : 'tide', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    A.x = -200 * k; B.x = 200 * k; A.face = k; B.face = -k;
    S.stepMatch(M, [0, 0]);
    const fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT, trace = [], seen = new Set();
    for (let i = 0; i < 700; i++) {
      let a = 0, b = 0;
      if (i === 0) a = I.SPECIAL;
      if (i >= 70 && i < 180) b = fwd;                         // o preso anda para longe: Tranco
      if (i === 200) a = I.SPECIAL;                            // Recolher
      if (i >= 240 && i < 262) b = fwd;                        // puxa de novo
      if (i === 258) a = I.SPECIAL | back;                     // Puxão sem defesa
      if (i === 320) a = I.SPECIAL;                            // gancho de novo
      if (i === 390) a = I.HEAVY | I.DOWN;                     // Trancar
      if (i === 540) a = I.SPECIAL | I.UP;                     // Içar
      if (i >= 620 && i < 660) a = back;                       // ele recua
      S.stepMatch(M, slot ? [b, a] : [a, b]);
      for (const e of M.events) if (/^crc/.test(e.type)) seen.add(e.type);
      trace.push([A.crcPena, A.crcPrazo, Math.round(A.crcTens * 10), A.crcPuxouT, A.crcKeys, A.crcLock, A.crcHang, Math.round(B.hp), Math.round((B.x - A.x) * k * 100), Math.round(B.y * 100), Math.round(B.boundLen), B.st].join(','));
    }
    return { trace, seen };
  };
  const a = simSlot(0), b = simSlot(1);
  for (const n of ['crcBind', 'crcTranco', 'crcReel', 'crcFree', 'crcLock', 'crcHang']) assert.ok(a.seen.has(n), `o roteiro passou por ${n}`);
  for (let i = 0; i < a.trace.length; i++) assert.equal(a.trace[i], b.trace[i], `quadro ${i}`);
});

test('simetria dos dez combos: no slot 0 e espelhado no slot 1, o rival tem o mesmo estado e a mesma vida a cada quadro', () => {
  // o crcPinTo e o crcStay seguram o rival no meio do passo do carcereiro: a conta tem que dar igual com ele nos dois slots
  const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
  const run = (slot, foe, dist, fin) => {
    const M = S.createMatch({ p1: slot ? foe : 'infernal', p2: slot ? 'infernal' : foe, seed: 5, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1, [bit, d] = FIRST[fin], tr = [];
    A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
    S.stepMatch(M, [0, 0]);
    let seen = false;
    for (let i = 0; i < 260; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
      S.stepMatch(M, slot ? [0, a] : [a, 0]);
      if (A.mv === fin) seen = true;
      tr.push([A.mv, A.mf, A.crcPena, A.crcKeys, B.st, Math.round(B.hp * 100), B.boundT > 0 ? 1 : 0].join(','));
      if (seen && A.mv !== fin && A.st !== 'attack') break;
    }
    assert.ok(seen, `${fin} x ${foe} a ${dist}: o combo saiu`);
    return tr;
  };
  for (const foe of ['tide', 'koi', 'kane']) for (const dist of [90, 110]) for (const fin in FIRST) {
    const a = run(0, foe, dist, fin), b = run(1, foe, dist, fin);
    assert.equal(a.length, b.length, `${fin} x ${foe} a ${dist}: duração`);
    for (let i = 0; i < a.length; i++) assert.equal(a[i], b[i], `${fin} x ${foe} a ${dist}, quadro ${i}`);
  }
});

// ---------- IA ----------
test('IA: prende e usa lance em partidas inteiras nos níveis 4 e 8, sem travar', () => {
  const seen = {};
  let n = 0, used = 0;
  for (const lv of [4, 8]) for (const [k, foe] of ['tide', 'koi', 'kane'].entries()) {
    const got = {};
    const key = S.aiLevelKey ? S.aiLevelKey(lv) : lv;
    const r = playMatch(S, { p1: 'infernal', p2: foe, s1: ['aggressive', 'defensive', 'chaotic'][k], s2: 'aggressive', l1: key, l2: key, seed: 11 + lv * 7 + k * 13,
      onFrame: M => { for (const e of M.events) { if (e.slot !== 0) continue; const t = e.type === 'move' ? 'mv:' + e.id : e.type; if (/^(crc|mv:S)/.test(t)) { got[t] = 1; seen[t] = (seen[t] || 0) + 1; } } } });
    assert.equal(r.M.phase, 'matchEnd', `${foe} nível ${lv} terminou`);
    n++; if (got.crcBind && (got['mv:SBR'] || got['mv:SFR'] || got['mv:SDR'] || got['mv:SUR'])) used++;
  }
  assert.ok(seen.crcBind > 0, 'prendeu');
  assert.ok(used * 2 > n, `a mecânica apareceu em ${used} de ${n} partidas`);
});

// ---------- nomes que ninguém confere, pureza, sons ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_FILES = ['infernal', 'infernal-special', 'infernal-plus', 'infernal-combos'];
const MOVE_SRC = MOVE_FILES.map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['infernal', 'infernal-combo', 'infernal-cine'].map(f => read(`src/fx/${f}.js`)).join('\n') + ['infernal-rig', 'infernal', 'infernal-motion', 'infernal-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-infernal.js');
test('todos os sons, impactos, mvfx, eventos, projéteis, cenas e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\(|\[)'(crc\w+)'(?=[,)\]]| \})/g).filter(n => new RegExp(`(sfx: |Sound\\.sfx\\()'${n}'|\\['${n}', 0`).test(MOVE_SRC + FX_SRC))) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  }
  for (const n of ['crcBind', 'crcServed', 'crcPull', 'crcTranco', 'crcRico', 'crcReel', 'crcLock', 'crcKeyDrop', 'crcKeyPick', 'crcPena', 'crcHang', 'crcChain', 'crcRattle', 'crcHook', 'crcBall', 'crcBallDrag', 'crcBoot', 'crcStep', 'crcKeys', 'crcLamp', 'crcGate', 'crcTally', 'crcXHaul', 'crcXLock']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ausente: ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(crc\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(crc\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(crc\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(crc\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  const cine = S.CHARS.infernal && sim('CINE').crcPerpetua;
  for (const ev of cine.events) if (ev[1] !== 'dmg') assert.ok(new RegExp(`\\b${ev[1]}\\(e`).test(FX_SRC), `cena ausente: ${ev[1]}`);
  for (const ev of cine.events) if (ev[1] === 'dmg') assert.ok(new RegExp(`\\b${ev[2].fx}: \\(x, y`).test(FX_SRC), `impacto da cena ausente: ${ev[2].fx}`);
  for (const id of ['crcHook', 'crcAirHook', 'crcXHook', 'crcKey', 'crcWard']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `draw de projétil ausente: ${id}`);
  for (const k of ['crcSpark', 'crcAsh', 'crcLink']) assert.ok(FX_SRC.includes(`Kairos.defineKind('${k}'`), k);
  for (const n of ['fid.crcKeys', 'fid.crcTally', 'fid.crcChain', 'crcRise', 'crcApex', 'crcFall', 'crcBrake', 'crcLampUp', 'crcReady', 'crcHold', 'crcTurnKey', 'crcHaulA', 'intro', 'victory', 'cine.crcPerpetua', 'crcHeld', 'crcHop', 'crcSpin', 'crcSlap', 'crcDragged']) {
    assert.ok(C.anims[n] || C.lib[n], `animação ou pose ausente: ${n}`);
  }
  for (const id in C.moves) for (const [, pose] of C.moves[id].anim) { const p = typeof pose === 'string' ? pose : pose.p; if (p) assert.ok(C.lib[p] || sim('POSES')[p], `${id}: pose ${p}`); }
});
test('pureza da simulação e sem sobra do kit velho', () => {
  const src = (MOVE_SRC + read('src/fighters/infernal.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.', 'fireHit', 'hitBounce']) assert.ok(!src.includes(bad), `proibido na simulação: ${bad}`);
  const all = src + FX_SRC + SFX_SRC;
  for (const re of [/\bif[A-Z]\w+\(/, /\bIF_[A-Z]/, /\bIfRig\b/, /\bhell[A-Z]\w*/, /\babyss[A-Z]\w*/, /\bdamnHook\b/, /\bemberRain\b/, /eternalDamnation/, /\bfireHit\b/, /'j(Lash|Ball|Cross|Slam|Whip|Rise|Kick|Sweep|Throw)\w*'/]) assert.doesNotMatch(all, re);
  for (const f of ['src/fighters/draw-ifgear.js', 'src/moves/infernal-chain.js', 'src/fx/infernal-special.js', 'src/fx/infernal-kairos.js']) assert.match(read(f), /^\/\/ aposentado \(porte 4\.5\)\s*$/);
});
test('todos os sons SFX.crc* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('crc'));
  assert.ok(names.length >= 24, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.2 }); }
});

// ---------- vista 4.5 e Puppet ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const others = PORTE_IDS.filter(x => x !== 'infernal');
  const alien = new RegExp(`fighters/draw-(${others.join('|')}|ifgear)(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({
    console: { log() {}, error: console.error, warn: (...a) => { throw new Error('warn: ' + a.join(' ')); } },
    location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }),
  });
  const code = [...porteFiles('infernal'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, drawFighter, drawShadow, crcArrest,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'infernal-view.js' });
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
  assert.ok(ex && Number.isFinite(ex.door) && ex.door >= -0.001 && ex.door <= 1.001, `${label}: portinhola (aux) em 0…1`);
  for (const r of [ex.chain, ex.keyring, ex.collar, ex.lamp, ...ex.stubs]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const q of [...ex.keys, ex.cage, ex.flame]) assert.ok(Number.isFinite(q.a) && Number.isFinite(q.v), `${label}: pêndulo`);
  for (const q of ex.moths.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: mariposa`);
  for (const k of ['chainF', 'chainB']) for (const q of view.S[k]) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: ${k}`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
  assert.equal(ex.clothResets, 0, `${label}: pano recolocado`);
}
test('vista 4.5 + Puppet (env.M === null) + partida inteira desenham sem NaN, com o grilhão e o HUD', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.infernal, 'MOTION45.infernal registrado (sem avisos)');
  const ctx2d = mockCanvas2D(), look = K.CHARS.infernal.look;
  // Puppet de seleção (sem F.ib, sem partida): Pena 0, três chaves, ninguém preso
  const puppetF = { char: 'infernal', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const pView = K.makeFighterView(puppetF, 0);
  assert.ok(pView instanceof K.V45);
  for (let i = 0; i < 60; i++) {
    pView.step(puppetF, false);
    K.drawShadow(ctx2d, pView.S);
    K.drawFighter(ctx2d, pView, pView.S, { time: i / 60, frame: i, alpha: 1, M: null });
  }
  checkFiniteView(pView, 'Puppet');
  assert.ok(!pView.extra.chain.ready && pView.extra.bound < 0.01, 'ninguém preso no Puppet');
  assert.equal(look.hudLabel(null, puppetF, null), null);
  // partida inteira; no meio, uma prisão forçada com tensão e tranca
  const M = K.createMatch({ p1: 'infernal', p2: 'tide', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  vs[0].foe = M.fighters[1];
  const ai = [K.createAI(0, 'aggressive', 7), K.createAI(1, 'chaotic', 7)];
  let f = 0, drewBound = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    const [A, B] = M.fighters;
    if (f % 400 === 300 && M.phase === 'fight' && !M.cine && !A.crcAct && B.hp > 0) { B.boundT = 600; B.boundBy = 0; B.boundLen = 300; K.crcArrest(M, A, B); A.crcTens = 70; A.crcPuxouT = 15; }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 9 === 0) {
      checkFiniteView(vs[0], `f${f}`);
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      look.hudDraw(ctx2d, M, A, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      look.hudDraw(ctx2d, M, A, { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 });
      assert.ok(look.hudLabel(M, A, B));
      if (vs[0].extra.chain.ready) drewBound++;
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd'); assert.ok(drewBound > 5, 'o grilhão foi desenhado');
});
for (const id of ['H', 'HF', 'SF', 'SD', 'LCF']) {
  test(`vista 4.5: ${id} mantém a pose exata das hitboxes nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'infernal', p2: 'tide', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.infernal.moves[id], A = K.CHARS.infernal.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 25; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf} canal ${k}`);
      }
      checkFiniteView(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a);
  });
}
