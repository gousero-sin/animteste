import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { simFiles } from './harness.mjs';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const source = [...simFiles(), 'src/ui/hud.js'].map(read).join('\n;\n');
const S = vm.runInNewContext(`${source}\n;({buildRoster, createMatch, stepMatch, HUD, IN})`, { console });
S.buildRoster();

function meterLabels(M) {
  const labels = [];
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key === 'fillText') return text => labels.push(text);
      return target[key] || (() => {});
    },
    set(target, key, value) { target[key] = value; return true; },
  });
  S.HUD.drawMeters(ctx, M, { x: 0, y: 0, w: 1280, h: 720 }, 0.67);
  return labels;
}

test('o indicador mostra quantas marcas rúnicas estão no oponente', () => {
  const M = S.createMatch({ p1: 'rune', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -170; B.x = 170;
  assert.ok(meterLabels(M).includes('MARCAS 0/3'), 'o jogador deve conhecer a mecânica desde o início');
  for (let i = 0; i < 65; i++) S.stepMatch(M, [i === 0 ? S.IN.SPECIAL : 0, 0]);
  assert.ok(B.hp < B.hpMax, 'o glifo precisa acertar');
  assert.ok(meterLabels(M).includes('MARCAS 1/3'), 'a marca acertada deve aparecer no indicador');
  M.frame += 601;
  assert.ok(meterLabels(M).includes('MARCAS 0/3'), 'o indicador deve limpar quando a marca expirar');
});

test('outros lutadores não recebem o indicador rúnico', () => {
  const M = S.createMatch({ p1: 'ice', p2: 'storm', seed: 3, skipIntro: true });
  assert.ok(!meterLabels(M).some(label => label.startsWith('MARCAS ')));
});
