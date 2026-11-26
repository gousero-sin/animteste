// Testes do Smeu, o Espírito Faminto: a saciedade (começo, fome que volta, papel que escapa no dano), as três faixas com folga
// e o que cada uma muda (dano, velocidade, pulo, dash no ar, armadura dos pesados), o gancho genérico de tamanho (F.sizeK nas
// caixas, no empurrão e na saída dos projéteis; sem o campo nada muda), comer projétil, engolir (agarrão que não se bloqueia e
// não pega quem está no ar, escondido pelo F.hideT, três mastigadas e o cuspe), a mordida que enche, o ouro (ganância, isca,
// limite de três, comer de volta, sucção mais longe), o Expurgo, a recusa, o supremo, reset de round, determinismo e IA.
// Rodar: node --test tests/smeu.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadSim, playMatch, simFiles } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// a simulação com nomes internos à mão (funções que o harness não expõe)
function loadSimWith(names) {
  const ctx = vm.createContext({ console });
  const code = simFiles().map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const X = vm.runInContext(code + `\n;({ buildRoster, createMatch, stepMatch, CHARS, ${names.join(', ')} })`, ctx, { filename: 'sim-extra.js' });
  X.buildRoster();
  return X;
}

function match(p2 = 'storm', ax = -55, bx = 55, p1 = 'smeu') {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = ax; B.x = bx; A.face = 1; B.face = -1;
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
// põe a saciedade e a faixa direto, com o tamanho já no lugar
const BAND = [[12, 0.9], [50, 1], [92, 1.22]];
function band(F, b) { F.smuFull = BAND[b][0]; F.smuBand = b; F.sizeK = BAND[b][1]; F.smuSizeV = 0; }
const hitsBy = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
function settle(M, n = 90) { const A = M.fighters[0]; for (let i = 0; i < n && A.st !== 'idle'; i++) S.stepMatch(M, [0, 0]); }

// ---------- a saciedade ----------
test('o round começa saciado: 40, faixa do meio, tamanho 1', () => {
  const A = match().fighters[0];
  assert.equal(Math.round(A.smuFull), 40);
  assert.equal(A.smuBand, 1);
  assert.equal(A.sizeK, 1);
});

test('a fome volta sozinha devagar, e o cheio digere mais rápido', () => {
  const M = match('storm', -300, 300), A = M.fighters[0];
  let f0 = A.smuFull;
  steps(M, 300);
  let lost = f0 - A.smuFull;
  assert.ok(lost > 300 * 0.006 * 0.9 && lost < 300 * 0.006 * 1.1, `saciado perdeu ${lost}`);
  band(A, 2); A.smuFull = 95; f0 = A.smuFull;
  steps(M, 300);
  lost = f0 - A.smuFull;
  assert.ok(lost > 300 * 0.035 * 0.9 && lost < 300 * 0.035 * 1.1, `cheio perdeu ${lost}`);
});

test('apanhar faz o papel-moeda escapar: cai 0,018 por ponto de dano', () => {
  const M = match('storm', -60, 60), [A, B] = M.fighters;
  const f0 = A.smuFull;
  S.startMoveForTest(M, B, 'H');
  const ev = steps(M, 40);
  const dmg = A.hpMax - A.hp;
  assert.ok(dmg > 0, 'apanhou');
  assert.ok(ev.some(e => e.type === 'smuSpill' && e.slot === 0), 'o papel escapou');
  const lost = f0 - A.smuFull - 40 * 0.006;
  assert.ok(Math.abs(lost - dmg * 0.018) < 0.2, `perdeu ${lost}, esperado ${dmg * 0.018}`);
});

test('faixas com folga: só troca passando do limite, e avisa a troca', () => {
  const M = match('storm', -300, 300), A = M.fighters[0];
  A.smuFull = 28.6; let ev = steps(M, 1);
  assert.equal(A.smuBand, 1, 'saciado aguenta 2 pontos abaixo de 30');
  A.smuFull = 27.5; ev = steps(M, 1);
  assert.equal(A.smuBand, 0);
  assert.ok(ev.some(e => e.type === 'smuBand' && e.from === 1 && e.to === 0));
  A.smuFull = 29.9; steps(M, 1);
  assert.equal(A.smuBand, 0, 'faminto só sobe em 30');
  A.smuFull = 70.2; ev = steps(M, 1);
  assert.equal(A.smuBand, 2);
  assert.ok(ev.some(e => e.type === 'smuBand' && e.to === 2));
  A.smuFull = 68.5; steps(M, 1);
  assert.equal(A.smuBand, 2, 'cheio aguenta até 68');
});

test('a troca de faixa incha numa mola (passa do ponto e volta) sem travar o controle', () => {
  const M = match('storm', -300, 300), A = M.fighters[0];
  A.smuFull = 75; steps(M, 1);
  let peak = 0, attacked = false;
  for (let i = 0; i < 140; i++) {
    steps(M, 1, i === 6 ? I.LIGHT : 0);
    peak = Math.max(peak, A.sizeK);
    if (A.st === 'attack') attacked = true;
  }
  const full = 1.22;
  assert.ok(peak > full, `passa do ponto: ${peak}`);
  assert.ok(Math.abs(A.sizeK - full) < 0.003, `assenta: ${A.sizeK}`);
  assert.ok(attacked, 'atacou durante a troca');
});

test('dano pela faixa: faminto 92%, saciado 96%, cheio 100%', () => {
  const dmg = b => {
    const M = match('storm', -50, 50), A = M.fighters[0];
    band(A, b);
    S.startMoveForTest(M, A, 'L1');
    return hitsBy(steps(M, 30))[0].dmg;
  };
  const base = S.CHARS.smeu.moves.L1.hits[0].dmg;
  assert.equal(dmg(2), base);
  assert.equal(dmg(1), Math.round(base * 0.96));
  assert.equal(dmg(0), Math.round(base * 0.92));
});

test('faixas: faminto mais rápido e pula mais alto; cheio mais lento, pula baixo e sem dash no ar', () => {
  const run = b => {
    const M = match('storm', -300, 300), A = M.fighters[0];
    band(A, b); steps(M, 2);
    const k = A.moveK;
    steps(M, 1, I.UP);
    let top = 0;
    for (let i = 0; i < 70; i++) { steps(M, 1); top = Math.min(top, A.y); }
    return { k, top };
  };
  const h = run(0), s = run(1), c = run(2);
  assert.ok(h.k > s.k && s.k > c.k, `velocidade ${h.k} ${s.k} ${c.k}`);
  assert.ok(h.top < s.top && s.top < c.top, `altura ${h.top} ${s.top} ${c.top}`);
  const M = match('storm', -300, 300), A = M.fighters[0];
  band(A, 2); steps(M, 2);
  steps(M, 1, I.UP); steps(M, 6);
  assert.ok(A.airDash >= S.CHARS.smeu.stats.airDashes, 'cheio gasta o dash no ar');
});

test('cheio: os pesados aguentam um golpe (armadura de um acerto)', () => {
  const M = match('storm', -60, 60), [A, B] = M.fighters;
  band(A, 2);
  S.startMoveForTest(M, A, 'H');
  assert.equal(A.smuArmor, 1, 'cheio: o pesado começa com armadura');
  S.startMoveForTest(M, B, 'L1');
  const ev = steps(M, 12);
  assert.ok(ev.some(e => e.type === 'smuArmorBreak' && e.slot === 0), 'a armadura segurou e quebrou');
  assert.equal(A.mv, 'H', 'o pesado continua');
  // saciado não tem armadura: o mesmo golpe derruba o pesado
  const M2 = match('storm', -60, 60), [A2, B2] = M2.fighters;
  S.startMoveForTest(M2, A2, 'H'); S.startMoveForTest(M2, B2, 'L1');
  steps(M2, 12);
  assert.notEqual(A2.mv, 'H');
});

// ---------- o gancho genérico de tamanho ----------
test('gancho F.sizeK: caixas crescem em volta da âncora no chão; sem o campo nada muda', () => {
  const M = match('monk', -100, 100, 'storm'), F = M.fighters[0];
  const b = [10, -150, 40, 60];
  const w1 = S.worldBox(F, b);
  F.sizeK = 1; const w1b = S.worldBox(F, b);
  F.sizeK = 1.5; const w2 = S.worldBox(F, b);
  delete F.sizeK;
  assert.deepEqual(w1, w1b);
  assert.ok(Math.abs((w2[0] - F.x) - (w1[0] - F.x) * 1.5) < 1e-9 && Math.abs((w2[1] - F.y) - (w1[1] - F.y) * 1.5) < 1e-9);
  assert.ok(Math.abs(w2[2] - w1[2] * 1.5) < 1e-9 && Math.abs(w2[3] - w1[3] * 1.5) < 1e-9);
  const h1 = S.hurtboxes(F); F.sizeK = 1.5; const h2 = S.hurtboxes(F); delete F.sizeK;
  assert.equal(h1.length, h2.length);
  h1.forEach((x, i) => assert.ok(Math.abs(h2[i][3] - x[3] * 1.5) < 1e-9 && Math.abs((h2[i][1] - F.y) - (x[1] - F.y) * 1.5) < 1e-9));
});

test('gancho F.sizeK: o empurrão entre corpos usa a largura no tamanho', () => {
  const gap = k => {
    const M = match('monk', 0, 10, 'storm'), [A, B] = M.fighters;
    A.x = 0; B.x = 10; if (k) A.sizeK = k;
    steps(M, 1);
    return B.x - A.x;
  };
  const g1 = gap(0), g15 = gap(1.5);
  assert.ok(g15 > g1 + 10, `${g1} → ${g15}`);
});

test('gancho F.sizeK: projétil sai da mão no tamanho; worldOut não escala', () => {
  // versão final: a lança de gelo saiu com o kit velho do gelo; o jato da Iara sai da mão
  const M = match('storm', -200, 200, 'tide'), [F, O] = M.fighters;
  const P1 = S.spawnProjectile(M, F, O, 'tdeJet', {});
  F.sizeK = 1.5;
  const P2 = S.spawnProjectile(M, F, O, 'tdeJet', {});
  assert.ok(Math.abs((P2.x - F.x) - (P1.x - F.x) * 1.5) < 1e-6 && Math.abs((P2.y - F.y) - (P1.y - F.y) * 1.5) < 1e-6);
  const R = S.spawnProjectile(M, F, O, 'smuRiver', { side: 1 });
  assert.equal(R.x, F.x, 'worldOut fica onde o init pôs');
  delete F.sizeK;
});

test('gancho F.sizeK no elenco: os patins da Faísca param no corpo do Smeu na largura dele', () => {
  const X = loadSimWith(['fscBumpLimit']);
  const M = X.createMatch({ p1: 'spark', p2: 'smeu', seed: 3, skipIntro: true });
  const [F, O] = M.fighters;
  X.stepMatch(M, [0, 0]);
  F.x = 0; F.face = 1; F.vx = 0; O.vx = 0;
  const w = k => 28 * (X.CHARS.spark.R.s + X.CHARS.smeu.R.s * k);
  O.sizeK = 1; O.x = w(1) + 5;
  assert.ok(Math.abs(X.fscBumpLimit(M, F, O, 2000) - (5 * 60 + 24)) < 1e-6, 'tamanho 1: igual a antes');
  O.sizeK = 1.22;
  assert.equal(X.fscBumpLimit(M, F, O, 2000), 24, 'cheio: ela já encostou no corpo maior');
});

test('Pescoço de Lanterna: cheio vira o bote baixo (HBc), a lanterna desce junto com a caixa e pega quem é baixo', () => {
  const run = b => {
    const M = match('ninja', -100, 100), A = M.fighters[0];
    band(A, b);
    S.startMoveForTest(M, A, 'HB');
    return steps(M, 30);
  };
  const full = run(2), mid = run(1);
  assert.ok(full.some(e => e.type === 'move' && e.id === 'HBc'), 'cheio troca pelo HBc');
  assert.ok(hitsBy(full).length > 0, 'cheio acerta a Ninja');
  assert.ok(!mid.some(e => e.type === 'move' && e.id === 'HBc'), 'saciado fica no HB');
  assert.ok(hitsBy(mid).length > 0, 'saciado acerta a Ninja');
  // a caixa do bote baixo fica abaixo da do normal (a lanterna desenhada desce junto: pose smuNeckLow)
  const hb = S.CHARS.smeu.moves.HB.hits[0].boxes[0][0], low = S.CHARS.smeu.moves.HBc.hits[0].boxes[0][0];
  assert.ok(low[1] > hb[1] + 15, `caixa baixa ${low[1]} x ${hb[1]}`);
});

test('Pescoço de Lanterna (desenho): pescoço comprido conta do quadril; o atraso da cabeça no hitstop não puxa a lanterna para trás', () => {
  // o desenho do aparelho (apresentação) carregado junto com a simulação, para medir a lanterna num esqueleto feito à mão
  const ctx = vm.createContext({ console });
  const files = simFiles().concat(['src/fighters/draw-smeu-rig.js']);
  const code = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const X = vm.runInContext(code + '\n;({ buildRoster, CHARS, NP, PX, smuLanternAt })', ctx, { filename: 'draw-extra.js' });
  X.buildRoster();
  const R = X.CHARS.smeu.R;
  const skel = (headX, cl, ca) => {
    const P = new Float32Array(X.NP); P[X.PX.cl] = cl; P[X.PX.ca] = ca;
    return { face: 1, R, P, hip: [10, -90], neck: [14, -160], head: [headX, -175] };
  };
  // a cabeça 40 px mais para trás (o atraso de inércia da vista, parado no hitstop)
  const longA = X.smuLanternAt(skel(20, 120, -6)).c, longB = X.smuLanternAt(skel(-20, 120, -6)).c;
  assert.ok(Math.abs(longA[0] - longB[0]) < 8, `bote: a lanterna fica onde a caixa está (${longA[0].toFixed(1)} x ${longB[0].toFixed(1)})`);
  assert.ok(longA[0] - 10 > 120 * R.s, 'bote: a lanterna vai longe, à frente do quadril');
  // pescoço curto (as mordidas dos combos): a lanterna segue a cabeça como antes
  const shortA = X.smuLanternAt(skel(20, 16, 6)).c, shortB = X.smuLanternAt(skel(-20, 16, 6)).c;
  assert.ok(shortA[0] - shortB[0] > 35, `mordida curta: segue a cabeça (${(shortA[0] - shortB[0]).toFixed(1)})`);
});

test('o Smeu cheio acerta mais longe e é acertado mais fácil (as caixas crescem com ele)', () => {
  const reach = b => { const M = match('storm', -50, 50), A = M.fighters[0]; band(A, b); return S.moveReach ? S.moveReach(A, 'H') : null; };
  const boxW = b => { const M = match('storm', -50, 50), A = M.fighters[0]; band(A, b); const hb = S.hurtboxes(A)[0]; return hb[2] * hb[3]; };
  assert.ok(boxW(2) > boxW(1) && boxW(1) > boxW(0));
  const hitAt = (b, d) => { const M = match('monk', -d / 2, d / 2), A = M.fighters[0]; band(A, b); M.fighters[1].x = A.x + d; S.startMoveForTest(M, A, 'HF'); return hitsBy(steps(M, 40)).length > 0; };
  // uma distância em que só o cheio alcança
  let d = 150; while (d < 600 && hitAt(1, d)) d += 10;
  assert.ok(hitAt(2, d), `cheio alcança ${d}`);
  void reach;
});

// ---------- comer ----------
test('Devorar engole o projétil do oponente e enche a fome', () => {
  // versão final: o especial do gelo refeito não é projétil; o jato da Iara é
  const M = match('tide', -260, 260), [A, B] = M.fighters;
  const f0 = A.smuFull;
  S.startMoveForTest(M, B, 'SN');
  let ev = steps(M, 10);
  ev = ev.concat(steps(M, 40, i => (i === 0 ? I.SPECIAL : 0)));
  const eat = ev.find(e => e.type === 'smuEatProj');
  assert.ok(eat, 'comeu o jato');
  assert.ok(eat.gain >= 6 && eat.gain <= 20);
  assert.ok(A.smuFull > f0 + 4, `${f0} → ${A.smuFull}`);
  assert.equal(A.hp, A.hpMax, 'não apanhou do jato');
});

test('engolir: puxa quem está de pé, engole no fim, some lá dentro, mastiga três vezes e cospe derrubando (+32 e os acertos)', () => {
  const M = match('monk', -80, 80), [A, B] = M.fighters;
  const f0 = A.smuFull;
  let ev = steps(M, 36, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'smuSwallow'), 'engoliu');
  assert.equal(A.mv, 'SG');
  assert.equal(B.smuIn, 0);
  ev = steps(M, 10);
  assert.ok(B.hideT > 0 && B.noPush, 'escondido lá dentro');
  for (let i = 0; i < 160 && A.mv === 'SG'; i++) ev = ev.concat(steps(M, 1));
  ev = ev.concat(steps(M, 2));
  assert.equal(ev.filter(e => e.type === 'smuChew').length, 3);
  assert.ok(ev.some(e => e.type === 'smuSpitOut'));
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0 && e.fx === 'smuSpit') || B.st === 'down' || B.st === 'juggle', 'cuspido');
  assert.equal(B.hideT, 0); assert.ok(!B.noPush); assert.equal(B.smuIn, -1);
  assert.ok(A.smuFull - f0 > 30 - 80 * 0.02, `encheu ${A.smuFull - f0}`);
  assert.ok(B.hpMax - B.hp >= 80, `dano ${B.hpMax - B.hp}`);
});

test('engolir não se bloqueia, a sucção vence quem anda para trás de perto, e não pega quem está no ar', () => {
  let M = match('monk', -55, 55), [A, B] = M.fighters;
  let ev = steps(M, 36, i => (i === 0 ? I.SPECIAL : 0), I.RIGHT);   // o oponente segurando para trás (defesa) desde o começo
  assert.ok(ev.some(e => e.type === 'smuSwallow'), 'engole quem defende');
  assert.ok(!ev.some(e => e.type === 'block'), 'nada de defesa');
  // de longe dá para fugir andando para trás (a caminhada fica lenta, mas a sucção perde força com a distância)
  M = match('monk', -80, 80);
  ev = steps(M, 40, i => (i === 0 ? I.SPECIAL : 0), I.RIGHT);
  assert.ok(!ev.some(e => e.type === 'smuSwallow'), 'de longe escapa');
  M = match('monk', -80, 80); [A, B] = M.fighters;
  ev = steps(M, 36, i => (i === 0 ? I.SPECIAL : 0), i => (i === 24 ? I.UP : 0));
  assert.ok(!ev.some(e => e.type === 'smuSwallow'), 'no ar escapa');
  void A;
});

test('cada acerto alimenta (+4) e a mordida que acerta rende mais (+7 a mais)', () => {
  let M = match('storm', -50, 50), A = M.fighters[0];
  let f0 = A.smuFull;
  S.startMoveForTest(M, A, 'L1');
  steps(M, 30);
  const plain = A.smuFull - f0;
  assert.ok(Math.abs(plain - (4 - 30 * 0.006)) < 0.05, `acerto comum ${plain}`);
  M = match('storm', -50, 50); A = M.fighters[0]; f0 = A.smuFull;
  S.startMoveForTest(M, A, 'L3');
  const ev = steps(M, 30);
  assert.ok(ev.some(e => e.type === 'smuBite'));
  assert.ok(Math.abs(A.smuFull - f0 - (11 - 30 * 0.006)) < 0.05, `mordida ${A.smuFull - f0}`);
});

test('os dez combos fluidos mordem: cada um tem um acerto com bite', () => {
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) {
    const mv = S.CHARS.smeu.moves[id];
    assert.ok(mv, id);
    assert.ok(mv.hits.some(h => h.bite), `${id} sem mordida`);
  }
});

// ---------- o ouro ----------
test('Oferenda: custa 12; acertou, o oponente fica Ganancioso', () => {
  const M = match('monk', -200, 30), [A, B] = M.fighters;
  const f0 = A.smuFull;
  let low = f0;
  const ev = steps(M, 60, i => { low = Math.min(low, A.smuFull); return i === 0 ? I.SPECIAL | I.RIGHT : 0; });
  assert.equal(ev.filter(e => e.type === 'proj' && e.ptype === 'smuGold').length, 1);
  assert.ok(f0 - low > 11.9 && f0 - low < 12.3, `pagou 12: ${f0 - low}`);
  assert.ok(ev.some(e => e.type === 'smuGreed' && e.slot === 1 && e.how === 'hit'), 'ganancioso');
  assert.ok(B.smuGreedT > 0);
});

test('o lingote que erra fica de isca; quem pisa fica Ganancioso; no máximo três no chão', () => {
  const M = match('monk', -600, 600), [A, B] = M.fighters;
  A.smuFull = 100;
  for (let k = 0; k < 4; k++) { steps(M, 1, I.SPECIAL | I.RIGHT); settle(M); steps(M, 30); A.smuFull = 100; }
  const golds = M.projectiles.filter(P => !P.dead && P.type === 'smuGold' && P.o.floor);
  assert.equal(golds.length, 3);
  const g = golds[golds.length - 1];
  B.x = g.x + 60;
  const ev = steps(M, 40, 0, I.LEFT);
  assert.ok(ev.some(e => e.type === 'smuGreed' && e.how === 'step'));
  assert.ok(B.smuGreedT > 0);
});

test('ele come o próprio ouro de volta (+18; a Oferenda custa 12)', () => {
  const M = match('monk', -600, 600), A = M.fighters[0];
  steps(M, 1, I.SPECIAL | I.RIGHT); settle(M); steps(M, 40);
  const g = M.projectiles.find(P => !P.dead && P.type === 'smuGold' && P.o.floor);
  assert.ok(g, 'isca no chão');
  const f0 = A.smuFull;
  const ev = steps(M, 80, I.RIGHT);
  assert.ok(ev.some(e => e.type === 'smuEatGold'));
  assert.ok(A.smuFull - f0 > 16.5, `${A.smuFull - f0}`);
});

test('contra o Ganancioso o Devorar puxa de muito mais longe', () => {
  const pulled = greedy => {
    const M = match('monk', -230, 230), [, B] = M.fighters;
    if (greedy) B.smuGreedT = 200;
    const x0 = B.x;
    steps(M, 30, i => (i === 0 ? I.SPECIAL : 0));
    return x0 - B.x;
  };
  assert.ok(pulled(false) < 1, 'fora do alcance normal');
  assert.ok(pulled(true) > 60, 'ganancioso é puxado');
});

// ---------- gastar ----------
test('recusa: Oferenda sem 12 e Expurgo sem 30 não saem e avisam', () => {
  const M = match('storm', -200, 200), A = M.fighters[0];
  A.smuFull = 8;
  let ev = steps(M, 4, i => (i === 0 ? I.SPECIAL | I.RIGHT : I.RIGHT));
  assert.ok(ev.some(e => e.type === 'smuDeny' && e.id === 'SF'));
  assert.notEqual(A.mv, 'SF'); assert.notEqual(A.mv, 'SN');
  settle(M); steps(M, 30);
  A.smuFull = 20;
  ev = steps(M, 4, i => (i === 0 ? I.SPECIAL | I.DOWN : I.DOWN));
  assert.ok(ev.some(e => e.type === 'smuDeny' && e.id === 'SD'));
  assert.notEqual(A.mv, 'SD');
});

test('Expurgo: vomita tudo, o dano vem da saciedade gasta e ele volta Faminto', () => {
  const run = full => {
    const M = match('storm', -150, 150), [A, B] = M.fighters;
    A.smuFull = full; steps(M, 1);
    S.startMoveForTest(M, A, 'SD');
    const ev = steps(M, 80);
    return { dmg: B.hpMax - B.hp, A, ev };
  };
  const big = run(90), small = run(40);
  assert.ok(big.dmg > small.dmg + 30, `${small.dmg} → ${big.dmg}`);
  assert.ok(big.dmg >= 80, `cheio: ${big.dmg}`);
  assert.ok(big.A.smuFull < 8 && big.A.smuBand === 0, `sobra ${big.A.smuFull}`);
  assert.ok(big.ev.some(e => e.type === 'smuBand' && e.to === 0));
});

// ---------- supremo ----------
test('supremo: dano base de 250+ e a saciedade vira dano extra; ele volta Faminto', () => {
  const run = full => {
    const M = match('storm', -130, 130), [A, B] = M.fighters;
    A.meter = 100; A.smuFull = full; steps(M, 1);
    const ev = steps(M, 460, i => (i === 0 ? I.SUPER : 0));
    return { ev, A, B, dmg: B.hpMax - B.hp };
  };
  const lo = run(10), hi = run(95);
  assert.ok(lo.ev.some(e => e.type === 'cineStart' && e.id === 'smuBanquet'));
  assert.ok(lo.ev.some(e => e.type === 'smuXStart'));
  assert.ok(lo.dmg >= 250, `base ${lo.dmg}`);
  assert.ok(hi.dmg >= lo.dmg + 50, `saciedade vira dano: ${lo.dmg} → ${hi.dmg}`);
  assert.ok(hi.A.smuFull < 10 && hi.A.smuBand === 0, `depois: ${hi.A.smuFull}`);
  assert.ok(Math.abs(hi.A.sizeK - 0.9) < 0.01);
});

// ---------- round, determinismo, IA ----------
test('round novo devolve a saciedade de partida e o tamanho', () => {
  const r = playMatch(S, {
    p1: 'smeu', p2: 'storm', s1: 'aggressive', s2: 'aggressive', seed: 6,
    onFrame(M) {
      const A = M.fighters[0];
      if (M.phase === 'fight' && M.phaseT === 2) { assert.ok(Math.abs(A.smuFull - 40) < 0.1, `round ${M.round}: ${A.smuFull}`); assert.equal(A.smuBand, 1); }
      assert.ok(A.smuFull >= 0 && A.smuFull <= 100);
      assert.ok(A.sizeK > 0.8 && A.sizeK < 1.35, `tamanho ${A.sizeK}`);
    },
  });
  assert.equal(r.M.phase, 'matchEnd');
});

test('determinismo: a mesma partida dá o mesmo resultado', () => {
  const a = playMatch(S, { p1: 'smeu', p2: 'tide', s1: 'chaotic', s2: 'aggressive', seed: 21 });
  const b = playMatch(S, { p1: 'smeu', p2: 'tide', s1: 'chaotic', s2: 'aggressive', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  assert.equal(a.M.fighters[0].hp, b.M.fighters[0].hp);
  assert.equal(a.M.fighters[0].smuFull, b.M.fighters[0].smuFull);
});

test('nada sorteado na simulação do Smeu', () => {
  for (const f of ['src/fighters/smeu.js', 'src/moves/smeu.js', 'src/moves/smeu-special.js', 'src/moves/smeu-plus.js', 'src/moves/smeu-combos.js']) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/Math\.random/.test(src), f);
  }
});

test('os 49 golpes obrigatórios existem', () => {
  const C = S.CHARS.smeu;
  const FULL = ['L1', 'L2', 'LF', 'LU', 'LD', 'LB', 'H', 'HF', 'HU', 'HD', 'HB', 'K', 'KF', 'KU', 'KD', 'KB',
    'SN', 'SF', 'SU', 'SD', 'SB', 'JL', 'JLD', 'JH', 'JHD', 'JK', 'JKD', 'JS', 'JSD', 'LC', 'X',
    'LF2', 'LD2', 'LU2', 'LB2', 'LCF', 'LCD', 'LCU', 'LCB', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
  assert.deepEqual(FULL.filter(id => !C.moves[id]), []);
});

test('a IA come e gasta: Devorar, Oferenda, Expurgo e combos fluidos aparecem em partidas', () => {
  const used = {};
  for (const [p2, seed] of [['storm', 2], ['ice', 5], ['tide', 8], ['monk', 11]]) {
    const r = playMatch(S, { p1: 'smeu', p2, s1: seed % 2 ? 'aggressive' : 'chaotic', s2: 'defensive', seed });
    for (const k in r.counts.moves) if (k.startsWith('smeu.')) used[k.slice(5)] = (used[k.slice(5)] || 0) + r.counts.moves[k];
  }
  for (const id of ['SN', 'SF', 'SD']) assert.ok(used[id] > 0, `a IA não usou ${id}: ${JSON.stringify(used)}`);
  assert.ok(Object.keys(used).filter(k => ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'].includes(k)).length >= 3, 'combos fluidos');
});
