// Testes das correções da revisão da Mei (15/12/2026): a IA crava a palma azul só com o rival preso (nunca contra
// guarda ou aparo), o pulo duplo com pirueta própria e as peças 3D do Kairos só de tipos que o motor tem.
// As faixas de cinema do supremo ficam em tests/bianlian.test.mjs (precisam do contexto dos efeitos).
// Rodar: node --test tests/bianlian-revisao.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const C = S.CHARS.bianlian;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sim = name => C.onTick.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const FX_SRC = ['bianlian', 'bianlian-combo', 'bianlian-cine', 'bianlian-extra'].map(f => read(`src/fx/${f}.js`)).join('\n');

test('IA: com a troca pronta só começa a palma com o rival preso e crava o azul no quadro 3', () => {
  const decide = sim('blnAiDecide'), busy = sim('blnAiFoeBusy'), SA = sim('BLN_AI');
  const M = S.createMatch({ p1: 'bianlian', p2: 'tide', seed: 5 });
  const [A, B] = M.fighters;
  A.x = -50; B.x = 50;
  const AI = S.createAI(0, 'aggressive', 9, '8');
  const free = { ...B, st: 'idle', mv: null };
  for (let i = 0; i < 40; i++) assert.equal(decide(AI, M, A, free, 100), undefined, 'rival livre: nada de palma');
  // rival preso numa aterrissagem longa: mais quadros do que a palma azul leva até o ativo
  const stuck = { ...B, st: 'land', landLag: 40, mv: null };
  assert.ok(busy(stuck, 100) >= SA.blueWait, `preso ${busy(stuck, 100)} quadros`);
  assert.equal(busy({ ...B, st: 'land', landLag: SA.blueWait - 6 }, 100) >= SA.blueWait, false);
  let bits;
  for (let i = 0; i < 20 && !bits; i++) bits = decide(AI, M, A, stuck, 100);
  assert.ok(bits & S.IN.SPECIAL, 'começa a palma');
  const plan = Array.from(AI.plan, p => [p.bits, p.n]);
  assert.deepEqual(plan.map(p => p[0] === S.IN.SPECIAL), [true, false, true, false], 'segura (SN), solta, toca (quadro 3), solta');
  // sem a troca: o sorriso castiga a recuperação, mas não espera rival livre
  A.blnMask = { ...A.blnMask, ready: 90 };
  assert.equal(decide(AI, M, A, free, 100), undefined);
});

test('IA nos níveis 4 e 8: a palma azul da CPU não vai contra guarda nem aparo', () => {
  const fate = { acerta: 0, guarda: 0, aparo: 0 };
  let n = 0;
  for (const level of ['4', '8']) for (const foe of ['tide', 'kane', 'koi', 'ronin', 'monk', 'ninja']) for (const side of [0, 1]) {
    const p = side ? [foe, 'bianlian'] : ['bianlian', foe];
    const r = playMatch(S, { p1: p[0], p2: p[1], seed: 41 + n++, l1: level, l2: level, onFrame: M => {
      const F = M.fighters[side];
      if (F.mv !== 'SN~Azul' || F.st !== 'attack') return;
      for (const e of M.events) {
        if (e.attacker === side && e.type === 'block') fate.guarda++;
        else if (e.attacker === side && e.type === 'parry') fate.aparo++;
        else if (e.slot === side && e.type === 'hit') fate.acerta++;
      }
    } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe}`);
  }
  const bad = fate.guarda + fate.aparo;
  assert.ok(bad <= Math.max(1, (fate.acerta + bad) * 0.2), `azul: ${JSON.stringify(fate)}`);
});

test('pulo duplo: pirueta própria em pé (jump2/jump2b), sem o mortal genérico', () => {
  const D = sim('BLN_DEF'), A = D.anims, P = D.poses;
  assert.equal(S.CHARS.bianlian.stats.maxJumps, 2);
  for (const id of ['jump2', 'jump2b']) {
    const keys = A[id].k;
    for (const [, pose] of keys) {
      const name = typeof pose === 'string' ? pose : pose.p;
      assert.notEqual(name, 'flip', `${id} usa o mortal`);
      assert.ok(P[name], `${id}: pose ${name}`);
      assert.ok(!(typeof pose === 'object' && pose.rot), `${id}: sem rotação de corpo`);
    }
    const turns = keys.map(([, p]) => (typeof p === 'object' && p.turn !== undefined ? p.turn : 0));
    assert.ok(Math.max(...turns) - Math.min(...turns) >= 1.6, `${id} gira (${turns})`);
  }
});

test('peças 3D do Kairos: só tipos que o motor tem, e o papel sem marrom', () => {
  const shapes = [...read('src/v4/debris.js').matchAll(/^  ([a-z]+): T =>/gm)].map(m => m[1]);
  const asked = [...FX_SRC.matchAll(/Kairos\.debris\('([a-zA-Z]+)'/g)].map(m => m[1]);
  assert.ok(asked.length > 0);
  for (const k of asked) assert.ok(shapes.includes(k), `tipo de peça ${k} não existe no motor (${shapes})`);
  assert.ok(!/BLN_PAPER_3D = \[[^\]]*#ab6b36/.test(FX_SRC), 'papel 3D sem marrom');
});
