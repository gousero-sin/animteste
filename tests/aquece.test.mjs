// Aquece (src/v4/aquece.js): a cortina abre quando a luta corre lisa, e aquecer devolve a cena exatamente como estava.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = vm.createContext({ console, RLV_BACK: 1, RLV_FRONT: 2 });
ctx.self = ctx.window = ctx;
vm.runInContext(read('src/vendor/three.min.js'), ctx);
const T = ctx.THREE, A = vm.runInContext(read('src/v4/aquece.js') + '\n;Aquece', ctx);
const MAX = 14;

test('a cortina espera os quadros pesados e abre depois de dois lisos', () => {
  const c = A.curtain();
  assert.equal(A.covered(c, 180), true);
  assert.equal(A.covered(c, 16.7), true);
  assert.equal(A.covered(c, 60), true);
  assert.equal(A.covered(c, 16.7), true);
  assert.equal(A.covered(c, 8.3), false);
});

test('numa máquina lenta a cortina não fica fechada para sempre', () => {
  const c = A.curtain();
  let n = 0;
  while (A.covered(c, 90) && n < 100) n++;
  assert.ok(n < MAX, `ficou ${n} quadros`);
});

test('aquecer desenha tudo uma vez e devolve visibilidade, corte e camadas', () => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera();
  cam.layers.set(2);
  const hidden = new T.Group(), mesh = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial());
  hidden.visible = false; hidden.add(mesh); scene.add(hidden);
  const lamp = new T.Group(); lamp.visible = false; lamp.add(new T.PointLight()); scene.add(lamp);
  const seen = [];
  const renderer = { setScissorTest() {}, setViewport() {}, render() { seen.push([hidden.visible, mesh.frustumCulled, lamp.visible, cam.layers.mask]); } };
  A.scene(renderer, scene, cam, [1, 2]);
  assert.deepEqual(seen, [[true, false, false, 2], [true, false, false, 4]]);
  assert.deepEqual([hidden.visible, mesh.frustumCulled, lamp.visible, cam.layers.mask], [false, true, false, 4]);
});

test('a camada 3D volta à nitidez cheia numa luta nova, até três vezes', () => {
  const L = { scale: 0.6, W: 500 };
  for (let i = 0; i < 3; i++) { A.sharpen(L); assert.equal(L.scale, 1); L.scale = 0.6; }
  A.sharpen(L);
  assert.equal(L.scale, 0.6);
});
