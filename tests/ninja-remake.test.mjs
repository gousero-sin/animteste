import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { simFiles } from './harness.mjs';
const root = new URL('../', import.meta.url);
// o desenho próprio do ninja (motor 4.0) mora em draw-ninja.js, por cima do draw.js genérico
const code = [...simFiles(), 'src/fighters/draw.js', 'src/fighters/draw-ninja.js'].map(f => fs.readFileSync(new URL(f, root), 'utf8')).join('\n;\n');
const S = vm.runInNewContext(`${code}\n;({buildRoster, CHARS, sampleAnim, PX, NP})`, {console});
S.buildRoster();
function pose(move, frame) { return S.sampleAnim(S.CHARS.ninja.anims['mv.' + move], frame, new Float32Array(S.NP)); }

test('Ninja veste camadas próprias que acompanham o corpo físico', () => {
  assert.equal(S.CHARS.ninja.engine, 4);
  for (const k of ['drawBack', 'drawBody', 'drawFront', 'attach']) assert.equal(typeof S.CHARS.ninja.look[k], 'function', k);
});
// poses refeitas (k8): no preparo o quadril recua e o tronco se endireita (a mão vai para trás da orelha); no impacto o
// quadril avança e o tronco deita sobre a perna da frente. Os quadros-chave caem exatamente nas poses da biblioteca.
test('corte rápido recolhe o corpo antes de atacar e preserva a pose de impacto', () => {
  const ready = pose('L1', 0), windup = pose('L1', 2), impact = pose('L1', 4);
  assert.equal(windup[S.PX.ln], 2);
  assert.equal(windup[S.PX['hip.0']], -12);
  assert.equal(impact[S.PX.ln], 34);
  assert.equal(impact[S.PX['hip.0']], 20);
  assert.ok(windup[S.PX['hip.0']] < ready[S.PX['hip.0']] && windup[S.PX.ln] < ready[S.PX.ln], 'o preparo recolhe');
  assert.ok(impact[S.PX['hip.0']] > ready[S.PX['hip.0']] && impact[S.PX.ln] > ready[S.PX.ln], 'o impacto avança');
});
