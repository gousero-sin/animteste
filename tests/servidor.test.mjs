// Servidor local (tools/serve.py): na rede sai o jogo inteiro e nada além dele; no navegador, código velho nunca roda.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const freePort = () => new Promise(ok => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); }); });
const get = (port, url, headers = {}) => new Promise((ok, no) => http.get({ port, host: '127.0.0.1', path: url, headers }, r => {
  const parts = []; r.on('data', d => parts.push(d)); r.on('end', () => ok({ status: r.statusCode, headers: r.headers, body: Buffer.concat(parts) }));
}).on('error', no));
async function serve(t, ...flags) {
  const port = await freePort(), p = spawn('python3', ['tools/serve.py', String(port), ...flags], { cwd: root });
  t.after(() => p.kill());
  for (let i = 0; i < 100; i++) { try { await get(port, '/index.html'); return port; } catch { await new Promise(r => setTimeout(r, 50)); } }
  throw new Error('o servidor não subiu');
}

test('rede: entrega página, código, fontes, áudio, itens e texturas; o resto da pasta não', async t => {
  const port = await serve(t, '--lan');
  const one = dir => { let at = path.join(root, dir); while (fs.statSync(at).isDirectory()) at = path.join(at, fs.readdirSync(at).filter(f => !f.startsWith('.'))[0]); return '/' + path.relative(root, at); };
  for (const url of ['/', '/index.html', '/src/main.js', ...['fonts', 'audio', 'props', 'relevo'].map(d => one('assets/' + d))]) assert.equal((await get(port, encodeURI(url))).status, 200, url);
  for (const url of ['/.git/config', '/CLAUDE.md', '/tests/harness.mjs', '/docs/COMBOS.md', '/src/../CLAUDE.md', '/assets/../CLAUDE.md', '/assets/%2e%2e/CLAUDE.md', '/src/', '/assets/', '/src/.DS_Store']) assert.equal((await get(port, url)).status, 403, url);
});

test('rede: script comprimido abre igual ao original', async t => {
  const port = await serve(t, '--lan'), { gunzipSync } = await import('node:zlib');
  const r = await get(port, '/src/main.js', { 'Accept-Encoding': 'gzip' });
  assert.equal(r.headers['content-encoding'], 'gzip');
  assert.deepEqual(gunzipSync(r.body), fs.readFileSync(path.join(root, 'src/main.js')));
  assert.equal((await get(port, '/src/main.js', { 'Accept-Encoding': 'gzip', 'If-None-Match': r.headers.etag })).status, 304);
});

test('o navegador confere sempre: 304 se nada mudou, conteúdo novo se mudou', async t => {
  const port = await serve(t), r = await get(port, '/src/main.js');
  assert.equal(r.headers['cache-control'], 'no-cache');
  assert.equal((await get(port, '/src/main.js', { 'If-None-Match': r.headers.etag })).status, 304);
  assert.equal((await get(port, '/src/main.js', { 'If-None-Match': '"outro"' })).status, 200);
});

test('restaurar um arquivo mais antigo também vale na hora', async t => {
  const port = await serve(t), r = await get(port, '/src/main.js');
  const later = new Date(Date.now() + 86400000).toUTCString();
  assert.equal((await get(port, '/src/main.js', { 'If-None-Match': '"versao-nova"', 'If-Modified-Since': later })).status, 200);
  assert.ok(r.headers.etag);
});
