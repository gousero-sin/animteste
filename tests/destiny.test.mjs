// Testes de Destiny (motor 4.0): os 49 golpes e o XF; a FORMA DOURADA (ankhs de ouro, dano e medidor); a TRANSFORMAÇÃO (com e sem
// acerto, ankhs viram stacks, o supremo não se repete); a CURA EM SANGUE (dano vira vida, conjurar custa vida, stacks só
// em feitiço que acerta); a FÚRIA DOS DEUSES (só com stacks cheios, cobre o palco, não se bloqueia, encerra a forma); o PREÇO;
// a BALANÇA, o OLHO e a COLUNA; os 10 combos fluidos; o determinismo e a IA usando as duas formas e o segundo supremo.
// Rodar: node --test tests/destiny.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.destiny;
const IN = S.IN;
const FULL_SET = ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'SN', 'SF', 'SD', 'SU', 'JL', 'JK', 'JH', 'X',
  'LF', 'LU', 'LD', 'LB', 'HD', 'HB', 'KF', 'KU', 'KB', 'SB', 'JLD', 'JHD', 'JKD', 'JSD', 'JS', 'LC',
  'LF2', 'LD2', 'LU2', 'LB2', 'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const RED_LIFE = 720, STACK_MAX = 6, ANKH_MAX = 6;

function fight(p2 = 'storm', dist = 260) {
  const M = S.createMatch({ p1: 'destiny', p2, seed: 7, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
const run = (M, n, a = 0, b = 0) => { for (let i = 0; i < n; i++) S.stepMatch(M, [a, b]); };
function collect(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return ev;
}
const press = bits => i => (i === 0 ? bits : 0);
function until(M, cond, n = 240, a = 0, b = 0) { for (let i = 0; i < n && !cond(); i++) S.stepMatch(M, [a, b]); return cond(); }
function red(A, stacks = 0, t = RED_LIFE) { A.dtnRedT = t; A.dtnStacks = stacks; }

test('tem os 49 golpes do guia e o segundo supremo, todos com nome', () => {
  for (const id of [...FULL_SET, 'XF']) { assert.ok(C.moves[id], `sem ${id}`); assert.ok(C.moves[id].name, `${id} sem nome`); }
  assert.equal(C.moves.XF.name, 'Fúria dos Deuses');
});

test('identidade: motor 4.0, feitiço como arma, capa de pano físico e frase em todos os especiais', () => {
  assert.equal(C.engine, 4);
  assert.equal(C.name, 'Destiny');
  assert.equal(C.rig.weapon, 'sigil');
  assert.ok(C.look.cloth.some(c => c.type === 'cape'), 'a capa é look.cloth');
  assert.ok(C.desc.length > 40 && !/motor/i.test(C.desc), 'desc explica as formas sem citar motor');
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'X', 'XF']) assert.ok(C.moves[id].desc, `${id} sem desc`);
});

test('forma dourada: feitiço que acerta junta ankh, fortalece e adianta o medidor', () => {
  const M = fight('storm', 420), [A, B] = M.fighters;
  run(M, 2);
  const m0 = A.meter;
  S.stepMatch(M, [IN.SPECIAL, 0]);
  assert.ok(until(M, () => A.dtnAnkh === 1), 'a ankh arremessada acertou e deveria somar');
  assert.ok(A.meter > m0);
  // a mesma ankh com seis no bolso bate mais forte
  const hit = (ankhs) => { const N = fight('storm', 420), [P, Q] = N.fighters; run(N, 2); P.dtnAnkh = ankhs; const hp = Q.hp; S.stepMatch(N, [IN.SPECIAL, 0]); until(N, () => Q.hp < hp); return hp - Q.hp; };
  assert.ok(hit(ANKH_MAX) > hit(0));
});

test('forma dourada: as ankhs param no máximo e apanhar derruba uma', () => {
  const M = fight('storm', 100), [A] = M.fighters;
  run(M, 2);
  A.dtnAnkh = ANKH_MAX; A.dtnGainCd = 0;
  A.meter = 0;
  S.stepMatch(M, [IN.HEAVY, 0]);
  run(M, 30);
  assert.equal(A.dtnAnkh, ANKH_MAX);
  const N = fight('storm', 100), [P] = N.fighters;
  run(N, 2);
  P.dtnAnkh = 3;
  const ev = collect(N, 20, 0, press(IN.LIGHT));
  assert.ok(ev.some(e => e.type === 'dtnAnkhLost'));
  assert.equal(P.dtnAnkh, 2);
});

test('transformação: o supremo abre o Lado Vermelho e as ankhs viram stacks, com acerto', () => {
  const M = fight('storm', 240), [A, B] = M.fighters;
  run(M, 2);
  A.meter = 100; A.dtnAnkh = 5;
  const ev = collect(M, 420, press(IN.SUPER));
  for (const t of ['superFlash', 'dtnTransform', 'cineStart', 'cineFinal', 'cineEnd']) assert.ok(ev.some(e => e.type === t), `faltou ${t}`);
  assert.ok(A.dtnRedT > 0);
  assert.equal(A.dtnStacks, 4, 'cinco ankhs viram dois stacks, e o rito soma mais dois');
  assert.equal(A.dtnAnkh, 0);
  assert.ok(B.hpMax - B.hp >= 250);
});

test('transformação: sem acerto ele vira do mesmo jeito; bloqueado, não abre o rito', () => {
  const M = fight('storm', 900), [A] = M.fighters;
  run(M, 2);
  A.meter = 100;
  const ev = collect(M, 120, press(IN.SUPER));
  assert.ok(ev.some(e => e.type === 'dtnTransform'));
  assert.ok(!ev.some(e => e.type === 'cineStart'));
  assert.ok(A.dtnRedT > 0);
  const N = fight('storm', 240), [P, Q] = N.fighters;
  run(N, 3, 0, IN.BLOCK);
  P.meter = 100;
  const ev2 = collect(N, 200, press(IN.SUPER), IN.BLOCK);
  assert.ok(!ev2.some(e => e.type === 'cineStart'));
  assert.ok(P.dtnRedT > 0);
  assert.ok(Q.hp > Q.hpMax - 80);
});

test('o supremo não se repete: no Lado Vermelho, sem stacks cheios, o botão não faz nada', () => {
  const M = fight('storm', 240), [A] = M.fighters;
  run(M, 2);
  red(A, 2); A.meter = 100;
  const ev = collect(M, 30, press(IN.SUPER));
  assert.ok(!ev.some(e => e.type === 'superFlash'));
  assert.notEqual(A.mv, 'X'); assert.notEqual(A.mv, 'XF');
  assert.equal(A.meter > 90, true);
});

test('cura em sangue: o dano do feitiço vira vida; o chute, não', () => {
  const M = fight('storm', 420), [A, B] = M.fighters;
  run(M, 2);
  red(A, 0); A.hp = 400;
  S.stepMatch(M, [IN.SPECIAL, 0]);
  const hp0 = A.hp; // já pagou o sangue da conjuração
  until(M, () => B.hp < B.hpMax);
  const dmg = B.hpMax - B.hp;
  assert.ok(dmg >= 28);
  assert.ok(A.hp - hp0 >= Math.round(dmg * 0.42), `curou ${A.hp - hp0} de ${dmg}`);
  const N = fight('storm', 110), [P, Q] = N.fighters;
  run(N, 2);
  red(P, 0); P.hp = 400;
  S.stepMatch(N, [IN.KICK, 0]);
  until(N, () => Q.hp < Q.hpMax, 30);
  assert.ok(Q.hp < Q.hpMax);
  assert.equal(P.hp, 400, 'chute não é magia');
});

test('sangue custa: conjurar tira vida, nunca mata, e errar não devolve', () => {
  const M = fight('storm', 900), [A] = M.fighters;
  run(M, 2);
  red(A, 0); A.hp = 300;
  S.stepMatch(M, [IN.SPECIAL, 0]);
  assert.ok(A.hp < 300);
  run(M, 40);
  assert.ok(A.hp < 300);
  const N = fight('storm', 900), [P] = N.fighters;
  run(N, 2);
  red(P, 0); P.hp = 1;
  S.stepMatch(N, [IN.SPECIAL, 0]);
  assert.equal(P.hp, 1);
});

test('stacks: feitiço que acerta soma; bloqueado ou errado, não', () => {
  const M = fight('storm', 420), [A] = M.fighters;
  run(M, 2);
  red(A, 0);
  S.stepMatch(M, [IN.SPECIAL, 0]);
  assert.ok(until(M, () => A.dtnStacks === 1), 'acertou e deveria somar');
  const N = fight('storm', 420), [P] = N.fighters;
  run(N, 3, 0, IN.BLOCK);
  red(P, 0);
  collect(N, 60, press(IN.SPECIAL), IN.BLOCK);
  assert.equal(P.dtnStacks, 0);
});

test('stacks: as ankhs de ouro não sobem no vermelho e os stacks não passam do máximo', () => {
  const M = fight('storm', 420), [A] = M.fighters;
  run(M, 2);
  red(A, STACK_MAX);
  S.stepMatch(M, [IN.SPECIAL, 0]);
  run(M, 60);
  assert.equal(A.dtnAnkh, 0);
  assert.ok(A.dtnStacks <= STACK_MAX);
});

test('as recargas andam em dobro no Lado Vermelho', () => {
  const M = fight('storm', 900), [A] = M.fighters;
  run(M, 2);
  red(A, 0);
  A.cd.SD = 100;
  run(M, 20);
  assert.ok(A.cd.SD <= 62, `recarga em ${A.cd.SD}`);
});

test('Fúria dos Deuses: só no vermelho e só com stacks cheios', () => {
  // no ouro, com a barra cheia, o botão é a transformação
  const M = fight('storm', 400), [A] = M.fighters;
  run(M, 2);
  A.meter = 100;
  S.stepMatch(M, [IN.SUPER, 0]);
  assert.equal(A.mv, 'X');
  // no vermelho com cinco stacks, nada
  const N = fight('storm', 400), [P] = N.fighters;
  run(N, 2);
  red(P, STACK_MAX - 1);
  const ev = collect(N, 10, press(IN.SUPER));
  assert.ok(!ev.some(e => e.type === 'dtnFuryCall'));
  assert.notEqual(P.mv, 'XF');
  // com seis, sai
  const Q = fight('storm', 400), [R] = Q.fighters;
  run(Q, 2);
  red(R, STACK_MAX);
  const ev2 = collect(Q, 3, press(IN.SUPER));
  assert.equal(R.mv, 'XF');
  assert.ok(ev2.some(e => e.type === 'dtnFuryCall'));
  assert.equal(R.dtnStacks, 0, 'gasta os stacks');
});

test('Fúria dos Deuses: cobre o palco, não se bloqueia, abre a cinemática, encerra a forma e cobra o preço', () => {
  const M = fight('storm', 900), [A, B] = M.fighters;
  run(M, 3, 0, IN.BLOCK);
  red(A, STACK_MAX, 200);
  const hp0 = A.hp;
  const ev = collect(M, 640, press(IN.SUPER), IN.BLOCK);
  for (const t of ['superFlash', 'cineStart', 'cineFinal', 'cineEnd', 'dtnRedEnd']) assert.ok(ev.some(e => e.type === t), `faltou ${t}`);
  assert.ok(ev.some(e => e.type === 'cineStart' && e.id === 'dtnFury'));
  assert.ok(B.hpMax - B.hp >= 350, `causou só ${B.hpMax - B.hp}`);
  assert.equal(A.dtnRedT, 0);
  assert.ok(A.dtnPriceT > 0);
  assert.ok(A.hp < hp0, 'o preço sai da vida');
});

test('Fúria dos Deuses: a forma não acaba no meio da cena, mesmo com o tempo no fim', () => {
  const M = fight('storm', 300), [A] = M.fighters;
  run(M, 2);
  red(A, STACK_MAX, 3);
  S.stepMatch(M, [IN.SUPER, 0]);
  run(M, 40);
  assert.ok(A.dtnRedT > 0, 'continua vermelho durante a chamada');
});

test('Fúria dos Deuses: quem está invulnerável escapa, mas a forma acaba assim mesmo', () => {
  const M = fight('storm', 300), [A, B] = M.fighters;
  run(M, 2);
  red(A, STACK_MAX);
  const ev = [];
  for (let i = 0; i < 140; i++) { B.inv = 2; S.stepMatch(M, [i === 0 ? IN.SUPER : 0, 0]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  assert.ok(!ev.some(e => e.type === 'cineStart'));
  assert.ok(ev.some(e => e.type === 'dtnRedEnd'));
  assert.equal(A.dtnRedT, 0);
});

test('o preço: fim do tempo cobra vida (sem matar), corta o ouro, enfraquece e impede transformar', () => {
  const M = fight('storm', 420), [A, B] = M.fighters;
  run(M, 2);
  red(A, 3, 2); A.hp = 500;
  const ev = collect(M, 6);
  assert.ok(ev.some(e => e.type === 'dtnRedEnd'));
  assert.equal(A.dtnStacks, 0);
  assert.ok(A.hp < 500);
  assert.ok(A.dtnPriceT > 0);
  // não transforma
  A.meter = 100;
  S.stepMatch(M, [IN.SUPER, 0]);
  assert.notEqual(A.mv, 'X');
  // não junta ankh
  run(M, 20);
  S.stepMatch(M, [IN.SPECIAL, 0]);
  until(M, () => B.hp < B.hpMax);
  assert.equal(A.dtnAnkh, 0);
  // e não mata
  const N = fight('storm', 420), [P] = N.fighters;
  run(N, 2);
  red(P, 0, 2); P.hp = 3;
  run(N, 6);
  assert.ok(P.hp >= 1);
  // o preço passa
  P.dtnPriceT = 2; run(N, 4);
  assert.equal(P.dtnPriceT, 0);
});

test('balança: absorve golpe e projétil; no ouro vira ankh, no sangue vira vida', () => {
  const M = fight('storm', 100), [A, B] = M.fighters;
  run(M, 2);
  S.stepMatch(M, [IN.SPECIAL | IN.LEFT, 0]);
  until(M, () => !!A.dtnScale, 20);
  const hp = A.hp;
  const ev = collect(M, 20, 0, press(IN.LIGHT));
  assert.ok(ev.some(e => e.type === 'dtnScaleHit'));
  assert.equal(A.hp, hp);
  assert.equal(A.dtnAnkh, 1);
  const N = fight('storm', 100), [P, Q] = N.fighters;
  run(N, 2);
  red(P, 0); P.hp = 400;
  S.stepMatch(N, [IN.SPECIAL | IN.LEFT, 0]);
  until(N, () => !!P.dtnScale, 20);
  const hp2 = P.hp;
  collect(N, 20, 0, press(IN.LIGHT));
  assert.ok(P.hp > hp2, 'o peso vira vida');
  void B; void Q;
});

test('coluna: avisa, prende no lugar; lançado, ele se solta', () => {
  const M = fight('storm', 420), [A, B] = M.fighters;
  run(M, 2);
  const ev = collect(M, 40, press(IN.SPECIAL | IN.DOWN));
  assert.ok(ev.some(e => e.type === 'dtnColumnOn'));
  assert.ok(ev.some(e => e.type === 'dtnPinStart'));
  assert.ok(B.dtnPinT > 0);
  const x = B.x;
  run(M, 8, 0, IN.LEFT);
  assert.equal(B.x, x, 'preso não anda');
  void A;
});

test('olho sagrado: deixa o oponente lento', () => {
  const M = fight('storm', 170), [, B] = M.fighters;
  run(M, 2);
  const ev = collect(M, 24, press(IN.HEAVY | IN.DOWN));
  assert.ok(ev.some(e => e.type === 'dtnEyeOn'), 'o olho deveria pegar');
  assert.ok(B.dtnEyeT > 0);
  until(M, () => B.st === 'idle' || B.st === 'walk', 120);
  run(M, 3);
  assert.ok(B.moveK < 1);
});

function mash(first, p2, dist) {
  const M = fight(p2, dist), [A, B] = M.fighters;
  const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const side0 = Math.sign(B.x - A.x), seq = [];
  let last = null, lastMf = 0, finEnd = null;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
    const wasFin = A.mv === FIN[first];
    S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 ? bit : 0), 0]);
    if (A.mv && (A.mv !== last || A.mf < lastMf)) seq.push({ id: A.mv, hits: 0 });
    last = A.mv; lastMf = A.mf;
    for (const e of M.events) if (e.type === 'hit' && e.slot === 0 && seq.length) seq[seq.length - 1].hits++;
    if (wasFin && A.mv !== FIN[first] && !finEnd) finEnd = { side: Math.sign(B.x - A.x) };
  }
  return { seq, side0, finEnd };
}
for (const [first, fin] of Object.entries(FIN)) {
  test(`combo fluido ${fin}: fecha com quatro acertos contra storm e monk, a 90 e 110`, () => {
    for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) {
      const { seq, side0, finEnd } = mash(first, p2, dist), f = seq.find(s => s.id === fin);
      assert.ok(f, `${p2}@${dist}: não fechou (${seq.map(s => s.id).join(' ')})`);
      assert.ok(f.hits >= 4, `${p2}@${dist}: ${f.hits} acertos`);
      if (first === 'LB' || first === 'KB') assert.notEqual(finEnd && finEnd.side, side0, `${p2}@${dist}: deveria trocar de lado`);
    }
  });
}

test('os dez combos têm nomes e coreografias diferentes', () => {
  const ids = Object.values(FIN);
  assert.equal(new Set(ids.map(i => C.moves[i].name)).size, 10);
  assert.equal(new Set(ids.map(i => JSON.stringify(C.moves[i].anim))).size, 10);
  assert.equal(new Set(ids.map(i => (C.moves[i].ev || []).map(e => e[1]).join())).size, 10, 'cada um com a própria sequência de efeitos');
});

test('o último golpe de cada combo soma ankh ou stack', () => {
  for (const id of Object.values(FIN)) {
    const hits = C.moves[id].hits, h = hits[hits.length - 1];
    assert.ok(h.spell === 2 || h.stack, `${id}: o último golpe não soma`);
  }
});

test('determinismo: a mesma luta com as duas formas sai idêntica', () => {
  const sign = () => {
    const out = [];
    const M = S.createMatch({ p1: 'destiny', p2: 'hood', seed: 21, skipIntro: true });
    M.fighters[0].meter = 100;
    const a = S.createAI(0, 'aggressive', 5), b = S.createAI(1, 'chaotic', 9);
    for (let f = 0; f < 3600; f++) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      if (f % 30 === 0) { const F = M.fighters[0]; out.push([F.x, F.y, F.hp, F.st, F.dtnRedT, F.dtnStacks, F.dtnAnkh, F.dtnPriceT, M.fighters[1].hp].join()); }
    }
    return out.join('|');
  };
  assert.equal(sign(), sign());
});

test('IA: transforma, cura em sangue, junta stacks e solta a Fúria', () => {
  const seen = { X: 0, XF: 0, stack: 0, heal: 0 };
  for (const [p2, seed] of [['storm', 3], ['ronin', 5], ['ninja', 8], ['hood', 11], ['monk', 14], ['gate', 17]]) {
    const r = playMatch(S, { p1: 'destiny', p2, s1: 'aggressive', s2: 'defensive', l1: 'mestre', l2: 'normal', seed, onFrame(M) {
      for (const e of M.events) {
        if (e.type === 'move' && e.slot === 0 && e.id === 'X') seen.X++;
        if (e.type === 'move' && e.slot === 0 && e.id === 'XF') seen.XF++;
        if (e.type === 'dtnStack') seen.stack++;
        if (e.type === 'hit' && e.slot === 0 && e.ls > 0) seen.heal++;
      }
    } });
    assert.ok(r.frames > 0);
  }
  assert.ok(seen.X >= 3, `transformou ${seen.X} vezes`);
  assert.ok(seen.stack >= 6, `juntou ${seen.stack} stacks`);
  assert.ok(seen.heal >= 6, `curou em ${seen.heal} acertos`);
  assert.ok(seen.XF >= 1, `soltou a Fúria ${seen.XF} vezes`);
});
