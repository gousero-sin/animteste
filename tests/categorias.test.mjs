// Versão final: cada lutador do elenco está em exatamente uma categoria (escola) da seleção, e os removidos saíram.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const evalConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);\\n`));
  assert.ok(m, `${name} encontrado`);
  return Function(`return ${m[1]}`)();
};

const ROSTER = evalConst(read('src/ui/menus.js'), 'ROSTER_ORDER');
const SPEC = evalConst(read('src/ui/select.js'), 'CHAPTER_SPEC');
const REMOVED = ['rune', 'curu', 'drum', 'scrap', 'telekinetic'];

test('os cinco lutadores removidos não estão no elenco nem no index.html', () => {
  const html = read('index.html');
  for (const id of REMOVED) {
    assert.ok(!ROSTER.includes(id), `${id} fora do ROSTER_ORDER`);
    assert.ok(!new RegExp(`src/[a-z]+/(draw-|sfx-)?${id}[-.]`).test(html), `${id} fora do index.html`);
  }
});

test('nenhuma aba usa "rest": todo id está listado explicitamente', () => {
  assert.ok(SPEC.every(s => s.all || Array.isArray(s.ids)), 'abas com lista explícita');
  assert.ok(!SPEC.some(s => s.id === 'classicos'), 'a aba CLÁSSICOS deixou de existir');
});

test('cada lutador do elenco está em uma e só uma categoria', () => {
  const seen = new Map();
  for (const s of SPEC) for (const id of s.ids || []) {
    assert.ok(!seen.has(id), `${id} aparece em ${seen.get(id)} e em ${s.id}`);
    seen.set(id, s.id);
  }
  for (const id of ROSTER) assert.ok(seen.has(id), `${id} sem categoria`);
});

test('a categoria MONGES tem os cinco monges e as variantes feiticeiras ao lado do original', () => {
  const monges = SPEC.find(s => s.id === 'monges');
  assert.ok(monges, 'aba MONGES existe');
  const originais = ['exorcist', 'ice', 'monk', 'nevoa', 'wind'];
  const variantes = { vendaval: 'wind', monolito: 'monk', geleira: 'ice', cerracao: 'nevoa' };
  assert.deepEqual([...monges.ids].sort(), [...originais, ...Object.keys(variantes)].sort());
  for (const [v, o] of Object.entries(variantes)) {
    assert.equal(monges.ids.indexOf(v), monges.ids.indexOf(o) + 1, `${v} logo depois de ${o}`);
    assert.equal(ROSTER.indexOf(v), ROSTER.indexOf(o) + 1, `${v} logo depois de ${o} no elenco`);
  }
});

test('a categoria MERGIES tem os oito inspirados e SOMBRAS não os repete', () => {
  const mergies = SPEC.find(s => s.id === 'mergies');
  const sombras = SPEC.find(s => s.id === 'sombras');
  assert.ok(mergies, 'aba MERGIES existe');
  assert.deepEqual([...mergies.ids].sort(), ['constantino', 'crown', 'decker', 'destiny', 'dormam', 'magnus', 'samael', 'sanctum']);
  for (const id of ['destiny', 'crown', 'constantino']) {
    assert.ok(!sombras.ids.includes(id), `${id} saiu de SOMBRAS`);
  }
});
