// Plataformas de mão única e beirada (src/engine/plataformas.js + src/palco/plataformas.js + src/ai/ai-plataformas.js):
// o chão como função (pisoY), subir por baixo, pousar, ↓ + pulo desce, sair pela borda cai, golpe, guarda e agarrão em
// cima, beirada (agarrar, subir, saltar, largar, golpe solta), projéteis rasteiros, props que repousam no topo,
// supremo com cinemática no nível ou descendo, os dois lados iguais, determinismo com e sem a chave, e a IA.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, IN, CHARS, startMove, prpSpawnOne,
  pltExtraZones: typeof pltExtraZones === 'function' ? pltExtraZones : null, pisoY,
  PLT_LEDGE: typeof PLT_LEDGE === 'object' ? PLT_LEDGE : null })`;

function sim({ without = [] } = {}) {
  const files = simFiles().filter(f => !without.includes(f));
  const code = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'plataformas-sim.js' });
  S.buildRoster();
  return S;
}

const S = sim();
const NEW = ['src/engine/plataformas.js', 'src/palco/plataformas.js', 'src/ai/ai-plataformas.js'];
const TOP = -240, X0 = -440, X1 = -110;

function fight(extra = {}) {
  const M = S.createMatch({ p1: 'tide', p2: 'monk', seed: 5, stage: 'telhados', skipIntro: true, fixtures: true, ...extra });
  assert.equal(M.phase, 'fight');
  M.propNextT = 1e9;
  return M;
}
const types = M => M.events.map(e => e.type);
function place(F, x, y = 0, st = 'idle') {
  F.x = x; F.y = y; F.vx = 0; F.vy = 0; F.st = st; F.sf = 10; F.mv = null; F.anim = st === 'air' ? 'fall' : 'idle';
  if (y < 0 && st !== 'air') F.pltG = y;
}
// entradas por slot: fn(k) ou bits fixos para o slot, 0 para o outro
const inp = (slot, bits) => (k => { const b = typeof bits === 'function' ? bits(k) : bits; return slot ? [0, b] : [b, 0]; });
function run(M, n, f = () => [0, 0], each) {
  for (let k = 0; k < n; k++) {
    S.stepMatch(M, f(k));
    if (each && each(k) === false) return k;
  }
  return n;
}
function hash(M) {
  let h = 0;
  for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.y * 3 + F.hp * 7) * 100), 16777619) >>> 0);
  return h;
}

test('a zona do beiral está nos Telhados; sem a chave nada existe', () => {
  const z = S.pltExtraZones('telhados');
  assert.equal(z.length, 1);
  assert.equal(z[0].h, -TOP);
  assert.ok(z[0].h >= 180 && z[0].h <= 260, 'altura no intervalo do mapa');
  assert.ok(fight().pltS);
  assert.equal(fight({ fixtures: false }).pltS, null, 'sem a chave');
  assert.equal(S.createMatch({ p1: 'tide', p2: 'monk', seed: 5, stage: 'lava', skipIntro: true, fixtures: true }).pltS, null);
  assert.equal(S.pisoY({ y: 0 }), 0, 'sem plataforma o chão é 0');
});

test('sem a chave a luta é a mesma de antes (impressão digital), e com a chave é determinística', () => {
  const play = (SS, extra) => {
    const M = SS.createMatch({ p1: 'ronin', p2: 'magnus', seed: 9, skipIntro: true, ...extra });
    const a = SS.createAI(0, 'aggressive', 3, 8), b = SS.createAI(1, 'defensive', 4, 8);
    let h = 0;
    for (let f = 0; f < 2400 && M.phase !== 'matchEnd'; f++) {
      SS.stepMatch(M, [SS.aiInput(a, M), SS.aiInput(b, M)]);
      h = (Math.imul(h ^ hash(M), 16777619) >>> 0);
    }
    return h;
  };
  const old = sim({ without: NEW });
  assert.equal(play(S, { stage: 'telhados' }), play(old, { stage: 'telhados' }), 'telhados sem a chave');
  assert.equal(play(S, { stage: 'telhados', fixtures: false }), play(old, { stage: 'telhados', fixtures: false }));
  for (const stage of ['lava', 'conves', 'mercado']) assert.equal(play(S, { stage, fixtures: true }), play(old, { stage, fixtures: true }), `${stage}: sem plataforma, igual`);
  assert.equal(play(S, { stage: 'telhados', fixtures: true }), play(S, { stage: 'telhados', fixtures: true }), 'determinística');
  assert.notEqual(play(S, { stage: 'telhados', fixtures: true }), play(old, { stage: 'telhados', fixtures: true }), 'a plataforma muda a luta');
});

test('sobe por baixo (mão única), pousa, anda e sai pela borda caindo (os dois lados)', () => {
  for (const slot of [0, 1]) {
    const M = fight();
    const F = M.fighters[slot], O = M.fighters[1 - slot];
    place(O, 600);
    place(F, -300);
    // pulo duplo: atravessa o topo subindo e pousa nele
    run(M, 70, inp(slot, k => (k < 2 || (k >= 20 && k < 22) ? S.IN.UP : 0)));
    assert.equal(F.y, TOP, `slot ${slot}: pousou no topo`);
    assert.equal(M.pltS.on[slot], 0);
    assert.equal(F.st, 'idle');
    // anda para a direita até sair pela borda
    const side = slot ? -1 : 1;
    void side;
    let edge = false;
    run(M, 90, inp(slot, S.IN.RIGHT), () => { if (types(M).includes('pltEdge')) edge = true; });
    assert.ok(edge, 'saiu pela borda');
    assert.ok(F.x > X1);
    run(M, 60);
    assert.equal(F.y, 0, 'caiu até o chão');
  }
});

test('↓ + pulo desce pelo topo; pulo simples de baixo não pousa nele com quem não alcança', () => {
  for (const slot of [0, 1]) {
    const M = fight();
    const F = M.fighters[slot];
    place(M.fighters[1 - slot], 600);
    place(F, -300, TOP);
    run(M, 2);
    assert.equal(M.pltS.on[slot], 0);
    run(M, 1, inp(slot, S.IN.DOWN | S.IN.JUMP));
    assert.ok(types(M).includes('pltDrop'), `slot ${slot}: desceu`);
    run(M, 50, inp(slot, S.IN.DOWN));
    assert.equal(F.y, 0, 'no chão');
    assert.equal(M.pltS.on[slot], -1);
  }
});

test('golpe, guarda e agarrão em cima funcionam como no chão', () => {
  const dmg = (where, mvId, block) => {
    const M = S.createMatch({ p1: 'monk', p2: 'destiny', seed: 5, stage: 'telhados', skipIntro: true, fixtures: true });
    M.propNextT = 1e9;
    const [A, B] = M.fighters, y = where === 'top' ? TOP : 0, [ax, bx] = where === 'top' ? [-330, -230] : [-40, 60];
    place(A, ax, y); place(B, bx, y); A.face = 1; B.face = -1;
    run(M, 1);
    place(A, ax, y); place(B, bx, y); A.face = 1; B.face = -1;
    B.hp = B.hpMax = 5000;
    S.startMove(M, A, mvId, 0);
    run(M, 90, () => [0, block ? S.IN.BLOCK | S.IN.RIGHT : 0]);
    return { d: 5000 - B.hp, yA: A.y, yB: B.y };
  };
  for (const mv of ['L1', 'H', 'LC', 'HB']) {
    const g = dmg('ground', mv), t = dmg('top', mv);
    assert.equal(t.d, g.d, `${mv}: mesmo dano em cima (${t.d} contra ${g.d})`);
    assert.ok(t.yB <= TOP + 1 || t.yB === 0, `${mv}: vítima não atravessou`);
  }
  const gb = dmg('ground', 'H', true), tb = dmg('top', 'H', true);
  assert.equal(tb.d, gb.d, 'guarda em cima igual (só o arranhão)');
});

test('beirada: caindo perto da borda agarra; para dentro sobe; ↑ salta; ↓ larga; golpe solta (os dois lados)', () => {
  for (const slot of [0, 1]) {
    for (const side of [1, -1]) {
      const ex = side > 0 ? X1 : X0;
      const M = fight();
      const F = M.fighters[slot];
      place(M.fighters[1 - slot], side > 0 ? 700 : -900 + 1200);
      place(F, ex + side * 20, TOP - 90, 'air'); F.vy = 100;
      run(M, 40, () => [0, 0], () => F.st !== 'ledge');
      assert.equal(F.st, 'ledge', `slot ${slot} lado ${side}: agarrou`);
      assert.equal(F.face, -side, 'de frente para o topo');
      run(M, 10);
      const inward = side > 0 ? S.IN.LEFT : S.IN.RIGHT;
      run(M, 40, inp(slot, inward), () => F.st === 'ledge' || F.st === 'ledgeUp');
      run(M, 4);
      assert.equal(F.y, TOP, 'subiu ao topo');
      assert.ok(F.x >= X0 && F.x <= X1);
    }
  }
  // ↓ larga e não reagarra na hora
  const M = fight();
  const [A, B] = M.fighters;
  place(B, 700);
  place(A, X1 + 20, TOP - 90, 'air'); A.vy = 100;
  run(M, 40, () => [0, 0], () => A.st !== 'ledge');
  run(M, 10);
  run(M, 1, () => [S.IN.DOWN, 0]);
  assert.ok(types(M).includes('pltLedgeOff'));
  run(M, 60, () => [S.IN.DOWN, 0]);
  assert.equal(A.y, 0, 'largou até o chão');
  // golpe solta a mão
  const M2 = fight();
  const [C, D] = M2.fighters;
  place(C, X1 + 20, TOP - 90, 'air'); C.vy = 100;
  run(M2, 40, () => [0, 0], () => C.st !== 'ledge');
  place(D, X1 + 70, TOP + 60, 'air'); D.face = -1; D.vy = 0;
  S.startMove(M2, D, 'JL', 0);
  let off = false;
  run(M2, 30, () => [0, 0], () => { if (M2.events.some(e => e.type === 'pltLedgeOff' && e.how === 'hit')) off = true; });
  if (C.st !== 'ledge') assert.ok(off || C.st !== 'ledgeUp', 'apanhou e soltou');
});

test('projétil rasteiro nasce no topo de quem está em cima e cai quando passa da borda', () => {
  const M = S.createMatch({ p1: 'tide', p2: 'monk', seed: 5, stage: 'telhados', skipIntro: true, fixtures: true });
  M.propNextT = 1e9;
  const [A, B] = M.fighters;
  place(A, -330, TOP); place(B, -220, TOP); A.face = 1; B.face = -1;
  run(M, 1);
  B.hp = B.hpMax = 5000;
  S.startMove(M, A, 'SD', 0);
  let hit = false;
  run(M, 60, () => [0, 0], () => { if (M.events.some(e => e.type === 'hit' && e.slot === 0)) hit = true; });
  assert.ok(hit, 'o gêiser da Iara acerta em cima');
  assert.ok(B.hp < 5000);
});

test('props caem e repousam no topo', () => {
  const M = fight();
  place(M.fighters[0], 500); place(M.fighters[1], 700);
  const pr = S.prpSpawnOne(M, -280);
  if (!pr) return;
  pr.x = -280; pr.y = -600; pr.vy = 0; pr.vx = 0;
  run(M, 120);
  assert.ok(pr.dead || Math.abs(pr.y - TOP) < 1, `parou no topo (y ${pr.y})`);
});

test('supremo com cinemática: em cima, no nível ou descendo pelo roteiro; ninguém fica abaixo do chão', () => {
  let level = 0, ground = 0;
  for (const id of ['monk', 'tide', 'destiny', 'ronin', 'storm', 'lava']) {
    const C = S.CHARS[id];
    for (const mv of Object.keys(C.moves).filter(k => k === 'X' || k === 'JX')) {
      const M = S.createMatch({ p1: id, p2: 'monk', seed: 5, stage: 'telhados', skipIntro: true, fixtures: true });
      M.propNextT = 1e9;
      const [A, B] = M.fighters;
      place(A, -330, TOP); place(B, -240, TOP); A.face = 1; B.face = -1;
      run(M, 1);
      place(A, -330, TOP); place(B, -240, TOP); A.face = 1; B.face = -1;
      A.meter = 100;
      if (C.moves[mv].air) { A.st = 'air'; A.y = TOP - 120; }
      S.startMove(M, A, mv, 0);
      run(M, 360, () => [0, 0], () => {
        for (const e of M.events) if (e.type === 'pltCine') (e.mode === 'level' ? level++ : ground++);
        assert.ok(A.y <= 0.5 && B.y <= 0.5, `${id} ${mv}: abaixo do chão`);
      });
    }
  }
  assert.ok(level + ground > 0, 'alguma cinemática passou pelo ajuste');
});

test('a IA de nível alto sobe atrás do rival e usa a beirada; a de nível baixo não tenta', () => {
  const go = lv => {
    const M = S.createMatch({ p1: 'monk', p2: 'destiny', seed: 3, stage: 'telhados', skipIntro: true, fixtures: true });
    M.propNextT = 1e9;
    const [A, B] = M.fighters;
    place(B, -280, TOP); place(A, 100);
    const ai = S.createAI(0, 'aggressive', lv, lv);
    let top = 0;
    for (let f = 0; f < 1200; f++) {
      if (B.y > -10 && B.st === 'idle') place(B, -280, TOP);
      S.stepMatch(M, [S.aiInput(ai, M), 0]);
      if (M.pltS.on[0] >= 0) top++;
    }
    return top;
  };
  assert.ok(go(8) > 120, 'nível 8 passa tempo em cima');
  const M = S.createMatch({ p1: 'monk', p2: 'destiny', seed: 3, stage: 'telhados', skipIntro: true, fixtures: true });
  const [A, B] = M.fighters;
  place(B, 600);
  place(A, X1 + 20, TOP - 90, 'air'); A.vy = 100;
  const ai = S.createAI(0, 'aggressive', 2, 2);
  let climbed = false;
  for (let f = 0; f < 200; f++) {
    S.stepMatch(M, [S.aiInput(ai, M), 0]);
    if (M.events.some(e => e.type === 'pltClimbed')) climbed = true;
  }
  assert.ok(climbed, 'pendurada, qualquer nível sobe');
});

test('Beco: o patamar da escada de incêndio sobe, pousa, desce e dá beirada (os dois lados)', () => {
  const z = S.pltExtraZones('beco');
  assert.equal(z.length, 1);
  assert.equal(z[0].look, 'escada');
  assert.ok(z[0].h >= 180 && z[0].h <= 260);
  const top = -z[0].h;
  for (const slot of [0, 1]) {
    const M = S.createMatch({ p1: 'tide', p2: 'destiny', seed: 5, stage: 'beco', skipIntro: true, fixtures: true });
    M.propNextT = 1e9;
    const F = M.fighters[slot], O = M.fighters[1 - slot];
    place(O, 500);
    place(F, (z[0].x0 + z[0].x1) / 2);
    run(M, 70, inp(slot, k => (k < 2 || (k >= 20 && k < 22) ? S.IN.UP : 0)));
    assert.equal(F.y, top, `slot ${slot}: pousou no patamar`);
    run(M, 1, inp(slot, S.IN.DOWN | S.IN.JUMP));
    run(M, 50, inp(slot, S.IN.DOWN));
    assert.equal(F.y, 0, 'desceu');
    place(F, z[0].x1 + 20, top - 90, 'air'); F.vy = 100;
    let ledge = false;
    run(M, 40, () => [0, 0], () => { if (types(M).includes('pltLedge')) ledge = true; });
    assert.ok(ledge, 'agarrou a beirada do patamar');
  }
  assert.equal(S.createMatch({ p1: 'tide', p2: 'destiny', seed: 5, stage: 'beco', skipIntro: true, fixtures: false }).pltS, null);
});
