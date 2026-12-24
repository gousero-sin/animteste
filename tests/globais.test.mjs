// Rede de segurança dos scripts clássicos (todos num escopo global só): nenhuma const/let/class repetida entre arquivos
// (derruba a página) e nenhuma function/var repetida fora das sobrescritas de propósito (sobrescreve em silêncio).
// Protege o trabalho de vários agentes em paralelo. Rodar: node --test tests/globais.test.mjs (ou node tools/globais.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import { scanGlobals } from '../tools/globais.mjs';

// sobrescritas de propósito: o nome e os arquivos, na ordem em que aparecem no index.html
const INTENCIONAIS = {
  makeFighterView: ['src/v2/body.js', 'src/v3/view.js'],   // a vista do 3.0 substitui a escolha de motor do 2.0
};

test('nenhuma const, let ou class repetida entre os scripts do index.html', () => {
  const r = scanGlobals();
  assert.ok(r.files > 500 && r.names > 5000, `varredura curta demais: ${r.files} scripts, ${r.names} nomes`);
  const fatal = r.dup.filter(d => d.fatal).map(d => `${d.name}: ${d.where.map(w => `${w.file}:${w.line}`).join(', ')}`);
  assert.deepEqual(fatal, []);
});

test('function e var repetidas só onde a sobrescrita é de propósito', () => {
  const r = scanGlobals();
  const extra = r.dup.filter(d => !d.fatal).filter(d => {
    const ok = INTENCIONAIS[d.name];
    return !ok || JSON.stringify(d.where.map(w => w.file)) !== JSON.stringify(ok);
  }).map(d => `${d.name}: ${d.where.map(w => `${w.file}:${w.line} (${w.kind})`).join(', ')}`);
  assert.deepEqual(extra, []);
});
