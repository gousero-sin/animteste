// MoveGo (motor 5.0): peças que soltam e voltam (juntas quebradas, rig.detach/rejoin) e o mundo guardado fora da classe
// (MoveGoWorld.adopt), que é como a simulação guarda peças físicas em M (o replay copia M com structuredClone).
// Rodar: node --test tests/movego-pecas.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAMES = ['buildRoster', 'CHARS', 'solvePose', 'MoveGoRig', 'MoveGoWorld', 'MG_HEAD', 'MG_UAF', 'MG_FAF', 'MG_HANDF',
  'MG_UAB', 'MG_PELVIS', 'MG_B_VX', 'MG_B_VY', 'MG_B_W', 'MG_B_Y', 'MG_DEV_MAX'];
const code = simFiles().map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const K = vm.runInContext(`${code}\n;({ ${NAMES.join(', ')} })`, vm.createContext({ console }), { filename: 'movego-pecas.js' });
K.buildRoster();

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pose = (id, x = 0, face = 1) => {
  const C = K.CHARS[id];
  return K.solvePose(Float32Array.from(C.seed), C.R, x, 0, face);
};
const ARM = () => [K.MG_UAF, K.MG_FAF, K.MG_HANDF];
const speed = (W, b) => Math.hypot(W.bget(b, K.MG_B_VX), W.bget(b, K.MG_B_VY));

// corpo em pé por 30 quadros, braço da frente arrancado com velocidade, mais n quadros
function armOff(id = 'tide', n = 240) {
  const C = K.CHARS[id], rig = new K.MoveGoRig(C.R), T = pose(id);
  for (let f = 0; f < 30; f++) rig.step(T, 'stand');
  assert.equal(rig.detach(K.MG_UAF, 320, -420, 12), true);
  assert.equal(rig.detach(K.MG_UAF, 0, 0, 0), false, 'soltar de novo não faz nada');
  for (let f = 0; f < n; f++) rig.step(T, 'stand');
  return { rig, T, C };
}

test('peça solta: o braço cai, quica e assenta no chão, e o corpo continua de pé e fechado', () => {
  const { rig, T, C } = armOff();
  const W = rig.W;
  for (const b of ARM()) {
    assert.ok(rig.isFree(b), `parte ${b} solta`);
    assert.ok(speed(W, b) < 3, `parte ${b} parada (${speed(W, b).toFixed(2)})`);
    assert.ok(W.bget(b, K.MG_B_Y) > -12 * C.R.s, `parte ${b} no chão (y ${W.bget(b, K.MG_B_Y).toFixed(1)})`);
  }
  assert.ok(!rig.isFree(K.MG_UAB) && !rig.isFree(K.MG_HEAD), 'o resto continua preso');
  assert.ok(rig.maxSeparation() < 0.5, `juntas inteiras fechadas (${rig.maxSeparation().toFixed(3)})`);
  const S = rig.skel({}, 0, null);
  for (const [k, v] of Object.entries(S)) if (k !== 'starts' && Array.isArray(v)) for (const x of v) assert.ok(Number.isFinite(x), k);
  assert.equal(S.free, (1 << K.MG_UAF) | (1 << K.MG_FAF) | (1 << K.MG_HANDF));
  assert.ok(S.starts && S.starts[K.MG_UAF], 'o começo da peça vem em starts');
  assert.ok(!S.starts[K.MG_FAF], 'o antebraço continua preso ao braço solto');
  assert.ok(Math.abs(dist(S.starts[K.MG_UAF], S.eF) - rig.len[K.MG_UAF]) < 1e-9, 'peça solta com a medida real');
  assert.ok(Math.abs(dist(S.eF, S.hF) - rig.len[K.MG_FAF]) < 1e-9);
  assert.ok(dist(S.starts[K.MG_UAF], S.sh) > 20 * C.R.s, 'o braço foi parar longe do ombro');
  // o corpo continua na pose (o braço solto não puxa a raiz nem entra no centro de massa)
  assert.ok(dist(S.hip, T.hip) < 6 * C.R.s, `bacia na pose (${dist(S.hip, T.hip).toFixed(1)})`);
});

test('peça solta não é arrastada: o corpo anda e o braço fica onde caiu', () => {
  const { rig, T } = armOff('tide', 120);
  const W = rig.W, a0 = W.endPoint(K.MG_FAF, 0, [0, 0]).slice();
  const T2 = pose('tide', 160);
  for (let f = 0; f < 90; f++) rig.step(T2, 'stand');
  const a1 = W.endPoint(K.MG_FAF, 0, [0, 0]);
  assert.ok(dist(a0, a1) < 4, `o braço no chão ficou parado (${dist(a0, a1).toFixed(2)})`);
  const S = rig.skel({}, 0, null);
  assert.ok(Math.abs(S.hip[0] - T2.hip[0]) < 8, 'o corpo foi para a pose nova');
  void T;
});

test('golpe e desvio ignoram a peça solta', () => {
  const { rig, T, C } = armOff('tide', 120);
  const W = rig.W, p = W.endPoint(K.MG_FAF, 0, [0, 0]);
  assert.notEqual(rig.nearestPart(p[0], p[1]), K.MG_FAF, 'um golpe no braço caído não acerta o braço');
  for (let f = 0; f < 12; f++) {
    rig.step(T, 'active');
    assert.ok(rig.deviation(T) <= K.MG_DEV_MAX * C.R.s + 1e-6, 'desvio só das partes presas');
  }
});

test('reencaixe: a peça volta ao ombro em rampa e a junta fecha sem folga', () => {
  const { rig, T } = armOff('tide', 120);
  let done = false, frames = 0;
  while (!done && frames < 60) { done = rig.rejoin(K.MG_UAF, 0.25); rig.step(T, 'stand'); frames++; }
  assert.ok(done, 'fechou');
  assert.ok(frames > 3, `veio em rampa, não num salto (${frames} quadros)`);
  for (const b of ARM()) assert.ok(!rig.isFree(b));
  for (let f = 0; f < 30; f++) rig.step(T, 'stand');
  assert.ok(rig.maxSeparation() < 0.2, `sem folga (${rig.maxSeparation().toFixed(3)})`);
  const S = rig.skel({}, 0, null);
  assert.equal(S.free, 0);
  assert.equal(S.starts, null);
  assert.ok(dist(S.hF, T.hF) < 12, `a mão voltou à pose (${dist(S.hF, T.hF).toFixed(1)})`);
});

test('reset e rejoin(k = 1): tudo volta inteiro na hora', () => {
  const { rig, T } = armOff('tide', 60);
  rig.detach(K.MG_HEAD, -200, -300, 0);
  for (let f = 0; f < 30; f++) rig.step(T, 'ko');
  assert.equal(rig.rejoin(K.MG_HEAD, 1), true);
  assert.ok(!rig.isFree(K.MG_HEAD));
  rig.ready = false;
  rig.step(T, 'stand');
  for (const b of ARM()) assert.ok(!rig.isFree(b), 'o reset fecha todas as juntas');
});

test('nocaute em pedaços: todas as peças soltas assentam, sem NaN, e o hash é igual em duas instâncias', () => {
  const run = () => {
    const C = K.CHARS.tide, rig = new K.MoveGoRig(C.R), T = pose('tide');
    for (let f = 0; f < 20; f++) rig.step(T, 'stand');
    for (let b = 1; b < 15; b++) rig.detach(b, (b % 3 - 1) * 260, -300 - b * 20, (b % 2 ? 1 : -1) * 8);
    for (let f = 0; f < 300; f++) rig.step(T, 'ko');
    return rig;
  };
  const a = run(), b = run();
  assert.equal(a.hash(), b.hash());
  for (let i = 0; i < 15; i++) {
    assert.ok(speed(a.W, i) < 4, `parte ${i} parada`);
    assert.ok(Number.isFinite(a.W.bget(i, K.MG_B_Y)));
  }
});

test('mundo adotado: o estado copiado com structuredClone continua bit a bit igual ao original', () => {
  // peças avulsas como a simulação guarda: braço (3 corpos) e cabeça (raiz própria) num mundo só, com paredes
  const make = () => {
    const W = new K.MoveGoWorld(4, 2, { wall: 300 });
    W.addBody({ m: 0.35, half: 14, rad: 4, x: 0, y: -80 });
    W.addBody({ m: 0.25, half: 12, rad: 4, x: 26, y: -80 });
    W.addBody({ m: 0.08, half: 4, rad: 3, x: 42, y: -80 });
    W.addBody({ m: 1.0, half: 3, rad: 11, x: -60, y: -120, root: true, heavy: true });
    W.addJoint({ parent: 0, child: 1, pa: [14, 0], ca: [-12, 0], lo: -0.1, hi: 3.0, damp: 2.5 });
    W.addJoint({ parent: 1, child: 2, pa: [12, 0], ca: [-4, 0], lo: -1.2, hi: 1.2, damp: 2.5 });
    W.bset(0, K.MG_B_VX, 600); W.bset(0, K.MG_B_W, 9);
    W.bset(3, K.MG_B_VX, -420); W.bset(3, K.MG_B_VY, -300);
    return W;
  };
  assert.ok(make().isFree(3), 'a cabeça é raiz de outra árvore');
  assert.throws(() => K.MoveGoWorld.adopt(new Float64Array(10), 4, 2), /tamanho errado/);
  const A = make();
  for (let f = 0; f < 30; f++) A.step(1 / 60);
  const B = K.MoveGoWorld.adopt(structuredClone(A.st), 4, 2);
  for (let f = 0; f < 240; f++) {
    A.step(1 / 60);
    // a simulação recria o mundo sobre o mesmo estado a cada quadro
    K.MoveGoWorld.adopt(B.st, 4, 2).step(1 / 60);
  }
  assert.equal(A.hash(), B.hash());
  // bateu nas paredes e assentou dentro delas
  for (let b = 0; b < 4; b++) {
    const x = A.bget(b, 0);
    assert.ok(Math.abs(x) < 300, `corpo ${b} dentro das paredes (${x.toFixed(1)})`);
    assert.ok(speed(A, b) < 3, `corpo ${b} parado`);
  }
});
