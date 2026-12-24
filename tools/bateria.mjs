// Bateria de testes em paralelo, com os arquivos mais demorados primeiro (o fim não fica esperando um só). Guarda a
// duração de cada arquivo e compara as falhas com a linha de base.
// uso: node tools/bateria.mjs [filtro] [--proc 7] [--gravar-base]     (filtro: pedaço do nome do arquivo, ou lista com vírgula)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dir = path.join(root, 'out/meta');
const args = process.argv.slice(2), pi = args.indexOf('--proc');
const procs = pi >= 0 ? Number(args[pi + 1]) : 7;   // de 10 núcleos: sobra máquina para o resto
const filter = args.find((a, i) => !a.startsWith('--') && i !== pi + (pi >= 0 ? 1 : -1e9));
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return d; } };
fs.mkdirSync(dir, { recursive: true });
const times = readJson('duracoes.json', {}), base = new Set(readJson('falhas-base.json', []));
const files = fs.readdirSync(path.join(root, 'tests')).filter(f => f.endsWith('.test.mjs') && (!filter || filter.split(',').some(x => f.includes(x))));
// o teste das 16 mil partidas do sim.test.mjs vira fatias independentes; o resto do arquivo é um trabalho à parte
const LONG = { file: 'sim.test.mjs', name: 'partidas IA x IA terminam com vencedor', slices: 14 };
const jobs = files.flatMap(file => file !== LONG.file ? [{ id: file, file, flags: [], env: {} }] : [
  { id: file, file, flags: [`--test-skip-pattern=${LONG.name}`], env: {} },
  ...Array.from({ length: LONG.slices }, (_, i) => ({ id: `${file} ${i + 1}/${LONG.slices}`, file, flags: [`--test-name-pattern=${LONG.name}`], env: { SIM_FATIA: `${i}/${LONG.slices}` } })),
]);
const queue = jobs.sort((a, b) => (times[b.id] ?? 1e9) - (times[a.id] ?? 1e9));
const fails = [], out = { tests: 0 };
const t0 = Date.now();

function run({ id, file, flags, env }) {
  return new Promise(done => {
    const t = Date.now();
    const p = spawn(process.execPath, ['--test-reporter=tap', ...flags, path.join('tests', file)], { cwd: root, env: { ...process.env, ...env } });
    let text = '';
    p.stdout.on('data', d => { text += d; }); p.stderr.on('data', d => { text += d; });
    p.on('close', code => {
      times[id] = Date.now() - t;
      const top = [...text.matchAll(/^(not )?ok \d+ - (.*)$/gm)];
      out.tests += top.length;
      const bad = top.filter(m => m[1] && !/# (SKIP|TODO)/.test(m[2])).map(m => `${file}: ${m[2]}`);
      if (code !== 0 && !bad.length) bad.push(`${file}: o arquivo caiu antes de testar (${text.trim().split('\n').slice(-3).join(' ').slice(0, 200)})`);
      fails.push(...bad);
      done();
    });
  });
}
await Promise.all(Array.from({ length: procs }, async () => { while (queue.length) await run(queue.shift()); }));
fails.sort();
fs.writeFileSync(path.join(dir, 'duracoes.json'), JSON.stringify(times));
if (args.includes('--gravar-base')) fs.writeFileSync(path.join(dir, 'falhas-base.json'), JSON.stringify(fails, null, 1));
const fresh = fails.filter(f => !base.has(f)), fixed = filter ? [] : [...base].filter(f => !fails.includes(f));
console.log(`${files.length} arquivos, ${out.tests} testes em ${((Date.now() - t0) / 1000).toFixed(0)} s: ${fails.length} falhas (${fresh.length} novas, ${fixed.length} resolvidas)`);
if (fresh.length) console.log('NOVAS:\n  ' + fresh.join('\n  '));
if (fixed.length) console.log('resolvidas:\n  ' + fixed.join('\n  '));
process.exit(fresh.length ? 1 : 0);
