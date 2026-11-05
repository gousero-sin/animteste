// Testes do Mestre das Marionetes: a mecânica DOIS CORPOS (o boneco deixado no palco, a sentinela,
// o golpe pelas costas, a troca de lugar, o recolher) e os 10 combos fluidos (todos os acertos
// conectam, dano nas faixas, último golpe forte, ← termina do outro lado) e o determinismo.
// Rodar: node --test tests/puppeteer.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.puppeteer;
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'puppeteer', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  return M;
}
const doll = (M) => M.projectiles.find(P => P.type === 'ppDoll' && !P.dead) || null;
function collect(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return ev;
}
// acertos que o combo fluido deve dar: os da pose (sem o marcador de impacto) e os do boneco/fios
const planned = (id) => C.moves[id].hits.filter(h => !h.ppMark).length + (C.moves[id].dh || []).length;
const rawDmg = (id) => C.moves[id].hits.filter(h => !h.ppMark).reduce((s, h) => s + h.dmg, 0) + (C.moves[id].dh || []).reduce((s, h) => s + h.dmg, 0);

// aperta a mesma entrada a cada 3 quadros (como tests/sim.test.mjs) e conta os acertos de cada golpe
function mash(first, p2, dist) {
  const M = match(p2, dist);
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

test('os 10 combos fluidos conectam todos os acertos contra storm e monk, a 90 e a 110', () => {
  const fails = [];
  for (const p2 of ['storm', 'monk']) {
    for (const dist of [90, 110]) {
      for (const first in FIN) {
        const r = mash(first, p2, dist);
        const fin = r.seq.find(s => s.id === FIN[first]);
        if (!fin) { fails.push(`${p2}@${dist} ${first}: sem ${FIN[first]} (${r.seq.map(s => s.id).join(' › ')})`); continue; }
        if (fin.hits !== planned(FIN[first])) fails.push(`${p2}@${dist} ${FIN[first]}: ${fin.hits}/${planned(FIN[first])} acertos`);
      }
    }
  }
  assert.deepEqual(fails, [], fails.join('\n'));
});

test('combos fluidos: dano na faixa, multi, cancela no supremo e o último golpe é forte', () => {
  for (const first in FIN) {
    const id = FIN[first], mv = C.moves[id], dmg = rawDmg(id);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(dmg >= lo && dmg <= hi, `${id}: dano ${dmg} fora de ${lo}–${hi}`);
    assert.ok(mv.multi, `${id} deveria ser multi`);
    assert.ok(mv.cancel.includes('X'), `${id} deveria cancelar no supremo`);
    const all = mv.hits.filter(h => !h.ppMark).concat(mv.dh || []);
    const lastF = Math.max(...all.map(h => h.f));
    const last = all.filter(h => h.f === lastF);
    assert.ok(last.some(h => h.big === 2 && h.stop >= 9 && h.stop <= 10), `${id}: o último golpe deveria ser forte (big 2, stop 9–10)`);
    assert.ok(mv.cw[0] >= lastF, `${id}: a janela de cancelamento fica no fim`);
  }
});

test('← leve e ← chute terminam com o oponente do outro lado', () => {
  for (const first of ['LB', 'KB']) {
    for (const p2 of ['storm', 'monk']) {
      const r = mash(first, p2, 110);
      assert.ok(r.finEnd, `${FIN[first]} deveria sair e terminar`);
      assert.equal(r.finEnd.side, -r.side0, `${FIN[first]} x ${p2}: o oponente deveria terminar do outro lado`);
    }
  }
});

test('cada combo fluido tem coreografia própria com o boneco: todos usam acertos do boneco ou dos fios', () => {
  const names = new Set();
  for (const first in FIN) {
    const mv = C.moves[FIN[first]];
    assert.ok(mv.ppRemote && mv.dh.length >= 1, `${mv.id} deveria comandar o boneco (DOIS CORPOS)`);
    names.add(mv.name);
  }
  assert.equal(names.size, 10, 'os 10 combos têm nomes diferentes');
});

test('DOIS CORPOS: a marionete lançada que erra fica de pé no palco e vira sentinela', () => {
  const M = match('storm', 700);
  const [A, B] = M.fighters;
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'projEnd' && e.ptype === 'puppetThrow' && e.why === 'plant'), 'errando, o boneco deveria descer no palco');
  const D = doll(M);
  assert.ok(D, 'o boneco deveria estar no palco');
  assert.ok(Math.abs(D.y + 46) < 2 && Math.abs(D.x - A.x) > 250, 'de pé, longe do titereiro');
  // o oponente anda até o boneco e apanha (o titereiro nem se mexe)
  const toward = D.x < B.x ? S.IN.LEFT : S.IN.RIGHT;
  const ev2 = collect(M, 90, 0, toward);
  const hit = ev2.find(e => e.type === 'hit' && e.slot === 0);
  assert.ok(hit, 'a sentinela deveria acertar quem chega perto');
  assert.ok(Math.abs(hit.px - D.x) < 120, 'o acerto sai do boneco, não do titereiro');
});

test('DOIS CORPOS: o boneco pelas costas não se bloqueia', () => {
  const M = match('storm', 700);
  const [A, B] = M.fighters;
  collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0));
  const D = doll(M);
  // o oponente fica entre os dois corpos, de guarda virada para o titereiro
  B.x = D.x + (A.x < D.x ? -60 : 60); B.face = Math.sign(A.x - B.x);
  const ev = collect(M, 40, 0, S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o golpe pelas costas deveria acertar mesmo bloqueando');
  assert.ok(ev.some(e => e.type === 'ppBack'), 'deveria anunciar o golpe pelas costas');
});

test('DOIS CORPOS: a troca de lugar leva o titereiro até o boneco e o boneco até onde ele estava', () => {
  const M = match('storm', 700);
  const [A, B] = M.fighters;
  collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0));
  const D = doll(M), dx = D.x, ax = A.x;
  B.x = A.x + 380;
  const ev = collect(M, 30, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0));
  const sw = ev.find(e => e.type === 'ppSwap');
  assert.ok(sw, 'deveria trocar de lugar');
  assert.ok(Math.abs(sw.x0 - ax) < 2 && Math.abs(sw.x1 - dx) < 2, 'os dois trocam exatamente de posição');
  assert.ok(Math.abs(A.x - dx) < 40, `o titereiro deveria estar onde o boneco estava (${Math.round(A.x)} x ${Math.round(dx)})`);
  assert.equal(Math.sign(doll(M).x - A.x), Math.sign(ax - A.x), 'o boneco fica do lado de onde o titereiro saiu');
});

test('DOIS CORPOS: sem boneco no palco a troca de lugar fecha a pinça e acerta pelos dois lados', () => {
  const M = match('storm', 160);
  const [A, B] = M.fighters;
  const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.RIGHT : 0));
  const hits = ev.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SF');
  assert.ok(ev.some(e => e.type === 'ppSwap'), 'deveria trocar de lugar');
  assert.equal(hits.length, 2, 'o boneco e a cruz acertam');
  assert.ok(B.x < A.x, 'o titereiro termina do outro lado');
});

test('DOIS CORPOS: socos recolhem o boneco do palco; os chutes do titereiro o deixam lá', () => {
  const plant = () => { const M = match('storm', 700); collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0)); return M; };
  const M1 = plant();
  collect(M1, 6, (i) => (i === 0 ? S.IN.KICK : 0));
  assert.ok(doll(M1), 'com um chute o boneco continua no palco');
  const M2 = plant();
  collect(M2, 3, (i) => (i === 0 ? S.IN.LIGHT : 0));
  assert.ok(!doll(M2), 'um soco (o boneco na mão) recolhe o boneco');
});

test('corpo deixado: o titereiro recua, o boneco puxa quem vem e o fio entre os dois derruba', () => {
  for (const dist of [90, 110]) {
    const M = match('storm', dist);
    const [A, B] = M.fighters;
    const x0 = A.x;
    const ev = collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0));
    const hits = ev.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SD');
    assert.equal(hits.length, 2, `${dist}: o boneco e o fio deveriam acertar`);
    assert.ok(A.x < x0 - 50, `${dist}: o titereiro recua`);
    assert.ok(['juggle', 'down'].includes(B.st), `${dist}: o fio derruba`);
    assert.ok(doll(M), `${dist}: o boneco fica no palco`);
  }
});

test('pêndulo de fios com o boneco no palco: é ele que salta de lá e pega quem está no ar', () => {
  const M = match('storm', 700);
  const [A, B] = M.fighters;
  collect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL : 0));
  const D = doll(M);
  B.x = D.x - 30; B.y = -190; B.vy = -200; B.st = 'air';
  const ev = collect(M, 20, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.UP : 0));
  const hit = ev.find(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SU');
  assert.ok(hit, 'o boneco do palco deveria pegar o oponente no ar');
  assert.ok(Math.abs(hit.px - D.x) < 140, 'o anti-aéreo sai de onde o boneco está');
});

test('determinismo: duas partidas IA x IA do titereiro com a mesma semente terminam iguais', () => {
  for (const [p2, seed] of [['storm', 7], ['ronin', 12]]) {
    const r1 = playMatch(S, { p1: 'puppeteer', p2, seed });
    const r2 = playMatch(S, { p1: 'puppeteer', p2, seed });
    assert.equal(r1.frames, r2.frames);
    assert.deepEqual(r1.wins, r2.wins);
    assert.equal(JSON.stringify(r1.M.fighters.map(F => [F.x, F.y, F.hp, F.st])), JSON.stringify(r2.M.fighters.map(F => [F.x, F.y, F.hp, F.st])));
    assert.ok(r1.counts.moves['puppeteer.SF'] || r1.counts.moves['puppeteer.SN'], 'a IA usa os especiais do boneco');
  }
});
