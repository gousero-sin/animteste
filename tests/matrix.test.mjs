// 3DMatrix (src/matrix/): matemática das fatias, mundo dos poderes 3D na simulação e a posse (golpe verdadeiro de outro
// lutador). Rodar: node --test tests/matrix.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = simFiles().map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const NAMES = ['CHARS', 'PROJ', 'IN', 'createMatch', 'stepMatch', 'createAI', 'aiInput', 'hurtboxes', 'startMove', 'mxEuler', 'mxMul', 'mxRotX', 'mxRotY', 'mxRotZ', 'mxAt', 'mxSpline',
  'mxReach', 'mxDist3', 'mxRingPts', 'mxSliceRing', 'mxSlicePath', 'mxSliceSphere', 'mxCapsuleBox', 'mxSliceHit', 'mxSliceDist', 'MX_ID', 'MX_SLAB', 'mxDefine', 'mxSpawn', 'mxOf', 'mxAll', 'mxKill',
  'mxDanger', 'mxBorrow', 'mxBaseChar', 'mxScaled', 'MX_ECHO'];
const K = new Function(`${src}\n;buildRoster(); return { ${NAMES.join(', ')} };`)();
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

// tipos de teste: um anel que gira parado no ar e uma bola que vem do fundo para o plano
K.mxDefine('tstAro', { life: 400, hits: 3, rehit: 20, hit: { dmg: 40, stun: 18, kb: [200, 0] },
  init(M, F, O, E, o) { Object.assign(E, { x: F.x + F.face * (o.dx || 300), y: -110, ry: o.ry || 0, wy: o.wy || 0 }); },
  slice(E) { return K.mxSliceRing([E.x, E.y, E.z], K.mxEuler(E.rx, E.ry, E.rz), 120, 8); } });
K.mxDefine('tstBola', { life: 200, hit: { dmg: 30, stun: 14, kb: [150, 0] }, limit: 2,
  init(M, F, O, E) { E.x = O.x; E.y = -110; E.z = -400; E.vz = 600; }, slice: E => K.mxSliceSphere([E.x, E.y, E.z], 40) });
const novo = (p1 = 'tide', p2 = 'ronin', seed = 7) => K.createMatch({ p1, p2, seed, skipIntro: true });
const passo = (M, n = 1, a = 0, b = 0, f) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [a, b]); if (f) f(M); } };

test('matrizes: giro de 90° em cada eixo, produto e ponto transformado', () => {
  const q = Math.PI / 2;
  const p = (R, v) => K.mxAt([0, 0, 0], R, v);
  p(K.mxRotX(q), [0, 1, 0]).forEach((v, i) => near(v, [0, 0, 1][i]));
  p(K.mxRotY(q), [0, 0, 1]).forEach((v, i) => near(v, [1, 0, 0][i]));
  p(K.mxRotZ(q), [1, 0, 0]).forEach((v, i) => near(v, [0, 1, 0][i]));
  const R = K.mxEuler(0.3, -0.8, 1.1), T = K.mxMul(R, [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]);
  T.forEach((v, i) => near(v, K.MX_ID[i]));
  K.mxAt([10, 20, 30], K.MX_ID, [1, 2, 3], 2).forEach((v, i) => near(v, [12, 24, 36][i]));
});

test('fatia do anel: inteira no plano, dois pontos quando atravessa, vazia quando longe', () => {
  assert.equal(K.mxSliceRing([0, 0, 0], K.MX_ID, 100, 5).length, 28, 'deitado no plano: o aro todo');
  assert.equal(K.mxSliceRing([0, 0, 90], K.MX_ID, 100, 5).length, 0, 'na frente do plano: nada');
  const s = K.mxSliceRing([0, 0, 0], K.mxEuler(0, Math.PI / 2, 0), 100, 5);
  assert.ok(s.length > 0 && s.every(q => Math.abs(q[0]) < 1e-6 && Math.min(Math.abs(q[1]), Math.abs(q[3])) > 90), 'de perfil: só em cima e embaixo');
});

test('fatia da bola encolhe com a profundidade; cápsula contra caixa acha o ponto', () => {
  near(K.mxSliceSphere([0, 0, 0], 40)[0][4], 40);
  near(K.mxSliceSphere([0, 0, K.MX_SLAB + 24], 40)[0][4], 32);
  assert.equal(K.mxSliceSphere([0, 0, -80], 40).length, 0);
  assert.deepEqual(K.mxCapsuleBox([-50, 5, 50, 5, 3], [10, 0, 20, 10]).length, 2);
  assert.equal(K.mxCapsuleBox([-50, 20, 50, 20, 3], [10, 0, 20, 10]), null);
  near(K.mxSliceDist([[0, 0, 100, 0, 10]], 50, 40), 30);
});

test('curva passa pelos pontos; a cadeia alcança o alvo sem esticar os elos', () => {
  const P = [[0, 0, 0], [50, -20, 30], [90, 10, -10], [150, 0, 0]];
  K.mxSpline(P, 1 / 3).forEach((v, i) => near(v, P[1][i], 1e-9));
  const Q = K.mxReach([[0, 0, 0], [0, -30, 0], [0, -60, 0], [0, -90, 0]], [60, -20, 40], 30, 20);
  for (let i = 1; i < Q.length; i++) near(K.mxDist3(Q[i - 1], Q[i]), 30, 1e-6);
  assert.ok(K.mxDist3(Q[3], [60, -20, 40]) < 1, 'chega perto do alvo');
});

test('a profundidade manda: a bola que vem do fundo só acerta quando cruza o plano', () => {
  const M = novo(), [A, B] = M.fighters;
  passo(M, 2);
  const E = K.mxSpawn(M, A, B, 'tstBola'), hp = B.hp;
  let z = null;
  passo(M, 60, 0, 0, () => { if (z === null && B.hp < hp) z = E.z; });
  assert.ok(z !== null && z > -80 && z < 40, `acertou em z = ${z}`);
  assert.equal(K.mxOf(M, 0, 'tstBola').length, 0, 'gasta no acerto');
});

test('limite por dono, vida e perigo para a CPU', () => {
  const M = novo(), [A, B] = M.fighters;
  passo(M, 1);
  for (let i = 0; i < 3; i++) K.mxSpawn(M, A, B, 'tstBola');
  assert.equal(K.mxOf(M, 0, 'tstBola').length, 2);
  assert.equal(K.mxDanger(M, 1).E, null, 'no fundo ainda não ameaça');
  const E = K.mxSpawn(M, A, B, 'tstAro', { dx: 200 });
  assert.equal(K.mxDanger(M, 1).E.id, E.id);
  assert.equal(K.mxDanger(M, 0).E, null, 'o próprio poder não conta');
  passo(M, 420);
  assert.equal(K.mxAll(M).length, 0);
});

test('simetria nos slots e replay por structuredClone, quadro a quadro', () => {
  const lado = s => {
    const M = novo('ronin', 'ronin'), F = M.fighters[s], O = M.fighters[1 - s];
    passo(M, 2);
    K.mxSpawn(M, F, O, 'tstAro', { dx: 420, ry: s ? -0.7 : 0.7, wy: s ? -2 : 2 });
    const log = [];
    passo(M, 200, 0, 0, () => log.push([O.hp, Math.round(Math.abs(O.x) * 1e6), O.st]));
    return log;
  };
  assert.deepEqual(lado(0), lado(1));
  const M = novo(); passo(M, 3);
  K.mxSpawn(M, M.fighters[0], M.fighters[1], 'tstAro', { ry: 0.4, wy: 3 });
  passo(M, 20);
  const N = structuredClone(M);
  passo(M, 150); passo(N, 150);
  assert.deepEqual(JSON.parse(JSON.stringify(N)), JSON.parse(JSON.stringify(M)));
});

// ---------- posse ----------
test('posse: roda o golpe do dono, com o projétil dele, e devolve o corpo no fim', () => {
  const M = novo('ronin', 'tide'), [A, B] = M.fighters;
  passo(M, 2);
  A.cd.SF = 33;
  assert.ok(K.mxBorrow(M, A, B, 'tide', 'SN'));
  assert.equal(A.char, 'tide'); assert.equal(K.mxBaseChar(A), 'ronin');
  let n = 0;
  while (A.mxHost && n++ < 300) passo(M);
  assert.equal(A.char, 'ronin'); assert.ok(n < 300);
  assert.ok(A.cd.SF > 0 && A.cd.SF <= 33, 'as recargas dele voltam');
});

test('posse: quem apanha no meio volta a ser quem era', () => {
  const M = novo('ronin', 'tide'), [A, B] = M.fighters;
  passo(M, 2); B.x = A.x + 90;
  K.mxBorrow(M, A, B, 'monk', 'H');
  K.startMove(M, B, 'L1', 0);
  let hurt = false;
  passo(M, 40, 0, 0, () => { if (A.st === 'hitstun' || A.st === 'juggle') hurt = true; if (hurt && M.hitstop === 0 && A.sf > 1) assert.equal(A.char, 'ronin'); });
  assert.ok(hurt);
});

test('posse: o multiplicador vale no corpo a corpo', () => {
  const dano = k => { const M = novo('ronin', 'tide'), [A, B] = M.fighters; passo(M, 2); B.x = A.x + 90; const hp = B.hp; K.mxBorrow(M, A, B, 'monk', 'H', { k }); passo(M, 50); return hp - B.hp; };
  assert.ok(dano(0.5) > 0 && dano(0.5) < dano(1));
});

test('posse: todos os especiais e supremos do elenco inteiro rodam no corpo de outro, sem erro, e o corpo volta', () => {
  const falhas = [], semAcerto = [];
  for (const id of Object.keys(K.CHARS)) {
    if (id === 'ronin') continue;
    for (const mv of Object.keys(K.CHARS[id].moves).filter(m => /^(J?S[NFDUB]|J?X)$/.test(m))) {
      let hit = false;
      for (const dx of [110, 320]) {
        const M = novo('ronin', id, 11), [A, B] = M.fighters;
        try {
          passo(M, 2); B.x = A.x + dx;
          K.mxBorrow(M, A, B, id, mv);
          let n = 0;
          passo(M, 420, 0, 0, () => { if (B.hp < B.hpMax) hit = true; if (A.mxHost) n++; for (const F of M.fighters) if (!Number.isFinite(F.x + F.y + F.hp)) throw new Error('número quebrado'); });
          if (A.char !== 'ronin' && M.phase === 'fight') throw new Error('não voltou: ' + A.char + ' ' + A.st + ' ' + A.mv);
        } catch (e) { falhas.push(`${id}.${mv}@${dx}: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`); }
      }
      if (!hit) semAcerto.push(`${id}.${mv}`);
    }
  }
  if (process.env.MATRIX_LOG) console.log('sem acerto parado:', semAcerto.length, semAcerto.join(' '));
  assert.deepEqual(falhas, []);
});

test('pureza: sem Math.random, DOM nem funções trigonométricas do Math na simulação', () => {
  for (const f of ['mx-math', 'mx-world', 'mx-host']) {
    const s = fs.readFileSync(path.join(root, 'src/matrix', f + '.js'), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(s, /Math\.(random|sin|cos|atan2|hypot|pow)|document|window|performance/, f);
  }
});

test('posse: o k vale para o corpo a corpo e para o que nasceu nela, não para o projétil que já era do próprio lutador', () => {
  const scaled = K.mxScaled, h = { dmg: 100 };
  const A = { mxHost: { k: 0.5, pid: 10 } };
  assert.equal(scaled(A, h, null).dmg, 50);
  assert.equal(scaled(A, h, { id: 0 }).dmg, 50, 'etiqueta sem id');
  assert.equal(scaled(A, h, { id: 11 }).dmg, 50, 'nasceu na posse e ainda não foi marcado');
  assert.equal(scaled(A, h, { id: 9 }).dmg, 100, 'projétil de antes da posse');
  assert.equal(scaled({}, h, { id: 11, mxk: 0.5 }).dmg, 50, 'marcado, depois da posse');
  assert.equal(scaled({ mxHk: { k: 0.5, pid: 10 } }, h, null).dmg, 50, 'eco');
  assert.equal(scaled({}, h, null), h);
});
