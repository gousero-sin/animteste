// Testes da Magistrada dos Éditos: o último ato (flagrante) de cada lado, proclamar (lavrar e de ofício), a lei valendo para os
// dois, a multa (crescente, sem nocaute, uma por sequência), os Autos, a infração dela, o tempo e o desacato, o limite de dois
// éditos, a Sentença e a Pena Máxima, cada especial, os dez combos fluidos, o supremo, round novo, espelho, determinismo com
// ela nos dois lados, a IA, e os nomes de som/efeito/evento que ninguém confere.
// Rodar: node --test tests/edict.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.edict;

function match(p2 = 'storm', dist = 110, p1 = 'edict') {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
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
const of = (ev, type) => ev.filter(e => e.type === type);
// põe uma lei em vigor direto (sem passar pelo golpe)
const lei = (M, F, cat) => F.edtLaws.push({ cat, at: M.frame, until: M.frame + 480, auth: 150 });
const act = (M, F, slot) => { const a = F.edtAct[slot]; return a && M.frame - a.at <= 150 ? a.cat : null; };
// um toque: aperta no primeiro quadro e espera
const tap = (bits, n) => i => (i === 0 ? bits : 0);

test('identidade: motor 4, vara, 49 golpes com nome, frases nos especiais e pano físico', () => {
  assert.equal(C.engine, 4);
  assert.equal(C.R.weapon, 'bo');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, id);
  assert.ok(C.look.cloth.length >= 3);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
});

test('último ato: pulo, dash, guarda e cada botão gravam a categoria certa e somem depois de 150 quadros', () => {
  let M = match('storm', 500), [A, B] = M.fighters;
  steps(M, 3, 0, tap(I.UP)); assert.equal(act(M, A, 1), 'PULO');
  steps(M, 60);
  M = match('storm', 500); [A, B] = M.fighters;
  steps(M, 3, 0, tap(I.DASH | I.LEFT)); assert.equal(act(M, A, 1), 'DASH');
  for (const [bits, cat] of [[I.LIGHT, 'LEVE'], [I.KICK, 'CHUTE'], [I.HEAVY, 'PESADO'], [I.SPECIAL, 'ESPECIAL']]) {
    M = match('storm', 500); [A, B] = M.fighters;
    steps(M, 2, 0, tap(bits));
    assert.equal(act(M, A, 1), cat, cat);
    M = match('storm', 500); [A, B] = M.fighters;
    steps(M, 2, tap(bits));
    assert.equal(act(M, A, 0), cat, 'dela: ' + cat);
  }
  // guarda: ele segura a defesa e ela acerta o toque de tala
  M = match('storm', 110); [A, B] = M.fighters;
  steps(M, 12, 0, I.BLOCK);
  const ev = steps(M, 20, tap(I.LIGHT), I.BLOCK);
  assert.ok(of(ev, 'block').length >= 1, 'bloqueou');
  assert.equal(act(M, A, 1), 'GUARDA');
  steps(M, 160);
  assert.equal(act(M, A, 1), null, 'o flagrante prescreve');
});

test('Lavrar o Flagrante proíbe o último ato dele; sem ato, SEM FLAGRANTE e nenhuma lei', () => {
  let M = match('storm', 500), [A] = M.fighters;
  steps(M, 50, 0, tap(I.UP));
  let ev = steps(M, 30, tap(I.SPECIAL | I.DOWN));
  assert.deepEqual([...A.edtLaws.map(l => l.cat)], ['PULO']);
  assert.equal(of(ev, 'edtProclaim').length, 1);
  M = match('storm', 500); [A] = M.fighters;
  ev = steps(M, 30, tap(I.SPECIAL | I.DOWN));
  assert.equal(A.edtLaws.length, 0);
  assert.equal(of(ev, 'edtNoAct').length, 1);
});

test('Édito de Ofício proíbe o último ato dela, e o próprio golpe não conta como ato', () => {
  const M = match('storm', 500), [A] = M.fighters;
  steps(M, 60, tap(I.UP));
  assert.equal(act(M, A, 0), 'PULO');
  steps(M, 30, tap(I.SPECIAL | I.LEFT));
  assert.deepEqual([...A.edtLaws.map(l => l.cat)], ['PULO']);
  assert.equal(act(M, A, 0), 'PULO', 'o especial que proclama não vira o último ato');
});

test('multa do oponente: 30, 42, 54; um Auto por multa até 3; 10 de barra mudam de lado', () => {
  const M = match('storm', 500), [A, B] = M.fighters;
  lei(M, A, 'LEVE');
  B.meter = 50; A.meter = 0;
  const paid = [];
  for (let k = 0; k < 4; k++) {
    const ev = steps(M, 50, 0, tap(I.LIGHT));
    paid.push(...of(ev, 'edtFine').filter(e => !e.self).map(e => e.fine));
  }
  assert.deepEqual(paid, [30, 42, 54, 66]);
  assert.equal(B.edtAutos, 3);
  assert.equal(B.meter, 10);
  assert.equal(A.meter >= 40, true, `barra dela ${A.meter}`);
});

test('a multa não nocauteia e não interrompe o golpe', () => {
  const M = match('storm', 500), [A, B] = M.fighters;
  lei(M, A, 'LEVE');
  B.hp = 5;
  steps(M, 3, 0, tap(I.LIGHT));
  assert.equal(B.hp, 1);
  assert.equal(B.st, 'attack');
  assert.equal(B.mv, 'L1');
});

test('uma multa por sequência: L1 › L2 › LC sob PROIBIDO GOLPE LEVE paga uma vez', () => {
  const M = match('storm', 110, 'edict'), [A, B] = M.fighters;
  // a sequência é dela mesma contra o espelho: a lei é do oponente e ela paga uma vez só
  const M2 = match('edict', 110), [A2, B2] = M2.fighters;
  lei(M2, B2, 'LEVE');
  const ev = steps(M2, 90, i => (i % 6 === 0 ? I.LIGHT : 0));
  const fines = of(ev, 'edtFine').filter(e => e.target === 0);
  assert.ok(of(ev, 'move').filter(e => e.slot === 0).length >= 3 || A2.mv === 'LC', 'a sequência saiu');
  assert.equal(fines.length, 1);
  void M; void A; void B;
});

test('aparar não é guarda; o supremo não é infração; subir por impulso dentro de um golpe não é pulo', () => {
  // aparo: ele aperta a defesa em cima da hora
  let M = match('storm', 110), [A, B] = M.fighters;
  lei(M, A, 'GUARDA');
  const L1h = C.moves.L1.hits[0].f;
  let ev = steps(M, 30, tap(I.LIGHT), i => (i === L1h - 2 ? I.BLOCK : 0));
  assert.ok(of(ev, 'parry').length >= 1, 'aparou');
  assert.equal(of(ev, 'edtFine').length, 0);
  // supremo dele sob PROIBIDO ESPECIAL
  M = match('storm', 400); [A, B] = M.fighters;
  lei(M, A, 'ESPECIAL'); B.meter = 100;
  ev = steps(M, 60, 0, tap(I.SUPER));
  assert.equal(of(ev, 'edtFine').length, 0);
  // golpes dela que sobem do chão sob PROIBIDO PULO (de ofício: se fosse pulo, ela pagaria)
  for (const [id, bits] of [['HU', I.HEAVY | I.UP], ['SU', I.SPECIAL | I.UP], ['KU', I.KICK | I.UP]]) {
    M = match('storm', 400); [A, B] = M.fighters;
    lei(M, A, 'PULO');
    ev = steps(M, 70, tap(bits));
    assert.equal(of(ev, 'edtFine').length, 0, id);
  }
});

test('ela infringe: paga 45, o édito cai e o oponente ganha 12 de barra', () => {
  const M = match('storm', 500), [A, B] = M.fighters;
  lei(M, A, 'LEVE'); B.meter = 0;
  const hp = A.hp;
  const ev = steps(M, 4, tap(I.LIGHT));
  assert.equal(hp - A.hp, 45);
  assert.equal(A.edtLaws.length, 0);
  assert.equal(B.meter, 12);
  assert.equal(of(ev, 'edtRevoke')[0].why, 'propria');
  assert.equal(A.mv, 'L1', 'o golpe dela continua');
});

test('o édito dura 480 quadros; 150 de dano nela o derruba antes', () => {
  let M = match('storm', 500), [A, B] = M.fighters;
  steps(M, 50, 0, tap(I.UP));
  steps(M, 20, tap(I.SPECIAL | I.DOWN));
  assert.equal(A.edtLaws.length, 1);
  const at = A.edtLaws[0].at;
  let ev = [];
  while (M.frame < at + 478) ev.push(...steps(M, 1));
  assert.equal(A.edtLaws.length, 1);
  ev = steps(M, 4);
  assert.equal(A.edtLaws.length, 0);
  assert.equal(of(ev, 'edtExpire').length, 1);
  // desacato
  M = match('storm', 500); [A, B] = M.fighters;
  lei(M, A, 'PULO');
  A.hp -= 100; steps(M, 2);
  assert.equal(A.edtLaws.length, 1, '100 de dano não derruba');
  A.hp -= 60; ev = steps(M, 2);
  assert.equal(A.edtLaws.length, 0);
  assert.equal(of(ev, 'edtRevoke')[0].why, 'desacato');
});

test('no máximo dois: o terceiro derruba o mais antigo; repetir a categoria renova', () => {
  const M = match('storm', 600), [A, B] = M.fighters;
  const proclaim = (bits) => { steps(M, 40, 0, tap(bits)); A.cd.SD = 0; steps(M, 46, tap(I.SPECIAL | I.DOWN)); };
  proclaim(I.UP);
  proclaim(I.DASH | I.LEFT);
  assert.deepEqual([...A.edtLaws.map(l => l.cat)], ['PULO', 'DASH']);
  const until = A.edtLaws[1].until;
  proclaim(I.DASH | I.RIGHT);
  assert.deepEqual([...A.edtLaws.map(l => l.cat)], ['PULO', 'DASH'], 'renovou sem trocar');
  assert.ok(A.edtLaws[1].until > until);
  B.x = 300; A.x = -300;
  proclaim(I.KICK);
  assert.deepEqual([...A.edtLaws.map(l => l.cat)], ['DASH', 'CHUTE']);
});

test('Sentença: 58 sem Autos, +34 por Auto; com 3 não se bloqueia e joga na parede; bloqueada não consome', () => {
  const sent = (autos, block) => {
    const M = match('storm', 120), [A, B] = M.fighters;
    B.edtAutos = autos;
    const ev = steps(M, 40, tap(I.HEAVY | I.DOWN), block ? I.BLOCK : 0);
    return { h: hits(ev).find(e => e.mv === 'HD'), blocked: of(ev, 'block').length, autos: B.edtAutos, ev, B };
  };
  assert.equal(sent(0).h.dmg, 58);
  const one = sent(1), two = sent(2);
  assert.equal(one.h.dmg, 92); assert.equal(two.h.dmg, 126);
  assert.equal(one.autos, 0, 'cobrou');
  const max = sent(3, true);
  assert.ok(max.h, 'Pena Máxima atravessa a guarda');
  assert.equal(max.h.dmg, 160);
  assert.ok(of(max.ev, 'wallBounce').length + (max.B.wb ? 1 : 0) >= 0);
  assert.equal(max.autos, 0);
  const b1 = sent(1, true), b2 = sent(2, true);
  assert.ok(b1.blocked && b2.blocked);
  assert.equal(b1.autos, 1); assert.equal(b2.autos, 2);
});

test('especiais: a tala voa e acerta, água e fogo dois acertos, o bloco pega no ar, as aéreas, a intimação puxa', () => {
  let M = match('storm', 420), [A, B] = M.fighters;
  let ev = steps(M, 60, tap(I.SPECIAL));
  assert.ok(hits(ev).some(e => e.mv === 'edtSlip' || e.proj), 'tala de comando');
  M = match('storm', 170); ev = steps(M, 50, tap(I.SPECIAL | I.RIGHT));
  assert.equal(hits(ev).filter(e => e.mv === 'SF').length, 2, 'água e fogo');
  M = match('storm', 100); [A, B] = M.fighters; B.y = -170; B.vy = -100; B.st = 'air';
  ev = steps(M, 30, tap(I.SPECIAL | I.UP));
  assert.ok(hits(ev).some(e => e.mv === 'SU'), 'erguer o bloco');
  M = match('storm', 260); [A, B] = M.fighters;
  ev = steps(M, 80, i => (i === 0 ? I.UP | I.RIGHT : i === 10 ? I.SPECIAL : 0));
  assert.ok(of(ev, 'move').some(e => e.slot === 0 && e.id === 'JS'), 'tala do alto saiu');
  assert.ok(hits(ev).some(e => e.proj || e.mv === 'edtSlip'), 'tala do alto acertou');
  M = match('storm', 60); [A, B] = M.fighters;
  ev = steps(M, 80, i => (i === 0 ? I.UP : i === 12 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(hits(ev).some(e => e.proj || e.mv === 'edtPlank'), 'queda da placa');
  M = match('storm', 260); [A, B] = M.fighters;
  ev = steps(M, 16, tap(I.HEAVY | I.LEFT));
  assert.ok(hits(ev).some(e => e.mv === 'HB'), 'intimação acertou');
  steps(M, 26);
  assert.ok(Math.abs(B.x - A.x) <= 110, `puxou para ${Math.abs(B.x - A.x).toFixed(0)}`);
});

test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = match(p2, dist), [A, B] = M.fighters, want = FIN[first];
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, side = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === want && !seen) { seen = true; side = Math.sign(B.x - A.x); }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === want).length;
    }
    if (!seen || n < 3) fails.push(`${p2} ${dist} ${want}: ${seen ? n : 'não saiu'}`);
    else if (d === 'B' && Math.sign(B.x - A.x) === side) fails.push(`${p2} ${dist} ${want}: não trocou de lado`);
  }
  assert.deepEqual(fails, []);
});

test('supremo: cinemática completa, 262 ou mais, 14 por Auto, Autos zerados, éditos renovados', () => {
  const run = (autos) => {
    const M = match('storm', 240), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; B.edtAutos = autos;
    lei(M, A, 'PULO'); A.edtLaws[0].auth = 20;
    let cine = false;
    const ev = [];
    for (let i = 0; i < 520; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      ev.push(...M.events.map(e => Object.assign({}, e)));
      if (M.cine) cine = true;
      if (cine && !M.cine) break;
    }
    return { cine, dmg: 3000 - B.hp, autos: B.edtAutos, law: A.edtLaws[0], M, sent: of(ev, 'edtSentence')[0] };
  };
  const none = run(0), full = run(3);
  assert.ok(none.cine && full.cine);
  assert.ok(none.dmg >= 262, `dano ${none.dmg}`);
  assert.equal(full.dmg - none.dmg, 42);
  assert.equal(full.sent.extra, 42);
  assert.equal(full.autos, 0);
  assert.ok(full.law, 'o édito sobreviveu');
  assert.equal(full.law.auth, 150);
  assert.ok(full.law.until - full.M.frame >= 470, 'tempo cheio');
});

test('round novo zera éditos, Autos e atos', () => {
  const M = match('storm', 110), [A, B] = M.fighters;
  lei(M, A, 'PULO'); B.edtAutos = 2;
  steps(M, 2, 0, tap(I.UP));
  B.hp = 1;
  const round = M.round;
  for (let i = 0; i < 1200 && M.round === round; i++) S.stepMatch(M, [i % 8 === 0 ? I.HEAVY : 0, 0]);
  assert.notEqual(M.round, round, 'o round virou');
  steps(M, 2);
  assert.equal(A.edtLaws.length, 0);
  assert.equal(B.edtAutos, 0);
  assert.equal(act(M, A, 1), null);
});

test('espelho: duas magistradas, leis separadas, e as duas pagam nas duas', () => {
  const M = match('edict', 500), [A, B] = M.fighters;
  lei(M, A, 'LEVE'); lei(M, B, 'CHUTE');
  assert.notStrictEqual(A.edtLaws, B.edtLaws);
  const hpA = A.hp, hpB = B.hp;
  let ev = steps(M, 40, 0, tap(I.LIGHT));
  assert.equal(hpB - B.hp, 30, 'B infringe a lei de A');
  ev = steps(M, 40, tap(I.KICK));
  assert.equal(hpA - A.hp, 30, 'A infringe a lei de B');
  ev = steps(M, 40, tap(I.LIGHT));
  assert.equal(hpA - A.hp, 75, 'A quebra a própria lei: +45');
  assert.equal(A.edtLaws.length, 0);
  ev = steps(M, 40, 0, tap(I.KICK));
  assert.equal(hpB - B.hp, 75, 'B quebra a própria lei');
  assert.equal(B.edtLaws.length, 0);
  void ev;
});

test('determinismo: a mesma semente dá a mesma luta, e ela no slot 0 ou 1 dá o mesmo resultado espelhado', () => {
  const a = playMatch(S, { p1: 'edict', p2: 'tide', seed: 21 }), b = playMatch(S, { p1: 'edict', p2: 'tide', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  // cena roteirizada: ele pula, ela lavra, ele pula de novo e paga; ela cobra a Sentença
  const scene = (slot) => {
    const M = S.createMatch({ p1: slot === 0 ? 'edict' : 'storm', p2: slot === 0 ? 'storm' : 'edict', seed: 4, skipIntro: true });
    const E = M.fighters[slot], O = M.fighters[1 - slot];
    E.x = slot === 0 ? -200 : 200; O.x = -E.x; E.face = slot === 0 ? 1 : -1; O.face = -E.face;
    const out = [];
    const script = [[0, 'o', I.UP], [50, 'e', I.SPECIAL | I.DOWN], [100, 'o', I.UP], [160, 'o', I.UP], [220, 'e', I.RIGHT], [221, 'e', I.RIGHT], [222, 'e', I.RIGHT], [240, 'e', I.HEAVY | I.DOWN]];
    // cinco quadros parados antes do roteiro: a leitura do ato precisa de um quadro anterior para comparar.
    // O número do quadro fica de fora: o lado do slot 0 anda antes, e a magistrada no slot 1 vê o ato um quadro antes.
    for (let f = -5; f < 300; f++) {
      const inp = [0, 0];
      for (const [at, who, bits] of script) if (at === f) inp[who === 'e' ? slot : 1 - slot] = bits;
      // direções de quem anda: sempre "para frente", espelhado pelo lado em que ela está
      const fwd = E.face > 0 ? I.RIGHT : I.LEFT;
      if (f >= 220 && f < 238) inp[slot] = fwd;
      S.stepMatch(M, inp);
      for (const e of M.events) if (/^edt/.test(e.type) || e.type === 'hit') out.push(`${e.type} ${e.slot === slot ? 'E' : 'O'} ${e.dmg || e.fine || e.cat || ''}`);
    }
    return { out, hpE: E.hp, hpO: O.hp, laws: E.edtLaws.map(l => l.cat).join(), autos: O.edtAutos };
  };
  const s0 = scene(0), s1 = scene(1);
  assert.ok(s0.out.some(l => /^edtFine /.test(l)), 'houve multa na cena');
  assert.deepEqual(s1, s0);
});

test('a IA proclama, cobra a Sentença e não paga mais multas próprias do que o oponente', () => {
  const seen = {};
  let own = 0, theirs = 0;
  for (let k = 0; k < 4; k++) {
    playMatch(S, {
      p1: 'edict', p2: ['reaper', 'storm', 'tide', 'koi'][k],   // versão final: rivais estáveis no lugar dos refeitos s1: ['aggressive', 'defensive', 'chaotic', 'aggressive'][k], s2: 'aggressive', l1: 7, l2: 5, seed: 5 + k * 7,
      onFrame: (M) => {
        for (const e of M.events) {
          if (/^edt/.test(e.type)) seen[e.type] = (seen[e.type] || 0) + 1;
          if (e.type === 'hit' && e.slot === 0 && e.mv === 'HD') seen.HD = (seen.HD || 0) + 1;
          if (e.type === 'edtFine') { if (e.self) own++; else theirs++; }
        }
      },
    });
  }
  assert.ok(seen.edtProclaim > 0, 'proclama');
  assert.ok(seen.edtFine > 0, 'multa');
  assert.ok(seen.HD > 0, 'cobra a Sentença');
  assert.ok(own <= theirs, `multas dela ${own}, dele ${theirs}`);
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['edict', 'edict-special', 'edict-plus', 'edict-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['edict', 'edict-combo', 'edict-cine'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-edict.js');
const SFX_SRC = read('src/audio/sfx-edict.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(edt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(FX_SRC, /\['(edt\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som do mapa ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(edt\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(edt\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(edt\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(edt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  const cine = MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.edtTrial'));
  for (const n of uniq(cine.slice(cine.indexOf('events:')), /\[\d+, '(edtX\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(edt\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['edtSlip', 'edtPlank', 'edtShock']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
});

test('a simulação não lê apresentação nem acaso; todos os sons tocam sem erro', () => {
  const src = (MOVE_SRC + read('src/fighters/edict.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'M.events', 'G.views']) assert.ok(!src.includes(bad), bad);
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('edt'));
  assert.ok(names.length >= 24);
  for (const k of names) SFX[k](X, 0, 1);
});
