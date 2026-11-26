// Testes do Mestre do Traço: traços gravados no caminho real da ponta (tabela de tipos, limite, vida), terreno (Manchado), plataforma
// só para ele, fila de escrita, Selo Vermelho (fórmula e borrão), os oito ideogramas e o que cada um faz de verdade, a tinta
// (gasto, pincel seco, molhar, derramar), Passo na Folha, combos fluidos com peça, supremo, reset de round, determinismo e a IA.
// Rodar: node --test tests/ink.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const KEY = { H: I.LIGHT | I.RIGHT, V: I.LIGHT | I.UP, D: I.LIGHT | I.LEFT, P: I.LIGHT | I.DOWN };

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'ink', p2, seed: 3, skipIntro: true });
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
// escreve uma fórmula a golpes, de longe (H, V, D, P)
function write(M, seq, gap = 40) { const ev = []; for (const c of seq) { ev.push(...steps(M, 1, KEY[c])); ev.push(...steps(M, gap)); } return ev; }
const SEQS = { fire: 'PDP', mount: 'VHV', water: 'VDP', wood: 'HVD', thunder: 'HPP', moon: 'DHH', gate: 'VVH', ghost: 'DPD' };
function cast(M, key) { const ev = write(M, SEQS[key]); ev.push(...steps(M, 1, I.SPECIAL | I.DOWN)); ev.push(...steps(M, 16)); return ev; }

test('golpe de pincel grava o caminho real da ponta, na posição do mundo; chute não pinta; o cabo não pinta', () => {
  let M = match('storm', 700);
  let A = M.fighters[0];
  steps(M, 1, I.HEAVY | I.RIGHT); steps(M, 40);
  assert.equal(A.trcStrokes.length, 1);
  const St = A.trcStrokes[0];
  assert.equal(St.kind, 0, 'HF é 一');
  assert.ok(St.pts.length >= 6, 'muitos pontos: é o gesto');
  const xs = St.pts.map(p => p[0]);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 120, 'risca de verdade');
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] >= xs[i - 1] - 8, 'o 一 anda para a frente');
  assert.ok(Math.max(...xs) > A.x - 700, 'está em coordenadas de mundo');

  M = match('storm', 700); A = M.fighters[0];
  steps(M, 1, I.KICK); steps(M, 30);
  steps(M, 1, I.KICK | I.RIGHT); steps(M, 40);
  steps(M, 1, I.LIGHT); steps(M, 30);
  assert.equal(A.trcStrokes.length, 0, 'chutes e cabo não pintam');
  assert.equal(A.trcQueue.length, 0);
});

test('todos os golpes da tabela existem e o tipo sai como documentado; o pisão só escreve com tinta', () => {
  const C = S.CHARS.ink;
  const src = fs.readFileSync(new URL('../src/moves/ink.js', import.meta.url), 'utf8');
  const table = vm.runInNewContext(`const TRC_H=0,TRC_V=1,TRC_D=2,TRC_P=3;(${src.match(/const TRC_TABLE = (\{[\s\S]*?\n\});/)[1].replace(/\/\/.*$/gm, '')})`);
  for (const id in table) assert.ok(C.moves[id], id);
  assert.equal(table.LF[0], 0); assert.equal(table.HF[0], 0);
  assert.equal(table.LU[0], 1); assert.equal(table.HU[0], 1);
  assert.equal(table.HD[0], 2); assert.equal(table.HB[0], 2);
  assert.equal(table.LD[0], 3); assert.equal(table.KD[0], 3);
  let M = match('storm', 700), A = M.fighters[0];
  steps(M, 1, I.KICK | I.DOWN); steps(M, 40);
  assert.equal(A.trcQueue[0], 3, 'com tinta, a sola escreve');
  M = match('storm', 700); A = M.fighters[0]; A.trcInk = 1;
  steps(M, 1, I.KICK | I.DOWN); steps(M, 40);
  assert.equal(A.trcStrokes.length, 0, 'sem tinta, só um pisão');
});

test('no máximo 6 traços, cerca de 6 s de vida; pincel seco dura menos e bate mais fraco', () => {
  const M = match('storm', 900), A = M.fighters[0], B = M.fighters[1];
  for (let k = 0; k < 8; k++) { steps(M, 1, I.LIGHT | I.DOWN); steps(M, 30); }
  assert.ok(A.trcStrokes.length <= 6);
  A.trcStrokes = []; A.trcInk = 100;
  steps(M, 1, I.LIGHT | I.RIGHT); steps(M, 20);
  const life = A.trcStrokes[0].life;
  assert.ok(life >= 300 && life <= 400, `vida ${life}`);
  steps(M, life + 4);
  assert.equal(A.trcStrokes.length, 0, 'seca e some');
  A.trcInk = 5;
  steps(M, 1, I.LIGHT | I.RIGHT); steps(M, 20);
  assert.ok(A.trcStrokes[0].dry && A.trcStrokes[0].life < life, 'seco dura menos');
  const dmgOf = (ink) => { const m = match('storm', 180); m.fighters[0].trcInk = ink; const ev = steps(m, 40, i => (i === 0 ? I.HEAVY | I.RIGHT : 0)); return hits(ev)[0].dmg; };
  assert.ok(dmgOf(5) < dmgOf(100), 'golpe seco é mais fraco');
  void B;
});

test('tinta gasta ao pintar e carimbar; SN recarrega: toque traz um pouco, segurar traz muito; apanhar nessa hora derrama', () => {
  let M = match('storm', 900), A = M.fighters[0];
  steps(M, 1, I.HEAVY | I.RIGHT); steps(M, 40);
  assert.ok(A.trcInk < 100, 'pintar gasta');

  M = match('storm', 900); A = M.fighters[0]; A.trcInk = 20;
  steps(M, 1, I.SPECIAL); steps(M, 30);
  const tap = A.trcInk;
  assert.ok(tap > 30 && tap < 50, `toque ${tap}`);

  M = match('storm', 900); A = M.fighters[0]; A.trcInk = 20;
  steps(M, 60, i => (i < 44 ? I.SPECIAL : 0));
  assert.ok(A.trcInk > tap + 20, `segurar ${A.trcInk}`);

  M = match('storm', 110); A = M.fighters[0]; A.trcInk = 40;
  steps(M, 40, I.SPECIAL);
  const safe = A.trcInk;
  M = match('storm', 110); A = M.fighters[0]; A.trcInk = 40;
  const ev = steps(M, 40, I.SPECIAL, i => (i === 8 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'trcSpill'), 'derrama');
  assert.ok(A.trcInk < safe - 20, `${A.trcInk} contra ${safe}`);
});

test('tinta molhada é terreno: o oponente que encosta fica Manchado e anda devagar; o dono não; seca, não mancha mais', () => {
  const M = match('storm', 700), [A, B] = M.fighters;
  steps(M, 1, I.HEAVY | I.RIGHT); steps(M, 36);
  assert.ok(!A.trcStain, 'o dono não se mancha');
  const St = A.trcStrokes[0], mid = St.pts[St.pts.length >> 1];
  B.x = mid[0];
  const ev = steps(M, 2);
  assert.ok(ev.some(e => e.type === 'trcStained'), 'encostou');
  assert.ok(B.trcStain > 0);
  B.x = A.x + 500;
  const x0 = B.x; steps(M, 30, 0, I.RIGHT);
  const stained = B.x - x0;
  const M2 = match('storm', 700), B2 = M2.fighters[1];
  B2.x = 0; const x1 = B2.x; steps(M2, 30, 0, I.RIGHT);
  assert.ok(stained < (B2.x - x1) * 0.85, `manchado ${stained} x limpo ${B2.x - x1}`);
  // seca: não mancha mais
  const M3 = match('storm', 700), [A3, B3] = M3.fighters;
  steps(M3, 1, I.HEAVY | I.RIGHT); steps(M3, 36);
  const S3 = A3.trcStrokes[0]; S3.t = S3.life - 40;
  B3.x = S3.pts[S3.pts.length >> 1][0];
  steps(M3, 2);
  assert.ok(!(B3.trcStain > 0), 'tinta seca');
});

test('一 no ar é plataforma só para ele: pousa em cima, fica de pé, recupera os pulos; ↓ desce; o oponente atravessa', () => {
  const M = match('storm', 800), [A, B] = M.fighters;
  steps(M, 1, I.HEAVY | I.RIGHT); steps(M, 40);
  const St = A.trcStrokes[0];
  assert.ok(St.plat, 'o HF é alto o bastante');
  const x = St.pts[St.pts.length >> 1][0], y = St.pts[St.pts.length >> 1][1];
  A.x = x; A.y = y - 90; A.vy = 200; A.vx = 0; A.st = 'air'; A.anim = 'fall'; A.mv = null; A.jumps = 2;
  const ev = steps(M, 30);
  assert.ok(ev.some(e => e.type === 'trcPerchLand'), 'pousou');
  assert.ok(Math.abs(A.y - y) < 40 && A.y < -40, `de pé no traço, y=${A.y}`);
  const y0 = A.y; steps(M, 10);
  assert.ok(Math.abs(A.y - y0) < 4, 'continua parado');
  assert.equal(A.jumps, 0, 'recupera os pulos');
  // ↓ desce
  steps(M, 20, I.DOWN);
  assert.equal(A.y, 0, 'desceu até o chão');
  // o oponente atravessa
  B.x = x; B.y = y - 90; B.vy = 200; B.st = 'air'; B.anim = 'fall';
  steps(M, 40);
  assert.equal(B.y, 0, 'plataforma só para ele');
});

test('Linha no Vazio: risca no ar, ganha altura e dá para pousar nela', () => {
  const M = match('storm', 800), A = M.fighters[0];
  steps(M, 1, I.UP); steps(M, 14);
  steps(M, 1, I.SPECIAL);
  let landed = false;
  for (let i = 0; i < 100 && !landed; i++) { const ev = steps(M, 1); landed = ev.some(e => e.type === 'trcPerchLand'); }
  assert.ok(landed, 'pousa no próprio 一');
  assert.ok(A.y < -30);
});

test('fila: últimos 3 tipos, forma ideograma; o progresso acende; esquece depois de um tempo', () => {
  const M = match('storm', 900), A = M.fighters[0];
  write(M, 'HVD');
  assert.deepEqual([...A.trcQueue], [0, 1, 2]);
  write(M, 'P');
  assert.deepEqual([...A.trcQueue], [1, 2, 3], 'só os 3 últimos');
  steps(M, 560);
  assert.equal(A.trcQueue.length, 0, 'esquece');
});

test('compêndio: oito ideogramas, fórmulas únicas, todos alcançáveis com golpes', () => {
  const src = fs.readFileSync(new URL('../src/moves/ink.js', import.meta.url), 'utf8');
  const keys = [...src.matchAll(/key: '(\w+)', ch: '(.)', name: '[^']+', seq: \[(TRC_\w), (TRC_\w), (TRC_\w)\]/g)];
  assert.equal(keys.length, 8);
  assert.equal(new Set(keys.map(m => m.slice(3).join())).size, 8, 'fórmulas repetidas');
  for (const m of keys) {
    const M = match('storm', 900), A = M.fighters[0];
    const ev = write(M, SEQS[m[1]]);
    assert.ok(ev.filter(e => e.type === 'trcWrite').pop().glyph === m[1], `${m[1]} (${SEQS[m[1]]})`);
    assert.ok(A.trcStrokes.length >= 3);
  }
});

test('Selo Vermelho: sem fórmula, borrão fraco e fila zerada; com fórmula, a tinta ganha vida e gasta os traços e a fila', () => {
  let M = match('storm', 900), A = M.fighters[0];
  write(M, 'HH');
  let ev = steps(M, 1, I.SPECIAL | I.DOWN); ev = ev.concat(steps(M, 16));
  assert.ok(ev.some(e => e.type === 'trcFizzle'));
  assert.equal(A.trcQueue.length, 0, 'a fila zera');
  assert.ok(A.trcStrokes.length >= 2, 'os traços ficam');

  M = match('storm', 900); A = M.fighters[0];
  ev = cast(M, 'fire');
  const c = ev.find(e => e.type === 'trcCast');
  assert.ok(c && c.key === 'fire');
  assert.equal(A.trcQueue.length, 0);
  assert.equal(A.trcStrokes.length, 0, 'os traços viram fogo');
  assert.ok(M.projectiles.some(P => P.type === 'trcFlame'));
});

test('火: o fogo sobe dos traços, onde eles estão; se o oponente está longe deles, erra', () => {
  // o oponente em cima dos traços
  let M = match('storm', 900), [A, B] = M.fighters;
  write(M, SEQS.fire); B.x = A.trcStrokes[1].pts[0][0] + 30;
  let ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 50));
  assert.ok(hits(ev).some(e => e.fx === 'trcFireHit'), 'queima');
  // longe de tudo
  M = match('storm', 900); [A, B] = M.fighters;
  write(M, SEQS.fire); B.x = A.x + 800;
  ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 50));
  assert.ok(!hits(ev).some(e => e.fx === 'trcFireHit'), 'erra');
});

test('山: parede sólida temporária, segura projétil e quem anda, e some', () => {
  const M = match('ice', 900), [A, B] = M.fighters;
  cast(M, 'mount');
  const W = M.projectiles.find(P => P.type === 'trcMount');
  assert.ok(W, 'nasce');
  assert.ok(S.PROJ.trcMount.solid);
  B.x = W.x + 200; B.vx = 0; B.face = -1;
  steps(M, 40, 0, I.LEFT);
  assert.ok(B.x >= W.x + 20, `a parede segura: B ${B.x} parede ${W.x}`);
  steps(M, 320);
  assert.ok(!M.projectiles.some(P => P.type === 'trcMount'), 'temporária');
  void A;
});

test('水 corre até o oponente pelo chão, baixo, e mancha; 雷 cai de longe; 月 vai e volta e acerta nos dois sentidos', () => {
  let M = match('storm', 900), [A, B] = M.fighters;
  cast(M, 'water');
  assert.ok(M.projectiles.some(P => P.type === 'trcFlood'));
  let ev = steps(M, 90);
  const w = hits(ev).find(e => e.fx === 'trcWaterHit');
  assert.ok(w, 'a enxurrada alcança');
  assert.equal(w.h, 'low');
  assert.ok(B.trcStain > 0, 'mancha');

  M = match('storm', 900); [A, B] = M.fighters;
  write(M, SEQS.thunder); B.x = A.x + 600;
  ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 70));
  assert.ok(hits(ev).filter(e => e.fx === 'trcBoltHit').length >= 1, 'o raio pega de longe');

  M = match('storm', 900); [A, B] = M.fighters;
  write(M, SEQS.moon); B.x = A.x + 300; B.hp = B.hpMax = 3000;
  ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 130));
  assert.ok(ev.some(e => e.type === 'trcMoonBack'), 'volta para a mão');
  assert.ok(hits(ev).filter(e => e.fx === 'trcMoonHit').length >= 1);
});

test('木 prende de verdade (e tem alcance a partir do traço); 門 leva até o traço; 鬼 persegue', () => {
  let M = match('storm', 900), [A, B] = M.fighters;
  write(M, SEQS.wood); B.x = A.trcStrokes[0].pts[0][0] + 80;
  let ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 36));
  const g = ev.find(e => e.type === 'trcRootGrip');
  assert.ok(g, 'as raízes pegam');
  assert.ok(g.t >= 66);
  assert.equal(B.anim, 'trcRooted');
  // longe demais do traço
  M = match('storm', 900); [A, B] = M.fighters;
  write(M, SEQS.wood); B.x = A.trcStrokes[0].pts[0][0] + 800;
  ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 50));
  assert.ok(!ev.some(e => e.type === 'trcRootGrip'), 'fora do alcance das raízes');

  M = match('storm', 900); [A, B] = M.fighters;
  write(M, SEQS.gate);
  const far = A.trcStrokes[A.trcStrokes.length - 1];
  void far;
  // um traço plantado perto do oponente
  A.trcStrokes.push({ id: 99, kind: 0, pts: [[B.x - 90, -100], [B.x - 70, -100]], t: 0, life: 300, dry: false, w: 20, done: true, plat: false, shape: null, seed: 1, o: null });
  const x0 = A.x;
  ev = steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 20));
  assert.ok(ev.some(e => e.type === 'teleport'));
  assert.ok(Math.abs(A.x - B.x) < Math.abs(x0 - B.x) - 200, 'chegou perto do oponente');
  assert.ok(A.trcStrokes.some(St => St.shape === 'door'), 'a porta fica');

  M = match('storm', 900); [A, B] = M.fighters;
  cast(M, 'ghost');
  const P = M.projectiles.find(q => q.type === 'trcGhost');
  assert.ok(P);
  B.x = A.x + 700; const d0 = Math.hypot(P.x - B.x, P.y - B.y + 90);
  steps(M, 70);
  const d1 = Math.hypot(P.x - B.x, P.y - B.y + 90);
  assert.ok(d1 < d0 - 100, 'vem atrás');
  // anda atrás de quem foge para o outro lado
  B.x = A.x - 200;
  const px = P.x; steps(M, 30);
  assert.ok(P.dead || P.x < px, 'muda de direção');
});

test('ideograma bate mais forte em quem está Manchado', () => {
  const dmg = (stain) => {
    const M = match('storm', 900), [A, B] = M.fighters;
    write(M, SEQS.thunder); B.x = A.x + 600;
    if (stain) B.trcStain = 300;
    return hits(steps(M, 1, I.SPECIAL | I.DOWN).concat(steps(M, 40)))[0].dmg;
  };
  assert.ok(dmg(true) > dmg(false));
});

test('Respingo deixa rastro no ar, mancha quem pega; Passo na Folha mergulha no traço; sem traço só recua', () => {
  let M = match('storm', 1000), [A, B] = M.fighters;
  steps(M, 1, I.SPECIAL | I.RIGHT); steps(M, 40);
  const Tr = A.trcStrokes.find(St => St.shape === 'trail');
  assert.ok(Tr && Tr.pts.length > 3, 'o rastro é traço');
  M = match('storm', 260); [A, B] = M.fighters;
  const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(hits(ev)[0] && B.trcStain > 0, 'mancha');

  M = match('storm', 1000); [A, B] = M.fighters;
  steps(M, 1, I.HEAVY | I.RIGHT); steps(M, 44);
  A.x -= 400;
  const tgt = A.trcStrokes[0].pts[A.trcStrokes[0].pts.length >> 1][0];
  const ev2 = steps(M, 1, I.SPECIAL | I.LEFT).concat(steps(M, 20));
  assert.ok(ev2.some(e => e.type === 'trcDiveOut'));
  assert.ok(Math.abs(A.x - tgt) < 30, `saiu do traço ${A.x} ${tgt}`);

  M = match('storm', 600); [A, B] = M.fighters;
  const xa = A.x;
  const ev3 = steps(M, 1, I.SPECIAL | I.LEFT).concat(steps(M, 20));
  assert.ok(!ev3.some(e => e.type === 'trcDiveOut'));
  assert.ok(A.x < xa, 'só recua');
});

test('os dez combos fluidos fecham, deixam peça na folha, e o ← termina do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const shapes = new Set();
  for (const first in FIN) {
    const M = S.createMatch({ p1: 'ink', p2: 'storm', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -50; B.x = 50; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK;
    const d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0, piece = null;
    for (let i = 0; i < 230; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first]) { if (!seen) x0 = Math.sign(B.x - A.x); seen = true; }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
      for (const e of M.events) if (e.type === 'trcPiece') piece = e.shape;
    }
    assert.ok(seen, `${first}: não chegou em ${FIN[first]}`);
    assert.ok(n >= 3, `${FIN[first]}: só ${n} acertos`);
    assert.ok(piece, `${FIN[first]}: sem peça`);
    shapes.add(piece);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), x0, `${FIN[first]} deveria terminar do outro lado`);
    const mv = S.CHARS.ink.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), `${FIN[first]}: precisa de multi e cancelar no supremo`);
  }
  assert.equal(shapes.size, 10, `cada combo deixa uma peça diferente: ${[...shapes]}`);
});

test('os combos de leve escrevem na fila; os de chute não', () => {
  const run = (bit) => {
    const M = match('storm', 100), A = M.fighters[0];
    for (let i = 0; i < 130; i++) S.stepMatch(M, [i % 3 === 0 ? bit : 0, 0]);
    return A.trcQueue.length;
  };
  assert.ok(run(I.LIGHT) > 0);
  assert.equal(run(I.KICK), 0);
});

test('supremo: cinemática, 250 ou mais de dano, bônus por tinta, os traços somem', () => {
  const run = (ink) => {
    const M = match('storm', 240);
    const [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; A.trcInk = ink;
    const hp = B.hp;
    let cine = false;
    for (let i = 0; i < 600; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) { cine = true; assert.equal(M.cine.id, 'trcObra'); }
      if (cine && !M.cine) break;
    }
    assert.ok(cine, 'deveria abrir a cinemática');
    assert.equal(A.trcStrokes.length, 0);
    return hp - B.hp;
  };
  const dry = run(0), wet = run(100);
  assert.ok(dry >= 250, `dano ${dry}`);
  assert.ok(wet - dry >= 30, `bônus por tinta: ${wet - dry}`);
});

test('reset de round: tinta cheia, sem traços, sem fila, sem mancha', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  steps(M, 1, I.HEAVY | I.RIGHT); steps(M, 30);
  B.trcStain = 200; A.trcInk = 10;
  B.hp = 1;
  let k = 0;
  while (M.round === 1 && k++ < 2000) {
    S.stepMatch(M, [k % 40 === 0 ? I.LIGHT | I.RIGHT : 0, 0]);
    const [X, Y] = M.fighters;
    if (Math.abs(X.x - Y.x) > 60) Y.x = X.x + 60;
  }
  assert.equal(M.round, 2);
  let n = 0;
  while (M.phase !== 'fight' && n++ < 900) S.stepMatch(M, [0, 0]);
  S.stepMatch(M, [0, 0]);
  const [A2, B2] = M.fighters;
  assert.equal(A2.trcStrokes.length, 0);
  assert.equal(A2.trcQueue.length, 0);
  assert.ok(A2.trcInk >= 99);
  assert.ok(!(B2.trcStain > 0));
});

test('determinístico com traços e fila correndo', () => {
  const play = () => {
    const r = playMatch(S, { p1: 'ink', p2: 'ronin', s1: 'aggressive', s2: 'chaotic', seed: 11 });
    return JSON.stringify([r.frames, r.winner, r.M.fighters.map(F => [F.x, F.y, F.hp, F.meter, F.trcInk, (F.trcStrokes || []).length])]);
  };
  assert.equal(play(), play());
});

test('a simulação do lutador não lê apresentação', () => {
  for (const f of ['fighters/ink', 'moves/ink', 'moves/ink-special', 'moves/ink-plus', 'moves/ink-combos']) {
    const src = fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!/Math\.random|Kairos|Effects\.|Date\.|document\.|ctx\./.test(src), f);
  }
});

test('a IA forma pelo menos 3 ideogramas diferentes, molha o pincel e fecha combos fluidos', () => {
  const seen = {}, cast = new Set();
  let fin = 0;
  for (let k = 0; k < 8; k++) {
    playMatch(S, {
      p1: 'ink', p2: ['ronin', 'storm', 'hood', 'ninja'][k % 4], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => {
        for (const e of M.events) {
          if (/^trc/.test(e.type)) seen[e.type] = (seen[e.type] || 0) + 1;
          if (e.type === 'trcCast') cast.add(e.key);
          if (e.type === 'move' && e.slot === 0 && /^[LK]C[FDUB]?$/.test(e.id)) fin++;
        }
      },
    });
  }
  assert.ok(cast.size >= 3, `ideogramas: ${[...cast]}`);
  assert.ok(seen.trcStroke > 20, 'pinta');
  assert.ok(fin > 0, 'combos fluidos');
});

test('espelho: dois mestres não pisam no traço um do outro nem confundem a tinta', () => {
  const M = S.createMatch({ p1: 'ink', p2: 'ink', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -300; B.x = 300; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  steps(M, 1, I.HEAVY | I.RIGHT); steps(M, 40);
  assert.ok(A.trcStrokes.length === 1 && B.trcStrokes.length === 0);
  assert.equal(B.trcInk, 100);
  const St = A.trcStrokes[0], m = St.pts[St.pts.length >> 1];
  B.x = m[0]; B.y = m[1] - 90; B.vy = 200; B.st = 'air'; B.anim = 'fall';
  steps(M, 40);
  assert.equal(B.y, 0, 'plataforma do outro não segura');
  assert.ok(B.trcStain > 0, 'tinta do outro mancha');
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['ink', 'ink-special', 'ink-plus', 'ink-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = read('src/fx/ink.js') + read('src/fx/ink-glyphs.js') + read('src/fx/ink-cine.js');
const SFX_SRC = read('src/audio/sfx-ink.js');

test('todo som, efeito de golpe, impacto e evento citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(trc\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(trc\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(trc\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(trc\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(trc\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.trcObra')), /'(trcX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\b`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(trc\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const p of uniq(MOVE_SRC, /PROJ\.(trc\w+) = \{/g)) assert.ok(new RegExp(`PROJ\\.${p}\\.draw =`).test(FX_SRC), `projétil ${p} sem desenho`);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('trc'));
  assert.ok(names.length > 25);
  for (const k of names) SFX[k](X, 0, 1);
});
