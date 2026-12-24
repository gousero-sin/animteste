// Gera src/stages/palco-audio.js a partir das fichas (tools/audio/fichas/<id>.json) e dos arquivos que existem em
// assets/audio/<id>/: só entra o que foi finalizado (<nome>.ogg.js). Cenário sem nenhum arquivo fica de fora e
// continua com a música sintetizada. Uso: node tools/audio/palco-audio.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fichas = path.join(root, 'tools/audio/fichas');
const has = (id, name) => fs.existsSync(path.join(root, 'assets/audio', id, `${name}.ogg.js`));
const src = (id, name) => `assets/audio/${id}/${name}.ogg`;

const blocks = [];
for (const file of fs.readdirSync(fichas).filter(f => f.endsWith('.json')).sort()) {
  const F = JSON.parse(fs.readFileSync(path.join(fichas, file), 'utf8'));
  const id = F.id;
  const audio = {};
  if (has(id, 'tema')) audio.music = src(id, 'tema');
  if (audio.music && has(id, 'tenso')) audio.intense = src(id, 'tenso');
  const amb = (F.ambience || []).filter(a => has(id, a.name)).map(a => ({ src: src(id, a.name), gain: a.gain }));
  if (amb.length) audio.ambience = amb;
  const ev = (F.events || []).filter(e => has(id, e.name)).map(e => ({ src: [src(id, e.name)], every: e.every, gain: e.gain }));
  if (ev.length) audio.events = ev;
  if (!Object.keys(audio).length) continue;
  const js = v => JSON.stringify(v).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\S)/g, ', ').replace(/^\{/, '{ ').replace(/\}$/, ' }');
  const lines = [];
  if (audio.music) lines.push(`    music: '${audio.music}',`);
  if (audio.intense) lines.push(`    intense: '${audio.intense}',`);
  if (audio.ambience) lines.push(`    ambience: [${audio.ambience.map(js).join(', ')}],`);
  if (audio.events) lines.push('    events: [', ...audio.events.map(e => `      ${js(e)},`), '    ],');
  blocks.push(`// ${F.nome}\nextendStage('${id}', {\n  audio: {\n${lines.join('\n')}\n  },\n});`);
}

const head = `// Áudio gravado dos cenários (tema, tema tenso, ambiência e sons esparsos), gerado por tools/audio/palco-audio.mjs a
// partir das fichas em tools/audio/fichas/ e dos arquivos finalizados em assets/audio/<id>/. Não editar à mão: ajuste a
// ficha (ganho, intervalo) e rode o gerador de novo. Carrega depois de todos os cenários (extendStage precisa deles).
'use strict';
`;
fs.writeFileSync(path.join(root, 'src/stages/palco-audio.js'), head + '\n' + blocks.join('\n\n') + '\n');
console.log(`palco-audio.js: ${blocks.length} cenário(s) com áudio gravado`);
