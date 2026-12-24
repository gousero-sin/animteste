// 3DMatrix, desenho (src/matrix/mx-view.js, mx-kit.js): monta a cena no Node (Three.js sem WebGL) com a simulação de verdade.
// Prova que a peça 3D fica onde a simulação diz, que as peças do kit dão números finitos e que nada vaza para a simulação.
// Rodar: node --test tests/matrix-view.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const VIEW = ['src/v4/relevo.js', 'src/matrix/mx-shaders.js', 'src/matrix/mx-kit.js', 'src/matrix/mx-view.js'];
const avisos = [];
const three = new Function('console', `${read('src/vendor/three.min.js')}\n;return typeof THREE !== 'undefined' ? THREE : globalThis.THREE;`)({ warn() {}, log() {}, error() {} });
const S = new Function('console', 'THREE', 'makeFighterView', `${simFiles().map(read).join('\n;\n')}\n;${VIEW.map(read).join('\n;\n')}
;buildRoster(); return { createMatch, stepMatch, mxSpawn, mxDefine, mxAll, mxKill, mxRingPts, mxEuler, mxSliceRing, mxBorrow, mxActor, mxBody, mxFx, MatrixView, mxSyncViews, CHARS, PX };`)(
  { warn: (...a) => avisos.push(a.map(x => (x && x.stack) || String(x)).join(' ')), log() {}, error() {} }, three || globalThis.THREE,
  (F, slot) => ({ slot, char: F.char, setChar() {}, S: null, hist: [] }));
const V = S.MatrixView;
V.buildScene(three || globalThis.THREE);

let feitos = 0;
S.mxDefine('vstAro', { life: 60, hit: { dmg: 1, stun: 1, kb: [0, 0] }, init(M, F, O, E) { Object.assign(E, { x: 120, y: -140, z: 30, rx: 0.4, ry: 0.9, rz: -0.3, wy: 2 }); }, slice: E => S.mxSliceRing([E.x, E.y, E.z], S.mxEuler(E.rx, E.ry, E.rz), 100, 6) });
S.mxActor('vstAro', { mark: '255,200,90', shadow: 60, end: 0.1, build(K) { feitos++; const o = K.solid(K.torus(100, 6), 0xd9b25a, { ink: 2 }); return { o }; } });
const jogo = () => { const M = S.createMatch({ p1: 'tide', p2: 'ronin', seed: 3, skipIntro: true }); const views = M.fighters.map((F, i) => ({ slot: i, setChar() {}, hist: [] })); return { M, views }; };
const skel = F => ({ hip: [F.x, F.y - 90], neck: [F.x, F.y - 150], P: new Float32Array(200).fill(1) });
const quadro = (G, n = 1) => { for (let i = 0; i < n; i++) { S.stepMatch(G.M, [0, 0]); V.step(1 / 60, G); V.place(G, 1, G.M.fighters.map(skel)); } };

test('a raiz 3D cai exatamente onde a simulação põe o anel (y espelhado)', () => {
  V.reset();
  const G = jogo(); quadro(G);
  const E = S.mxSpawn(G.M, G.M.fighters[0], G.M.fighters[1], 'vstAro');
  quadro(G, 5);
  const A = V.actors.get(E.id), T = V.T, sim = S.mxRingPts([E.x, E.y, E.z], S.mxEuler(E.rx, E.ry, E.rz), 100, 12);
  A.root.updateMatrixWorld(true);
  sim.forEach((p, i) => {
    const a = i / 12 * Math.PI * 2, q = new T.Vector3(100 * Math.cos(a), -100 * Math.sin(a), 0).applyMatrix4(A.root.matrixWorld);
    assert.ok(Math.hypot(q.x - p[0], q.y + p[1], q.z - p[2]) < 1e-3, `ponto ${i}: ${q.toArray()} ≠ ${p}`);
  });
});

test('o ator some com a entidade e a cena volta ao tamanho de antes', () => {
  V.reset();
  const G = jogo(), antes = V.scene.children.length; quadro(G);
  S.mxSpawn(G.M, G.M.fighters[0], G.M.fighters[1], 'vstAro');
  quadro(G, 3); assert.ok(V.scene.children.length > antes);
  quadro(G, 90); assert.equal(V.actors.size, 0); assert.equal(V.scene.children.length, antes);
});

test('kit: tubo, fita, olhos, buraco, tornado e energia montam e dão números finitos', () => {
  V.reset();
  const A = V.make('kit', K => {
    const t = K.tube(12, 0x1f8f86, { ink: 2, colors: u => [u, 1, 1] }), P = []; for (let i = 0; i <= 12; i++) P.push([i * 9, Math.sin(i) * 20, Math.cos(i) * 30]);
    t.set(P, P.map((_, i) => 12 - i * 0.6)); t.set([[0, 0, 0], [0, 0, 0]], 4);
    const f = K.ribbon(10, 0xffffff); f.set(P, 6, P.map((_, i) => i / 12));
    const e = K.eyes([{ at: [0, 0, 0] }, { at: [9, 0, 0], lid: 1 }]); e.look(0.3, 0.1); e.lid(0, 0.5);
    K.hole(200, 0xff8a3a); K.vortex(0x9fb4c8, { shells: 2 }).set({ rTop: 90, opacity: 0.5 }); K.solid(K.ball(9), 0xffffff, { ink: false, mat: K.energy(0xffaa00) });
    return { t, f };
  });
  assert.ok(!A.bad, avisos.join('\n'));
  A.root.traverse(o => { const p = o.geometry && o.geometry.attributes.position; if (p) assert.ok(p.array.every(Number.isFinite)); });
  V.drop(A); assert.equal(V.clocked.size, 0, 'materiais com relógio são soltos');
});

test('peça presa ao lutador, efeito solto e erro de um ator que não derruba os outros', () => {
  V.reset(); avisos.length = 0;
  let poses = 0;
  S.mxBody('tide', { build: K => ({ g: K.solid(K.ball(8), 0xffffff) }), step() {}, pose(st, F, Sk) { poses++; st.g.position.set(Sk.neck[0], -Sk.neck[1], -40); } });
  S.mxDefine('vstRuim', { life: 30 }); S.mxActor('vstRuim', { build() { throw new Error('de propósito'); } });
  const G = jogo(); quadro(G);
  S.mxSpawn(G.M, G.M.fighters[0], G.M.fighters[1], 'vstRuim'); S.mxSpawn(G.M, G.M.fighters[0], G.M.fighters[1], 'vstAro');
  const antes = feitos; quadro(G, 4);
  assert.ok(poses >= 4); assert.equal(feitos, antes + 1); assert.equal(avisos.length, 1, 'avisa uma vez só');
});

test('só apresentação: a partida com e sem a vista é a mesma', () => {
  const run = ver => { V.reset(); const G = jogo(), out = []; for (let i = 0; i < 80; i++) { if (i === 5) S.mxSpawn(G.M, G.M.fighters[0], G.M.fighters[1], 'vstAro'); S.stepMatch(G.M, [i % 9 ? 0 : 1, 0]); if (ver) { V.step(1 / 60, G); V.place(G, 0.5, G.M.fighters.map(skel)); } out.push(JSON.stringify(G.M.fighters.map(F => [F.x, F.y, F.hp, F.st]))); } return out; };
  assert.deepEqual(run(true), run(false));
});

test('posse na vista: a vista do slot troca pela do dono e volta à de casa', () => {
  const G = jogo(), casa = G.views[0], [A, B] = G.M.fighters;
  S.stepMatch(G.M, [0, 0]); S.mxSyncViews(G); assert.equal(G.views[0], casa);
  S.mxBorrow(G.M, A, B, 'ronin', 'SN'); S.mxSyncViews(G);
  assert.notEqual(G.views[0], casa); assert.equal(G.views[0].char, 'ronin'); assert.equal(G.views[0].mxBase, casa);
  for (let i = 0; i < 200 && A.mxHost; i++) S.stepMatch(G.M, [0, 0]);
  S.mxSyncViews(G); assert.equal(G.views[0], casa);
});

test('corpo fora do plano: a profundidade decide a camada, muda a escala e volta sozinha', () => {
  const src = read('src/matrix/mx-view.js');
  assert.match(src, /function mxAtDepth/);
  const G = jogo(), B = G.M.fighters[1];
  S.stepMatch(G.M, [0, 0]);
  B.mxZ = -170;
  let quadros = 0;
  while (B.mxZ && quadros < 60) { S.stepMatch(G.M, [0, 0]); quadros++; }
  assert.equal(B.mxZ, 0); assert.ok(quadros < 30);
});

test('entidade morta some da vista mesmo com o mundo parado (cinemática)', () => {
  V.reset();
  const G = jogo(); quadro(G);
  const E = S.mxSpawn(G.M, G.M.fighters[0], G.M.fighters[1], 'vstAro'); quadro(G, 3);
  S.mxKill(G.M, E, 'supremo');
  for (let i = 0; i < 12; i++) V.step(1 / 60, G);   // só a vista anda
  assert.equal(V.actors.size, 0);
});

test('no supremo, o poder 3D do rival sai de cena e volta depois; o de quem faz o supremo fica', () => {
  V.reset();
  const G = jogo(); quadro(G);
  S.mxSpawn(G.M, G.M.fighters[0], G.M.fighters[1], 'vstAro'); quadro(G, 3);
  const A = [...V.actors.values()][0], desenha = () => V.place(G, 1, [{}, {}]);
  desenha(); assert.equal(A.root.visible, true); const cheio = A.root.scale.x;
  G.M.cine = { a: 1 };
  for (let i = 0; i < 20; i++) V.step(1 / 60, G);
  desenha(); assert.equal(A.root.visible, false, 'o rival (slot 1) está no supremo');
  G.M.cine = null;
  for (let i = 0; i < 20; i++) V.step(1 / 60, G);
  desenha(); assert.equal(A.root.visible, true); assert.ok(Math.abs(A.root.scale.x - cheio) < 1e-6);
  G.M.cine = { a: 0 };
  for (let i = 0; i < 20; i++) V.step(1 / 60, G);
  desenha(); assert.equal(A.root.visible, true, 'o próprio dono está no supremo');
});
