// Caixa de técnicas do Curupira (src/fx/curu-tech.js): cada algoritmo testado fora do navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = ['src/engine/math.js', 'src/fx/curu-tech.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const T = vm.runInContext(code + '\n;CurTech', vm.createContext({ console }));

test('ruído de valor fica em 0..1, é contínuo e repetível', () => {
  for (let i = 0; i < 200; i++) {
    const x = i * 0.37, y = i * 0.11, v = T.noise2(x, y);
    assert.ok(v >= 0 && v <= 1);
    assert.equal(v, T.noise2(x, y));
    assert.ok(Math.abs(v - T.noise2(x + 0.01, y)) < 0.05, 'salto no ruído');
    const f = T.fbm(x, y, 4);
    assert.ok(f >= 0 && f <= 1);
  }
});

test('fogo: o calor sobe da linha de baixo, esfria no caminho e o mesmo começo dá o mesmo campo', () => {
  const run = () => { const F = new T.FireField(16, 20, 5); const src = new Array(16).fill(1); for (let i = 0; i < 40; i++) F.step(src, 0, 0.1); return F; };
  const A = run(), B = run();
  assert.deepEqual(Array.from(A.cells), Array.from(B.cells));
  const row = y => { let s = 0; for (let x = 0; x < 16; x++) s += A.cells[y * 16 + x]; return s / 16; };
  assert.equal(row(19), 1);
  assert.ok(row(12) > 0.05 && row(12) < row(19), 'o meio é mais frio que a base');
  assert.ok(row(0) < row(12), 'o topo é o mais frio');
});

test('marching squares: todo contorno é um laço fechado e cerca as células quentes', () => {
  const F = new T.FireField(12, 12, 1);
  for (let y = 4; y < 8; y++) for (let x = 3; x < 9; x++) F.cells[y * 12 + x] = 1;
  F.cells[10 * 12 + 10] = 1;   // uma ilha
  const loops = F.contours(0.5);
  assert.equal(loops.length, 2);
  for (const l of loops) {
    const a = l[0], b = l[l.length - 1];
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6, 'laço aberto');
  }
  const big = loops.find(l => l.length > 10);
  const xs = big.map(p => p[0]), ys = big.map(p => p[1]);
  assert.ok(Math.min(...xs) > 2 && Math.min(...xs) < 3 && Math.max(...xs) > 8 && Math.max(...xs) < 9);
  assert.ok(Math.min(...ys) > 3 && Math.max(...ys) < 8);
  // campo que encosta na borda também fecha
  const G = new T.FireField(6, 6, 1); G.cells.fill(1);
  const edge = G.contours(0.5);
  assert.equal(edge.length, 1);
  assert.ok(Math.hypot(edge[0][0][0] - edge[0].at(-1)[0], edge[0][0][1] - edge[0].at(-1)[1]) < 1e-6);
});

test('FABRIK: alcança o alvo ao alcance, mantém os ossos e a raiz; fora do alcance, estica reto', () => {
  const lens = [40, 40, 40, 40];
  const pts = [[0, 0], [40, 0], [80, 0], [120, 0], [160, 0]];
  assert.equal(T.fabrik(pts, lens, 70, -90, 8), true);
  assert.ok(Math.hypot(pts[4][0] - 70, pts[4][1] + 90) < 1.5);
  assert.deepEqual(pts[0], [0, 0]);
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) - 40) < 0.01);
  assert.equal(T.fabrik(pts, lens, 0, -500, 4), false);
  assert.ok(Math.abs(pts[4][1] + 160) < 1e-6 && Math.abs(pts[4][0]) < 1e-6);
});

test('boids: o bando chega ao alvo, não se amontoa e é repetível', () => {
  const run = () => {
    const B = new T.Boids(60, { seed: 4 });
    B.place(0, 0, 200, 9);
    for (let i = 0; i < 240; i++) B.step(1 / 60, { x: 500, y: -100 }, i / 60);
    return B;
  };
  const A = run(), B = run();
  assert.deepEqual(A.items.map(b => [b.x, b.y]), B.items.map(b => [b.x, b.y]));
  const cx = A.items.reduce((s, b) => s + b.x, 0) / 60, cy = A.items.reduce((s, b) => s + b.y, 0) / 60;
  assert.ok(Math.hypot(cx - 500, cy + 100) < 120, `o bando parou longe: ${cx.toFixed(0)}, ${cy.toFixed(0)}`);
  let close = 0;
  for (const p of A.items) for (const q of A.items) if (p !== q && Math.hypot(p.x - q.x, p.y - q.y) < 6) close++;
  assert.ok(close < 8, 'boids amontoados: ' + close);
});

test('colonização do espaço: a árvore é conexa, sobe, engrossa para a raiz e a mesma semente dá a mesma árvore', () => {
  const A = T.growTree(42, { h: 300, w: 260, trunk: 90 });
  assert.equal(A, T.growTree(42, { h: 300, w: 260, trunk: 90 }), 'cache por semente');
  assert.ok(A.segs.length > 60, 'poucos galhos: ' + A.segs.length);
  assert.ok(A.h > 250 && A.h < 420);
  assert.ok(A.leaves.length > 12);
  for (const s of A.segs) { assert.ok(s.w0 >= s.w1 - 1e-9, 'galho mais grosso que o pai'); assert.ok(s.t > 0 && s.t <= 1); assert.ok(s.y1 <= 0); }
  // cada segmento começa onde outro termina (ou na raiz)
  const ends = new Set(A.segs.map(s => s.x1.toFixed(3) + ',' + s.y1.toFixed(3)));
  ends.add('0.000,0.000');
  for (const s of A.segs) assert.ok(ends.has(s.x0.toFixed(3) + ',' + s.y0.toFixed(3)), 'galho solto');
  const B = T.growTree(43, { h: 300, w: 260, trunk: 90 });
  assert.notDeepEqual(A.segs.slice(10, 14), B.segs.slice(10, 14));
  const V = T.growTree(7, { crown: 'vine', h: 120, w: 150, trunk: 13, n: 60, reach: 90 });
  assert.ok(V.segs.length > 20 && V.h <= 150);
});

test('disco de Poisson: nenhum par mais perto que o raio', () => {
  const pts = T.poisson(200, 120, 18, 3);
  assert.ok(pts.length > 25);
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) assert.ok(Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) >= 18 - 1e-9);
});

test('reserva de objetos: reaproveita o que foi devolvido', () => {
  let made = 0;
  const P = new T.Pool(() => ({ id: ++made, life: 0 }));
  const a = P.get(); a.life = 0; P.get().life = 5;
  P.each(o => o.life > 0);
  assert.equal(P.live.length, 1);
  assert.equal(P.get(), a);
  assert.equal(made, 2);
});
