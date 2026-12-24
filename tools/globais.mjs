// Globais repetidas entre os scripts clássicos do index.html (todos dividem um escopo só): uma `const`, `let` ou `class`
// repetida derruba a página; uma `function` ou `var` repetida sobrescreve a outra em silêncio. Lê os scripts na ordem do
// index.html e lista os nomes de topo declarados em mais de um arquivo (ou duas vezes no mesmo).
// uso: node tools/globais.mjs [--json]   (sai com código 1 se houver const/let/class repetida)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// declarações no nível de topo (coluna zero): o código do projeto não indenta o topo
const DECL = /^(?:async\s+)?(const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/;
const DESTRUCT = /^(const|let|var)\s+[[{]([^=]*)[\]}]\s*=/;

export function scanGlobals(rootDir = root) {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const seen = new Map();   // nome -> [{ file, kind, line }]
  for (const f of files) {
    const full = path.join(rootDir, f);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf8').split('\n');
    let inComment = false;
    lines.forEach((line, i) => {
      if (inComment) { if (line.includes('*/')) inComment = false; return; }
      if (line.startsWith('/*')) { if (!line.includes('*/')) inComment = true; return; }
      const add = (name, kind) => {
        if (!seen.has(name)) seen.set(name, []);
        seen.get(name).push({ file: f, kind, line: i + 1 });
      };
      const d = DECL.exec(line);
      if (d) { add(d[2], d[1].replace('*', '')); return; }
      const ds = DESTRUCT.exec(line);
      if (ds) for (const n of ds[2].split(',').map(x => x.split(':').pop().trim()).filter(x => /^[A-Za-z_$][\w$]*$/.test(x))) add(n, ds[1]);
    });
  }
  const dup = [];
  for (const [name, list] of seen) {
    if (list.length < 2) continue;
    const fatal = list.some(x => x.kind === 'const' || x.kind === 'let' || x.kind === 'class');
    dup.push({ name, fatal, where: list });
  }
  return { files: files.length, names: seen.size, dup };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = scanGlobals();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`${r.files} scripts, ${r.names} nomes de topo`);
    for (const d of r.dup) console.log(`${d.fatal ? 'ERRO ' : 'aviso'} ${d.name}: ${d.where.map(w => `${w.file}:${w.line} (${w.kind})`).join(', ')}`);
    if (!r.dup.length) console.log('nenhuma global repetida');
  }
  process.exit(r.dup.some(d => d.fatal) ? 1 : 0);
}
