import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles } from './harness.mjs';

const S = loadSim();
// o traje mora em draw-storm.js (motor 4.0): carrega o desenho junto com a simulação
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = [...simFiles(), 'src/v4/phys.js', 'src/fighters/draw.js', 'src/fighters/draw-storm.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const D = vm.runInContext(`${code}\n;({ buildRoster, CHARS })`, vm.createContext({ console }));
D.buildRoster();

test('armadura da tempestade acompanha o esqueleto e respeita invisibilidade', () => {
  const look = D.CHARS.storm.look;
  assert.equal(typeof look.drawBody, 'function', 'o traje precisa ser desenhado sobre o corpo');
  assert.equal(typeof look.drawFront, 'function', 'braçadeira e ombreira da frente vão por cima do braço');
  let fills = 0;
  const ctx = new Proxy({}, { get(target, key) {
    if (key === 'fill' || key === 'stroke') return () => { fills++; };
    if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => ({ addColorStop() {} });
    return target[key] ?? (() => {});
  }, set(target, key, value) { target[key] = value; return true; } });
  const pose = { hip: [0, -70], neck: [0, -120], head: [0, -140], sh: [0, -115], eF: [20, -100], hF: [40, -95], eB: [-20, -100], hB: [-40, -95], kF: [15, -35], fF: [20, 0], kB: [-15, -35], fB: [-20, 0], butt: [-60, -95], tip: [150, -95], face: 1, R: D.CHARS.storm.R, P: new Float32Array(40) };
  pose.P.fill(1);
  look.drawBody(ctx, pose, { t: 20 });
  look.drawFront(ctx, pose, { t: 20 });
  assert.ok(fills >= 5, 'o traje deve renderizar armadura, braçadeiras e ornamento');
  const before = fills;
  look.drawSpear(ctx, pose, { t: 20 });
  assert.ok(fills > before + 10, 'a lança própria desenha haste, guarda, folha e borla');
  const drawn = fills;
  pose.P.fill(0);
  look.drawBody(ctx, pose, { t: 20 });
  look.drawFront(ctx, pose, { t: 20 });
  assert.equal(fills, drawn, 'o traje deve desaparecer junto com o lutador');
});

test('antecipação das estocadas direcionais inclina o corpo para carregar o golpe', () => {
  const moves = S.CHARS.storm.moves;
  const windup = moves.LF.anim.find(key => key[0] === 4)[1];
  assert.equal(windup.ln, -18);
  assert.deepEqual(Array.from(windup.hip), [-20, -66]);
});
