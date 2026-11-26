// Peças 3D do Kairos: a cor pode vir como hexadecimal ou como [r, g, b] de 0 a 255 (o Carcereiro e a Lava usam a lista).
// THREE.Color.set não aceita lista e devolvia branco; aqui as duas formas precisam dar a mesma cor.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ console, Math, TAU: Math.PI * 2, DEG: Math.PI / 180 });
vm.runInContext(read('src/vendor/three.min.js'), ctx);
const { Debris, T } = vm.runInContext(`${read('src/v4/debris.js')}\n;({ Debris, T: THREE })`, ctx);

function burstColor(o) {
  Debris.T = T;
  Debris.kinds = { rock: { items: [] } };
  Debris.burst('rock', 0, 0, 1, o);
  const it = Debris.kinds.rock.items[0];
  return [it.r, it.g, it.b];
}

test('cor em lista [r, g, b] vira a mesma cor do hexadecimal, não branco', () => {
  const lista = burstColor({ colors: [[70, 68, 74]] });
  const hexa = burstColor({ color: 0x46444a });
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(lista[i] - hexa[i]) < 1e-6, `canal ${i}: ${lista[i]} contra ${hexa[i]}`);
  assert.ok(lista[0] < 0.2, 'o ferro do Carcereiro saía branco');
});

test('cor hexadecimal continua igual', () => {
  const c = new T.Color(0xff7832);
  assert.deepEqual(burstColor({ colors: [0xff7832] }), [c.r, c.g, c.b]);
});
