// O boneco da tela de seleção (`Puppet`, src/ui/select.js) só tem o básico: sem histórico de entrada
// nem estado de luta. O desenho de um lutador que lê a entrada sem checar isso derruba a seleção
// inteira, e os testes da simulação não enxergam, porque não carregam os desenhos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/fighters');
const READS_INPUT = /\b(held|pressed|inAt|relDir|relDirAt|pressCount)\(/;

test('o desenho dos lutadores só lê a entrada com o boneco da seleção protegido', () => {
  const bad = [];
  for (const file of fs.readdirSync(dir).filter(f => /^draw(-.+)?\.js$/.test(f))) {
    fs.readFileSync(path.join(dir, file), 'utf8').split('\n').forEach((line, i) => {
      if (READS_INPUT.test(line) && !/\bF\.ib\b/.test(line)) bad.push(`${file}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, []);
});
