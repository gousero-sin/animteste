// Testes do Mestre do Compasso (motor 3.0): os 49 golpes do guia, as baquetas como arma do rig, o COMPASSO (batida,
// frase, nível, queda de nível, efeitos 2/3/4), a VIRADA, o CONTRATEMPO, o Bumbo Viajante (saltos na batida), o
// supremo Batuque Final (≥ 250), os 10 combos fluidos contra storm e monk a 90 e 110 e o determinismo.
// Rodar: node --test tests/drum.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.drum;
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X',
  'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };

function fight(p2 = 'storm', dist = 260) {
  const M = S.createMatch({ p1: 'drum', p2, seed: 7, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  return M;
}
const run = (M, n, a = 0, b = 0) => { for (let i = 0; i < n; i++) S.stepMatch(M, [a, b]); };
function collect(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return ev;
}
// avança até faltarem `to` quadros para a batida (to = 0: exatamente na batida)
function syncBeat(M, A, to) {
  run(M, 1);
  for (let i = 0; i < 200 && (A.dcP - (A.dcT % A.dcP)) % A.dcP !== to; i++) run(M, 1);
}
// aperta um golpe de forma que o primeiro quadro ativo caia a `off` quadros da batida; devolve o primeiro acerto
function strike(M, A, bits, s, off) {
  const P = A.dcP;
  syncBeat(M, A, ((s - off) % P + P) % P);
  return collect(M, s + 8, i => (i === 0 ? bits : 0));
}
const firstHit = ev => ev.find(e => e.type === 'hit' && e.slot === 0);

function mash(first, p2, dist) {
  const M = fight(p2, dist);
  const [A, B] = M.fighters;
  const bit = first[0] === 'L' ? S.IN.LIGHT : S.IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const side0 = Math.sign(B.x - A.x);
  const seq = [];
  let last = null, lastMf = 0, finEnd = null;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT, back = fwd === S.IN.RIGHT ? S.IN.LEFT : S.IN.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? S.IN.UP : d === 'D' ? S.IN.DOWN : 0;
    const wasFin = A.mv === FIN[first];
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 ? bit : 0), 0]);
    if (A.mv && (A.mv !== last || A.mf < lastMf)) seq.push({ id: A.mv, hits: 0 });
    last = A.mv; lastMf = A.mf;
    for (const e of M.events) if (e.type === 'hit' && e.slot === 0 && seq.length) seq[seq.length - 1].hits++;
    if (wasFin && A.mv !== FIN[first] && !finEnd) finEnd = { side: Math.sign(B.x - A.x) };
  }
  return { seq, side0, finEnd };
}

test('tem os 49 golpes do guia, cada um com nome em português', () => {
  for (const id of FULL_SET) {
    assert.ok(C.moves[id], `sem ${id}`);
    assert.ok(C.moves[id].name, `${id} sem nome`);
  }
  assert.equal(FULL_SET.length, 49);
});

test('identidade: motor 3.0, baquetas no rig, os golpes de mão acertam pelas baquetas', () => {
  assert.equal(C.engine, 3);
  assert.equal(C.name, 'Mestre do Compasso');
  assert.equal(C.short, 'COMPASSO');
  assert.equal(C.glyph, '鼓');
  assert.equal(C.rig.weapon, 'bachi');
  for (const id of ['L1', 'LF', 'LU', 'LD']) assert.ok(JSON.stringify(C.moves[id].hits[0].seg).includes('swTip'), `${id} é da baqueta da frente`);
  for (const id of ['L2', 'LF2', 'LD2']) assert.ok(JSON.stringify(C.moves[id].hits[0].seg).includes('"tip"'), `${id} é da baqueta de trás`);
});

test('na batida: a frase entra mais forte e sobe um nível; a outra baqueta do combo herda', () => {
  const M = fight('storm', 120);
  const [A, B] = M.fighters;
  const hp0 = B.hp;
  const ev = strike(M, A, S.IN.LIGHT, C.moves.L1.s, 0);
  const hit = firstHit(ev);
  assert.ok(hit, 'devia acertar');
  assert.equal(hit.dmg, Math.round(C.moves.L1.hits[0].dmg * 1.12));
  assert.equal(A.dcLv, 1);
  assert.equal(A.dcPhrase, true);
  assert.ok(ev.some(e => e.type === 'drumPhrase' && e.on === true));
  assert.ok(B.hp < hp0);
});

test('fora da batida: a frase sai fraca e desce um nível', () => {
  const M = fight('storm', 120);
  const [A] = M.fighters;
  run(M, 1);
  A.dcLv = 2;
  const ev = strike(M, A, S.IN.LIGHT, C.moves.L1.s, 15);
  const hit = firstHit(ev);
  assert.ok(hit);
  assert.equal(hit.dmg, Math.round(C.moves.L1.hits[0].dmg * 0.82));
  assert.equal(A.dcLv, 1);
  assert.equal(A.dcPhrase, false);
  assert.ok(ev.some(e => e.type === 'drumPhrase' && e.on === false));
});

test('só o primeiro acerto é julgado: o resto do combo herda a frase, mesmo fora da janela', () => {
  const M = fight('storm', 110);
  const [A] = M.fighters;
  syncBeat(M, A, C.moves.L1.s);
  const phrases = [];
  const hits = [];
  for (let i = 0; i < 60; i++) {
    S.stepMatch(M, [i % 3 === 0 && i < 40 ? S.IN.LIGHT : 0, 0]);
    for (const e of M.events) { if (e.type === 'drumPhrase') phrases.push(e); if (e.type === 'hit' && e.slot === 0) hits.push(e); }
  }
  assert.ok(hits.length >= 3, `devia ter vários acertos (${hits.length})`);
  assert.equal(phrases.length, 1, 'só uma frase');
});

test('dados não mudam: modHit devolve cópia', () => {
  const M = fight('storm', 120);
  const [A] = M.fighters;
  const d0 = C.moves.L1.hits[0].dmg;
  strike(M, A, S.IN.LIGHT, C.moves.L1.s, 0);
  assert.equal(C.moves.L1.hits[0].dmg, d0);
});

test('bloqueio não mexe no nível', () => {
  const M = fight('storm', 120);
  const [A] = M.fighters;
  run(M, 1);
  A.dcLv = 2;
  const P = A.dcP, s = C.moves.L1.s;
  run(M, 20, 0, S.IN.BLOCK);
  for (let i = 0; i < 80 && (P - (A.dcT % P)) % P !== s; i++) run(M, 1, 0, S.IN.BLOCK);
  const ev = collect(M, s + 8, i => (i === 0 ? S.IN.LIGHT : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'));
  assert.equal(A.dcLv, 2);
});

test('nível: cai ao tomar o primeiro acerto de um combo', () => {
  const M = fight('storm', 120);
  const [A] = M.fighters;
  run(M, 1);
  A.dcLv = 3;
  const ev = collect(M, 40, 0, i => (i === 0 ? S.IN.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 1), 'o storm devia acertar');
  assert.equal(A.dcLv, 2);
});

test('nível: cai 1 a cada 8 batidas sem acertar na batida', () => {
  const M = fight('storm', 600);
  const [A] = M.fighters;
  run(M, 1);
  A.dcLv = 3; A.dcMiss = 0;
  run(M, 30 * 8 + 1);
  assert.equal(A.dcLv, 2);
});

test('nível zera entre rounds', () => {
  const M = fight('storm', 400);
  const [A] = M.fighters;
  run(M, 1);
  A.dcLv = 4; A.dcVirT = 40; A.dcP = 20;
  M.round = 2; // mesmo sem passar pelo KO, a mudança de round reinicia o estado
  run(M, 1);
  assert.equal(A.dcLv, 0);
  assert.equal(A.dcP, 30);
});

test('nível 2: anda mais depressa', () => {
  const walk = (lv) => {
    const M = fight('storm', 600);
    const [A] = M.fighters;
    run(M, 1);
    A.dcLv = lv; A.dcMiss = -1000;
    const x0 = A.x;
    run(M, 20, S.IN.RIGHT);
    return A.x - x0;
  };
  assert.ok(walk(2) > walk(0) * 1.08, `${walk(2)} × ${walk(0)}`);
});

test('nível 3: acerto na batida solta o ECO, que só alcança quem já foi empurrado', () => {
  const M = fight('storm', 120);
  const [A] = M.fighters;
  run(M, 1);
  A.dcLv = 2;
  const ev = strike(M, A, S.IN.HEAVY | S.IN.RIGHT, C.moves.HF.s, 0);
  assert.equal(A.dcLv, 3);
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'dcEchoWave'), 'devia soltar o eco');
  const M2 = fight('storm', 120);
  const [A2] = M2.fighters;
  run(M2, 1);
  A2.dcLv = 1;
  const ev2 = strike(M2, A2, S.IN.LIGHT, C.moves.L1.s, 0);
  assert.ok(!ev2.some(e => e.type === 'proj' && e.ptype === 'dcEchoWave'), 'no nível 2 ainda não');
});

test('nível 4: TRANSE: cada batida sai um anel que machuca quem está perto, e não pulsa apanhando', () => {
  const M = fight('storm', 130);
  const [A, B] = M.fighters;
  run(M, 1);
  A.dcLv = 4; A.dcMiss = -1000;
  const hp0 = B.hp;
  const ev = collect(M, 34);
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'dcPulse'), 'devia pulsar');
  assert.ok(ev.some(e => e.type === 'hit' && e.proj && e.slot === 0), 'o pulso devia acertar');
  assert.ok(B.hp < hp0);
  // apanhando não pulsa
  const M2 = fight('storm', 700);
  const [A2] = M2.fighters;
  run(M2, 1);
  A2.dcLv = 4; A2.dcMiss = -1000;
  A2.st = 'hitstun'; A2.stunT = 80; A2.comboHits = 0; A2.anim = 'hitMid'; A2.sf = 0;
  const ev2 = collect(M2, 32);
  assert.ok(!ev2.some(e => e.type === 'proj' && e.ptype === 'dcPulse'), 'apanhando não pulsa');
});

test('combo fluido fechado na batida rende mais um nível', () => {
  const M = fight('storm', 100);
  const [A] = M.fighters;
  syncBeat(M, A, C.moves.L1.s);
  const ev = collect(M, 120, i => (i % 3 === 0 && i < 60 ? S.IN.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'drumFlourish'), 'devia fechar na batida');
  assert.ok(A.dcLv >= 2, `nível ${A.dcLv}`);
});

test('Virada: exige nível, gasta um, muda o tempo, repõe a fase, tem recarga e volta ao normal', () => {
  const M = fight('storm', 500);
  const [A] = M.fighters;
  run(M, 1);
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.LEFT, 0]);
  assert.notEqual(A.mv, 'SB', 'sem nível não sai');
  run(M, 70);
  A.dcLv = 2; A.dcMiss = -1000;
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.LEFT, 0]);
  assert.equal(A.mv, 'SB');
  const ev = collect(M, 10);
  assert.ok(ev.some(e => e.type === 'drumVirada'));
  assert.equal(A.dcLv, 1);
  assert.equal(A.dcP, 20);
  run(M, 40);
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.LEFT, 0]);
  assert.notEqual(A.mv, 'SB', 'em recarga');
  run(M, 300);
  assert.equal(A.dcP, 30, 'volta ao tempo normal');
});

test('Virada: dentro dela a frase na batida rende +0,10', () => {
  const M = fight('storm', 120);
  const [A] = M.fighters;
  run(M, 1);
  A.dcLv = 0; A.dcP = 20; A.dcVirT = 200; A.dcT = 0;
  const ev = strike(M, A, S.IN.LIGHT, C.moves.L1.s, 0);
  const hit = firstHit(ev);
  assert.equal(hit.dmg, Math.round(C.moves.L1.hits[0].dmg * 1.22));
});

test('Contratempo: devolve o golpe sem teleporte; na batida rende +2 de nível', () => {
  const M = fight('storm', 120);
  const [A, B] = M.fighters;
  run(M, 1);
  A.dcLv = 0;
  // o storm bate; o contra-golpe sai
  const x0 = A.x;
  S.stepMatch(M, [S.IN.SPECIAL | S.IN.DOWN, 0]);
  assert.equal(A.mv, 'SD');
  let saw = false, ev = [];
  for (let i = 0; i < 40; i++) {
    S.stepMatch(M, [0, i === 0 ? S.IN.LIGHT : 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (A.mv === 'SDX') saw = true;
  }
  assert.ok(saw, 'o troco devia sair');
  assert.ok(ev.some(e => e.type === 'counterStay'));
  assert.ok(!ev.some(e => e.type === 'counterTeleport'));
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o troco devia acertar');
  assert.ok(Math.abs(A.x - x0) < 260, 'sem teleporte');
  void B;
  // quando o ataque chega na batida: +2 (um pelo contra-tempo, outro pela frase)
  const M2 = fight('storm', 120);
  const [A2] = M2.fighters;
  run(M2, 1);
  A2.dcLv = 0;
  const off = S.CHARS.storm.moves.L1.s;
  // a pancada do storm chega na batida
  for (let i = 0; i < 80 && (A2.dcP - (A2.dcT % A2.dcP)) % A2.dcP !== off + 2; i++) run(M2, 1);
  S.stepMatch(M2, [S.IN.SPECIAL | S.IN.DOWN, 0]);
  const ev2 = collect(M2, 40, 0, i => (i === 0 ? S.IN.LIGHT : 0));
  assert.ok(ev2.some(e => e.type === 'drumCounterBeat'), 'devia entrar no tempo');
  assert.equal(A2.dcLv, 2);
});

test('Rufar: seis acertos e o oponente fica preso até o último', () => {
  const M = fight('storm', 120);
  const [A] = M.fighters;
  const ev = collect(M, 60, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.equal(ev.filter(e => e.type === 'hit' && e.slot === 0).length, 6);
  void A;
});

test('Bumbo Viajante: o anel só salta nas batidas e meias-batidas e sempre conta como na batida', () => {
  const M = fight('storm', 700);
  const [A] = M.fighters;
  const ev = collect(M, 14, i => (i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0));
  const P = M.projectiles.find(q => q.type === 'dcBumbo');
  assert.ok(P, 'devia sair o anel');
  assert.ok(ev.some(e => e.type === 'proj'));
  const half = A.dcP / 2;
  let lastX = P.x, starts = 0;
  for (let i = 0; i < 70 && !P.dead; i++) {
    S.stepMatch(M, [0, 0]);
    if (P.x !== lastX && P.jt === 5) { starts++; assert.equal((A.dcT) % half, 1 % half, 'saltou fora da batida'); }
    lastX = P.x;
  }
  assert.ok(starts >= 3, `saltos ${starts}`);
  // acerta e o golpe é julgado na batida
  const M2 = fight('storm', 360);
  const [A2, B2] = M2.fighters;
  const ev2 = collect(M2, 100, i => (i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0));
  const hit = ev2.find(e => e.type === 'hit' && e.proj);
  assert.ok(hit, 'o anel devia acertar');
  assert.ok(ev2.some(e => e.type === 'drumPhrase' && e.on === true));
  assert.equal(A2.dcLv, 1);
  void B2;
});

test('Prato ao Alto: anti-aéreo com dois acertos e invulnerável na subida', () => {
  const M = fight('storm', 120);
  const [, B] = M.fighters;
  const ev = collect(M, 40, i => (i === 0 ? S.IN.SPECIAL | S.IN.UP : 0));
  assert.equal(ev.filter(e => e.type === 'hit' && e.slot === 0).length, 2);
  assert.ok(B.y < -100);
  assert.deepEqual([...C.moves.SU.inv], [1, 8]);
});

test('no ar: o Pulso sai em diagonal; o Bumbo Cadente solta duas ondas no pouso', () => {
  const M = fight('storm', 330);
  const [A] = M.fighters;
  A.y = -300; A.st = 'air'; A.anim = 'fall'; A.vy = 0;
  const ev = collect(M, 40, i => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'dcAirRing'));
  assert.ok(ev.some(e => e.type === 'hit' && e.proj), 'o pulso devia acertar');

  const M2 = fight('storm', 500);
  const [A2] = M2.fighters;
  A2.y = -300; A2.st = 'air'; A2.anim = 'fall'; A2.vy = 0;
  const ev2 = collect(M2, 40, i => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
  assert.equal(ev2.filter(e => e.type === 'proj' && e.ptype === 'dcDropWave').length, 2);
});

test('Batuque Final: barra cheia, cinemática, oito pancadas e dano ≥ 250, com bônus por nível', () => {
  const dmg = (lv) => {
    const M = fight('storm', 150);
    const [A, B] = M.fighters;
    run(M, 1);
    A.meter = 100; A.dcLv = lv; A.dcMiss = -1000;
    const hp0 = B.hp;
    const ev = collect(M, 320, i => (i === 0 ? S.IN.SUPER : 0));
    assert.ok(ev.some(e => e.type === 'superFlash'));
    assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'dcBatuque'));
    assert.ok(ev.some(e => e.type === 'cineFinal'));
    const names = ev.filter(e => e.type === 'cinefx').map(e => e.name);
    assert.equal(names.filter(n => n === 'dcXBeat').length, 8);
    assert.equal(A.dcLv < lv || lv === 0, true, 'o Compasso vira dano');
    return hp0 - B.hp;
  };
  const d0 = dmg(0), d3 = dmg(3);
  assert.ok(d0 >= 250, `dano ${d0}`);
  assert.ok(d3 > d0 + 30, `bônus ${d3} × ${d0}`);
});

test('os 10 combos fluidos conectam todos os acertos contra storm e monk, a 90 e a 110', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const first in FIN) {
        const r = mash(first, p2, dist);
        const fin = r.seq.find(s => s.id === FIN[first]);
        if (!fin) { fails.push(`${p2}@${dist} ${first}: sem ${FIN[first]} (${r.seq.map(s => s.id).join(' › ')})`); continue; }
        if (fin.hits !== C.moves[FIN[first]].hits.length) fails.push(`${p2}@${dist} ${FIN[first]}: ${fin.hits}/${C.moves[FIN[first]].hits.length} acertos`);
        const i2 = r.seq.findIndex(s => s.id === NEXT[first]);
        if (i2 < 0) fails.push(`${p2}@${dist} ${first}: sem etapa 2`);
        if (FIN[first].endsWith('B') && r.finEnd && r.finEnd.side === r.side0) fails.push(`${p2}@${dist} ${FIN[first]}: não passou para o outro lado`);
      }
    }
  }
  assert.deepEqual(fails, []);
});

test('combos fluidos: nome próprio, multi, supremo no fim, último golpe forte e dano nas faixas', () => {
  const names = new Set();
  for (const id of Object.values(FIN)) {
    const mv = C.moves[id];
    names.add(mv.name);
    assert.ok(mv.multi, `${id} multi`);
    assert.ok(mv.cancel.includes('X'), `${id} cancela no supremo`);
    const last = mv.hits[mv.hits.length - 1];
    assert.equal(last.big, 2, `${id} último golpe forte`);
    assert.ok(last.stop >= 9, `${id} pausa de impacto`);
    const total = mv.hits.reduce((s, h) => s + h.dmg, 0);
    const [lo, hi] = id.startsWith('L') ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${id}: dano ${total} fora de ${lo}–${hi}`);
  }
  assert.equal(names.size, 10, 'cada combo tem nome próprio');
});

test('determinismo: a mesma partida com a mesma semente dá o mesmo resultado', () => {
  const a = playMatch(S, { p1: 'drum', p2: 'ronin', seed: 11 });
  const b = playMatch(S, { p1: 'drum', p2: 'ronin', seed: 11 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.equal(a.M.fighters[0].hp, b.M.fighters[0].hp);
  assert.equal(a.M.fighters[1].hp, b.M.fighters[1].hp);
});

test('a IA procura a batida: mais frases na batida que fora dela', () => {
  let on = 0, off = 0;
  for (const seed of [3, 5, 9, 14]) {
    playMatch(S, { p1: 'drum', p2: 'storm', s1: 'aggressive', s2: 'defensive', seed, onFrame: (M) => {
      for (const e of M.events) if (e.type === 'drumPhrase') { if (e.on) on++; else off++; }
    } });
  }
  assert.ok(on > off * 1.3, `na batida ${on}, fora ${off}`);
});

test('a IA usa a Virada', () => {
  let n = 0;
  for (const seed of [3, 5, 9, 14, 21, 33]) {
    playMatch(S, { p1: 'drum', p2: 'capoeira', s1: 'defensive', s2: 'aggressive', seed, onFrame: (M) => { for (const e of M.events) if (e.type === 'drumVirada' && e.slot === 0) n++; } });
  }
  assert.ok(n >= 1, `viradas ${n}`);
});
