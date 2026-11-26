import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();

test('o lutador rúnico é carregado pelo jogo e pode iniciar uma partida no motor 3.0', () => {
  const rune = S.CHARS.rune;
  assert.ok(rune, 'o lutador rúnico deve ser carregado pelos scripts do jogo');
  assert.equal(rune.engine, 3);
  const match = S.createMatch({ p1: 'rune', p2: 'storm', skipIntro: true });
  assert.equal(match.fighters[0].char, 'rune');
  assert.equal(match.fighters[0].hp, rune.stats.hp);
});

test('o lutador rúnico está disponível na seleção de personagens', () => {
  const source = fs.readFileSync(new URL('../src/ui/menus.js', import.meta.url), 'utf8');
  const roster = vm.runInNewContext(source + '\n;ROSTER_ORDER', { SCREENS: {} });
  assert.ok(roster.includes('rune'), 'o jogador deve poder escolher o lutador rúnico');
  assert.equal(roster.filter(id => id === 'rune').length, 1);
});

test('a IA rúnica luta uma partida completa', () => {
  assert.ok(S.CHARS.rune, 'o lutador rúnico precisa ser carregado');
  const result = playMatch(S, { p1: 'rune', p2: 'storm', seed: 23 });
  assert.equal(result.M.phase, 'matchEnd');
  assert.ok(result.counts.hit > 0, 'a partida deve ter acertos');
  assert.ok(Object.keys(result.counts.moves).some(id => id.startsWith('rune.')), 'a IA deve usar golpes do rúnico');
});
