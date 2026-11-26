// A câmera dos supremos: quem pede o zoom precisa devolver a câmera, com a simulação, o Camera e o Supreme reais.
// O caso que travava: um congelamento que não é supremo (a antiga Explosão do Eclipse) prendia o zoom depois.
// Rodar: node --test tests/supreme-camera.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [...simFiles(), 'src/engine/camera.js', 'src/fx/effects.js', 'src/fx/supreme.js'];
const source = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n;\n');
const api = `\n;({ buildRoster, createMatch, stepMatch, Camera, Supreme, IN })`;
const platform = { console, ScreenFX: { darkTarget: 0, barsTarget: 0 } };
const S = vm.runInNewContext(`${source}${api}`, platform);
S.buildRoster();

const FLASH_MAX = 60, CINE_MAX = 400, MOVE_MAX = 120;

function setup(dist) {
  const M = S.createMatch({ p1: 'hood', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  B.hp = B.hpMax = 5000;
  S.Camera.over = null;
  return { M, A, G: { M, superUser: -1, koCam: null } };
}

// a ordem do laço do jogo: a câmera olha o estado, a simulação anda e os eventos chegam à apresentação
function tick({ M, G }, bits = 0) {
  S.Supreme.camera(G);
  S.stepMatch(M, [bits, 0]);
  for (const e of M.events) {
    if (e.type === 'superFlash') G.superUser = e.slot;
    if (e.type === 'cineEnd') S.Supreme.onCineEnd(e, G);
  }
}

function runWhile(ctx, cond, max) {
  let n = 0;
  while (cond() && n < max) { tick(ctx); n++; }
  assert.ok(n < max, 'a situação não terminou no tempo esperado');
}

test('um zoom de congelamento fora de supremo (Camera.over.freeze) é devolvido quando não há cinemática nem supremo', () => {
  // o caso que travava era a Explosão do Eclipse do kit antigo da Chapeuzinho (golpe XF, que saiu na versão final);
  // a regra da câmera continua: congelamento que não é supremo não pode prender o zoom
  const ctx = setup(500), { M } = ctx;
  tick(ctx);
  S.Camera.over = { x: 0, y: -120, z: 1.4, w: 1, freeze: true };
  tick(ctx);
  assert.equal(S.Camera.over, null, 'a câmera ficou presa no zoom depois do congelamento');
  assert.equal(M.cine, null);
});

test('o supremo que pega segura a câmera até o fim da cinemática e depois a devolve', () => {
  const ctx = setup(240), { M, A } = ctx;
  tick(ctx);
  A.meter = 100;
  tick(ctx, S.IN.SUPER);
  assert.ok(M.freeze, 'o supremo começa com o super flash');
  runWhile(ctx, () => !M.cine, MOVE_MAX);
  tick(ctx);
  assert.ok(S.Camera.over, 'a cinemática controla a câmera');
  runWhile(ctx, () => M.cine, CINE_MAX);
  assert.equal(S.Camera.over, null);
  tick(ctx);
  assert.equal(ctx.G.superUser, -1);
  assert.equal(S.Camera.over, null);
});

test('o supremo que erra devolve a câmera quando o golpe termina', () => {
  const ctx = setup(1100), { M, A, G } = ctx;
  tick(ctx);
  A.meter = 100;
  tick(ctx, S.IN.SUPER);
  assert.equal(G.superUser, A.slot);
  runWhile(ctx, () => M.freeze || A.mv === 'X', MOVE_MAX);
  tick(ctx);
  assert.equal(G.superUser, -1);
  assert.equal(S.Camera.over, null);
});
